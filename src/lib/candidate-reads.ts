/**
 * ODY-56 · Bloc 5 (option unreadPerMember) · Dossiers non lus, par membre (comme WhatsApp).
 * « Non lu » = aucune ligne (membre, dossier) dans candidate_reads. Les dossiers reçus avant
 * l'arrivée du membre dans l'équipe ne comptent pas. Table absente → jamais d'erreur.
 */
import "server-only";

import { prisma } from "@/lib/prisma";

export async function unreadCount(userId: string): Promise<number> {
  try {
    const [r] = await prisma.$queryRawUnsafe<{ n: number }[]>(
      `SELECT count(*)::int AS n FROM candidates c JOIN users u ON u.id = $1
       WHERE c."createdAt" > u."createdAt"
         AND NOT EXISTS (SELECT 1 FROM candidate_reads r WHERE r.user_id = $1 AND r.candidate_id = c.id)`,
      userId,
    );
    return r?.n ?? 0;
  } catch {
    return 0;
  }
}

/** Parmi `ids`, ceux que ce membre n'a pas encore ouverts. */
export async function unreadIds(userId: string, ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  try {
    const rows = await prisma.$queryRawUnsafe<{ id: string }[]>(
      `SELECT c.id FROM candidates c JOIN users u ON u.id = $1
       WHERE c.id = ANY($2::text[]) AND c."createdAt" > u."createdAt"
         AND NOT EXISTS (SELECT 1 FROM candidate_reads r WHERE r.user_id = $1 AND r.candidate_id = c.id)`,
      userId,
      ids,
    );
    return new Set(rows.map((r) => r.id));
  } catch {
    return new Set();
  }
}

export async function markRead(userId: string, candidateId: string) {
  await prisma
    .$executeRawUnsafe(
      `INSERT INTO candidate_reads (user_id, candidate_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      userId,
      candidateId,
    )
    .catch((err) => console.error("[non-lus] marquage impossible :", err));
}

/** « Marquer comme non lu » : retire seulement l'accusé de lecture de CE membre (le dossier ne change pas). */
export async function markUnread(userId: string, candidateId: string) {
  await prisma.$executeRawUnsafe(`DELETE FROM candidate_reads WHERE user_id = $1 AND candidate_id = $2`, userId, candidateId);
}
