/**
 * ODY-55 §3 : score de sérieux d'une demande (0 à 100), calculé à la soumission, visible par
 * l'équipe uniquement. Tranche A ≥ 70 · B 40-69 · C < 40. Module pur, testé dans scoring.test.ts.
 */
import { allowedLevels } from "@/lib/qualification";

export type SeriousnessBand = "A" | "B" | "C";
export const BANDS: SeriousnessBand[] = ["A", "B", "C"];

export interface ScoreInput {
  highestDegree: string;
  targetLevel: string;
  averageKnown: boolean;
  transcriptsUrl?: string | null;
  passportScanUrl?: string | null;
  passportStatus: string;
  startReadiness?: string | null;
  payer?: string | null;
  /** Au moins une offre ouverte compatible (rentrée, niveau, budget) selon le moteur. */
  hasCompatibleOffer: boolean;
  /** Barème strict : moyenne sur 100 (null si inconnue) et tuteur joignable. */
  averagePct?: number | null;
  guardianReachable?: boolean;
}

export interface ScoreDetail {
  profil: number;
  passeport: number;
  demarrage: number;
  paiement: number;
  budget: number;
  documents: number;
}

export function seriousnessScore(i: ScoreInput): { score: number; band: SeriousnessBand; detail: ScoreDetail } {
  const detail: ScoreDetail = {
    profil: allowedLevels(i.highestDegree).includes(i.targetLevel) && (i.averageKnown || Boolean(i.transcriptsUrl)) ? 20 : 0,
    passeport: i.passportStatus === "valid" ? 20 : i.passportStatus === "inProgress" ? 10 : 0,
    demarrage: i.startReadiness === "week" ? 20 : i.startReadiness === "month" ? 10 : 0,
    paiement: i.payer === "self" || i.payer === "family" ? 15 : 0,
    budget: i.hasCompatibleOffer ? 15 : 0,
    documents: i.transcriptsUrl || i.passportScanUrl ? 10 : 0,
  };
  const score = Object.values(detail).reduce((a, b) => a + b, 0);
  return { score, band: bandOf(score), detail };
}

export interface StrictScoreDetail {
  offre: number;
  moyenne: number;
  demarrage: number;
  paiement: number;
  payeurJoignable: number;
}

/**
 * O1 : barème du formulaire strict. Passeport, relevé et niveau cohérent y sont obligatoires : ils ne
 * départagent plus personne. Le score reste enregistré avec le dossier : les anciens gardent le leur.
 */
export function strictScore(i: ScoreInput): { score: number; band: SeriousnessBand; detail: StrictScoreDetail } {
  const sur20 = i.averagePct == null ? null : i.averagePct / 5;
  const detail: StrictScoreDetail = {
    offre: i.hasCompatibleOffer ? 30 : 0,
    moyenne: sur20 == null ? 0 : sur20 >= 14 ? 25 : sur20 >= 12 ? 15 : sur20 >= 10 ? 8 : 0,
    demarrage: i.startReadiness === "week" ? 20 : i.startReadiness === "month" ? 10 : 0,
    paiement: i.payer === "self" || i.payer === "family" ? 15 : 0,
    payeurJoignable: i.payer === "self" || (i.payer === "family" && i.guardianReachable) ? 10 : 0,
  };
  const score = Object.values(detail).reduce((a, b) => a + b, 0);
  return { score, band: bandOf(score), detail };
}

/** Barème de la marque (option scoring). */
export const scoreFor = (scale: "base" | "strict", i: ScoreInput) => (scale === "strict" ? strictScore(i) : seriousnessScore(i));

export function bandOf(score: number): SeriousnessBand {
  return score >= 70 ? "A" : score >= 40 ? "B" : "C";
}
