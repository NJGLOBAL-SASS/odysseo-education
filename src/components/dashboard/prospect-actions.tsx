"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive, MessageCircle, RotateCcw, Send } from "lucide-react";

import { Spinner } from "@/components/ui/spinner";

/**
 * ODY-58 : boutons d'une ligne « Prospects ». Le lien WhatsApp s'ouvre tout de suite (jamais d'envoi
 * automatique) ; le suivi (date de relance, compteur) est enregistré en même temps.
 */
export function ProspectActions({
  id,
  status,
  messageHref,
  formHref,
}: {
  id: string;
  status: string;
  messageHref: string;
  formHref: string;
}) {
  const t = useTranslations("dashboard.prospects.actions");
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function save(action: string) {
    setBusy(action);
    await fetch(`/api/prospects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => {});
    setBusy(null);
    router.refresh();
  }

  if (status === "archived") {
    return (
      <button type="button" onClick={() => save("reopen")} className="btn-sm-ghost" disabled={busy !== null}>
        {busy ? <Spinner /> : <RotateCcw className="h-4 w-4" />} {t("reopen")}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a href={messageHref} target="_blank" rel="noreferrer" onClick={() => save("contacted")} className="btn-sm-dark">
        {busy === "contacted" ? <Spinner /> : <MessageCircle className="h-4 w-4" />} {status === "new" ? t("message") : t("followUp")}
      </a>
      <a href={formHref} target="_blank" rel="noreferrer" onClick={() => save("ready")} className="btn-sm-primary">
        {busy === "ready" ? <Spinner /> : <Send className="h-4 w-4" />} {t("sendForm")}
      </a>
      <button type="button" onClick={() => save("archived")} className="btn-sm-ghost" disabled={busy !== null} aria-label={t("archive")}>
        {busy === "archived" ? <Spinner /> : <Archive className="h-4 w-4" />} <span className="hidden sm:inline">{t("archive")}</span>
      </button>
    </div>
  );
}
