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
import { BUDGET_LABEL, FORMULA_LABEL, NEEDS_VISA_LABEL, RESALE_LABEL, formatBizCode, travelLabel, type Formula } from "./options";

/** Prochain numéro BIZ-xxx (séquence Postgres, sûre en cas d'envois simultanés). */
export async function nextBizCode(): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const [{ n }] = await prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT nextval('business_request_seq')::int AS n`);
    const code = formatBizCode(n);
    if (!(await prisma.businessRequest.findUnique({ where: { code }, select: { id: true } }))) return code;
  }
  throw new Error("business_request_seq : aucun numéro libre");
}

const label = <T extends string>(map: Record<T, string>, v: string) => map[v as T] ?? v;

/** En-tête de l'alerte : « BIZ-001 · Formule : … · Pays : … · Visa : … · Budget : … · Dates : … ». */
export function bizAlertHeadline(r: Pick<BusinessRequest, "code" | "formula" | "country" | "needsVisa" | "budgetRange" | "travelPeriod">) {
  return [
    r.code,
    `Formule : ${label(FORMULA_LABEL, r.formula as Formula)}`,
    `Pays : ${r.country}`,
    `Visa : ${label(NEEDS_VISA_LABEL, r.needsVisa)}`,
    `Budget : ${label(BUDGET_LABEL, r.budgetRange)}`,
    `Dates : ${travelLabel(r.travelPeriod)}`,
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
      ["Pays de résidence", r.country],
      ["Nationalité", r.nationality],
      ["Formule", label(FORMULA_LABEL, r.formula as Formula)],
      ["Visa d'affaires", label(NEEDS_VISA_LABEL, r.needsVisa)],
      ["Produits / secteur", r.products],
      ["Marché de revente", label(RESALE_LABEL, r.resaleMarket)],
      ["Budget d'achat", label(BUDGET_LABEL, r.budgetRange)],
      ["Dates", travelLabel(r.travelPeriod)],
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
