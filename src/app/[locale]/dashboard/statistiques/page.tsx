import { getTranslations } from "next-intl/server";

import { liveTexts } from "@/brand/live-texts";
import { BRAND_SOURCES, sourceOfCandidate } from "@/lib/live/sources";
import { prisma } from "@/lib/prisma";
import { BANDS } from "@/lib/scoring";
import { BandBadge } from "@/components/dashboard/band-badge";

export const dynamic = "force-dynamic";

type Group = { total: number; paid: number };

/**
 * ODY-55 §3.14 : taux de conversion par tranche de sérieux (A, B, C) et par source.
 * « Payé » = au moins un versement confirmé par l'équipe.
 */
export default async function StatsPage({ params }: { params: { locale: string } }) {
  const sourceLabels = liveTexts(params.locale).sources;
  const t = await getTranslations("dashboard.stats");
  const rows = await prisma.candidate
    .findMany({
      select: { seriousnessBand: true, source: true, partnerId: true, payments: { where: { status: "confirme" }, select: { id: true }, take: 1 } },
    })
    .catch((err) => {
      console.error("[statistiques] lecture impossible :", err);
      return [];
    });

  const empty = (): Group => ({ total: 0, paid: 0 });
  const byBand: Record<string, Group> = { A: empty(), B: empty(), C: empty(), none: empty() };
  const bySource: Record<string, Record<string, Group>> = Object.fromEntries(
    BRAND_SOURCES.map((s) => [s, { A: empty(), B: empty(), C: empty(), none: empty() }]),
  );
  for (const r of rows) {
    const band = r.seriousnessBand && byBand[r.seriousnessBand] ? r.seriousnessBand : "none";
    const src = sourceOfCandidate(r);
    const paid = r.payments.length > 0 ? 1 : 0;
    for (const g of [byBand[band]!, bySource[src]![band]!]) {
      g.total++;
      g.paid += paid;
    }
  }
  const pct = (g: Group) => (g.total ? `${Math.round((g.paid / g.total) * 100)} %` : "—");
  const cols = [...BANDS, "none"] as const;

  return (
    <div>
      <h1 className="page-title">{t("title")}</h1>
      <p className="mb-5 text-sm text-gris">{t("intro")}</p>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cols.map((b) => (
          <div key={b} className="card p-4">
            <p className="flex items-center text-sm font-semibold text-gris">
              {b === "none" ? t("noBand") : <>{t("band")} <BandBadge band={b} /></>}
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">{byBand[b]!.total}</p>
            <p className="text-sm text-gris">{t("paid", { count: byBand[b]!.paid, pct: pct(byBand[b]!) })}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3 text-left">{t("source")}</th>
              {cols.map((b) => (
                <th key={b} className="px-4 py-3 text-right">
                  {b === "none" ? t("noBand") : `${t("band")} ${b}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-bord">
            {BRAND_SOURCES.map((s) => (
              <tr key={s}>
                <td className="px-4 py-3 font-semibold">{sourceLabels[s]}</td>
                {cols.map((b) => {
                  const g = bySource[s]![b]!;
                  return (
                    <td key={b} className="px-4 py-3 text-right tabular-nums">
                      {g.total ? `${g.paid}/${g.total} · ${pct(g)}` : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-gris">{t("note")}</p>
    </div>
  );
}
