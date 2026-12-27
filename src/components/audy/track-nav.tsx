"use client";

import type { ReactNode } from "react";

import { Link, usePathname } from "@/i18n/navigation";

/**
 * Séparation des parcours : un visiteur de la rubrique Business ne voit aucun lien vers les offres
 * Étudiant (Cursus, Offres, Universités, FAQ études). Seul lien croisé : en bas de la page /business.
 */
export type NavLink = { href: string; label: string; studentOnly?: boolean };

export function useIsBusiness() {
  return usePathname().startsWith("/business");
}

export function visibleLinks(links: NavLink[], isBusiness: boolean) {
  return isBusiness ? links.filter((l) => !l.studentOnly) : links;
}

/** Menu de l'en-tête (ordinateur). */
export function AudyNavLinks({ links }: { links: NavLink[] }) {
  const isBusiness = useIsBusiness();
  return (
    <>
      {visibleLinks(links, isBusiness).map((l) => (
        <Link key={l.href} href={l.href} className="audy-underline hover:text-rouge">
          {l.label}
        </Link>
      ))}
    </>
  );
}

/** Contenu masqué dans la rubrique Business (liens du pied de page vers le parcours Étudiant). */
export function StudentOnly({ children }: { children: ReactNode }) {
  return useIsBusiness() ? null : <>{children}</>;
}
