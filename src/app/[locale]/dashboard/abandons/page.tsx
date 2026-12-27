import { getTranslations } from "next-intl/server";

import { prisma } from "@/lib/prisma";
import { brand } from "@/brand";
import { SITE_URL } from "@/lib/seo";
import { waLink } from "@/lib/band-messages";
import { firstNameOf } from "@/lib/tracking-stages";
import { DRAFT_RETENTION_DAYS } from "@/lib/retention";
import { formEventTotals } from "@/lib/form-counters-server";
import type { FormEvent } from "@/lib/form-counters";
import { AbandonActions, RefreshOnFocus } from "@/components/dashboard/abandon-actions";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ABANDON_AFTER_MS = 24 * 3_600_000;
const FUNNEL_DAYS = 30;
const STEP_KEYS = ["vous", "parcours", "projet", "validation"] as const;
const VIEWS = ["todo", "done"] as const;

/**
 * ODY-55 §4.16 : formulaires commencés (WhatsApp connu) et non envoyés depuis 24 h, avec un
 * message WhatsApp de relance pré-rempli et le lien pour reprendre là où le candidat s'est arrêté.
 * O5 : relances enregistrées (qui, quand), arrêts par étape et parcours du formulaire.
 */
export default async function AbandonsPage({ params, searchParams }: { params: { locale: string }; searchParams: { vue?: string } }) {
  const t = await getTranslations("dashboard.abandons");
  const ts = await getTranslations("intake.steps");
  const L = params.locale === "en" ? "en" : "fr";
  const view = searchParams.vue === "done" ? "done" : "todo";
  const abandoned = { candidateId: null, updatedAt: { lt: new Date(Date.now() - ABANDON_AFTER_MS) } };
  const onError = (err: unknown) => {
    console.error("[abandons] lecture impossible :", err);
    return [];
  };
  const [drafts, steps, totals, todo, done] = await Promise.all([
    prisma.intakeDraft
      .findMany({
        where: { ...abandoned, followedUpAt: view === "todo" ? null : { not: null } },
        orderBy: { updatedAt: "desc" },
        take: 200,
      })
      .catch(onError),
    prisma.intakeDraft.groupBy({ by: ["step"], where: abandoned, _count: true }).catch(onError),
    formEventTotals(FUNNEL_DAYS),
    prisma.intakeDraft.count({ where: { ...abandoned, followedUpAt: null } }).catch(() => 0),
    prisma.intakeDraft.count({ where: { ...abandoned, followedUpAt: { not: null } } }).catch(() => 0),
  ]);
  const date = new Intl.DateTimeFormat(L, { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Douala" });

  const funnel: FormEvent[] = ["open", ...(brand.features.strictIntake ? (["gate"] as const) : []), "step1", "step2", "step3", "sent", ...(brand.features.strictIntake ? (["short"] as const) : [])];
  const opened = totals.open ?? 0;
  // « step » enregistré = rang de l'étape à partir de 0 (1 = étape 2). Un brouillon existe dès que
  // l'étape 1 est terminée : la personne s'est arrêtée à l'étape 2, 3 ou 4.
  const byStep = [1, 2, 3].map((rank) => ({ step: rank + 1, count: steps.find((s) => s.step === rank)?._count ?? 0 }));

  return (
    <div>
      <RefreshOnFocus />
      <h1 className="page-title">{t("title")}</h1>
      <p className="mb-5 text-sm text-gris">{t("intro", { days: DRAFT_RETENTION_DAYS })}</p>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="section-title">{t("byStep.title")}</h2>
          <p className="mb-3 text-xs text-gris">{t("byStep.hint", { days: DRAFT_RETENTION_DAYS })}</p>
          <ul className="divide-y divide-bord text-sm">
            {byStep.map(({ step, count }) => (
              <li key={step} className="flex justify-between gap-3 py-2">
                <span>{t("byStep.step", { step, name: ts(`${STEP_KEYS[step - 1]!}.name`) })}</span>
                <b className="tabular-nums">{count}</b>
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="section-title">{t("funnel.title", { days: FUNNEL_DAYS })}</h2>
          <p className="mb-3 text-xs text-gris">{t("funnel.hint")}</p>
          {opened === 0 ? (
            <p className="py-4 text-sm text-gris">{t("funnel.empty")}</p>
          ) : (
            <ul className="divide-y divide-bord text-sm">
              {funnel.map((e) => (
                <li key={e} className="flex justify-between gap-3 py-2">
                  <span>{t(`funnel.${e}`)}</span>
                  <span className="tabular-nums">
                    <b>{totals[e] ?? 0}</b>
                    {e !== "open" && <span className="ml-2 text-gris">{Math.round(((totals[e] ?? 0) / opened) * 100)} %</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mb-4 flex gap-2">
        {VIEWS.map((v) => (
          <Link key={v} href={v === "todo" ? "/dashboard/abandons" : "/dashboard/abandons?vue=done"} className={cn(v === view ? "chip-selected" : "chip", "whitespace-nowrap")}>
            {t(`views.${v}`)} ({v === "todo" ? todo : done})
          </Link>
        ))}
      </div>

      {drafts.length === 0 ? (
        <p className="card p-6 text-center text-gris">{t("empty")}</p>
      ) : (
        <ul className="space-y-3">
          {drafts.map((d) => {
            const resume = `${SITE_URL}/${d.locale}/postuler?reprise=${d.id}`;
            const name = firstNameOf(d.fullName ?? "");
            const text =
              d.locale === "en"
                ? `Hello ${name}, you started your free analysis request with ${brand.name} but did not finish it. You can pick up where you left off here: ${resume}`
                : `Bonjour ${name}, vous avez commencé votre demande d'analyse gratuite chez ${brand.name} sans la terminer. Vous pouvez reprendre là où vous vous êtes arrêté(e) ici : ${resume}`;
            return (
              <li key={d.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-semibold">{d.fullName || "—"}</p>
                  <p className="text-sm text-gris">
                    <span className="tabular-nums">{d.whatsapp}</span> · {t("step", { step: d.step + 1 })} · {t("lastActivity", { date: date.format(d.updatedAt) })}
                  </p>
                  {d.followedUpAt && (
                    <p className="text-sm font-semibold text-ok">
                      {t("followed", { count: d.followUpCount, date: date.format(d.followedUpAt), name: d.followedUpBy || t("someone") })}
                    </p>
                  )}
                </div>
                <AbandonActions id={d.id} href={waLink(d.whatsapp, text)} followed={Boolean(d.followedUpAt)} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
