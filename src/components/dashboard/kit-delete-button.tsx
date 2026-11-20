"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";

import { useRouter } from "@/i18n/navigation";

/** Suppression d'un kit depuis la liste (même confirmation que dans l'éditeur). */
export function KitDeleteButton({ id, title }: { id: string; title: string }) {
  const t = useTranslations("dashboard.kits.editor");
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm(`${title}\n\n${t("confirmDelete")}`)) return;
    setBusy(true);
    const res = await fetch(`/api/kits/${id}`, { method: "DELETE" }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return window.alert(res?.status === 401 ? t("errors.unauthenticated") : t("errors.server", { detail: String(res?.status ?? "réseau") }));
    router.refresh();
  }

  return (
    <button type="button" disabled={busy} onClick={remove} className="btn-sm-ghost text-erreur" aria-label={`${t("delete")} ${title}`}>
      <Trash2 className="h-4 w-4" /> {t("delete")}
    </button>
  );
}
