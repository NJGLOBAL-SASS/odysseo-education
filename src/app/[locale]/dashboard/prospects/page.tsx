import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link2 } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { brand } from "@/brand";
import { SITE_URL } from "@/lib/seo";
import { waLink } from "@/lib/band-messages";
import { firstNameOf } from "@/lib/tracking-stages";
import { Link } from "@/i18n/navigation";
import { ProspectActions } from "@/components/dashboard/prospect-actions";
import { prospectFirstMessage, prospectFollowUpMessage, prospectFormMessage } from "@/lib/prospect-messages";
import type { ProspectReason } from "@/lib/strict-intake";
import { prospectsWithFile, type SentFile } from "@/lib/prospects-server";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const VIEWS = ["due", "all", "ready", "received", "archived"] as const;
type View = (typeof VIEWS)[number];

/**
 * ODY-58 : « réponses courtes » du formulaire (pas de passeport valide, ou « je me renseigne »).
 * Aucun rapport : un message WhatsApp préparé, une relance à date, puis le formulaire complet.
 */
export default async function ProspectsPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { vue?: string };
}) {
  if (!brand.features.strictIntake) notFound();
  const t = await getTranslations("dashboard.prospects");
  const L = params.locale === "en" ? "en" : "fr";
  const view: View = (VIEWS as readonly string[]).includes(searchParams.vue ?? "") ? (searchParams.vue as View) : "due";
  const now = new Date();

  // Dossier complet déjà reçu : la personne quitte « À contacter » et « Formulaire envoyé ».
  const files = await prospectsWithFile().catch((err) => {
    console.error("[prospects] dossiers reçus illisibles :", err);
    return new Map<string, SentFile>();
  });
  const sent = [...files.keys()];
  const dueWhere = { id: { notIn: sent }, OR: [{ status: "new" }, { status: "contacted", followUpAt: { lte: now } }] };
  const where =
    view === "due"
      ? dueWhere
      : view === "all"
        ? { status: { not: "archived" } }
        : view === "received"
          ? { id: { in: sent }, status: { not: "archived" } }
          : view === "ready"
            ? { id: { notIn: sent }, status: "ready" }
            : { status: "archived" };
  const [prospects, dueCount] = await Promise.all([
    prisma.prospect.findMany({ where, include: { partner: { select: { fullName: true, referralCode: true } } }, orderBy: view === "due" ? { followUpAt: "asc" } : { createdAt: "desc" }, take: 300 }).catch((err) => {
      console.error("[prospects] lecture impossible :", err);
      return [];
    }),
    prisma.prospect.count({ where: dueWhere }).catch(() => 0),
  ]);
  const date = new Intl.DateTimeFormat(L, { dateStyle: "medium", timeZone: "Africa/Douala" });

  return (
    <div>
      <h1 className="page-title">{t("title")}</h1>
      <p className="mb-4 text-sm text-gris">{t("intro")}</p>

      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {VIEWS.map((v) => (
          <Link
            key={v}
            href={v === "due" ? "/dashboard/prospects" : `/dashboard/prospects?vue=${v}`}
            className={cn(v === view ? "chip-selected" : "chip", "whitespace-nowrap")}
          >
            {t(`views.${v}`)}
            {v === "due" && dueCount > 0 ? ` (${dueCount})` : ""}
          </Link>
        ))}
      </div>

      {prospects.length === 0 ? (
        <p className="card p-6 text-center text-gris">{t("empty")}</p>
      ) : (
        <ul className="space-y-3">
          {prospects.map((p) => {
            const name = firstNameOf(p.fullName);
            const reason = p.reason as ProspectReason;
            const pl = p.locale === "en" ? "en" : "fr";
            const text = p.status === "new" ? prospectFirstMessage(name, reason, pl) : prospectFollowUpMessage(name, reason, pl);
            const formUrl = `${SITE_URL}/${pl}/postuler`;
            const file = files.get(p.id);
            const due = p.status === "new" || (p.status === "contacted" && p.followUpAt <= now);
            return (
              <li key={p.id} className="card p-4">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="break-words font-semibold">{p.fullName}</p>
                    <p className="break-words text-sm text-gris">
                      <span className="tabular-nums">{p.whatsapp}</span>
                      {p.country ? ` · ${p.country}` : ""}
                      {p.targetLevel || p.field ? ` · ${[p.targetLevel, p.field].filter(Boolean).join(" · ")}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-fond px-2.5 py-1 text-xs font-semibold">{t(`reasons.${reason}`)}</span>
                </div>
                <p className="mb-3 text-[13px] text-gris">
                  {t("received", { date: date.format(p.createdAt) })}
                  {p.contactCount > 0 && ` · ${t("contacted", { count: p.contactCount, date: date.format(p.contactedAt ?? p.updatedAt) })}`}
                  {!file && p.status === "contacted" && (
                    <span className={due ? "font-semibold text-rouge" : ""}> · {t(due ? "followUpDue" : "followUpOn", { date: date.format(p.followUpAt) })}</span>
                  )}
                  {!file && p.status === "ready" && <span className="font-semibold text-ok"> · {t("formSent")}</span>}
                </p>
                {brand.features.partners && p.partner && (
                  <p className="mb-3 flex w-fit items-center gap-1.5 rounded-full bg-fond px-2.5 py-1 text-xs font-semibold">
                    <Link2 className="h-3 w-3 text-rouge" aria-hidden="true" />
                    {t("partner", { name: p.partner.fullName, code: p.partner.referralCode })}
                  </p>
                )}
                {file ? (
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-semibold text-ok">{t("fileReceived")}</span>
                    <Link href={`/dashboard/candidatures/${file.candidateId}`} className="inline-flex min-h-[44px] items-center font-semibold underline">
                      {t("openFile", { code: file.code })}
                    </Link>
                  </p>
                ) : (
                  <ProspectActions
                    id={p.id}
                    status={p.status}
                    messageHref={waLink(p.whatsapp, text)}
                    formHref={waLink(p.whatsapp, prospectFormMessage(name, formUrl, pl))}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
