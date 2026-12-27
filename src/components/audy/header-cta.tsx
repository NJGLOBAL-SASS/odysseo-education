"use client";

import { ArrowRight, MessageCircle } from "lucide-react";

import { Link, usePathname } from "@/i18n/navigation";

/**
 * Bouton principal de l'en-tête Audy (décision du fondateur, 05/12/2026) : partout, l'étudiant est
 * conduit vers l'analyse gratuite (/postuler) ; seule la partie Business garde « Nous écrire » (WhatsApp).
 */
export function AudyHeaderCta({ wa, contactLabel, applyLabel }: { wa: string; contactLabel: string; applyLabel: string }) {
  const pathname = usePathname();
  const cls = "btn-primary hidden !min-h-[40px] !px-4 text-sm sm:inline-flex";
  if (pathname.startsWith("/business")) {
    return (
      <a href={wa} target="_blank" rel="noopener noreferrer" data-track-location="entete" className={cls}>
        <MessageCircle className="h-4 w-4" /> {contactLabel}
      </a>
    );
  }
  if (pathname.startsWith("/postuler")) return null;
  return (
    <Link href="/postuler" data-track-location="entete_analyse" className={cls}>
      {applyLabel} <ArrowRight className="h-4 w-4" />
    </Link>
  );
}
