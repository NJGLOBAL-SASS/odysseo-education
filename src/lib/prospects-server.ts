import "server-only";

import { prisma } from "@/lib/prisma";

export type SentFile = { candidateId: string; code: string };

/**
 * Prospects qui ont ensuite envoyé leur dossier complet (même WhatsApp, dossier reçu après la réponse
 * courte) : il n'y a plus à les relancer. Calculé à la lecture, donc valable aussi pour les anciens
 * prospects. Un dossier plus ancien que la réponse courte ne compte pas.
 */
export async function prospectsWithFile(): Promise<Map<string, SentFile>> {
  // candidates."createdAt" est en UTC sans fuseau, prospects.created_at avec fuseau.
  const rows = await prisma.$queryRaw<{ id: string; candidateId: string; code: string }[]>`
    SELECT DISTINCT ON (p.id) p.id, c.id AS "candidateId", c.code
    FROM prospects p
    JOIN candidates c ON c.whatsapp = p.whatsapp AND c."createdAt" AT TIME ZONE 'UTC' >= p.created_at
    ORDER BY p.id, c."createdAt" DESC`;
  return new Map(rows.map(({ id, ...file }) => [id, file]));
}
