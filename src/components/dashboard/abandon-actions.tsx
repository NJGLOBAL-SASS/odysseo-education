"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";

import { Spinner } from "@/components/ui/spinner";

/** O5 : relance WhatsApp d'un abandon. Le lien s'ouvre tout de suite, la relance est enregistrée en même temps. */
export function AbandonActions({ id, href, followed }: { id: string; href: string; followed: boolean }) {
  const t = useTranslations("dashboard.abandons");
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    await fetch(`/api/abandons/${id}`, { method: "PATCH" }).catch(() => {});
    setBusy(false);
    router.refresh();
  }

  return (
    <a href={href} target="_blank" rel="noreferrer" onClick={save} className={followed ? "btn-sm-ghost" : "btn-sm-dark"}>
      {busy ? <Spinner /> : <MessageCircle className="h-4 w-4" />} {t(followed ? "again" : "remind")}
    </a>
  );
}

/** Recharge la liste quand l'onglet revient au premier plan : on voit les relances faites par les autres. */
export function RefreshOnFocus() {
  const router = useRouter();
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);
  return null;
}
