/**
 * ODY-56 · Bloc 2 · Référence de dossier.
 * Option sequentialCodes : AUD-098, AUD-099… ou ODY-1001, ODY-1002…, tirée d'une séquence Postgres, sûre en cas
 * d'envois simultanés. La référence est seulement AFFICHÉE : les liens privés gardent un jeton aléatoire.
 * Sans l'option, ou si le compteur est indisponible : 6 caractères aléatoires. Les anciens codes restent valables.
 */
import "server-only";

import { brand } from "@/brand";
import { prisma } from "@/lib/prisma";
import { generateCandidateCode } from "@/lib/utils";

export const formatSequentialCode = (n: number) => `${brand.filePrefix}-${String(n).padStart(3, "0")}`;

export async function nextCandidateCode(): Promise<string> {
  if (!brand.features.sequentialCodes) return generateCandidateCode();
  try {
    for (let i = 0; i < 20; i++) {
      const [{ n }] = await prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT nextval('candidate_code_seq')::int AS n`);
      const code = formatSequentialCode(n);
      // Numéro déjà pris (point de départ ramené en arrière dans Paramètres) : on passe au suivant.
      if (!(await prisma.candidate.findUnique({ where: { code }, select: { id: true } }))) return code;
    }
  } catch (err) {
    console.error("[référence] compteur indisponible, code aléatoire :", err);
  }
  return generateCandidateCode();
}

/** Paramètres : prochain numéro distribué = `start` (la séquence n'est jamais supprimée). */
export async function setCandidateCodeStart(start: number) {
  await prisma.$executeRawUnsafe(`SELECT setval('candidate_code_seq', $1, false)`, start);
}

/** Prochain numéro qui sera distribué (affiché dans Paramètres). */
export async function peekNextCandidateNumber(): Promise<number | null> {
  try {
    const [r] = await prisma.$queryRawUnsafe<{ last_value: number; is_called: boolean }[]>(
      `SELECT last_value::int AS last_value, is_called FROM candidate_code_seq`,
    );
    return r.is_called ? r.last_value + 1 : r.last_value;
  } catch {
    return null;
  }
}
