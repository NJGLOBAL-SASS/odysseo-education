"use client";

import type { ReactNode } from "react";

import type { Offer } from "@/lib/business/options";

/** Événement écouté par le formulaire : l'offre choisie sur une carte est pré-sélectionnée. */
export const CHOOSE_EVENT = "audy-business-offer";

export function chooseOffer(offer: Offer) {
  window.dispatchEvent(new CustomEvent<Offer>(CHOOSE_EVENT, { detail: offer }));
  document.getElementById("demande")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Bouton « Je choisis cette offre » : ouvre le formulaire avec l'offre pré-sélectionnée. */
export function ChooseButton({ offer, children, className }: { offer: Offer; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={() => chooseOffer(offer)} className={className} data-track-location={`business-offre-${offer}`}>
      {children}
    </button>
  );
}
