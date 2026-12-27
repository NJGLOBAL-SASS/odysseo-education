"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, BadgeCheck, Tag } from "lucide-react";

import { ProgressBar } from "./progress-bar";
import { DoneScreen, type DoneResult } from "./done-screen";
import { StepVous } from "./step-vous";
import { StepParcours } from "./step-parcours";
import { StepProjet } from "./step-projet";
import { StepValidation } from "./step-validation";
import { validateStep } from "./validate-step";
import { BAC_DETAIL_SHOWN, asksBacSeries, normalizePassportNumber, usesBacSeriesMenu } from "@/lib/qualification";
import { emptyDraft, type IntakeDraft, type StepErrors, type ReferralInfo } from "./types";
import { Link } from "@/i18n/navigation";
import { DRAFT_RETENTION_DAYS } from "@/lib/retention";
import { Spinner } from "@/components/ui/spinner";
import { getAttributionClient, looksLikeOfferRef } from "@/lib/attribution";
import { getMetaBrowserIds, hasMarketingConsent } from "@/lib/tracking/meta-pixel";
import { trackFormStepView, trackFormSubmitSuccess } from "@/lib/tracking/events";
import type { ClientFormEvent } from "@/lib/form-counters";
import { brand, brandKey } from "@/brand";
import { discoveryFromSource, sourceFromCookieHeader, parseSourceParam } from "@/lib/live/sources";
import { LiveWelcome } from "./live-welcome";
import { ConfirmModal } from "./confirm-modal";
import { GateScreen } from "./gate-screen";
import { ShortTrack } from "./short-track";
import { BAC_PENDING, gateAnswered, shortTrackReason } from "@/lib/strict-intake";

const STEP_COUNT = 4;

const REF_STORAGE_KEY = brandKey("ref");

/** Brouillon du formulaire (PACK-01) : restauré au retour, vidé après l'envoi. Jamais le consentement. */
const DRAFT_STORAGE_KEY = brandKey("form_draft");
/** ODY-55 §4 : jeton du brouillon enregistré côté serveur (liste « Abandons » de l'équipe). */
const SERVER_DRAFT_KEY = brandKey("form_draft_id");

function serverDraftId() {
  try {
    return localStorage.getItem(SERVER_DRAFT_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Enregistre le brouillon (sans jamais bloquer le formulaire). */
function saveServerDraft(step: number, data: IntakeDraft, locale: string) {
  fetch("/api/candidatures/brouillon", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: serverDraftId() || undefined, step, data, locale }),
    keepalive: true,
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((json: { id?: string } | null) => {
      if (json?.id) localStorage.setItem(SERVER_DRAFT_KEY, json.id);
    })
    .catch(() => {});
}

/** O5 : ouverture et étapes terminées, une fois par visite, sans aucune donnée saisie. */
function countStep(event: ClientFormEvent) {
  try {
    const key = brandKey(`form_${event}`);
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Navigation privée : compté quand même.
  }
  const body = JSON.stringify({ event });
  if (!navigator.sendBeacon?.("/api/candidatures/etape", body)) {
    fetch("/api/candidatures/etape", { method: "POST", body, keepalive: true }).catch(() => {});
  }
}

type StoredDraft = { step: number; data: Partial<IntakeDraft> };

function readDraft(): { step: number; data: IntakeDraft } | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDraft;
    if (!parsed || typeof parsed !== "object" || !parsed.data) return null;
    const data: IntakeDraft = { ...emptyDraft };
    for (const key of Object.keys(emptyDraft) as (keyof IntakeDraft)[]) {
      const v = parsed.data[key];
      if (v === undefined) continue;
      // On ne restaure que des valeurs du bon type (brouillons d'une ancienne version du formulaire).
      if (Array.isArray(emptyDraft[key]) ? Array.isArray(v) : typeof v === typeof emptyDraft[key]) {
        (data as Record<string, unknown>)[key] = v;
      }
    }
    data.consentGiven = false;
    data.siteWeb = "";
    const step = Number.isInteger(parsed.step) ? Math.min(Math.max(parsed.step, 0), STEP_COUNT - 1) : 0;
    return { step, data };
  } catch {
    return null;
  }
}

function writeDraft(step: number, data: IntakeDraft) {
  try {
    const rest: Partial<IntakeDraft> = { ...data };
    delete rest.consentGiven;
    delete rest.siteWeb;
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ step, data: rest } satisfies StoredDraft));
  } catch {
    // Navigation privée / stockage plein : pas de brouillon, le formulaire fonctionne quand même.
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(SERVER_DRAFT_KEY);
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Code transmis par le lien de parrainage (?ref=), mémorisé pour toute la session.
 * Une référence d'offre (?ref=MA-24, page /offres) n'est pas un code partenaire : elle ne
 * remplace pas le parrainage déjà mémorisé (voir readOfferFromUrl).
 */
function readReferralCode() {
  if (typeof window === "undefined") return "";
  // Sans programme partenaires (ODY-51), ?src= est une provenance (/liens?src=tiktok-bio), pas un code.
  if (!brand.features.partners) return "";
  const url = new URLSearchParams(window.location.search);
  const rawRef = (url.get("ref") || "").trim();
  // ?src=facebook, ?src=tiktok… : provenance, jamais un code partenaire.
  const src = parseSourceParam(url.get("src")) ? "" : url.get("src");
  const fromUrl = ((looksLikeOfferRef(rawRef) ? "" : rawRef) || url.get("partenaire") || src || "").trim();
  try {
    if (fromUrl) {
      sessionStorage.setItem(REF_STORAGE_KEY, fromUrl);
      return fromUrl;
    }
    return sessionStorage.getItem(REF_STORAGE_KEY) || "";
  } catch {
    return fromUrl;
  }
}

const OFFER_STORAGE_KEY = brandKey("offer");
const URL_LEVELS: Record<string, string> = {
  language: "language",
  licence: "licence",
  master: "master",
  doctorat: "doctorat",
  phd: "doctorat",
};

/** Offre choisie sur /offres (?ref=MA-24&level=master), mémorisée pour la session. */
function readOfferFromUrl(): { offerRef: string; level: string | null } {
  if (typeof window === "undefined") return { offerRef: "", level: null };
  const url = new URLSearchParams(window.location.search);
  const ref = (url.get("ref") || "").trim().toUpperCase();
  const level = URL_LEVELS[(url.get("level") || "").toLowerCase()] ?? null;
  try {
    if (looksLikeOfferRef(ref)) {
      sessionStorage.setItem(OFFER_STORAGE_KEY, ref);
      return { offerRef: ref, level };
    }
    return { offerRef: sessionStorage.getItem(OFFER_STORAGE_KEY) || "", level };
  } catch {
    return { offerRef: looksLikeOfferRef(ref) ? ref : "", level };
  }
}

export function IntakeForm() {
  const t = useTranslations("intake");
  const tOffer = useTranslations("offers.form");
  const locale = useLocale();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<IntakeDraft>(emptyDraft);
  const [errors, setErrors] = useState<StepErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const sending = useRef(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<DoneResult | null>(null);
  const startedAt = useRef(Date.now());
  const [refCode, setRefCode] = useState("");
  const [referral, setReferral] = useState<ReferralInfo | null>(null);
  const [offerRef, setOfferRef] = useState("");
  const draftRestored = useRef(false);
  const degreeOptions = t.raw("fields.degree.options") as string[];

  useEffect(() => countStep("open"), []);

  // Brouillon : restauré une fois au chargement, puis enregistré à chaque modification.
  useEffect(() => {
    const draft = readDraft();
    if (draft) {
      setData((d) => ({ ...draft.data, consentGiven: d.consentGiven }));
      setStep(draft.step);
    }
    draftRestored.current = true;
    // ODY-55 §4 : lien de relance « ?reprise=JETON » : on reprend là où le candidat s'est arrêté.
    const reprise = new URLSearchParams(window.location.search).get("reprise");
    if (reprise) {
      fetch(`/api/candidatures/brouillon?id=${encodeURIComponent(reprise)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((json: { id: string; step: number; data: Partial<IntakeDraft> } | null) => {
          if (!json) return;
          localStorage.setItem(SERVER_DRAFT_KEY, json.id);
          setData((d) => {
            const next = { ...d };
            for (const key of Object.keys(emptyDraft) as (keyof IntakeDraft)[]) {
              const v = json.data[key];
              if (v !== undefined && typeof v === typeof emptyDraft[key]) (next as Record<string, unknown>)[key] = v;
            }
            return next;
          });
          setStep(Math.max(0, Math.min(STEP_COUNT - 1, json.step)));
        })
        .catch(() => {});
    }
  }, []);

  // ODY-59 : langue du rapport pré-remplie avec la langue du formulaire (modifiable).
  useEffect(() => {
    setData((d) => (d.reportLanguage ? d : { ...d, reportLanguage: locale === "en" ? "en" : "fr" }));
  }, [locale]);

  // ODY-51 §2.3 : « Comment avez-vous connu… » pré-rempli selon le dernier lien utilisé (modifiable).
  useEffect(() => {
    if (!brand.features.liveTracking) return;
    const guess = discoveryFromSource(sourceFromCookieHeader(document.cookie));
    if (guess) setData((d) => (d.discoverySource ? d : { ...d, discoverySource: guess }));
  }, []);

  // Offre choisie sur /offres : niveau pré-sélectionné (après le brouillon, qu'il remplace).
  useEffect(() => {
    const { offerRef: ref, level } = readOfferFromUrl();
    setOfferRef(ref);
    if (level) setData((d) => ({ ...d, targetLevel: level }));
  }, []);

  useEffect(() => {
    if (draftRestored.current && !result) writeDraft(step, data);
  }, [step, data, result]);

  // Lien de parrainage : on vérifie le code puis on pré-remplit l'étape
  // "Validation" pour que le candidat n'ait rien à taper.
  useEffect(() => {
    const code = readReferralCode();
    setRefCode(code);
    if (!code) return;

    fetch(`/api/referral/${encodeURIComponent(code)}`)
      .then((res) => res.json())
      .then((json: { valid: boolean; code?: string; partnerName?: string }) => {
        if (!json.valid || !json.code) return;
        setReferral({ code: json.code, partnerName: json.partnerName ?? "" });
        setData((d) => ({
          ...d,
          referred: "yes",
          partnerDeclared: json.code!,
          discoverySource: d.discoverySource || "partner",
        }));
      })
      .catch(() => {});
  }, []);

  // Mesure de l'abandon : une vue par étape (1 à 4), sans aucune donnée saisie.
  useEffect(() => {
    trackFormStepView(step + 1);
  }, [step]);

  function onChange<K extends keyof IntakeDraft>(field: K, value: IntakeDraft[K]) {
    setData((d) => ({ ...d, [field]: value }));
  }

  function errorMessages() {
    return {
      required: t("errors.required"),
      fullName: t("errors.fullName"),
      whatsapp: t("errors.whatsapp"),
      email: t("errors.email"),
      dateOfBirth: t("errors.dateOfBirth"),
      consent: t("errors.consent"),
      domainsMax: t("errors.domainsMax"),
      passportRequired: t("errors.passportRequired"),
      passportNumber: t("errors.passportNumber"),
      passportExpired: t("errors.passportExpired"),
      priceAck: t("errors.priceAck"),
      transcriptsRequired: t("fields.uploads.transcriptsRequired"),
      transcriptsAlways: t("fields.uploads.transcriptsAlways"),
      passportTooShort: t("errors.passportTooShort"),
      passportScanRequired: t("errors.passportScanRequired"),
      average: (max: number) => t("errors.average", { max }),
      englishScore: ({ type, min, max, step }: { type: string; min: number; max: number; step: number }) =>
        t("errors.englishScore", {
          type: t(`fields.englishCertificate.options.${type}`),
          min,
          max,
          step: step < 1 ? "half" : "whole",
        }),
    };
  }

  async function goNext() {
    const stepErrors = validateStep(step, data, errorMessages(), degreeOptions);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) return;

    if (step < STEP_COUNT - 1) {
      countStep(`step${step + 1}` as ClientFormEvent);
      saveServerDraft(step + 1, data, locale);
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    await submit();
  }

  async function submit() {
    // ODY-56 · Bloc 3 : un seul envoi, même en cas de double clic.
    if (sending.current) return;
    sending.current = true;
    setSubmitting(true);
    setSubmitError("");

    // Origine du visiteur (UTM, ref d'offre...) et consentement marketing, pour
    // l'attribution du dossier et l'API Conversions Meta (dédupliquée par code dossier).
    const attribution = getAttributionClient();
    const marketingConsent = hasMarketingConsent();
    // ODY-52 : série du bac seulement à partir du bac (« foreign » = texte libre hors Cameroun).
    const bacSeries = asksBacSeries(data.highestDegree)
      ? usesBacSeriesMenu(data.country)
        ? data.bacSeries
        : "foreign"
      : "";
    const passportValid = data.passportStatus === "valid";
    const payload = {
      ...data,
      bacSeries,
      bacSeriesDetail: BAC_DETAIL_SHOWN.includes(bacSeries) ? data.bacSeriesDetail.trim() : "",
      passportNumber: passportValid ? normalizePassportNumber(data.passportNumber) : "",
      passportExpiry: passportValid ? data.passportExpiry : "",
      // 2026-12-10 : formulaire strict → HSK facultatif et relevé bancaire non demandé.
      hsk: data.hsk || "0",
      bankStatement: data.bankStatement || "unknown",
      // ODY-55 : moyenne toujours sur 20 ; « inconnue » seulement avec la photo des relevés.
      averageScale: data.averageUnknown ? "unknown" : "20",
      averageValue: data.averageUnknown ? "" : data.averageValue,
      currentDegree: data.currentSituation === "pupil" || data.currentSituation === "student" ? data.currentDegree : "",
      // Sans programme partenaires, la question « recommandé par un partenaire » n'est pas posée.
      referred: brand.features.partners ? data.referred : "no",
      locale,
      srcParam: refCode,
      offerRef: offerRef || undefined,
      submissionDurationSec: Math.round((Date.now() - startedAt.current) / 1000),
      attribution,
      marketingConsent,
      ...(marketingConsent && getMetaBrowserIds(attribution?.fbclid, attribution?.firstVisitAt)),
      pageUrl: window.location.origin + window.location.pathname,
      draftId: serverDraftId() || undefined,
    };

    try {
      const res = await fetch("/api/candidatures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "error");
      setResult({
        code: json.code,
        cycle: json.recommendations?.cycle ?? null,
        offers: Array.isArray(json.recommendations?.offers) ? json.recommendations.offers : [],
      });
      clearDraft();
      trackFormSubmitSuccess({ code: json.code, targetLevel: data.targetLevel });
    } catch {
      setSubmitError(t("errors.generic"));
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  }

  const draftNotice = (
    <p className="mt-3 text-[13px] leading-snug text-gris">
      {t.rich("draftNotice", {
        days: DRAFT_RETENTION_DAYS,
        link: (c) => (
          <Link href="/confidentialite" target="_blank" className="font-semibold underline">
            {c}
          </Link>
        ),
      })}
    </p>
  );

  if (result) {
    const firstName = data.fullName.trim().split(/\s+/).slice(-1)[0] || "";
    return (
      <div className="wrap py-6">
        <DoneScreen result={result} firstName={firstName} email={data.email.trim()} targetLevel={data.targetLevel} />
        <ConfirmModal firstName={firstName} code={result.code} />
      </div>
    );
  }

  // ODY-58 : formulaire en deux voies. Premier écran (passeport, projet), puis dossier complet
  // ou réponse courte (prospect, sans rapport).
  if (brand.features.strictIntake && !data.gateDone) {
    return (
      <div className="wrap py-4">
        {brand.features.lives && <LiveWelcome />}
        <div className="intake-card card mt-2 p-4">
          <GateScreen
            data={data}
            errors={errors}
            onChange={onChange}
            onContinue={() => {
              const e: StepErrors = {};
              if (!["valid", "inProgress", "none"].includes(data.passportStatus)) e.passportStatus = t("errors.required");
              if (data.highestDegree !== BAC_PENDING && !degreeOptions.includes(data.highestDegree)) e.highestDegree = t("errors.required");
              if (!["week", "month", "browsing"].includes(data.startReadiness)) e.startReadiness = t("errors.required");
              setErrors(e);
              if (Object.keys(e).length > 0 || !gateAnswered(data.passportStatus, data.startReadiness)) return;
              countStep("gate");
              setData((d) => ({ ...d, gateDone: true }));
              setStep(0);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </div>
    );
  }

  const shortReason = brand.features.strictIntake ? shortTrackReason(data.passportStatus, data.startReadiness, data.highestDegree) : null;
  if (shortReason) {
    return (
      <div className="wrap py-4">
        <div className="intake-card card mt-2 p-4">
          <ShortTrack
            reason={shortReason}
            data={data}
            onChange={onChange}
            draftId={serverDraftId()}
            refCode={refCode}
            onBack={() => setData((d) => ({ ...d, gateDone: false }))}
            onDone={clearDraft}
          />
        </div>
      </div>
    );
  }

  const stepName = t(`steps.${(["vous", "parcours", "projet", "validation"] as const)[step]}.name`);

  return (
    <div className="wrap py-4">
      <ProgressBar step={step} total={STEP_COUNT} stepName={stepName} />

      {referral && step === 0 && (
        <div className="mt-2 flex items-center gap-2.5 rounded-brand border border-ok/20 bg-[#EAF7F0] px-3.5 py-2.5 text-sm text-ok">
          <BadgeCheck className="h-4 w-4 flex-shrink-0" />
          <span>
            {t("referral.banner", { name: referral.partnerName })}
          </span>
        </div>
      )}

      {brand.features.lives && <LiveWelcome />}

      {offerRef && (step === 0 || step === 2) && (
        <div className="mt-2 flex items-center gap-2.5 rounded-brand border border-bord bg-white px-3.5 py-2.5 text-sm">
          <Tag className="h-4 w-4 flex-shrink-0 text-rouge" />
          <span>{tOffer.rich("selected", { ref: offerRef, b: (chunks) => <b>{chunks}</b> })}</span>
        </div>
      )}

      <div className="intake-card card mt-2 p-4">
        {step === 0 && <StepVous data={data} errors={errors} onChange={onChange} />}
        {step === 1 && <StepParcours data={data} errors={errors} onChange={onChange} />}
        {step === 2 && <StepProjet data={data} errors={errors} onChange={onChange} />}
        {step === 3 && <StepValidation data={data} errors={errors} onChange={onChange} referral={referral} />}

        {submitError && (
          <div className="mb-3.5 rounded-[10px] border-[1.5px] border-erreur bg-erreur-fond p-3 text-sm">
            <strong className="text-erreur">{submitError}</strong>
          </div>
        )}

        <div className="mt-1 flex gap-2.5">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="btn-ghost"
              disabled={submitting}
            >
              <ChevronLeft className="h-4 w-4" /> {t("navigation.prev")}
            </button>
          )}
          <button type="button" onClick={goNext} disabled={submitting} className="btn-primary flex-1">
            {submitting && <Spinner />}
            {submitting
              ? t("navigation.sending")
              : step === STEP_COUNT - 1
                ? t("navigation.submit")
                : t("navigation.next")}
            {!submitting && step < STEP_COUNT - 1 && <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
        {step === 0 && draftNotice}
      </div>
    </div>
  );
}
