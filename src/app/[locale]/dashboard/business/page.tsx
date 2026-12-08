import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { brand } from "@/brand";
import { waLink } from "@/lib/band-messages";
import { firstNameOf } from "@/lib/tracking-stages";
import { Link } from "@/i18n/navigation";
import { BusinessRequestActions } from "@/components/dashboard/business-request-actions";
import {
  BIZ_STATUS_LABEL,
  BUDGET_LABEL,
  FORMULA_LABEL,
  NEEDS_VISA_LABEL,
  RESALE_LABEL,
  travelLabel,
  type BizStatus,
  type Formula,
} from "@/lib/business/options";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Vues : en cours (ni terminée ni perdue), toutes, terminées, perdues. */
const VIEWS = { open: "En cours", all: "Toutes", done: "Terminées", lost: "Perdues" } as const;
type View = keyof typeof VIEWS;

const lbl = <T extends string>(map: Record<T, string>, v: string) => map[v as T] ?? v;

/** Rubrique Business : demandes BIZ-xxx du formulaire /business, séparées des candidatures étudiantes. */
export default async function BusinessRequestsPage({ searchParams }: { searchParams: { vue?: string; demande?: string } }) {
  if (!brand.features.business) notFound();
  const view: View = (searchParams.vue ?? "") in VIEWS ? (searchParams.vue as View) : "open";
  const where =
    view === "open" ? { status: { notIn: ["done", "lost"] } } : view === "all" ? {} : { status: view };

  const [requests, newCount] = await Promise.all([
    prisma.businessRequest.findMany({ where, orderBy: { createdAt: "desc" }, take: 300 }).catch((err) => {
      console.error("[business] lecture impossible :", err);
      return [];
    }),
    prisma.businessRequest.count({ where: { status: "new" } }).catch(() => 0),
  ]);
  const date = new Intl.DateTimeFormat("fr", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Douala" });

  return (
    <div>
      <h1 className="page-title">Demandes Business</h1>
      <p className="mb-4 text-sm text-gris">
        Demandes du formulaire de la page Business (BIZ-xxx) : consultation, Premium, recherche de produits, accompagnement sur place,
        achat clé en main, visa d&apos;affaires. {newCount > 0 && <strong className="text-rouge">{newCount} nouvelle(s).</strong>}
      </p>

      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {(Object.keys(VIEWS) as View[]).map((v) => (
          <Link
            key={v}
            href={v === "open" ? "/dashboard/business" : `/dashboard/business?vue=${v}`}
            className={cn(v === view ? "chip-selected" : "chip", "whitespace-nowrap")}
          >
            {VIEWS[v]}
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
            return (
              <li key={r.id} id={r.code} className={cn("card p-4", highlighted && "ring-2 ring-rouge")}>
                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="break-words font-semibold">
                      <span className="tabular-nums text-rouge">{r.code}</span> · {r.fullName}
                    </p>
                    <p className="break-words text-sm text-gris">
                      <span className="tabular-nums">{r.whatsapp}</span> · {r.country} · nationalité {r.nationality}
                    </p>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", r.status === "new" ? "bg-rouge text-white" : "bg-fond")}>
                    {lbl(BIZ_STATUS_LABEL, r.status as BizStatus)}
                  </span>
                </div>
                <dl className="mb-3 grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                  <div className="min-w-0"><dt className="inline text-gris">Formule : </dt><dd className="inline font-semibold">{lbl(FORMULA_LABEL, r.formula as Formula)}</dd></div>
                  <div className="min-w-0"><dt className="inline text-gris">Visa : </dt><dd className="inline">{lbl(NEEDS_VISA_LABEL, r.needsVisa)}</dd></div>
                  <div className="min-w-0"><dt className="inline text-gris">Budget : </dt><dd className="inline">{lbl(BUDGET_LABEL, r.budgetRange)}</dd></div>
                  <div className="min-w-0"><dt className="inline text-gris">Dates : </dt><dd className="inline">{travelLabel(r.travelPeriod)}</dd></div>
                  <div className="min-w-0"><dt className="inline text-gris">Revente : </dt><dd className="inline">{lbl(RESALE_LABEL, r.resaleMarket)}</dd></div>
                  <div className="min-w-0"><dt className="inline text-gris">Provenance : </dt><dd className="inline">{r.source ?? "—"}</dd></div>
                  <div className="min-w-0 sm:col-span-2"><dt className="inline text-gris">Produits : </dt><dd className="inline break-words">{r.products}</dd></div>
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
