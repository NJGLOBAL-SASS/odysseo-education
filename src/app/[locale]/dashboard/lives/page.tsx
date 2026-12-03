import { notFound } from "next/navigation";
import { Radio, Trophy } from "lucide-react";

import { brand } from "@/brand";
import { liveTexts } from "@/brand/audy/live-texts";
import { formatPrix } from "@/brand/price";
import { liveSummaries } from "@/lib/live/server";
import { durationLabel } from "@/lib/live/sources";
import { APP_TIME_ZONE } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * ODY-51 §2.5 : « Mes lives ». Par live : date, durée, dossiers reçus, rapports envoyés, OUI,
 * 1ers versements, montant encaissé ; classement des lives qui rapportent le plus.
 */
export default async function LivesPage({ params }: { params: { locale: string } }) {
  if (!brand.features.liveTracking) notFound();
  const locale = params.locale === "en" ? "en" : "fr";
  const t = liveTexts(locale);
  const c = t.lives.columns;
  const lives = await liveSummaries();
  const dateFmt = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: APP_TIME_ZONE });
  const ranking = lives.filter((l) => l.funnel.amount > 0).sort((a, b) => b.funnel.amount - a.funnel.amount).slice(0, 5);
  const name = (l: { title: string | null }) => l.title || t.lives.untitled;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">{t.lives.title}</h1>
        <p className="mt-1 text-sm text-gris">{t.lives.intro}</p>
      </div>

      {lives.length === 0 ? (
        <div className="card px-4 py-14 text-center">
          <Radio className="mx-auto mb-2 h-8 w-8 text-bord" aria-hidden="true" />
          <p className="font-semibold">{t.lives.empty}</p>
        </div>
      ) : (
        <>
          <section className="card p-5">
            <h2 className="section-title mb-3 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-rouge" aria-hidden="true" /> {t.lives.ranking}
            </h2>
            {ranking.length === 0 ? (
              <p className="text-sm text-gris">{t.lives.rankingEmpty}</p>
            ) : (
              <ol className="space-y-2">
                {ranking.map((l, i) => (
                  <li key={l.id} className="flex items-center gap-3 text-sm">
                    <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-fond font-bold tabular-nums">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <b className="break-words">{name(l)}</b> <span className="text-gris">· {dateFmt.format(l.startedAt)}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{formatPrix(l.funnel.amount, locale)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <div className="card overflow-x-auto">
            <table className="table-cards w-full min-w-[760px] text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-3">{c.live}</th>
                  <th className="px-4 py-3">{c.date}</th>
                  <th className="px-4 py-3">{c.duration}</th>
                  <th className="px-4 py-3 text-right">{c.received}</th>
                  <th className="px-4 py-3 text-right">{c.sent}</th>
                  <th className="px-4 py-3 text-right">{c.oui}</th>
                  <th className="px-4 py-3 text-right">{c.payments}</th>
                  <th className="px-4 py-3 text-right">{c.amount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bord">
                {lives.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-semibold">
                      <span>
                        {name(l)}
                        {l.ongoing && (
                          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-rouge px-2 py-0.5 text-[11px] font-bold text-white">
                            <Radio className="h-3 w-3" aria-hidden="true" /> {t.lives.ongoing}
                          </span>
                        )}
                      </span>
                    </td>
                    <td data-label={c.date} className="px-4 py-3 text-gris">
                      <span>{dateFmt.format(l.startedAt)}</span>
                    </td>
                    <td data-label={c.duration} className="px-4 py-3 tabular-nums">
                      <span>{durationLabel(l.startedAt.getTime(), l.endMs)}</span>
                    </td>
                    <td data-label={c.received} className="px-4 py-3 text-right font-semibold tabular-nums">
                      <span>{l.funnel.received}</span>
                    </td>
                    <td data-label={c.sent} className="px-4 py-3 text-right tabular-nums">
                      <span>{l.funnel.sent}</span>
                    </td>
                    <td data-label={c.oui} className="px-4 py-3 text-right tabular-nums">
                      <span>{l.funnel.oui}</span>
                    </td>
                    <td data-label={c.payments} className="px-4 py-3 text-right tabular-nums">
                      <span>{l.funnel.payments}</span>
                    </td>
                    <td data-label={c.amount} className="px-4 py-3 text-right font-semibold tabular-nums">
                      <span>{l.funnel.amount > 0 ? formatPrix(l.funnel.amount, locale) : "—"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
