import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/seo";

/**
 * ODY-55 §7 : lien privé du rapport (/rapport/{jeton}), sans espace étudiant. Seule l'empreinte
 * SHA-256 du jeton est gardée : chaque copie crée un nouveau lien et l'ancien cesse de fonctionner.
 */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function newReportLink(reportId: string, locale = "fr") {
  const token = randomBytes(24).toString("base64url");
  await prisma.admissionReport.update({ where: { id: reportId }, data: { publicTokenHash: hashToken(token) } });
  return `${SITE_URL}/${locale === "en" ? "en" : "fr"}/rapport/${token}`;
}

export async function reportByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{30,40}$/.test(token)) return null;
  return prisma.admissionReport.findUnique({
    where: { publicTokenHash: hashToken(token) },
    include: { candidate: { select: { fullName: true, code: true, locale: true } } },
  });
}
