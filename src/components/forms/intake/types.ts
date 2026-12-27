export type IntakeDraft = {
  fullName: string;
  whatsapp: string;
  /** Code ISO de l'indicatif choisi (non envoyé : sert à l'affichage, ex. USA / Canada). */
  whatsappCountry: string;
  email: string;
  dateOfBirth: string;
  country: string;
  city: string;
  /** Destinataires du rapport (06/12/2026) : qui remplit, et à qui envoyer le rapport. */
  filledBy: "" | "student" | "parent";
  managedBy: "" | "self" | "parent" | "guardian";
  reportRecipients: "" | "student" | "parent" | "both";
  /** ODY-59 : langue du rapport (pré-remplie avec la langue du formulaire). */
  reportLanguage: "" | "fr" | "en";
  guardianName: string;
  guardianLink: string;
  guardianWhatsapp: string;
  guardianWhatsappCountry: string;

  currentSituation: string;
  highestDegree: string;
  degreeOther: string;
  degreeYear: string;
  /** PACK-01 : filière du diplôme (filiereDiplome), moyenne structurée, diplômes originaux. */
  degreeField: string;
  /** ODY-52 : série du bac (code BAC_SERIES) et précision (série exacte ou matières GCE). */
  bacSeries: string;
  bacSeriesDetail: string;
  averageValue: string;
  averageScale: string;
  originalDiplomas: "" | "yes" | "notYet";
  /** ODY-55 : diplôme en cours (libellé de la liste, ou "none"). */
  currentDegree: string;
  /** ODY-55 : moyenne exacte inconnue → photo des relevés obligatoire. */
  averageUnknown: boolean;
  /** ODY-55 : tranche de budget annuel (BUDGET_BANDS), remplace la question « Financement ». */
  budgetBand: string;
  /** ODY-55 §2 : engagement (dernière étape) et pièces facultatives (adresses privées). */
  startReadiness: string;
  payer: string;
  priceAcknowledged: boolean;
  transcriptsUrl: string;
  passportScanUrl: string;

  targetLevel: string;
  /** PACK-01 : domaines souhaités (codes, 2 maximum) — remplace l'ancien choix unique. */
  domains: string[];
  fieldOther: string;
  passportStatus: string;
  /** ODY-52 : demandés quand le passeport est « Valide ». Date au format AAAA-MM-JJ. */
  passportNumber: string;
  passportExpiry: string;
  englishCertificate: string;
  englishScore: string;
  /** Oui / Un peu / Non : demandé seulement sans certificat ni études en anglais. */
  englishLevel: string;
  hsk: string;
  bankStatement: string;
  fundingPlan: string;
  targetIntake: string;

  referred: "" | "yes" | "no";
  partnerDeclared: string;
  discoverySource: string;
  consentGiven: boolean;

  siteWeb: string; // honeypot

  /** ODY-58 (formulaire en deux voies) : premier écran validé, et domaine libre de la réponse courte. */
  gateDone: boolean;
  prospectField: string;
};

export const emptyDraft: IntakeDraft = {
  fullName: "",
  whatsapp: "",
  whatsappCountry: "",
  email: "",
  dateOfBirth: "",
  country: "",
  city: "",
  filledBy: "",
  managedBy: "",
  reportRecipients: "both",
  reportLanguage: "",
  guardianName: "",
  guardianLink: "",
  guardianWhatsapp: "",
  guardianWhatsappCountry: "",
  currentSituation: "",
  highestDegree: "",
  degreeOther: "",
  degreeYear: "",
  degreeField: "",
  bacSeries: "",
  bacSeriesDetail: "",
  averageValue: "",
  averageScale: "",
  originalDiplomas: "",
  currentDegree: "",
  averageUnknown: false,
  budgetBand: "",
  startReadiness: "",
  payer: "",
  priceAcknowledged: false,
  transcriptsUrl: "",
  passportScanUrl: "",
  targetLevel: "",
  domains: [],
  fieldOther: "",
  passportStatus: "",
  passportNumber: "",
  passportExpiry: "",
  englishCertificate: "",
  englishScore: "",
  englishLevel: "",
  hsk: "",
  bankStatement: "",
  fundingPlan: "",
  targetIntake: "",
  referred: "",
  partnerDeclared: "",
  discoverySource: "",
  consentGiven: false,
  siteWeb: "",
  gateDone: false,
  prospectField: "",
};

export type StepErrors = Partial<Record<keyof IntakeDraft, string>>;

/** Parrainage reconnu via le lien /r/CODE (pré-remplit et verrouille l'étape Validation). */
export type ReferralInfo = { code: string; partnerName: string };
