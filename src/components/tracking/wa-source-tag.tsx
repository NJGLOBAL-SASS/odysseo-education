"use client";

import { useEffect } from "react";

import { brand } from "@/brand";
import { liveTexts } from "@/brand/audy/live-texts";
import { sourceFromCookieHeader, tagWhatsappText, waTagFor } from "@/lib/live/sources";

/**
 * ODY-51 §2.4 : au clic sur un bouton WhatsApp de la marque, le message pré-rempli reçoit
 * l'étiquette de provenance (« Bonjour Audy, je viens du LIVE / de TIKTOK / du SITE »), pour
 * que l'équipe sache d'où vient la personne même sans formulaire.
 * Délégation sur le document : couvre aussi les liens rendus côté serveur.
 */
export function WaSourceTag() {
  useEffect(() => {
    const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || brand.contacts.whatsapp).replace(/\D/g, "");

    function onClick(e: MouseEvent) {
      const link = (e.target as HTMLElement | null)?.closest?.("a");
      if (!link) return;
      let url: URL;
      try {
        url = new URL(link.href);
      } catch {
        return;
      }
      if (url.hostname !== "wa.me" || url.pathname.replace(/\D/g, "") !== number) return;
      const texts = liveTexts(document.documentElement.lang);
      const tag = waTagFor(sourceFromCookieHeader(document.cookie));
      url.searchParams.set("text", tagWhatsappText(url.searchParams.get("text") ?? "", tag, texts.wa));
      // wa.me attend %20 (et non « + ») pour les espaces.
      link.href = url.toString().replace(/\+/g, "%20");
    }

    // Phase de remontée, sur le document : passe APRÈS les gestionnaires React (racine de l'app) qui
    // recalculent le lien au clic (bouton flottant), et avant l'ouverture du lien.
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
