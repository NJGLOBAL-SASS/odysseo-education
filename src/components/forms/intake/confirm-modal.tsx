"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { MessageCircle, UserPlus, X } from "lucide-react";

import { brand } from "@/brand";

/**
 * ODY-56 · Bloc 3 · Fenêtre de confirmation après l'envoi du dossier (mobile d'abord).
 * « Enregistrer le contact » télécharge une fiche vCard du numéro WhatsApp de la marque.
 */
export function ConfirmModal({ firstName, code }: { firstName: string; code: string }) {
  const t = useTranslations("intake.confirm");
  const [open, setOpen] = useState(true);
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || brand.contacts.whatsapp).replace(/\D/g, "");
  const display = brand.contacts.whatsappDisplay || `+${number}`;
  const waHref = `https://wa.me/${number}?text=${encodeURIComponent(t("waMessage", { code }))}`;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function saveContact() {
    const vcard = ["BEGIN:VCARD", "VERSION:3.0", `FN:${brand.name}`, `ORG:${brand.name}`, `TEL;TYPE=CELL:+${number}`, "END:VCARD"].join("\r\n");
    const url = URL.createObjectURL(new Blob([vcard], { type: "text/vcard" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${brand.shortName}.vcf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="relative w-full max-w-md rounded-brand bg-white p-6 shadow-xl">
        <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 p-2 text-gris hover:text-noir" aria-label={t("close")}>
          <X className="h-5 w-5" />
        </button>
        <h2 id="confirm-title" className="pr-8 text-xl font-extrabold">{t("title", { name: firstName })}</h2>
        <p className="mt-3 text-[15px]">{t.rich("received", { code, b: (c) => <b className="font-mono">{c}</b> })}</p>
        <p className="mt-2 text-[15px]">{t("delay")}</p>
        <p className="mt-2 text-[15px]">{t.rich("saveNumber", { number: display, b: (c) => <b className="whitespace-nowrap">{c}</b> })}</p>
        <div className="mt-5 grid gap-2">
          <button type="button" onClick={saveContact} className="btn-primary w-full">
            <UserPlus className="h-4 w-4" /> {t("save")}
          </button>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-wa w-full">
            <MessageCircle className="h-4 w-4" /> {t("whatsapp")}
          </a>
        </div>
      </div>
    </div>
  );
}
