"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { upload } from "@vercel/blob/client";
import { Film, Trash2 } from "lucide-react";

import { useRouter } from "@/i18n/navigation";
import { VIDEO_MAX_COUNT, VIDEO_MAX_MB } from "@/lib/kits/rules";

export type KitVideoItem = { id: string; fileName: string; fileSize: number };

const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
const mb = (bytes: number) => `${(bytes / 1024 / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;

/**
 * Vidéos d'un kit : envoi direct au stockage privé (en plusieurs morceaux pour les gros fichiers,
 * avec la progression), vérification du type réel côté serveur, aperçu et suppression.
 */
export function KitVideos({ kitId, videos }: { kitId?: string; videos: KitVideoItem[] }) {
  const t = useTranslations("dashboard.kits.videos");
  const router = useRouter();
  const [state, setState] = useState<{ busy?: string; error?: string; ok?: string }>({});

  async function add(file: File | null) {
    if (!file || !kitId) return;
    const ext = /\.mov$/i.test(file.name) || file.type === "video/quicktime" ? "mov" : /\.mp4$/i.test(file.name) || file.type === "video/mp4" ? "mp4" : null;
    if (!ext) return setState({ error: t("errors.badType") });
    if (file.size > VIDEO_MAX_MB * 1024 * 1024) return setState({ error: t("errors.tooBig") });
    if (videos.length >= VIDEO_MAX_COUNT) return setState({ error: t("errors.tooManyVideos") });
    setState({ busy: t("uploading", { percent: 0 }) });
    let url: string;
    try {
      const blob = await upload(`documents/kits/videos/${stamp()}-1.${ext}`, file, {
        access: "private",
        handleUploadUrl: "/api/kits/upload",
        contentType: ext === "mov" ? "video/quicktime" : "video/mp4",
        multipart: file.size > 8 * 1024 * 1024,
        onUploadProgress: (p) => setState({ busy: t("uploading", { percent: Math.round(p.percentage) }) }),
      });
      url = blob.url;
    } catch (err) {
      return setState({ error: t("errors.upload", { detail: err instanceof Error ? err.message.slice(0, 120) : "?" }) });
    }
    setState({ busy: t("checking") });
    const res = await fetch(`/api/kits/${kitId}/videos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, name: file.name }),
    }).catch(() => null);
    const json = (await res?.json().catch(() => ({}))) as { error?: string };
    if (!res?.ok) {
      const key = json.error === "badType" || json.error === "tooBig" || json.error === "tooManyVideos" ? json.error : null;
      return setState({ error: key ? t(`errors.${key}`) : t("errors.upload", { detail: String(res?.status ?? "réseau") }) });
    }
    setState({ ok: t("added") });
    router.refresh();
  }

  async function remove(v: KitVideoItem) {
    if (!kitId || !window.confirm(t("confirmRemove", { name: v.fileName }))) return;
    setState({ busy: "…" });
    const res = await fetch(`/api/kits/${kitId}/videos/${v.id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) return setState({ error: t("errors.upload", { detail: String(res?.status ?? "réseau") }) });
    setState({ ok: t("removed") });
    router.refresh();
  }

  return (
    <div>
      <p className="text-sm font-bold">{t("title")}</p>
      <p className="text-xs text-gris">{kitId ? t("hint") : t("saveFirst")}</p>
      {kitId && (
        <>
          {videos.length > 0 && (
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {videos.map((v) => (
                <li key={v.id} className="rounded-[10px] border border-bord p-2">
                  <video src={`/api/kits/${kitId}/videos/${v.id}`} controls playsInline preload="metadata" className="aspect-video w-full rounded-[8px] bg-noir" />
                  <div className="mt-2 flex items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-xs">
                      <span className="font-semibold">{v.fileName}</span> <span className="text-gris">· {mb(v.fileSize)}</span>
                    </p>
                    <button
                      type="button"
                      disabled={Boolean(state.busy)}
                      onClick={() => remove(v)}
                      className="btn-sm-ghost !min-h-[36px] !px-2 text-erreur"
                      aria-label={`${t("remove")} ${v.fileName}`}
                      title={t("remove")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {videos.length < VIDEO_MAX_COUNT && (
            <label className={`btn-sm-ghost mt-2 cursor-pointer ${state.busy ? "pointer-events-none opacity-50" : ""}`}>
              <Film className="h-4 w-4" /> {t("add")}
              <input
                type="file"
                accept="video/mp4,video/quicktime,.mp4,.mov"
                className="sr-only"
                disabled={Boolean(state.busy)}
                onChange={(e) => {
                  void add(e.target.files?.[0] ?? null);
                  e.target.value = "";
                }}
              />
            </label>
          )}
          {state.busy && <p className="mt-1 text-xs font-semibold text-gris">{state.busy}</p>}
          {state.error && <p className="field-error mt-1">{state.error}</p>}
          {state.ok && !state.busy && <p className="mt-1 text-xs font-semibold text-ok">{state.ok}</p>}
        </>
      )}
    </div>
  );
}
