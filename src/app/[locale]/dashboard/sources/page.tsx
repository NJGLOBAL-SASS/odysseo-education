import { notFound } from "next/navigation";

import { brand } from "@/brand";
import { liveTexts } from "@/brand/audy/live-texts";
import { formatPrix } from "@/brand/price";
import { Link } from "@/i18n/navigation";
import { sourceSummaries, type Funnel } from "@/lib/live/server";

export const dynamic = "force-dynamic";

const DAY = 24 * 60 * 60 * 1000;
const PERIODS = { semaine: 7, mois: 30 } as const;
type Period = keyof typeof PERIODS;

/** ODY-51 §2.5 : « Sources » (semaine / mois) : live, bio, vidéo, WhatsApp, autre, avec la conversion. */
export default async function SourcesPage({ params, searchParams }: { params: { locale: string }; searchParams: { periode?: string } }) {
  if (!brand.features.liveTracking) notFound();
  const locale = params.locale === "en" ? "en" : "fr";
  const t = liveTexts(locale);
  const c = t.sourcesPage.columns;
  const period: Period = searchParams.periode === "mois" ? "mois" : "semaine";
  const { rows, total } = await sourceSummaries(new Date(Date.now() - PERIODS[period] * DAY));
  const pct = (f: Funnel) => (f.received > 0 ? `${Math.round((f.payments / f.received) * 100)} %` : "—");

  const cells = (f: Funnel) => (
    <>
      <td data-label={c.received} className="px-4 py-3 text-right font-semibold tabular-nums">
        <span>{f.received}</span>
      </td>
      <td data-label={c.sent} className="px-4 py-3 text-right tabular-nums">
        <span>{f.sent}</span>
      </td>
      <td data-label={c.oui} className="px-4 py-3 text-right tabular-nums">
        <span>{f.oui}</span>
      </td>
      <td data-label={c.payments} className="px-4 py-3 text-right tabular-nums">
        <span>{f.payments}</span>
      </td>
      <td data-label={c.conversion} className="px-4 py-3 text-right font-semibold tabular-nums">
        <span>{pct(f)}</span>
      </td>
      <td data-label={c.amount} className="px-4 py-3 text-right tabular-nums">
        <span>{f.amount > 0 ? formatPrix(f.amount, locale) : "—"}</span>
      </td>
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">{t.sourcesPage.title}</h1>
          <p className="mt-1 text-sm text-gris">{t.sourcesPage.intro}</p>
        </div>
        <nav className="flex gap-2" aria-label={t.sourcesPage.title}>
          {(Object.keys(PERIODS) as Period[]).map((p) => (
            <Link
              key={p}
              href={`/dashboard/sources?periode=${p}`}
              aria-current={p === period ? "page" : undefined}
              className={`inline-flex min-h-[40px] items-center rounded-full border px-3.5 text-sm font-semibold ${p === period ? "border-noir bg-noir text-white" : "border-bord bg-white text-noir"}`}
            >
              {p === "semaine" ? t.sourcesPage.week : t.sourcesPage.month}
            </Link>
          ))}
        </nav>
      </div>

      {total.received === 0 ? (
        <div className="card px-4 py-14 text-center">
          <p className="font-semibold">{t.sourcesPage.empty}</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-cards w-full min-w-[720px] text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">{c.source}</th>
                <th className="px-4 py-3 text-right">{c.received}</th>
                <th className="px-4 py-3 text-right">{c.sent}</th>
                <th className="px-4 py-3 text-right">{c.oui}</th>
                <th className="px-4 py-3 text-right">{c.payments}</th>
                <th className="px-4 py-3 text-right">{c.conversion}</th>
                <th className="px-4 py-3 text-right">{c.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bord">
              {rows.map(({ source, funnel }) => (
                <tr key={source} className={funnel.received === 0 ? "text-gris" : undefined}>
                  <td className="px-4 py-3 font-semibold">
                    <span>{t.sources[source]}</span>
                  </td>
                  {cells(funnel)}
                </tr>
              ))}
              <tr className="bg-fond">
                <td className="px-4 py-3 font-bold">
                  <span>{t.sourcesPage.total}</span>
                </td>
                {cells(total)}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-gris">{t.sourcesPage.conversionHelp}</p>
    </div>
  );
}
