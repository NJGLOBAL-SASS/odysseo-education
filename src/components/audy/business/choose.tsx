"use client";

import type { ReactNode } from "react";

import type { Formula } from "@/lib/business/options";

/** Événement écouté par le formulaire : la formule choisie sur une carte est pré-sélectionnée. */
export const CHOOSE_EVENT = "audy-business-formula";

export function chooseFormula(formula: Formula) {
  window.dispatchEvent(new CustomEvent<Formula>(CHOOSE_EVENT, { detail: formula }));
  document.getElementById("demande")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Bouton « Je choisis cette formule » : ouvre le formulaire avec la formule pré-sélectionnée. */
export function ChooseButton({ formula, children, className }: { formula: Formula; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={() => chooseFormula(formula)} className={className} data-track-location={`business-formule-${formula}`}>
      {children}
    </button>
  );
}
