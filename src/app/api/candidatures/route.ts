import { NextRequest, NextResponse } from "next/server";
import { reportRecipientsFor } from "@/lib/report/recipients";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { seriousnessScore } from "@/lib/scoring";
import { auth } from "@/lib/auth";
import { intakeSchema, normalizePhone, ageFrom } from "@/lib/validations/intake";
import { nextCandidateCode } from "@/lib/candidate-code";
import { unreadIds } from "@/lib/candidate-reads";
import { findPartnerByCode, awardPoints, logBlockedAttribution, POINTS_RULES } from "@/lib/points";
import { notifyNewCandidate } from "@/lib/notifications";
import { prepareDraftReport, newCandidateTelegram } from "@/lib/report/draft";
import { listInclude, summarize } from "@/lib/report/server";
import { appendCandidateRow } from "@/lib/google-sheets";
import { REFERRAL_COOKIE } from "@/lib/referral";
import { looksLikeOfferRef } from "@/lib/attribution";
import {
  DEGREE_FIELD_REQUIRED_INDEXES,
  budgetFcfaMax,
  degreeRank,
  fundingPlanFromBudget,
  averageDisplay,
  averageToPct,
  bankStatementUsdMax,
  hskToInt,
  isScoredCertificate,
  normalizePassportNumber,
  parseDecimal,
  parseIsoDate,
} from "@/lib/qualification";
import { en, fr } from "@/i18n/branded-messages";
import { isMetaCapiConfigured, sendMetaLeadEvent } from "@/lib/meta-capi";
import { catalogueLabel, getOffer, recommendForCandidate } from "@/lib/matching/catalogue";
import { brand } from "@/brand";
import { DISCOVERY_OPTIONS, SOURCE_COOKIE, parseSourceParam } from "@/lib/live/sources";
import { attachableLiveId } from "@/lib/live/server";
import { ensureCatalogue } from "@/lib/matching/catalogue";
import { countFormEvent } from "@/lib/form-counters-server";
import { strictIntakeIssues } from "@/lib/strict-intake";

export async function POST(req: NextRequest) {
  await ensureCatalogue();
  const raw = await req.json();

  // Détection anti-robot : honeypot rempli ou soumission trop rapide.
  const isBot = Boolean(raw.siteWeb) || (raw.submissionDurationSec ?? 99) < 5;

  const parsed = intakeSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const d = parsed.data;

  // Filière obligatoire pour une Licence ou un Master (libellés FR ou EN, même ordre).
  if (DEGREE_FIELD_REQUIRED_INDEXES.includes(degreeRank(d.highestDegree)) && !d.degreeField?.trim()) {
    return NextResponse.json(
      { error: "Données invalides.", issues: { fieldErrors: { degreeField: ["required"] } } },
      { status: 400 }
    );
  }

  // ODY-51 §2.3 : « Comment avez-vous connu… » obligatoire pour une marque qui suit ses lives.
  if (brand.features.liveTracking && !(DISCOVERY_OPTIONS as readonly string[]).includes(d.discoverySource ?? "")) {
    return NextResponse.json(
      { error: "Données invalides.", issues: { fieldErrors: { discoverySource: ["required"] } } },
      { status: 400 }
    );
  }

  // ODY-58 : formulaire en deux voies. Le dossier complet exige passeport valide (numéro, date,
  // photo), relevé de la dernière année et projet prêt ; sinon c'est une réponse courte (/api/prospects).
  if (brand.features.strictIntake) {
    const strict = strictIntakeIssues(d);
    if (Object.keys(strict).length > 0) {
      return NextResponse.json(
        { error: "Données invalides.", issues: { fieldErrors: Object.fromEntries(Object.entries(strict).map(([k, v]) => [k, [v]])) } },
        { status: 400 }
      );
    }
  }

  if (isBot) {
    // On simule un succès sans rien enregistrer, pour ne pas alerter le robot.
    return NextResponse.json({ ok: true, code: `${brand.filePrefix}-000000` });
  }

  // ODY-56 · Bloc 3 : même numéro WhatsApp + même niveau dans les 10 minutes = un seul dossier.
  const recent = await prisma.candidate.findFirst({
    where: { whatsapp: normalizePhone(d.whatsapp), targetLevel: d.targetLevel, createdAt: { gte: new Date(Date.now() - 10 * 60_000) } },
    select: { code: true },
    orderBy: { createdAt: "desc" },
  });
  if (recent) return NextResponse.json({ ok: true, code: recent.code, duplicate: true, recommendations: { cycle: null, offers: [] } });

  // Attribution de source, par ordre de fiabilité : le lien de parrainage
  // (?ref= capté côté client), puis le cookie posé par /r/CODE (visite
  // antérieure), et seulement en dernier recours le code tapé à la main.
  // L'attribution « premier contact » (PACK-04) peut aussi porter le partenaire
  // d'une visite antérieure (?partenaire= / ?ref=).
  const att = d.attribution ?? null;
  const cookieRef = req.cookies.get(REFERRAL_COOKIE)?.value;
  const firstTouchPartner = att?.partner || (att?.ref && !looksLikeOfferRef(att.ref) ? att.ref : undefined);
  // Une référence d'offre (?ref=MA-24) n'est jamais un code partenaire : elle ne masque pas le cookie.
  const srcParam = (d.srcParam && !looksLikeOfferRef(d.srcParam) ? d.srcParam : undefined) || cookieRef || firstTouchPartner || undefined;
  const partner =
    (await findPartnerByCode(srcParam)) || (await findPartnerByCode(d.partnerDeclared));
  // PACK-11 : code d'un partenaire au contrat non signé → aucune attribution, événement journalisé.
  if (!partner) await logBlockedAttribution(srcParam || d.partnerDeclared, req.headers.get("user-agent"));

  // "Autre" + précision : on garde la précision, sinon elle était perdue.
  const withOther = (value: string, other?: string) =>
    /^(autre|other)$/i.test(value) && other?.trim() ? `${value} : ${other.trim()}` : value;

  // PACK-01 : valeurs calculées côté serveur. Les colonnes historiques (degreeAverage,
  // fieldOfStudy, englishLevel) gardent un texte lisible pour le dashboard, les exports et les emails.
  const formFields = (d.locale === "en" ? en : fr).intake.fields;
  const averageValue = d.averageScale === "unknown" ? null : parseDecimal(d.averageValue);
  const englishScore = isScoredCertificate(d.englishCertificate) ? parseDecimal(d.englishScore) : null;
  const domainLabels = d.domains.map((code) => {
    const label = (formFields.field.options as Record<string, string>)[code] ?? code;
    return code === "autre" && d.fieldOther?.trim() ? `${label} : ${d.fieldOther.trim()}` : label;
  });

  // Moteur (PACK-02 Master/PhD, PACK-12 Langue/Licence), à partir des valeurs enregistrées
  // ci-dessous. PACK-12 : aucune offre n'est renvoyée au navigateur.
  const age = ageFrom(d.dateOfBirth);
  const averagePct = averageToPct(averageValue, d.averageScale);
  const matching = recommendForCandidate(
    {
      targetLevel: d.targetLevel,
      studyFields: d.domains,
      degreeField: d.degreeField,
      age,
      averagePct,
      englishCertificate: d.englishCertificate,
      englishScore,
      hskLevel: hskToInt(d.hsk),
      bankStatementUsdMax: bankStatementUsdMax(d.bankStatement),
      originalDiplomas: d.originalDiplomas === "yes",
      country: d.country,
      fundingPlan: fundingPlanFromBudget(d.budgetBand),
      highestDegree: d.highestDegree,
      targetIntake: d.targetIntake,
      passportStatus: d.passportStatus,
      budgetFcfaMax: budgetFcfaMax(d.budgetBand),
    },
    d.locale,
  );

  const seriousness = seriousnessScore({
    highestDegree: d.highestDegree,
    targetLevel: d.targetLevel,
    averageKnown: averageValue != null,
    transcriptsUrl: d.transcriptsUrl,
    passportScanUrl: d.passportScanUrl,
    passportStatus: d.passportStatus,
    startReadiness: d.startReadiness,
    payer: d.payer,
    hasCompatibleOffer: matching.stored.length > 0,
  });

  // ODY-51 §2.1-2.2 : dernier lien suivi (cookie de 30 jours) et live en cours ou terminé depuis moins de 3 h.
  const liveTracking = brand.features.liveTracking
    ? {
        source: parseSourceParam(req.cookies.get(SOURCE_COOKIE)?.value) ?? "direct",
        liveSessionId: await attachableLiveId().catch((err) => {
          console.error("[live] rattachement impossible :", err);
          return null;
        }),
      }
    : {};

  const candidate = await prisma.candidate.create({
    data: {
      code: await nextCandidateCode(),
      fullName: d.fullName.trim(),
      whatsapp: normalizePhone(d.whatsapp),
      email: d.email,
      dateOfBirth: new Date(d.dateOfBirth),
      age: age ?? undefined,
      country: d.country,
      city: d.city.trim(),
      filledBy: d.filledBy || undefined,
      managedBy: d.managedBy,
      reportLanguage: d.reportLanguage || d.locale,
      reportRecipients: reportRecipientsFor({
        minor: age !== null && age < 18,
        hasGuardian: Boolean(d.guardianWhatsapp?.trim()),
        chosen: d.reportRecipients,
      }),
      guardianName: d.guardianName,
      guardianLink: d.guardianLink,
      guardianWhatsapp: d.guardianWhatsapp ? normalizePhone(d.guardianWhatsapp) : undefined,
      currentSituation: d.currentSituation,
      highestDegree: withOther(d.highestDegree, d.degreeOther),
      degreeYear: d.degreeYear,
      degreeAverage: averageDisplay(averageValue, d.averageScale, d.locale),
      degreeField: d.degreeField?.trim() || undefined,
      bacSeries: d.bacSeries || undefined,
      bacSeriesDetail: d.bacSeriesDetail?.trim() || undefined,
      averageValue: averageValue ?? undefined,
      averageScale: d.averageScale,
      averagePct: averagePct ?? undefined,
      originalDiplomas: d.originalDiplomas === "yes",
      targetLevel: d.targetLevel,
      fieldOfStudy: domainLabels.join(" + "),
      studyFields: d.domains,
      passportStatus: d.passportStatus,
      passportNumber: d.passportStatus === "valid" ? normalizePassportNumber(d.passportNumber ?? "") : undefined,
      passportExpiry: d.passportStatus === "valid" ? (parseIsoDate(d.passportExpiry ?? "") ?? undefined) : undefined,
      // Sans certificat : réponse Oui / Un peu / Non ; avec certificat ou études en anglais : « Oui ».
      englishLevel: d.englishCertificate === "none" ? d.englishLevel! : "yes",
      englishCertificate: d.englishCertificate,
      englishScore: englishScore ?? undefined,
      hskLevel: hskToInt(d.hsk) ?? undefined,
      bankStatement: d.bankStatement,
      bankStatementUsdMax: bankStatementUsdMax(d.bankStatement) ?? undefined,
      // ODY-55 : « Budget » remplace « Financement » ; le mode de financement en est déduit (moteur PACK-02).
      fundingPlan: fundingPlanFromBudget(d.budgetBand),
      budgetBand: d.budgetBand,
      budgetFcfaMax: budgetFcfaMax(d.budgetBand),
      currentDegree: d.currentDegree || undefined, // libellé de la liste, ou « none »
      targetIntake: d.targetIntake,
      startReadiness: d.startReadiness,
      payer: d.payer,
      priceAcknowledged: d.priceAcknowledged === true,
      transcriptsUrl: d.transcriptsUrl || undefined,
      passportScanUrl: d.passportScanUrl || undefined,
      // ODY-55 §3 : score de sérieux (équipe uniquement).
      seriousnessScore: seriousness.score,
      seriousnessBand: seriousness.band,
      seriousnessDetail: seriousness.detail as unknown as Prisma.InputJsonValue,
      referredByPartnerDeclared: d.partnerDeclared,
      discoverySource: d.discoverySource,
      consentGiven: d.consentGiven,
      submissionDurationSec: d.submissionDurationSec,
      srcParam,
      locale: d.locale,
      partnerId: partner?.id,
      // Attribution (PACK-04) : publicité, campagne et référence d'offre.
      utmSource: att?.utm_source,
      utmMedium: att?.utm_medium,
      utmCampaign: att?.utm_campaign,
      utmContent: att?.utm_content,
      fbclid: att?.fbclid,
      offerRef: [att?.ref, d.offerRef, d.srcParam].find(looksLikeOfferRef)?.trim().toUpperCase(),
      landingPage: att?.landingPage,
      firstVisitAt: att?.firstVisitAt && !Number.isNaN(Date.parse(att.firstVisitAt)) ? new Date(att.firstVisitAt) : undefined,
      marketingConsent: d.marketingConsent === true,
      // Recommandations (PACK-02) : références et rôles seulement ([] pour Langue / Licence).
      recommendations: matching.stored.map(({ ref, role }) => ({ ref, role })),
      matchingVersion: catalogueLabel(),
      ...liveTracking,
    },
  });

  // ODY-55 §4 : le brouillon de ce candidat (et ses autres brouillons du même numéro) ne sont plus des abandons.
  await prisma.intakeDraft
    .updateMany({
      where: { candidateId: null, OR: [...(d.draftId ? [{ id: d.draftId }] : []), { whatsapp: candidate.whatsapp }] },
      data: { candidateId: candidate.id },
    })
    .catch((err) => console.error("[brouillon] marquage impossible :", err));

  await countFormEvent("sent");

  if (partner) {
    await prisma.referralEvent.create({
      data: { partnerId: partner.id, type: "FORM_SUBMITTED", candidateId: candidate.id },
    });
    await awardPoints(partner.id, POINTS_RULES.NEW_LEAD, "NEW_LEAD", candidate.id);
  }

  // PACK-12 : brouillon de rapport calculé tout de suite (étape rapport_pret). Ne bloque jamais la candidature.
  let draft: Awaited<ReturnType<typeof prepareDraftReport>> | null = null;
  try {
    draft = await prepareDraftReport(candidate.id);
  } catch (err) {
    console.error("[rapport] brouillon non créé :", candidate.code, err);
  }

  // ODY-56 · Bloc 4 : attendu avant la réponse (sur Vercel, un envoi non attendu peut être coupé).
  await notifyNewCandidate({ ...candidate, partner }, newCandidateTelegram(candidate, draft)).catch((err) => console.error("[notify] échec :", err));
  // PACK-12 : plus d'e-mail automatique à l'étudiant (le rapport lui est envoyé sur WhatsApp).
  appendCandidateRow(candidate).catch((err) => console.error("[google-sheets] échec :", err));

  // API Conversions Meta : seulement avec consentement marketing. Attendu (avec délai
  // max) pour ne pas être coupé par la fin de la fonction serverless ; ne lève jamais.
  if (d.marketingConsent === true && isMetaCapiConfigured()) {
    await sendMetaLeadEvent({
      eventId: candidate.code,
      email: candidate.email,
      phone: candidate.whatsapp,
      fbp: d.fbp || req.cookies.get("_fbp")?.value,
      fbc: d.fbc || req.cookies.get("_fbc")?.value,
      ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
      userAgent: req.headers.get("user-agent") || undefined,
      sourceUrl: d.pageUrl,
      contentCategory: candidate.targetLevel,
    });
  }

  return NextResponse.json({ ok: true, code: candidate.code });
}

/** Liste des candidatures pour le tableau de bord (protégé). */
/** ODY-55 §3 : date limite la plus proche parmi les offres proposées par le moteur (tri « urgence »). */
function nearestDeadline(recommendations: unknown): string | null {
  if (!Array.isArray(recommendations)) return null;
  const dates = recommendations
    .map((r) => (r && typeof r === "object" && "ref" in r ? getOffer(String(r.ref))?.date_limite : null))
    .filter((d): d is string => Boolean(d))
    .sort();
  return dates[0] ?? null;
}

export async function GET(req: NextRequest) {
  await ensureCatalogue();
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q");

  const candidates = await prisma.candidate.findMany({
    where: {
      status: status ? (status as never) : undefined,
      OR: q
        ? [
            { fullName: { contains: q, mode: "insensitive" } },
            { code: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
          ]
        : undefined,
    },
    orderBy: { createdAt: "desc" },
    take: 500,
    include: {
      partner: { select: { fullName: true, referralCode: true } },
      // ODY-51 §2.5 : nom du live auquel le dossier est rattaché (colonne « Source »).
      ...(brand.features.liveTracking && { liveSession: { select: { title: true } } }),
      // Messages de l'espace étudiant non lus par l'équipe (pastille dans la liste).
      _count: {
        select: {
          portalMessages: { where: { authorType: { not: "TEAM" }, readByTeamAt: null } },
          checklistItems: { where: { status: "recu", removedAt: null } },
        },
      },
      ...listInclude,
    },
  });

  // ODY-15 : résumé du rapport (badge, filtres rapides), sans les données internes.
  const now = new Date();
  // ODY-56 · Bloc 5 : non lus de CE membre (Audy).
  const unread = brand.features.unreadPerMember ? await unreadIds(session.user.id!, candidates.map((c) => c.id)) : null;
  return NextResponse.json({
    candidates: candidates.map(({ admissionReport: _a, reportDocuments: _d, reportReminders: _r, ...c }) => ({
      ...c,
      report: summarize({ ...c, admissionReport: _a, reportDocuments: _d, reportReminders: _r }, now),
      urgency: nearestDeadline(c.recommendations),
      ...(unread && { isUnread: unread.has(c.id) }),
    })),
  });
}
