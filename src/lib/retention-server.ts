import "server-only";

import { prisma } from "@/lib/prisma";
import { deleteBlobs } from "@/lib/documents-server";
import { isIntakeFileUrl } from "@/lib/intake-files";
import { draftRetentionLimit, prospectRetentionLimit } from "@/lib/retention";

/** Photos déposées dans un brouillon (relevés, passeport). */
function draftFiles(data: unknown): string[] {
  const d = (data ?? {}) as { transcriptsUrl?: unknown; passportScanUrl?: unknown };
  const urls: string[] = [];
  if (typeof d.transcriptsUrl === "string" && isIntakeFileUrl(d.transcriptsUrl, "transcripts")) urls.push(d.transcriptsUrl);
  if (typeof d.passportScanUrl === "string" && isIntakeFileUrl(d.passportScanUrl, "passport")) urls.push(d.passportScanUrl);
  return urls;
}

/** Un fichier repris par un dossier envoyé appartient à ce dossier : jamais supprimé ici. */
async function unusedFiles(urls: string[]) {
  if (urls.length === 0) return [];
  const used = await prisma.candidate.findMany({
    where: { OR: [{ transcriptsUrl: { in: urls } }, { passportScanUrl: { in: urls } }] },
    select: { transcriptsUrl: true, passportScanUrl: true },
  });
  const kept = new Set(used.flatMap((c) => [c.transcriptsUrl, c.passportScanUrl]));
  return [...new Set(urls)].filter((u) => !kept.has(u));
}

/**
 * O4 : efface les brouillons sans activité depuis 60 jours et les prospects sans contact depuis
 * 12 mois, avec leurs fichiers. Les dossiers envoyés ne sont jamais touchés.
 */
export async function purgeStaleIntake(now = new Date()) {
  const drafts = await prisma.intakeDraft.findMany({
    where: { updatedAt: { lt: draftRetentionLimit(now) } },
    select: { id: true, data: true },
    take: 500,
  });
  const files = await unusedFiles(drafts.flatMap((d) => draftFiles(d.data)));
  if (drafts.length > 0) await prisma.intakeDraft.deleteMany({ where: { id: { in: drafts.map((d) => d.id) } } });
  await deleteBlobs(files);
  const prospects = await prisma.prospect.deleteMany({ where: { updatedAt: { lt: prospectRetentionLimit(now) } } });
  return { drafts: drafts.length, files: files.length, prospects: prospects.count };
}
