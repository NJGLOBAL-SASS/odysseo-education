import { z } from "zod";

import { attributionSchema } from "@/lib/attribution";
import { isIntakeFileUrl } from "@/lib/intake-files";
import { PROGRAM_BY_LEVEL, firstInstallment } from "@/lib/pricing/tarifs";
import {
  PAYERS,
  START_READINESS,
  BUDGET_BANDS,
  INTAKES,
  allowedLevels,
  degreeRank,
  BAC_DETAIL_REQUIRED,
  BAC_SERIES,
  BANK_STATEMENT_BANDS,
  DOMAIN_CODES,
  ENGLISH_CERTIFICATES,
  HSK_LEVELS,
  MAX_DOMAINS,
  hasBacOrAbove,
  isFuturePassportExpiry,
  isScoredCertificate,
  isValidPassportNumber,
  usesBacSeriesMenu,
  isValidAverage,
  isValidEnglishScore,
  parseDecimal,
} from "@/lib/qualification";

export function normalizePhone(v: string) {
  return String(v || "")
    .replace(/[\s.\-()/]/g, "")
    .replace(/^00/, "+");
}

export function ageFrom(dateStr: string) {
  if (!dateStr) return null;
  const birth = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

const phoneRegex = /^\+\d{9,15}$/;

const intakeBaseSchema = z.object({
  fullName: z
    .string()
    .trim()
    .refine((v) => v.split(/\s+/).filter(Boolean).length >= 2, "fullName"),
  whatsapp: z.string().refine((v) => phoneRegex.test(normalizePhone(v)), "whatsapp"),
  email: z.string().trim().toLowerCase().email("email").max(120),
  dateOfBirth: z.string().refine((v) => {
    const a = ageFrom(v);
    return a !== null && a >= 12 && a <= 65;
  }, "dateOfBirth"),
  country: z.string().min(1, "required"),
  city: z.string().trim().min(1, "required"),
  // 06/12/2026 : qui remplit le formulaire et à qui envoyer le rapport (facultatifs : anciens brouillons).
  filledBy: z.enum(["student", "parent"]).optional().or(z.literal("")),
  managedBy: z.enum(["self", "parent", "guardian"]),
  reportRecipients: z.enum(["student", "parent", "both"]).optional().or(z.literal("")),
  // ODY-59 : langue du rapport (facultatif : anciens brouillons ; à défaut, langue du formulaire).
  reportLanguage: z.enum(["fr", "en"]).optional().or(z.literal("")),
  guardianName: z.string().optional(),
  guardianLink: z.string().optional(),
  guardianWhatsapp: z.string().optional(),

  currentSituation: z.string().min(1, "required"),
  // ODY-55 : liste fermée (Bac, BT, BTS, DUT, HND, Licence, Master, Doctorat).
  highestDegree: z.string().min(1, "required").refine((v) => degreeRank(v) >= 1 && degreeRank(v) <= 5, "required"),
  currentDegree: z.string().trim().max(60).optional(),
  degreeOther: z.string().optional(),
  degreeYear: z.coerce.number().int().optional(),
  // PACK-01 : filière, moyenne structurée (valeur + barème), diplômes originaux.
  degreeField: z.string().trim().max(120).optional(),
  // ODY-52 : série du bac (code, « foreign » hors Cameroun) et précision.
  bacSeries: z.enum(BAC_SERIES).optional().or(z.literal("")),
  bacSeriesDetail: z.string().trim().max(120).optional(),
  averageValue: z.union([z.string(), z.number()]).optional(),
  // ODY-55 : moyenne sur 20 ; « unknown » seulement avec la photo des relevés.
  averageScale: z.enum(["20", "unknown"]),
  originalDiplomas: z.enum(["yes", "notYet"]),

  targetLevel: z.string().min(1, "required"),
  domains: z.array(z.enum(DOMAIN_CODES)).min(1, "required").max(MAX_DOMAINS, "domainsMax"),
  fieldOther: z.string().optional(),
  // ODY-55 : statut obligatoire ; numéro et date d'expiration exigés quand il est valide.
  passportStatus: z.enum(["valid", "inProgress", "none"]),
  passportNumber: z.string().optional(),
  passportExpiry: z.string().optional(),
  englishCertificate: z.enum(ENGLISH_CERTIFICATES),
  englishScore: z.union([z.string(), z.number()]).optional(),
  englishLevel: z.string().optional(),
  hsk: z.enum(HSK_LEVELS),
  bankStatement: z.enum(BANK_STATEMENT_BANDS),
  budgetBand: z.enum(BUDGET_BANDS),
  // ODY-55 §2 : engagement et pièces facultatives (adresses du stockage privé du formulaire).
  startReadiness: z.enum(START_READINESS),
  payer: z.enum(PAYERS),
  priceAcknowledged: z.boolean().optional(),
  transcriptsUrl: z.string().max(500).optional().or(z.literal("")),
  passportScanUrl: z.string().max(500).optional().or(z.literal("")),
  targetIntake: z.enum(INTAKES),

  referred: z.enum(["yes", "no"]),
  partnerDeclared: z.string().optional(),
  discoverySource: z.string().optional(),
  consentGiven: z.boolean().refine((v) => v === true, "consent"),

  // anti-robot
  siteWeb: z.string().max(0).optional().or(z.literal("")),
  submissionDurationSec: z.number().optional(),

  locale: z.enum(["fr", "en"]).default("fr"),
  srcParam: z.string().optional(),
  /** Offre choisie sur /offres (PACK-03), ex. « MA-24 ». */
  offerRef: z.string().trim().max(10).optional().catch(undefined),

  // Mesure des conversions (PACK-04) — jamais bloquant : une valeur invalide est ignorée.
  attribution: attributionSchema.nullish().catch(null),
  marketingConsent: z.boolean().optional().catch(false),
  fbp: z.string().max(200).optional().catch(undefined),
  fbc: z.string().max(700).optional().catch(undefined),
  pageUrl: z.string().max(500).optional().catch(undefined),
  /** ODY-55 §4 : jeton du brouillon serveur, marqué « envoyé » à la soumission. */
  draftId: z.string().regex(/^[A-Za-z0-9_-]{20,40}$/).optional().catch(undefined),
});

export const intakeSchema = intakeBaseSchema.superRefine((d, ctx) => {
  if (d.passportStatus === "valid") {
    if (!isValidPassportNumber(d.passportNumber ?? "")) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["passportNumber"], message: "passportNumber" });
    if (!isFuturePassportExpiry(d.passportExpiry ?? "")) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["passportExpiry"], message: "passportExpired" });
  }
  if (d.averageScale === "unknown" && !isIntakeFileUrl(d.transcriptsUrl, "transcripts")) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["transcriptsUrl"], message: "transcriptsRequired" });
  }
  if (d.transcriptsUrl && !isIntakeFileUrl(d.transcriptsUrl, "transcripts")) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["transcriptsUrl"], message: "invalid" });
  }
  if (d.passportScanUrl && !isIntakeFileUrl(d.passportScanUrl, "passport")) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["passportScanUrl"], message: "invalid" });
  }
  if (!d.priceAcknowledged && firstInstallment(PROGRAM_BY_LEVEL[d.targetLevel]) != null) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["priceAcknowledged"], message: "priceAck" });
  }
  if (!allowedLevels(d.highestDegree).includes(d.targetLevel)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["targetLevel"], message: "required" });
  }
  if (d.averageScale !== "unknown" && !isValidAverage(parseDecimal(d.averageValue), d.averageScale)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["averageValue"], message: "average" });
  }
  if (isScoredCertificate(d.englishCertificate) && !isValidEnglishScore(d.englishCertificate, parseDecimal(d.englishScore))) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["englishScore"], message: "englishScore" });
  }
  if (d.englishCertificate === "none" && !["yes", "little", "no"].includes(d.englishLevel ?? "")) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["englishLevel"], message: "required" });
  }
  if (hasBacOrAbove(d.highestDegree)) {
    const menu = usesBacSeriesMenu(d.country);
    if (!d.bacSeries || (menu ? d.bacSeries === "foreign" : d.bacSeries !== "foreign")) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["bacSeries"], message: "required" });
    } else if (BAC_DETAIL_REQUIRED.includes(d.bacSeries) && !d.bacSeriesDetail?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["bacSeriesDetail"], message: "required" });
    }
  }
  if (d.domains.includes("autre") && !d.fieldOther?.trim()) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["fieldOther"], message: "required" });
  }
});

export type IntakeInput = z.infer<typeof intakeSchema>;
