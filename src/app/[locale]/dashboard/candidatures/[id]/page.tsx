import { PROGRAM_BY_LEVEL } from "@/lib/pricing/tarifs";
import { filledByLabel, mainContactLabel } from "@/lib/report/recipients";
import { claudeOffersNote } from "@/lib/report/offers-note";
import { reportLanguageLabel, reportLanguageOf } from "@/lib/report/language";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, MessageCircle, Link2, PenLine, Globe, Mail, Smartphone, BellRing, Paperclip, Send } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { Link } from "@/i18n/navigation";
import { bacSeriesLabel, budgetLabel, optionLabel } from "@/lib/intake-labels";
import { APP_TIME_ZONE } from "@/lib/utils";
import { StatusUpdater } from "@/components/dashboard/status-updater";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { InternalNotes } from "@/components/dashboard/internal-notes";
import { EmailComposerButton } from "@/components/dashboard/email-composer";
import { CandidateDocuments } from "@/components/dashboard/documents/candidate-documents";
import { getOffer, getReferenceOffer } from "@/lib/matching/catalogue";
import { matchingFor } from "@/lib/report/draft";
import { getInternalOffer } from "@/lib/matching/internes";
import type { StoredRecommendation } from "@/lib/matching/types";
import { TrackingEditor } from "@/components/dashboard/tracking-editor";
import { PortalAccess } from "@/components/dashboard/portal-access";
import { ChatThread } from "@/components/portal/chat-thread";
import { ALL_STAGES, firstNameOf, normalizeHistory } from "@/lib/tracking-stages";
import { BandBadge } from "@/components/dashboard/band-badge";
import { bandCMessage, waLink } from "@/lib/band-messages";
import { CopyProfileButton } from "@/components/dashboard/copy-profile-button";
import { MarkUnreadButton } from "@/components/dashboard/mark-unread-button";
import { markRead } from "@/lib/candidate-reads";
import { profileText } from "@/lib/profile-text";
import { AdmissionPanel } from "@/components/dashboard/admission-panel";
import { PaymentsPanel } from "@/components/dashboard/payments-panel";
import { DeleteCandidate } from "@/components/dashboard/delete-candidate";
import { ReportPanel } from "@/components/dashboard/report/report-panel";
import { listOffers } from "@/lib/matching/catalogue";
import { portalUrl } from "@/lib/portal/host";
import { retentionExpired } from "@/lib/admission/retention";
import { brand } from "@/brand";
import { ensureCatalogue } from "@/lib/matching/catalogue";

function Row({ label, value }: { label: string; value?: string | number | null }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex justify-between gap-4 border-b border-bord py-2.5 text-sm last:border-0">
      <dt className="text-gris">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <h2 className="section-title mb-2">{title}</h2>
      <dl>{children}</dl>
    </section>
  );
}

const CHANNEL_ICONS = { EMAIL: Mail, WHATSAPP: Smartphone, PUSH: BellRing, TELEGRAM: Send };
const LOG_STATUS = {
  SENT: "bg-wa-pale text-ok",
  SKIPPED: "bg-fond text-gris",
  FAILED: "bg-erreur-fond text-erreur",
  PENDING: "bg-[#FFF3D6] text-[#8A6200]",
};

type StoredAttachment = { name: string; size: number };

export default async function CandidateDetailPage({ params }: { params: { locale: string; id: string } }) {
  await ensureCatalogue();
  const [candidate, session, t] = await Promise.all([
    prisma.candidate.findUnique({
      where: { id: params.id },
      include: {
        partner: true,
        notificationLogs: { orderBy: { createdAt: "desc" } },
        pointsLedgerEntries: { orderBy: { createdAt: "desc" } },
        messages: { orderBy: { createdAt: "desc" }, include: { sentBy: { select: { name: true, email: true } } } },
        portalAccounts: {
          orderBy: { createdAt: "asc" },
          select: { id: true, role: true, name: true, email: true, activatedAt: true, lastLoginAt: true, disabledAt: true },
        },
      },
    }),
    auth(),
    getTranslations("dashboard.candidate"),
  ]);
  if (!candidate) notFound();

  const L = params.locale;
  const tReport = await getTranslations("dashboard.report");
  const r = (key: string) => t(`rows.${key}`);
  const dateTime = new Intl.DateTimeFormat(L, { dateStyle: "medium", timeStyle: "short", timeZone: APP_TIME_ZONE });
  const viaLink = Boolean(candidate.partner) && candidate.srcParam?.toUpperCase() === candidate.partner?.referralCode;
  // Alertes envoyées à l'équipe uniquement (les emails au candidat ont leur propre historique).
  const teamAlerts = candidate.notificationLogs.filter((log) => log.recipient !== candidate.email);
  // Offres proposées à l'envoi (PACK-02), avec la vraie université (fichier interne, serveur uniquement).
  // Suivi en ligne (PACK-08) : libellés pour l'équipe ; message WhatsApp à copier toujours en français.
  const [tStages, tStagesFr, tTrackFr] = await Promise.all([
    getTranslations({ locale: L, namespace: "suivi.stages" }),
    getTranslations({ locale: "fr", namespace: "suivi.stages" }),
    getTranslations({ locale: "fr", namespace: "dashboard.candidate.tracking" }),
  ]);
  const stageLabels = Object.fromEntries(ALL_STAGES.map((s) => [s, tStages(`${s}.label`)]));
  const copyMessages = Object.fromEntries(
    ALL_STAGES.map((s) => [
      s,
      tTrackFr("copyMessage", { name: firstNameOf(candidate.fullName), stage: tStagesFr(`${s}.label`) }),
    ]),
  );
  const dateOnly = new Intl.DateTimeFormat(L, { dateStyle: "medium", timeZone: APP_TIME_ZONE });
  const stageHistory = normalizeHistory(candidate.stageHistory, candidate.createdAt).map((h) => ({
    label: stageLabels[h.stage] ?? h.stage,
    date: dateOnly.format(new Date(h.date)),
  }));
  // ODY-56 · Bloc 5 : ouvrir la fiche = lu (Audy, pour ce membre).
  if (brand.features.unreadPerMember && session?.user?.id) await markRead(session.user.id, candidate.id);
  const recommendations = (Array.isArray(candidate.recommendations) ? candidate.recommendations : []) as unknown as StoredRecommendation[];
  // ODY-56 · Bloc 1 : offres d'une autre rentrée, nettement meilleures (calculées à l'affichage).
  // Aussi quand aucune offre n'existe pour la rentrée demandée : c'est là qu'elles servent le plus.
  const matching = candidate.matchingVersion || recommendations.length ? matchingFor(candidate) : null;
  const alternative = matching?.alternative;
  const indicative = matching?.indicative;
  const recoRow = (reco: StoredRecommendation, other: boolean, example = false) => {
    const offer = example ? getReferenceOffer(reco.ref) : getOffer(reco.ref);
    const internal = getInternalOffer(reco.ref);
    return (
      <li key={reco.ref} className="py-2.5 text-sm">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-mono text-xs font-bold">{reco.ref}</span>
          <span className="rounded-full bg-fond px-2 py-0.5 text-xs font-semibold">{t(`recommendations.roles.${reco.role}`)}</span>
          {example && <span className="rounded-full bg-rouge/10 px-2 py-0.5 text-xs font-semibold text-rouge">{t("recommendations.example")}</span>}
          {other && <span className="rounded-full bg-rouge/10 px-2 py-0.5 text-xs font-semibold text-rouge">{t("recommendations.otherIntake")}</span>}
          <b className="min-w-0 break-words">{internal?.universite ?? "—"}</b>
        </div>
        <p className="mt-0.5 text-xs text-gris">
          {[
            offer?.lieu_affiche,
            offer && !example && (offer.date_limite ? t("recommendations.deadline", { date: offer.date_limite.split("-").reverse().join("/") }) : t("recommendations.deadlineTbc")),
            internal?.partenaire && `${t("recommendations.partner")} : ${internal.partenaire}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {internal?.note_interne && <p className="mt-1 text-xs text-gris">{internal.note_interne}</p>}
      </li>
    );
  };
  // PACK-10 : rapport et checklist. Offres du catalogue avec la vraie université (équipe seulement).
  const offerOptions = listOffers().map((o) => ({
    ref: o.ref,
    label: `${o.ref} · ${o.lieu_affiche} · ${({ phd: "PhD", master: "Master", langue: "Langue", bachelor: "Licence", mbbs: "Médecine", preparatoire: "Préparatoire" } as Record<string, string>)[o.cycle] ?? o.cycle}${getInternalOffer(o.ref) ? ` — ${getInternalOffer(o.ref)!.universite}` : ""}${o.publiable ? "" : " (à vérifier)"}`,
  }));
  const waAdmission = (await getTranslations({ locale: "fr", namespace: "dashboard.candidate.admission" })).raw("wa") as Record<
    "report" | "payment" | "redo" | "prepared" | "reminder",
    string
  >;

  return (
    <div>
      <Link
        href="/dashboard/candidatures"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gris hover:text-noir"
      >
        <ArrowLeft className="h-4 w-4" /> {t("back")}
      </Link>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="page-eyebrow font-mono !normal-case !tracking-normal">{candidate.code}</p>
          <h1 className="page-title break-words">{candidate.fullName}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gris">
            <StatusBadge status={candidate.status} locale={L} />
            {candidate.seriousnessBand && (
              <span className="flex items-center gap-1">
                <BandBadge band={candidate.seriousnessBand} score={candidate.seriousnessScore} />
                {candidate.seriousnessScore != null && <span>{t("score", { score: candidate.seriousnessScore })}</span>}
              </span>
            )}
            {candidate.seriousnessBand === "C" && (
              <a
                href={waLink(candidate.whatsapp, bandCMessage(firstNameOf(candidate.fullName), candidate.code, candidate.locale))}
                target="_blank"
                rel="noreferrer"
                className="btn-sm-ghost"
              >
                {t("bandC")}
              </a>
            )}
            <span>
              {candidate.country}, {candidate.city} · {t("receivedOn", { date: dateTime.format(candidate.createdAt) })}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`https://wa.me/${candidate.whatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sm bg-wa text-white hover:bg-wa-fonce"
          >
            <MessageCircle className="h-4 w-4" /> {t("whatsapp")}
          </a>
          <CopyProfileButton text={[profileText(candidate, new Date(), { alternative, indicative }), ...claudeOffersNote(reportLanguageOf(candidate))].join("\n")} label={t("copyProfile")} done={t("copiedProfile")} />
          {brand.features.unreadPerMember && <MarkUnreadButton candidateId={candidate.id} />}
          {brand.features.emails && (
            <EmailComposerButton
              candidate={{ id: candidate.id, email: candidate.email, code: candidate.code, fullName: candidate.fullName }}
              senderEmail={session?.user?.email ?? ""}
            />
          )}
          <StatusUpdater candidateId={candidate.id} currentStatus={candidate.status} locale={L} />
        </div>
      </div>

      {/* grid-cols-1 = minmax(0, 1fr) : un texte qui ne se coupe pas (ex. alertes) n'élargit plus la page sur téléphone. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="grid min-w-0 grid-cols-1 content-start gap-6 md:grid-cols-2 lg:col-span-2">
          <Section title={t("sections.you")}>
            <Row label={r("whatsapp")} value={candidate.whatsapp} />
            <Row label={r("email")} value={candidate.email ?? r("notProvided")} />
            <Row label={r("birthDate")} value={new Intl.DateTimeFormat(L, { timeZone: "UTC" }).format(candidate.dateOfBirth)} />
            <Row label={r("age")} value={candidate.age != null ? t("rows.ageValue", { age: candidate.age }) : null} />
            <Row label={r("country")} value={candidate.country} />
            <Row label={r("city")} value={candidate.city} />
            <Row label={r("filledBy")} value={filledByLabel(candidate, L)} />
            <Row label={r("managedBy")} value={optionLabel("managedBy", candidate.managedBy, L)} />
            <Row label={r("reportRecipients")} value={mainContactLabel(candidate, L)} />
            <Row label={r("reportLanguage")} value={reportLanguageLabel(candidate, L)} />
            <Row label={r("guardian")} value={candidate.guardianName} />
            <Row label={r("guardianLink")} value={optionLabel("guardianLink", candidate.guardianLink, L)} />
            <Row label={r("guardianWhatsapp")} value={candidate.guardianWhatsapp} />
          </Section>

          <Section title={t("sections.background")}>
            <Row label={r("situation")} value={optionLabel("currentSituation", candidate.currentSituation, L)} />
            <Row label={r("degree")} value={candidate.highestDegree} />
            <Row label={r("currentDegree")} value={candidate.currentDegree === "none" ? "—" : candidate.currentDegree} />
            <Row label={r("bacSeries")} value={bacSeriesLabel(candidate.bacSeries, candidate.bacSeriesDetail, L) || null} />
            <Row label={r("degreeYear")} value={candidate.degreeYear} />
            <Row label={r("degreeField")} value={candidate.degreeField} />
            <Row label={r("average")} value={candidate.degreeAverage} />
            <Row label={r("averagePct")} value={candidate.averagePct != null ? `${candidate.averagePct} / 100` : null} />
            <Row
              label={r("originalDiplomas")}
              value={candidate.originalDiplomas == null ? null : optionLabel("originalDiplomas", candidate.originalDiplomas ? "yes" : "notYet", L)}
            />
          </Section>

          <Section title={t("sections.project")}>
            <Row label={r("level")} value={optionLabel("targetLevel", candidate.targetLevel, L)} />
            <Row label={r("field")} value={candidate.fieldOfStudy} />
            <Row label={r("passport")} value={optionLabel("passportStatus", candidate.passportStatus, L)} />
            <Row label={r("passportNumber")} value={candidate.passportNumber} />
            <Row
              label={r("passportExpiry")}
              value={candidate.passportExpiry ? new Intl.DateTimeFormat(L, { timeZone: "UTC" }).format(candidate.passportExpiry) : null}
            />
            <Row label={r("englishCertificate")} value={optionLabel("englishCertificate", candidate.englishCertificate, L)} />
            <Row label={r("englishScore")} value={candidate.englishScore} />
            <Row label={r("english")} value={optionLabel("englishLevel", candidate.englishLevel, L)} />
            <Row label={r("hsk")} value={candidate.hskLevel != null ? optionLabel("hskLevel", String(candidate.hskLevel), L) : null} />
            <Row label={r("bankStatement")} value={optionLabel("bankStatement", candidate.bankStatement, L)} />
            <Row label={r("funding")} value={budgetLabel(candidate, L)} />
            <Row label={r("intake")} value={optionLabel("targetIntake", candidate.targetIntake, L)} />
            <Row label={r("readiness")} value={optionLabel("startReadiness", candidate.startReadiness, L)} />
            <Row label={r("payer")} value={optionLabel("payer", candidate.payer, L)} />
            <Row label={r("priceAck")} value={candidate.priceAcknowledged ? r("priceAckYes") : null} />
            {(candidate.transcriptsUrl || candidate.passportScanUrl) && (
              <div className="flex justify-between gap-4 border-b border-bord py-2.5 text-sm last:border-0">
                <dt className="text-gris">{r("files")}</dt>
                <dd className="flex gap-3 text-right font-semibold">
                  {candidate.transcriptsUrl && (
                    <a href={`/api/candidatures/${candidate.id}/form-files/transcripts`} target="_blank" rel="noreferrer" className="underline">
                      {r("transcripts")}
                    </a>
                  )}
                  {candidate.passportScanUrl && (
                    <a href={`/api/candidatures/${candidate.id}/form-files/passport`} target="_blank" rel="noreferrer" className="underline">
                      {r("passportScan")}
                    </a>
                  )}
                </dd>
              </div>
            )}
          </Section>

          {/* ODY-15 : rapport d'admissibilité envoyé, relances et historique, sous le profil. */}
          <section id="rapport" className="card scroll-mt-4 p-4 sm:p-5 md:col-span-2">
            <h2 className="section-title mb-1">{tReport("title")}</h2>
            <p className="mb-4 text-xs text-gris">{tReport("intro")}</p>
            <ReportPanel candidateId={candidate.id} code={candidate.code} firstName={firstNameOf(candidate.fullName)} />
          </section>

          {candidate.matchingVersion && (
            <section className="card p-5 md:col-span-2">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="section-title">{t("sections.recommendations")}</h2>
                <span className="text-xs text-gris">{t("recommendations.version", { version: candidate.matchingVersion })}</span>
              </div>
              {recommendations.length === 0 ? (
                <p className="text-sm text-gris">
                  {["master", "doctorat"].includes(candidate.targetLevel) ? t("recommendations.none") : t("recommendations.noneLevel")}
                </p>
              ) : (
                <ol className="divide-y divide-bord">{recommendations.map((reco) => recoRow(reco, false))}</ol>
              )}
              {alternative && (
                <div className="mt-4 rounded-[10px] border border-bord bg-fond p-3">
                  <p className="text-sm font-bold">{alternative.title}</p>
                  <p className="mt-0.5 text-xs text-gris">{alternative.text}</p>
                  <ol className="mt-1 divide-y divide-bord">{alternative.stored.map((reco) => recoRow(reco, true))}</ol>
                </div>
              )}
              {indicative && (
                <div className="mt-4 rounded-[10px] border border-dashed border-rouge bg-fond p-3">
                  <p className="text-sm font-bold">{indicative.title}</p>
                  <p className="mt-0.5 text-xs text-gris">{indicative.text}</p>
                  <ol className="mt-1 divide-y divide-bord">{indicative.stored.map((reco) => recoRow(reco, false, true))}</ol>
                </div>
              )}
            </section>
          )}

          <Section title={t("sections.origin")}>
            {candidate.partner ? (
              <div className="mb-2 flex items-start gap-3 rounded-[10px] bg-fond p-3">
                {viaLink ? <Link2 className="mt-0.5 h-4 w-4 text-rouge" /> : <PenLine className="mt-0.5 h-4 w-4 text-gris" />}
                <div className="text-sm">
                  <p className="font-semibold">{candidate.partner.fullName}</p>
                  <p className="text-xs text-gris">
                    <span className="font-mono">{candidate.partner.referralCode}</span> · {viaLink ? t("viaLink") : t("viaCode")}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mb-2 flex items-center gap-3 rounded-[10px] bg-fond p-3 text-sm">
                <Globe className="h-4 w-4 text-gris" /> {t("directArrival")}
              </div>
            )}
            {brand.features.partners && <Row label={r("typedCode")} value={!viaLink ? candidate.referredByPartnerDeclared : null} />}
            <Row label={r("discovery")} value={optionLabel("discoverySource", candidate.discoverySource, L)} />
            <Row label={r("offerRef")} value={candidate.offerRef} />
            <Row label={r("utmSource")} value={candidate.utmSource} />
            <Row label={r("utmMedium")} value={candidate.utmMedium} />
            <Row label={r("utmCampaign")} value={candidate.utmCampaign} />
            <Row label={r("utmContent")} value={candidate.utmContent} />
            <Row label={r("fbclid")} value={candidate.fbclid ? r("yes") : null} />
            <Row label={r("landingPage")} value={candidate.landingPage} />
            <Row label={r("firstVisit")} value={candidate.firstVisitAt ? dateTime.format(candidate.firstVisitAt) : null} />
            <Row label={r("marketingConsent")} value={candidate.marketingConsent ? r("yes") : r("no")} />
            <Row
              label={r("formLanguage")}
              value={candidate.locale === "en" ? (L === "en" ? "English" : "Anglais") : L === "en" ? "French" : "Français"}
            />
            <Row
              label={r("duration")}
              value={
                candidate.submissionDurationSec
                  ? t("rows.durationValue", {
                      min: Math.floor(candidate.submissionDurationSec / 60),
                      sec: candidate.submissionDurationSec % 60,
                    })
                  : null
              }
            />
          </Section>

          <section className="card p-5">
            <h2 className="section-title mb-1">{t("admission.title")}</h2>
            <p className="mb-4 text-xs text-gris">{t("admission.intro")}</p>
            <AdmissionPanel
              candidateId={candidate.id}
              code={candidate.code}
              fullName={candidate.fullName}
              firstName={firstNameOf(candidate.fullName)}
              hasSpace={candidate.portalAccounts.some((a) => a.role === "STUDENT" && !a.disabledAt)}
              offerOptions={offerOptions}
              defaultOffers={recommendations.map((x) => ({ ref: x.ref, role: x.role }))}
              defaultProgram={PROGRAM_BY_LEVEL[candidate.targetLevel] ?? "master"}
              portalLink={portalUrl("/").replace(/\/+$/, "")}
              advisorName={firstNameOf(session?.user?.name ?? "") || "L'équipe"}
              wa={waAdmission}
              purgeEligible={retentionExpired(candidate)}
              isAdmin={session?.user?.role === "ADMIN"}
            />
          </section>

          <section className="card p-5">
            <h2 className="section-title mb-1">{t("payments.title")}</h2>
            <p className="mb-4 text-xs text-gris">{t("payments.intro")}</p>
            <PaymentsPanel
              candidateId={candidate.id}
              code={candidate.code}
              whatsapp={candidate.whatsapp}
              firstName={firstNameOf(candidate.fullName)}
              spaceUrl={portalUrl("/fr/espace")}
            />
          </section>

          <CandidateDocuments
            candidateId={candidate.id}
            currentUser={{ id: session?.user?.id ?? "", role: session?.user?.role ?? "STAFF" }}
          />

          {session?.user?.role === "ADMIN" && <DeleteCandidate candidateId={candidate.id} code={candidate.code} />}
        </div>

        <div className="min-w-0 space-y-6">
          <section className="card p-5">
            <h2 className="section-title mb-1">{t("portal.title")}</h2>
            <PortalAccess
              candidateId={candidate.id}
              accounts={candidate.portalAccounts.map((a) => ({
                ...a,
                activatedAt: a.activatedAt?.toISOString() ?? null,
                lastLoginAt: a.lastLoginAt?.toISOString() ?? null,
                disabledAt: a.disabledAt?.toISOString() ?? null,
              }))}
              prefill={{
                studentName: candidate.fullName,
                studentEmail: candidate.email ?? "",
                parentName: candidate.guardianName ?? "",
                locale: candidate.locale === "en" ? "en" : "fr",
              }}
            />
          </section>

          <section className="card flex max-h-[560px] flex-col p-5">
            <h2 className="section-title mb-1">{t("portalMessages.title")}</h2>
            <p className="mb-3 text-xs text-gris">{t("portalMessages.intro")}</p>
            {candidate.portalAccounts.length === 0 ? (
              <p className="text-sm text-gris">{t("portalMessages.noSpace")}</p>
            ) : (
              <ChatThread
                url={`/api/candidatures/${candidate.id}/portal-messages`}
                side="team"
                className="min-h-0 flex-1"
                labels={{
                  empty: t("portalMessages.empty"),
                  placeholder: t("portalMessages.placeholder"),
                  send: t("portalMessages.send"),
                  failed: t("portalMessages.failed"),
                  you: brand.shortName,
                  read: t("portalMessages.read"),
                }}
              />
            )}
          </section>

          <section className="card p-5">
            <h2 className="section-title mb-3">{t("tracking.title")}</h2>
            <TrackingEditor
              candidateId={candidate.id}
              initialStage={candidate.stage}
              initialNote={candidate.publicNote ?? ""}
              history={stageHistory}
              stageLabels={stageLabels}
              copyMessages={copyMessages}
            />
          </section>

          <section className="card p-5">
            <h2 className="section-title mb-1">{t("notes")}</h2>
            <p className="mb-3 text-xs text-gris">{t("notesHint")}</p>
            <InternalNotes candidateId={candidate.id} initial={candidate.internalNotes ?? ""} />
          </section>

          <section className="card p-5">
            <h2 className="section-title mb-3">{t("messages")}</h2>
            {candidate.messages.length === 0 ? (
              <p className="text-sm text-gris">{t("noMessages")}</p>
            ) : (
              <ul className="divide-y divide-bord">
                {candidate.messages.map((m) => {
                  const files = (m.attachments as StoredAttachment[] | null) ?? [];
                  return (
                    <li key={m.id} className="py-3 first:pt-0 last:pb-0">
                      <details>
                        <summary className="flex cursor-pointer list-none items-start gap-3">
                          <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-gris" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{m.subject}</span>
                            <span className="block text-xs text-gris">
                              {dateTime.format(m.createdAt)}
                              {m.sentBy && ` · ${t("sentBy", { name: m.sentBy.name || m.sentBy.email })}`}
                              {files.length > 0 && (
                                <>
                                  {" · "}
                                  <Paperclip className="mb-0.5 inline h-3 w-3" /> {t("attachmentsCount", { count: files.length })}
                                </>
                              )}
                            </span>
                          </span>
                          {m.status !== "SENT" && (
                            <span
                              className="rounded-full bg-erreur-fond px-2 py-0.5 text-[11px] font-semibold text-erreur"
                              title={m.error ?? undefined}
                            >
                              {t("messageFailed")}
                            </span>
                          )}
                        </summary>
                        {/* HTML nettoyé à l'enregistrement (liste blanche, voir lib/html-sanitize). */}
                        <div
                          className="rich-content mt-3 overflow-x-auto break-words rounded-[10px] bg-fond p-3.5 text-sm leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: m.html }}
                        />
                        {files.length > 0 && (
                          <ul className="mt-2 flex flex-wrap gap-1.5">
                            {files.map((f, i) => (
                              <li key={i} className="rounded-md border border-bord px-2 py-0.5 text-xs text-gris">
                                {f.name}
                              </li>
                            ))}
                          </ul>
                        )}
                      </details>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {candidate.pointsLedgerEntries.length > 0 && (
            <section className="card p-5">
              <h2 className="section-title mb-3">{t("points")}</h2>
              <ul className="space-y-2 text-sm">
                {candidate.pointsLedgerEntries.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3">
                    <span>
                      {t(`pointsReasons.${e.reason}`)}
                      {e.note && <span className="block text-xs text-gris">{e.note}</span>}
                      <span className="block text-xs text-gris">{dateTime.format(e.createdAt)}</span>
                    </span>
                    <span className={`font-bold tabular-nums ${e.points > 0 ? "text-ok" : "text-erreur"}`}>
                      {e.points > 0 ? `+${e.points}` : `−${Math.abs(e.points)}`}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="card p-5">
            <h2 className="section-title mb-3">{t("alerts")}</h2>
            {teamAlerts.length === 0 ? (
              <p className="text-sm text-gris">{t("noAlerts")}</p>
            ) : (
              <ul className="space-y-2.5">
                {teamAlerts.map((log) => {
                  const Icon = CHANNEL_ICONS[log.channel];
                  return (
                    <li key={log.id} className="flex items-start gap-2.5 text-sm" title={log.error ?? undefined}>
                      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-gris" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{log.recipient}</span>
                        {log.error && <span className="block truncate text-xs text-gris">{log.error}</span>}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${LOG_STATUS[log.status]}`}>
                        {t(`logStatus.${log.status}`)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
