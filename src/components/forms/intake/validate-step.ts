import { ageFrom } from "@/lib/validations/intake";
import { isAcceptablePhone } from "@/lib/phone";
import {
  BAC_DETAIL_REQUIRED,
  BAC_SERIES,
  DEGREE_FIELD_REQUIRED_INDEXES,
  ENGLISH_SCORE_RULES,
  asksBacSeries,
  isFuturePassportExpiry,
  isValidPassportNumber,
  parseIsoDate,
  usesBacSeriesMenu,
  MAX_DOMAINS,
  BUDGET_BANDS,
  INTAKES,
  PAYERS,
  START_READINESS,
  allowedLevels,
  degreeRank,
  isScoredCertificate,
  isValidAverage,
  isValidEnglishScore,
  parseDecimal,
} from "@/lib/qualification";
import type { IntakeDraft, StepErrors } from "./types";
import { brand } from "@/brand";
import { DISCOVERY_OPTIONS } from "@/lib/live/sources";
import { PROGRAM_BY_LEVEL, firstInstallment } from "@/lib/pricing/tarifs";
import { READY_STATES, passportValidForIntake } from "@/lib/strict-intake";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Errors =
  | "required"
  | "fullName"
  | "whatsapp"
  | "email"
  | "dateOfBirth"
  | "consent"
  | "domainsMax"
  | "passportRequired"
  | "passportNumber"
  | "passportExpired"
  | "priceAck"
  | "transcriptsRequired"
  | "transcriptsAlways"
  | "passportTooShort"
  | "passportScanRequired";
export type Messages = Record<Errors, string> & {
  average: (max: number) => string;
  englishScore: (p: { type: string; min: number; max: number; step: number }) => string;
};

/** Pas de certificat ni d'études en anglais : on garde la question « Parlez-vous anglais ? ». */
export function asksEnglishLevel(data: IntakeDraft) {
  return data.englishCertificate === "none";
}

function isMinor(data: IntakeDraft) {
  const age = ageFrom(data.dateOfBirth);
  return age !== null && age >= 0 && age < 18;
}

export function needsGuardian(data: IntakeDraft) {
  return isMinor(data) || data.filledBy === "parent" || data.managedBy === "parent" || data.managedBy === "guardian";
}

/** « À qui envoyer le rapport ? » : seulement pour un majeur dont un parent ou tuteur est dans le dossier (mineur : les deux, d'office). */
export function asksReportRecipients(data: IntakeDraft) {
  return needsGuardian(data) && !isMinor(data);
}

/** Numéro, date d'expiration et (formulaire strict) photo du passeport, quand il est déclaré valide. */
function passportErrors(data: IntakeDraft, m: Messages, strict: boolean): StepErrors {
  const errors: StepErrors = {};
  if (data.passportStatus !== "valid") return errors;
  if (!data.passportNumber.trim()) errors.passportNumber = m.required;
  else if (!isValidPassportNumber(data.passportNumber)) errors.passportNumber = m.passportNumber;
  if (!data.passportExpiry) errors.passportExpiry = m.required;
  else if (!parseIsoDate(data.passportExpiry)) errors.passportExpiry = m.required;
  else if (!isFuturePassportExpiry(data.passportExpiry)) errors.passportExpiry = m.passportExpired;
  // ODY-58 : encore valide 6 mois après la rentrée visée, et photo du passeport obligatoire.
  else if (strict && data.targetIntake && !passportValidForIntake(data.passportExpiry, data.targetIntake)) {
    errors.passportExpiry = m.passportTooShort;
  }
  if (strict && !data.passportScanUrl) errors.passportScanUrl = m.passportScanRequired;
  return errors;
}

/** `strict` : formulaire strict (ODY-58), réglé par la marque ; paramètre pour tester les deux modes. */
export function validateStep(
  step: number,
  data: IntakeDraft,
  m: Messages,
  degreeOptions: string[] = [],
  strict: boolean = brand.features.strictIntake,
): StepErrors {
  const errors: StepErrors = {};
  const req = (cond: boolean, field: keyof IntakeDraft) => {
    if (!cond) errors[field] = m.required;
  };

  if (step === 0) {
    req(data.fullName.trim().length > 0, "fullName");
    if (data.fullName.trim() && data.fullName.trim().split(/\s+/).length < 2) {
      errors.fullName = m.fullName;
    }
    req(data.whatsapp.trim().length > 0, "whatsapp");
    if (data.whatsapp.trim() && !isAcceptablePhone(data.whatsapp)) {
      errors.whatsapp = m.whatsapp;
    }
    req(data.email.trim().length > 0, "email");
    if (data.email.trim() && !EMAIL_RE.test(data.email.trim())) {
      errors.email = m.email;
    }
    req(data.dateOfBirth.length > 0, "dateOfBirth");
    const age = ageFrom(data.dateOfBirth);
    if (data.dateOfBirth && (age === null || age < 12 || age > 65)) {
      errors.dateOfBirth = m.dateOfBirth;
    }
    req(data.country.length > 0, "country");
    req(data.city.trim().length > 0, "city");
    req(data.filledBy.length > 0, "filledBy");
    req(data.managedBy.length > 0, "managedBy");

    if (needsGuardian(data)) {
      req(data.guardianName.trim().length > 0, "guardianName");
      req(data.guardianLink.length > 0, "guardianLink");
      req(data.guardianWhatsapp.trim().length > 0, "guardianWhatsapp");
      if (data.guardianWhatsapp.trim() && !isAcceptablePhone(data.guardianWhatsapp)) {
        errors.guardianWhatsapp = m.whatsapp;
      }
      if (asksReportRecipients(data)) req(data.reportRecipients.length > 0, "reportRecipients");
    }
  }

  if (step === 1) {
    req(data.currentSituation.length > 0, "currentSituation");
    req(data.highestDegree.length > 0, "highestDegree");
    // ODY-55 : liste fermée (plus de « Autre »).
    if (data.highestDegree && !degreeOptions.includes(data.highestDegree)) errors.highestDegree = m.required;
    if (data.currentSituation === "pupil" || data.currentSituation === "student") req(data.currentDegree.length > 0, "currentDegree");
    req(data.degreeYear.length > 0, "degreeYear");
    if (DEGREE_FIELD_REQUIRED_INDEXES.includes(degreeRank(data.highestDegree))) {
      req(data.degreeField.trim().length > 0, "degreeField");
    }
    // ODY-52 : série du bac obligatoire dès le bac (menu au Cameroun, texte libre ailleurs).
    if (asksBacSeries(data.highestDegree)) {
      if (usesBacSeriesMenu(data.country)) {
        req((BAC_SERIES as readonly string[]).includes(data.bacSeries) && data.bacSeries !== "foreign", "bacSeries");
        if (BAC_DETAIL_REQUIRED.includes(data.bacSeries)) req(data.bacSeriesDetail.trim().length > 0, "bacSeriesDetail");
      } else {
        req(data.bacSeriesDetail.trim().length > 0, "bacSeriesDetail");
      }
    }
    // ODY-55 : moyenne sur 20 obligatoire, sauf « je ne la connais pas » (relevés exigés, voir l'étape 4).
    if (!data.averageUnknown && !isValidAverage(parseDecimal(data.averageValue), "20")) {
      errors.averageValue = m.average(20);
    }
    if (data.averageUnknown && !data.transcriptsUrl) errors.transcriptsUrl = m.transcriptsRequired;
    // ODY-58 : relevé de la dernière année exigé pour tous (une moyenne tapée ne suffit plus).
    if (strict && !data.transcriptsUrl) errors.transcriptsUrl = m.transcriptsAlways;
    req(data.originalDiplomas.length > 0, "originalDiplomas");
  }

  if (step === 2) {
    req(data.targetLevel.length > 0, "targetLevel");
    if (data.targetLevel && !allowedLevels(data.highestDegree).includes(data.targetLevel)) errors.targetLevel = m.required;
    req(data.domains.length > 0, "domains");
    if (data.domains.length > MAX_DOMAINS) errors.domains = m.domainsMax;
    if (data.domains.includes("autre")) req(data.fieldOther.trim().length > 0, "fieldOther");
    req(data.passportStatus.length > 0, "passportStatus");
    // 2026-12-10 : formulaire strict → numéro, date et photo vérifiés à la dernière étape.
    if (!strict) Object.assign(errors, passportErrors(data, m, strict));
    if (strict && data.passportStatus !== "valid") errors.passportStatus = m.passportRequired;
    req(data.englishCertificate.length > 0, "englishCertificate");
    if (isScoredCertificate(data.englishCertificate)) {
      const rule = ENGLISH_SCORE_RULES[data.englishCertificate];
      if (!isValidEnglishScore(data.englishCertificate, parseDecimal(data.englishScore))) {
        errors.englishScore = m.englishScore({ type: data.englishCertificate, ...rule });
      }
    }
    if (asksEnglishLevel(data)) req(data.englishLevel.length > 0, "englishLevel");
    // 2026-12-10 : formulaire strict → HSK facultatif (« Aucun » par défaut), relevé bancaire retiré.
    if (!strict) {
      req(data.hsk.length > 0, "hsk");
      req(data.bankStatement.length > 0, "bankStatement");
    }
    req((BUDGET_BANDS as readonly string[]).includes(data.budgetBand), "budgetBand");
    req((INTAKES as readonly string[]).includes(data.targetIntake), "targetIntake");
  }

  if (step === 3) {
    if (strict) Object.assign(errors, passportErrors(data, m, strict));
    if (brand.features.partners) {
      req(data.referred.length > 0, "referred");
      if (data.referred === "yes") {
        req(data.partnerDeclared.trim().length > 0, "partnerDeclared");
      }
    }
    // ODY-51 §2.3 : « Comment avez-vous connu… » obligatoire pour une marque qui suit ses lives.
    if (brand.features.liveTracking) {
      req((DISCOVERY_OPTIONS as readonly string[]).includes(data.discoverySource), "discoverySource");
    }
    req((START_READINESS as readonly string[]).includes(data.startReadiness), "startReadiness");
    if (strict && !(READY_STATES as readonly string[]).includes(data.startReadiness)) errors.startReadiness = m.required;
    req((PAYERS as readonly string[]).includes(data.payer), "payer");
    req(data.reportLanguage === "fr" || data.reportLanguage === "en", "reportLanguage");
    if (!data.priceAcknowledged && firstInstallment(PROGRAM_BY_LEVEL[data.targetLevel]) != null) errors.priceAcknowledged = m.priceAck;
    if (!data.consentGiven) errors.consentGiven = m.consent;
  }

  return errors;
}
