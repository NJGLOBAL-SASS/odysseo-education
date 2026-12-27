import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { brand } from "@/brand";
import type { Currency } from "@/brand/audy/business";
import { waLink } from "@/lib/band-messages";
import { firstNameOf } from "@/lib/tracking-stages";
import { Link } from "@/i18n/navigation";
import { BusinessRequestActions } from "@/components/dashboard/business-request-actions";
import {
  BIZ_CLOSED,
  BIZ_STATUS_LABEL,
  CHINA_CITY_LABEL,
  DESTINATION_LABEL,
  ECOM_LEVEL_LABEL,
  NEEDS_VISA_LABEL,
  OFFER_LABEL,
  PROFILE_LABEL,
  budgetLabel,
  travelLabel,
} from "@/lib/business/options";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Vues : en cours (ni livrée ni perdue), toutes, livrées, perdues. */
const VIEWS = { open: "En cours", all: "Toutes", delivered: "Livrées", lost: "Perdues" } as const;
type View = keyof typeof VIEWS;

/** Filtres rapides (cumulables avec la vue). */
const FILTERS = { diaspora: "Diaspora", visa: "Visa demandé", gros: "Budget > 5 M F" } as const;
type Filter = keyof typeof FILTERS;

const VISA_CASE_LABEL: Record<string, string> = {
  exempt: "Exempté, pas de procédure",
  africa: "Afrique : devis selon le profil",
  diaspora: "Diaspora : étude puis rapport",
};

const lbl = (map: Record<string, string>, v: string | null | undefined) => (v ? (map[v] ?? v) : "");

/** Rubrique Business : demandes BIZ-xxx du formulaire /business, séparées des candidatures étudiantes. */
export default async function BusinessRequestsPage({ searchParams }: { searchParams: { vue?: string; filtre?: string; demande?: string } }) {
  if (!brand.features.business) notFound();
  const view: View = (searchParams.vue ?? "") in VIEWS ? (searchParams.vue as View) : "open";
  const filter: Filter | null = (searchParams.filtre ?? "") in FILTERS ? (searchParams.filtre as Filter) : null;

  const where: Prisma.BusinessRequestWhereInput = {
    ...(view === "open" ? { status: { notIn: BIZ_CLOSED } } : view === "all" ? {} : { status: view }),
    ...(filter === "diaspora" ? { profile: { in: ["diaspora_invest", "diaspora_sell"] } } : {}),
    ...(filter === "visa" ? { OR: [{ offer: "visa" }, { needsVisa: { in: ["yes", "unsure"] } }] } : {}),
    ...(filter === "gros" ? { budgetRange: { in: ["b3", "b4"] } } : {}),
  };

  const [requests, newCount] = await Promise.all([
    prisma.businessRequest.findMany({ where, orderBy: { createdAt: "desc" }, take: 300 }).catch((err) => {
      console.error("[business] lecture impossible :", err);
      return [];
    }),
    prisma.businessRequest.count({ where: { status: "new" } }).catch(() => 0),
  ]);
  const date = new Intl.DateTimeFormat("fr", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Douala" });
  const href = (v: View, f: Filter | null) => {
    const q = new URLSearchParams();
    if (v !== "open") q.set("vue", v);
    if (f) q.set("filtre", f);
    const s = q.toString();
    return s ? `/dashboard/business?${s}` : "/dashboard/business";
  };

  return (
    <div>
      <h1 className="page-title">Demandes Business</h1>
      <p className="mb-4 text-sm text-gris">
        Demandes du formulaire de la page Business (BIZ-xxx), séparées des candidatures étudiantes.{" "}
        {newCount > 0 && <strong className="text-rouge">{newCount} nouvelle(s).</strong>}
      </p>

      <div className="-mx-1 mb-2 flex gap-2 overflow-x-auto px-1 pb-1">
        {(Object.keys(VIEWS) as View[]).map((v) => (
          <Link key={v} href={href(v, filter)} className={cn(v === view ? "chip-selected" : "chip", "whitespace-nowrap")}>
            {VIEWS[v]}
          </Link>
        ))}
      </div>
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <Link key={f} href={href(view, filter === f ? null : f)} className={cn(f === filter ? "chip-selected" : "chip", "whitespace-nowrap text-sm")}>
            {FILTERS[f]}
          </Link>
        ))}
      </div>

      {requests.length === 0 ? (
        <p className="card p-6 text-center text-gris">Aucune demande dans cette liste.</p>
      ) : (
        <ul className="space-y-3">
          {requests.map((r) => {
            const highlighted = searchParams.demande === r.code;
            const wa = waLink(r.whatsapp, `Bonjour ${firstNameOf(r.fullName)}, c'est Audy (Audy Consulting). Merci pour votre demande ${r.code}.`);
            const rows: [string, string][] = [
              ["Offre", lbl(OFFER_LABEL, r.offer)],
              ["Profil", lbl(PROFILE_LABEL, r.profile)],
              ["Budget", budgetLabel(r.budgetRange, r.currency as Currency)],
              ["Destination", lbl(DESTINATION_LABEL, r.destination)],
              ["Besoin d'un visa", lbl(NEEDS_VISA_LABEL, r.needsVisa)],
              ["Nationalité", r.nationality ?? ""],
              ["Cas du visa", lbl(VISA_CASE_LABEL, r.visaCase)],
              ["Dates", r.travelPeriod ? travelLabel(r.travelPeriod) : ""],
              ["Ville en Chine", lbl(CHINA_CITY_LABEL, r.chinaCity)],
              ["Niveau e-commerce", lbl(ECOM_LEVEL_LABEL, r.ecomLevel)],
              ["E-mail", r.email ?? ""],
              ["Provenance", r.source === "devis_pdf" ? "Devis PDF téléchargé" : (r.source ?? "")],
            ];
            return (
              <li key={r.id} id={r.code} className={cn("card p-4", highlighted && "ring-2 ring-rouge")}>
                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="break-words font-semibold">
                      <span className="tabular-nums text-rouge">{r.code}</span> · {r.fullName}
                    </p>
                    <p className="break-words text-sm text-gris">
                      <span className="tabular-nums">{r.whatsapp}</span> · {r.country}
                    </p>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", r.status === "new" ? "bg-rouge text-white" : "bg-fond")}>
                    {lbl(BIZ_STATUS_LABEL, r.status)}
                  </span>
                </div>
                <dl className="mb-3 grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                  {rows
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="inline text-gris">{k} : </dt>
                        <dd className={cn("inline break-words", k === "Offre" && "font-semibold")}>{v}</dd>
                      </div>
                    ))}
                  <div className="min-w-0 sm:col-span-2">
                    <dt className="inline text-gris">Produits ou projet : </dt>
                    <dd className="inline break-words">{r.products}</dd>
                  </div>
                </dl>
                <p className="mb-3 text-[13px] text-gris">Reçue le {date.format(r.createdAt)}</p>
                <BusinessRequestActions id={r.id} status={r.status} notes={r.notes ?? ""} waHref={wa} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
