/**
 * Rubrique Business : numéro de demande et alerte à l'équipe (serveur seulement).
 */
import "server-only";

import type { BusinessRequest } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";
import { sendEmail, emailLayout, emailRows } from "@/lib/notifications/email";
import { sendPush } from "@/lib/notifications/push";
import { sendTelegram } from "@/lib/notifications/telegram";
import { teamUrl } from "@/lib/notifications";
import {
  CHINA_CITY_LABEL,
  DESTINATION_LABEL,
  ECOM_LEVEL_LABEL,
  NEEDS_VISA_LABEL,
  OFFER_LABEL,
  PROFILE_LABEL,
  budgetLabel,
  formatBizCode,
  travelLabel,
} from "./options";
import type { Currency } from "@/brand/audy/business";

/** Prochain numéro BIZ-xxx (séquence Postgres, sûre en cas d'envois simultanés). */
export async function nextBizCode(): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const [{ n }] = await prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT nextval('business_request_seq')::int AS n`);
    const code = formatBizCode(n);
    if (!(await prisma.businessRequest.findUnique({ where: { code }, select: { id: true } }))) return code;
  }
  throw new Error("business_request_seq : aucun numéro libre");
}

const label = <T extends string>(map: Record<T, string>, v: string | null | undefined) => (v ? (map[v as T] ?? v) : "");

const VISA_CASE_LABEL = { exempt: "Exempté (pas de procédure)", africa: "Afrique : devis selon le profil", diaspora: "Diaspora : étude puis rapport" };

/** En-tête de l'alerte : « BIZ-001 · Offre : … · Profil : … · Pays : … · Budget : … · Visa : … ». */
export function bizAlertHeadline(
  r: Pick<BusinessRequest, "code" | "offer" | "profile" | "country" | "budgetRange" | "currency" | "needsVisa" | "visaCase">,
) {
  return [
    r.code,
    `Offre : ${label(OFFER_LABEL, r.offer)}`,
    `Profil : ${label(PROFILE_LABEL, r.profile)}`,
    `Pays : ${r.country}`,
    `Budget : ${budgetLabel(r.budgetRange, r.currency as Currency)}`,
    `Visa : ${r.visaCase ? label(VISA_CASE_LABEL, r.visaCase) : label(NEEDS_VISA_LABEL, r.needsVisa) || "—"}`,
  ].join(" · ");
}

/**
 * « Nouvelle demande Business » : e-mail aux adresses des alertes (Paramètres : Audy, copie à
 * l'admin), notification aux comptes choisis, groupe Telegram. Chaque canal est indépendant.
 * Les e-mails clients restent désactivés chez Audy (D12) : seule cette alerte interne part.
 */
export async function notifyNewBusinessRequest(r: BusinessRequest) {
  const headline = bizAlertHeadline(r);
  const path = `/fr/dashboard/business?demande=${encodeURIComponent(r.code)}`;
  const subject = `Nouvelle demande Business ${headline}`;
  const html = emailLayout({
    title: "Nouvelle demande Business",
    intro: headline,
    bodyHtml: emailRows([
      ["Nom", r.fullName],
      ["WhatsApp", r.whatsapp],
      ["E-mail", r.email],
      ["Pays de résidence", r.country],
      ["Profil", label(PROFILE_LABEL, r.profile)],
      ["Offre", label(OFFER_LABEL, r.offer)],
      ["Produits ou projet", r.products],
      ["Budget d'achat", budgetLabel(r.budgetRange, r.currency as Currency)],
      ["Destination", label(DESTINATION_LABEL, r.destination)],
      ["Besoin d'un visa", label(NEEDS_VISA_LABEL, r.needsVisa)],
      ["Nationalité", r.nationality],
      ["Cas du visa", label(VISA_CASE_LABEL, r.visaCase)],
      ["Dates de voyage", r.travelPeriod ? travelLabel(r.travelPeriod) : ""],
      ["Ville en Chine", label(CHINA_CITY_LABEL, r.chinaCity)],
      ["Niveau e-commerce", label(ECOM_LEVEL_LABEL, r.ecomLevel)],
      ["Provenance", r.source ?? ""],
    ]),
    cta: { label: "Ouvrir les demandes Business", url: teamUrl(path) },
  });
  const [emails, pushUsers] = await Promise.all([
    getSetting("alert_emails").catch(() => [] as string[]),
    getSetting("alert_push_user_ids").catch(() => [] as string[]),
  ]);
  const body = `${r.fullName} · ${r.products}`.slice(0, 160);
  const results = await Promise.allSettled([
    ...emails.map((to) => sendEmail(to, subject, html, { teamAlert: true })),
    ...pushUsers.map((userId) => sendPush({ title: `Demande Business ${r.code}`, body, url: path }, { userId, badge: true })),
    sendTelegram(`💼 Nouvelle demande Business\n${headline}\n${body}\n👉 ${teamUrl(path)}`),
  ]);
  for (const res of results) if (res.status === "rejected") console.error("[business] alerte non envoyée :", res.reason);
}
