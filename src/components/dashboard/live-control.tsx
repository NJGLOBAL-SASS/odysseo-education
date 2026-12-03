"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Radio, Square } from "lucide-react";

import { liveTexts } from "@/brand/audy/live-texts";
import { durationLabel } from "@/lib/live/sources";
import { Spinner } from "@/components/ui/spinner";

export interface CurrentLive {
  id: string;
  title: string | null;
  startedAt: string;
  received: number;
}

/**
 * ODY-51 §2.2 : « Démarrer le live » / « Terminer le live » (vue d'ensemble du dashboard,
 * utilisable au téléphone pendant le live). Titre facultatif.
 */
export function LiveControl({ initial, locale }: { initial: CurrentLive | null; locale: string }) {
  const t = liveTexts(locale);
  const router = useRouter();
  const [live, setLive] = useState(initial);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  // Chrono et nombre de dossiers mis à jour pendant le live.
  useEffect(() => {
    if (!live) return;
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    const poll = setInterval(() => {
      fetch("/api/lives", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: { live: CurrentLive | null } | null) => json && setLive(json.live))
        .catch(() => {});
    }, 60_000);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
    };
  }, [live]);

  async function call(url: string, body?: object) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "error");
      return json;
    } catch {
      setError(t.control.error);
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function start() {
    const json = await call("/api/lives", { title: title.trim() || undefined });
    if (json?.live) {
      setLive({ ...json.live, startedAt: String(json.live.startedAt) });
      setTitle("");
      setNow(Date.now());
    }
  }

  async function end() {
    if (!live || !window.confirm(t.control.confirmEnd)) return;
    const json = await call(`/api/lives/${live.id}/end`);
    if (json) {
      setLive(null);
      router.refresh();
    }
  }

  if (live) {
    return (
      <section className="card flex flex-wrap items-center gap-3 border-rouge/30 p-4" aria-live="polite">
        <span className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-rouge text-white">
          <span className="absolute inset-0 animate-ping rounded-full bg-rouge/40 motion-reduce:hidden" aria-hidden="true" />
          <Radio className="relative h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {t.control.on(durationLabel(new Date(live.startedAt).getTime(), now))}
            {live.title && <span className="font-normal text-gris"> · {live.title}</span>}
          </p>
          <p className="text-sm text-gris">{t.control.received(live.received)}</p>
        </div>
        <button type="button" onClick={end} disabled={busy} className="btn-sm-dark w-full sm:w-auto">
          {busy ? <Spinner /> : <Square className="h-4 w-4" aria-hidden="true" />} {t.control.end}
        </button>
        <p className="w-full text-xs text-gris">{t.control.graceNote}</p>
        {error && <p className="w-full text-sm font-semibold text-erreur">{error}</p>}
      </section>
    );
  }

  return (
    <section className="card p-4">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-fond text-rouge">
          <Radio className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="section-title">{t.control.title}</h2>
          <p className="text-sm text-gris">{t.control.intro}</p>
        </div>
      </div>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={80}
          placeholder={t.control.titlePlaceholder}
          aria-label={t.control.titlePlaceholder}
          className="field-input !min-h-[42px] flex-1 text-sm"
        />
        <button type="submit" disabled={busy} className="btn-sm-primary !min-h-[42px]">
          {busy ? <Spinner /> : <Radio className="h-4 w-4" aria-hidden="true" />} {t.control.start}
        </button>
      </form>
      {error && <p className="mt-2 text-sm font-semibold text-erreur">{error}</p>}
    </section>
  );
}
