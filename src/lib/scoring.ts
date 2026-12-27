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

export function bandOf(score: number): SeriousnessBand {
  return score >= 70 ? "A" : score >= 40 ? "B" : "C";
}
