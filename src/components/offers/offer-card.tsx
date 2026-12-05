import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, CalendarClock, Check, GraduationCap, Languages, MapPin, Wallet } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { Cycle } from "@/lib/matching/types";
import { formatDeadline } from "./format";

/** Données d'une carte d'offre (liste /offres et bloc de l'accueil). */
export interface OfferCardData {
  ref: string;
  slug: string;
  cycle: Cycle;
  ville: string;
  lieu_affiche: string;
  date_limite: string | null;
  /** Rentrée « 2027-03 » / « 2027-09 » (filtre PACK-12). */
  rentree: string;
  arguments: string[];
  majorsCount: number;
  familles: string[];
  /** ODY-53 §8 : champs des filtres et badges. */
  province: string;
  nom_masque: string | null;
  langue_code: "chinois" | "anglais" | "bilingue" | null;
  cout_fcfa: number | null;
  /** « 1 350 000 FCFA » (Audy : « … (≈ 2 060 €) »), calculé côté serveur. */
  cout_texte: string | null;
  scolarite_offerte: boolean;
  jours_restants: number | null;
}

/** Niveau du formulaire /postuler correspondant au cycle de l'offre. */
export const FORM_LEVEL: Record<Cycle, string> = {
  master: "master",
  phd: "doctorat",
  langue: "language",
  bachelor: "licence",
  mbbs: "licence",
  preparatoire: "licence",
};

/**
 * Carte d'une offre. Un seul appel à l'action (ODY-53 §8) : « Vérifier mon admissibilité »,
 * vers le formulaire avec l'offre choisie. `keepQuery` : paramètres de suivi à conserver (?src=…).
 */
export function OfferCard({ offer, headingLevel = "h2", keepQuery = "" }: { offer: OfferCardData; headingLevel?: "h2" | "h3"; keepQuery?: string }) {
  const t = useTranslations("offers");
  const locale = useLocale();
  const Heading = headingLevel;
  const closing = offer.jours_restants != null && offer.jours_restants >= 0 && offer.jours_restants < 15;
  const applyHref = `/postuler?ref=${encodeURIComponent(offer.ref)}&level=${FORM_LEVEL[offer.cycle]}${keepQuery ? `&${keepQuery}` : ""}`;
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-bord px-4 py-2.5">
        <span className="rounded-full bg-noir px-2.5 py-1 text-[12px] font-bold text-white">{t(`cycles.${offer.cycle}`)}</span>
        <span className="text-[13px] font-bold tracking-wide text-gris">{offer.ref}</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        {(offer.scolarite_offerte || closing) && (
          <p className="mb-2 flex flex-wrap gap-1.5">
            {offer.scolarite_offerte && (
              <span className="rounded-full bg-ok/15 px-2.5 py-0.5 text-[12px] font-bold text-ok">{t("card.free")}</span>
            )}
            {closing && (
              <span className="rounded-full bg-rouge/10 px-2.5 py-0.5 text-[12px] font-bold text-rouge-fonce">
                {t("card.closing", { count: offer.jours_restants! })}
              </span>
            )}
          </p>
        )}
        <Heading className="text-[17px] font-extrabold leading-snug">
          <Link href={`/offres/${offer.slug}`} className="hover:text-rouge">
            {offer.nom_masque ?? t("card.university", { place: offer.lieu_affiche })}
          </Link>
        </Heading>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-gris">
          {offer.nom_masque ? (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {offer.lieu_affiche}
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5" /> {t("card.majors", { count: offer.majorsCount })}
            </span>
          )}
          {offer.langue_code && (
            <span className="flex items-center gap-1.5">
              <Languages className="h-3.5 w-3.5" /> {t(`card.languages.${offer.langue_code}`)}
            </span>
          )}
        </p>
        {offer.arguments.length > 0 && (
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {offer.arguments.slice(0, 2).map((a) => (
              <li key={a} className="flex gap-2">
                <Check className="mt-[3px] h-4 w-4 flex-shrink-0 text-ok" strokeWidth={3} />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-4">
          {offer.cout_texte && (
            <p className="mb-2 flex items-start gap-1.5 text-[14px] font-bold">
              <Wallet className="mt-[2px] h-4 w-4 flex-shrink-0 text-gris" /> {t("card.cost", { amount: offer.cout_texte })}
            </p>
          )}
          {offer.date_limite && (
            <p className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold text-rouge-fonce">
              <CalendarClock className="h-4 w-4" /> {t("card.deadline", { date: formatDeadline(offer.date_limite, locale) })}
            </p>
          )}
          <Link href={applyHref} className="btn-dark !min-h-[44px] text-sm" data-track-location="offre_carte_eligibilite">
            {t("card.eligibility")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
