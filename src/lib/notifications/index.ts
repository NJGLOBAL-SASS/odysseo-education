import type { Candidate, NotificationChannel, Partner, PartnerApplication } from "@prisma/client";

import { RECIPIENTS_LABEL, effectiveRecipients, filledByLabel } from "@/lib/report/recipients";
import { prisma } from "@/lib/prisma";
import { APP_TIME_ZONE } from "@/lib/utils";
import { budgetLabel, optionLabel } from "@/lib/intake-labels";
import { publicSiteUrl, referralLink } from "@/lib/referral";
import { sendEmail, emailLayout, emailRows, escapeHtml, textToHtml, styleRichHtml, type EmailAttachment } from "./email";
import { sendWhatsAppMessage } from "./whatsapp";
import { sendPush } from "./push";
import { sendTelegram } from "./telegram";
import { portalUrl } from "@/lib/portal/host";
import { brand } from "@/brand";
import { equivSuffix } from "@/brand/price";
import { getSetting } from "@/lib/settings";
import { profileText } from "@/lib/profile-text";
import { firstNameOf } from "@/lib/tracking-stages";

type ChannelResult = { sent: boolean | number; reason?: string };

/**
 * Exécute un envoi et journalise le résultat réel dans NotificationLog :
 * SENT seulement si le message est parti, SKIPPED si le canal n'est pas
 * configuré (ou personne à notifier), FAILED si le fournisseur a refusé.
 */
async function deliver(
  channel: NotificationChannel,
  recipient: string,
  send: () => Promise<ChannelResult>,
  extra: { subject?: string; candidateId?: string } = {}
) {
  const log = await prisma.notificationLog.create({
    data: { channel, recipient, subject: extra.subject, candidateId: extra.candidateId },
  });
  try {
    const result = await send();
    const ok = typeof result.sent === "number" ? result.sent > 0 : result.sent;
    await prisma.notificationLog.update({
      where: { id: log.id },
      data: ok ? { status: "SENT" } : { status: "SKIPPED", error: result.reason },
    });
    return ok;
  } catch (err) {
    await prisma.notificationLog.update({
      where: { id: log.id },
      data: { status: "FAILED", error: String(err).slice(0, 1000) },
    });
    return false;
  }
}

/** Destinataires email des alertes équipe : NOTIFY_ADMIN_EMAILS + préférences individuelles. */
async function staffEmailRecipients() {
  const fromEnv = (process.env.NOTIFY_ADMIN_EMAILS || `admin@${brand.domain}`)
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const prefs = await prisma.notificationPreference.findMany({
    select: { emailOnNewLead: true, user: { select: { email: true } } },
  });
  const optedIn = prefs.filter((p) => p.emailOnNewLead).map((p) => p.user.email.toLowerCase());
  const optedOut = new Set(prefs.filter((p) => !p.emailOnNewLead).map((p) => p.user.email.toLowerCase()));

  return [...new Set([...fromEnv, ...optedIn])].filter((e) => !optedOut.has(e));
}

/** URL absolue sur le sous-domaine équipe (dashboard, connexion, réinitialisation). */
export function teamUrl(path: string) {
  const host = process.env.TEAM_HOSTNAME;
  if (!host) return `${publicSiteUrl()}${path}`;
  const protocol = host.includes("localhost") ? "http" : "https";
  return `${protocol}://${host}${path}`;
}

/**
 * Déclenché à chaque nouvelle candidature. Alerte l'équipe sur les 3 canaux
 * (email / WhatsApp / push) — chaque canal est indépendant : l'échec de l'un
 * n'empêche pas les autres.
 */
export async function notifyNewCandidate(candidate: Candidate & { partner?: Partner | null }, telegramText?: string) {
  if (brand.features.alertSettings) return notifyChosenRecipients(candidate, telegramText);
  const adminWhatsApp = process.env.WHATSAPP_ADMIN_NUMBER;
  const level = optionLabel("targetLevel", candidate.targetLevel);

  const subject = `Nouveau dossier — ${candidate.fullName} (${candidate.code})`;
  const summary = `${candidate.fullName} · ${candidate.country}, ${candidate.city} · ${level}`;
  const detailPath = `/fr/dashboard/candidatures/${candidate.id}`;

  const html = emailLayout({
    title: "Nouvelle candidature reçue",
    intro: `Dossier ${candidate.code}`,
    bodyHtml: emailRows([
      ["Nom", candidate.fullName],
      ["WhatsApp", candidate.whatsapp],
      ["Email", candidate.email],
      ["Pays / ville", `${candidate.country}, ${candidate.city}`],
      ["Rempli par", filledByLabel(candidate)],
      ["Géré par", optionLabel("managedBy", candidate.managedBy)],
      ["Rapport à envoyer à", RECIPIENTS_LABEL[effectiveRecipients(candidate)]],
      ["Parent / tuteur", candidate.guardianName ? `${candidate.guardianName} · ${candidate.guardianWhatsapp ?? ""}` : ""],
      ["Niveau visé", level],
      ["Domaine", candidate.fieldOfStudy],
      ["Budget", budgetLabel(candidate)],
      ["Rentrée", optionLabel("targetIntake", candidate.targetIntake)],
      ["Partenaire", candidate.partner ? `${candidate.partner.fullName} (${candidate.partner.referralCode})` : ""],
    ]),
    cta: { label: "Ouvrir le dossier", url: teamUrl(detailPath) },
  });

  const recipients = await staffEmailRecipients();

  await Promise.all([
    ...recipients.map((to) =>
      deliver("EMAIL", to, () => sendEmail(to, subject, html), { subject, candidateId: candidate.id })
    ),

    adminWhatsApp
      ? deliver(
          "WHATSAPP",
          adminWhatsApp,
          () => sendWhatsAppMessage(adminWhatsApp, `Nouveau dossier ${brand.shortName} : ${summary} (${candidate.code})`),
          { candidateId: candidate.id }
        )
      : Promise.resolve(),

    deliver(
      "PUSH",
      "équipe",
      () => sendPush({ title: "Nouvelle candidature", body: summary, url: detailPath }, { badge: true }),
      { subject: "Nouvelle candidature", candidateId: candidate.id }
    ),

    // PACK-12 : groupe Telegram de l'équipe (profil + brouillon d'offres).
    deliver(
      "TELEGRAM",
      "groupe équipe",
      () => sendTelegram(telegramText ?? `🔔 Nouveau profil ${candidate.code}\n${summary}\n👉 ${teamUrl(detailPath)}`),
      { subject, candidateId: candidate.id }
    ),
  ]);
}

/** « Paul K. » : prénom + initiale du nom de famille (formulaire « NOM Prénom »). */
export function shortName(fullName: string) {
  const first = firstNameOf(fullName);
  const other = fullName.trim().split(/\s+/).find((w) => w.toLowerCase() !== first.toLowerCase());
  return other ? `${first} ${other.charAt(0).toUpperCase()}.` : first;
}

/**
 * ODY-56 · Bloc 4 (option alertSettings) : à CHAQUE dossier, push aux comptes choisis dans Paramètres
 * et e-mail aux adresses choisies (profil complet, sans numéro de passeport). Telegram / WhatsApp
 * inchangés. "fallback" : aucun choix enregistré → destinataires habituels, jamais d'alerte perdue.
 */
async function notifyChosenRecipients(candidate: Candidate & { partner?: Partner | null }, telegramText?: string) {
  const level = optionLabel("targetLevel", candidate.targetLevel);
  const intake = optionLabel("targetIntake", candidate.targetIntake);
  const band = candidate.seriousnessBand ?? "—";
  const detailPath = `/fr/dashboard/candidatures/${candidate.id}`;
  const title = `Nouveau dossier ${candidate.code}`;
  const body = `${shortName(candidate.fullName)} · ${level} ${intake} · score ${band} · ${candidate.country}`;
  const subject = `Nouveau dossier ${candidate.code} · ${level} ${intake} · score ${band}`;
  const partnerLine = candidate.partner ? `\nPartenaire : ${candidate.partner.fullName} (${candidate.partner.referralCode})` : "";
  const html = emailLayout({
    title,
    intro: body,
    bodyHtml: `<pre style="margin:0;font:14px/1.55 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;color:${brand.colors.ink}">${escapeHtml(profileText(candidate) + partnerLine)}</pre>`,
    cta: { label: "Ouvrir la fiche", url: teamUrl(detailPath) },
  });
  const [chosenEmails, pushUsers] = await Promise.all([getSetting("alert_emails"), getSetting("alert_push_user_ids")]);
  const fallback = brand.features.alertSettings === "fallback";
  const emails = chosenEmails.length || !fallback ? chosenEmails : await staffEmailRecipients();
  const adminWhatsApp = process.env.WHATSAPP_ADMIN_NUMBER;

  await Promise.all([
    pushUsers.length || !fallback
      ? Promise.resolve()
      : deliver("PUSH", "équipe", () => sendPush({ title, body, url: detailPath }, { badge: true }), { subject: title, candidateId: candidate.id }),
    ...pushUsers.map((userId) =>
      deliver("PUSH", userId, () => sendPush({ title, body, url: detailPath }, { userId, badge: true }), { subject: title, candidateId: candidate.id }),
    ),
    ...emails.map((to) =>
      deliver("EMAIL", to, () => sendEmail(to, subject, html, { teamAlert: true }), { subject, candidateId: candidate.id }),
    ),
    adminWhatsApp
      ? deliver("WHATSAPP", adminWhatsApp, () => sendWhatsAppMessage(adminWhatsApp, `${title} : ${body}`), { candidateId: candidate.id })
      : Promise.resolve(),
    deliver("TELEGRAM", "groupe équipe", () => sendTelegram(telegramText ?? `🔔 ${title}\n${body}\n👉 ${teamUrl(detailPath)}`), {
      subject,
      candidateId: candidate.id,
    }),
  ]);
}

/**
 * Alerte équipe générique (ODY-15 : alerte de 8 h, PACK-13 : rapports touchés) :
 * Telegram + e-mail aux destinataires des alertes, avec un lien vers le tableau de bord.
 */
export async function notifyTeamAlert(a: { subject: string; text: string; path: string; cta?: string }) {
  const url = teamUrl(a.path);
  const html = emailLayout({
    title: a.subject,
    intro: "",
    bodyHtml: `<p style="margin:0;font-size:15px;color:${brand.colors.ink};white-space:pre-line">${escapeHtml(a.text)}</p>`,
    cta: { label: a.cta ?? "Ouvrir le tableau de bord", url },
  });
  const recipients = await staffEmailRecipients();
  await Promise.all([
    deliver("TELEGRAM", "groupe équipe", () => sendTelegram(`${a.text}\n👉 ${url}`), { subject: a.subject }),
    ...recipients.map((to) => deliver("EMAIL", to, () => sendEmail(to, a.subject, html), { subject: a.subject })),
  ]);
}

/** Email de bienvenue envoyé au partenaire avec son code et son lien de parrainage. */
export async function notifyPartnerWelcome(partner: Partner) {
  const link = referralLink(partner.referralCode);
  const portal = `${publicSiteUrl()}/fr/espace-partenaire/${partner.referralCode}`;
  const subject = `Votre lien de parrainage ${brand.name}`;

  const html = emailLayout({
    title: `Bienvenue dans le programme partenaires, ${partner.fullName.split(/\s+/)[0]} !`,
    intro:
      "Partagez simplement votre lien : chaque personne qui remplit le formulaire depuis ce lien vous est attribuée automatiquement, sans code à taper.",
    bodyHtml: `${emailRows([
      ["Votre code", partner.referralCode],
      ["Votre lien", link],
    ])}
      <p style="margin:16px 0 0;font-size:14px;color:${brand.colors.muted}">Suivez vos dossiers et vos points dans votre espace partenaire :
      <a href="${escapeHtml(portal)}" style="color:${brand.colors.ink};font-weight:700">${escapeHtml(portal)}</a></p>`,
    cta: { label: "Ouvrir mon lien", url: link },
  });

  return deliver("EMAIL", partner.email, () => sendEmail(partner.email, subject, html), { subject });
}

/** Envoi de test depuis la page Paramètres, pour vérifier chaque canal. */
export async function sendTestNotification(
  channel: "EMAIL" | "PUSH" | "WHATSAPP",
  user: { id: string; email: string }
) {
  if (channel === "EMAIL") {
    const subject = `Test de notification — ${brand.shortName}`;
    const html = emailLayout({
      title: "Les emails fonctionnent ✔",
      intro: "Ceci est un email de test envoyé depuis les paramètres du tableau de bord.",
      bodyHtml: emailRows([["Envoyé le", new Date().toLocaleString("fr-FR", { timeZone: APP_TIME_ZONE })]]),
    });
    return deliver("EMAIL", user.email, () => sendEmail(user.email, subject, html), { subject });
  }

  if (channel === "PUSH") {
    return deliver(
      "PUSH",
      user.email,
      () =>
        sendPush(
          { title: `Test ${brand.shortName}`, body: "Les notifications push fonctionnent sur cet appareil.", url: "/fr/dashboard" },
          { userId: user.id }
        ),
      { subject: "Test" }
    );
  }

  const to = process.env.WHATSAPP_ADMIN_NUMBER || "";
  return deliver("WHATSAPP", to || "—", async () =>
    to ? sendWhatsAppMessage(to, `Test ${brand.shortName} : les alertes WhatsApp fonctionnent.`) : { sent: false, reason: "WHATSAPP_ADMIN_NUMBER manquant" }
  );
}

/**
 * Accusé de réception envoyé au candidat : son code dossier et le rappel que
 * WhatsApp + email sont les deux canaux officiels de sa procédure.
 */
export async function notifyCandidateConfirmation(candidate: Candidate) {
  if (!candidate.email) return false;
  const en = candidate.locale === "en";
  const firstName = candidate.fullName.trim().split(/\s+/).slice(-1)[0] ?? "";
  const subject = en
    ? `Your application ${candidate.code} has been received`
    : `Votre dossier ${candidate.code} est bien enregistré`;

  const html = emailLayout({
    title: en ? `Thank you ${firstName}!` : `Merci ${firstName} !`,
    intro: en
      ? "Your application has been received. Keep your file code: it is used to track your application."
      : "Votre dossier est bien enregistré. Gardez votre code dossier : il sert à suivre votre procédure.",
    bodyHtml: `${emailRows([
      [en ? "File code" : "Code dossier", candidate.code],
      [en ? "Target level" : "Niveau visé", optionLabel("targetLevel", candidate.targetLevel, candidate.locale)],
      [en ? "Field of study" : "Domaine", candidate.fieldOfStudy],
      ["WhatsApp", candidate.whatsapp],
      ["Email", candidate.email],
    ])}
      <p style="margin:16px 0 0;font-size:14px;line-height:1.5;color:${brand.colors.ink};background:${brand.colors.bg};border-left:3px solid ${brand.colors.primary};padding:12px 14px;border-radius:0 8px 8px 0">${
        en
          ? "<b>Your contact channels:</b> all information about your application (progress, documents to provide, proposals) will be sent to you only on the WhatsApp number and email address above. If one of them is wrong, reply to us on WhatsApp."
          : "<b>Vos canaux de contact :</b> toutes les informations liées à votre procédure (avancement du dossier, documents à fournir, propositions) vous seront communiquées uniquement sur le numéro WhatsApp et l'adresse email ci-dessus. Si l'un d'eux est erroné, signalez-le-nous sur WhatsApp."
      }</p>
      <p style="margin:16px 0 0;font-size:14px;color:${brand.colors.muted}">${
        en
          ? `Next step: our team reviews your profile and gets back to you within ${brand.replyHours} hours.`
          : `Prochaine étape : notre équipe étudie votre profil et revient vers vous sous ${brand.replyHours} heures.`
      }</p>`,
  });

  return deliver("EMAIL", candidate.email, () => sendEmail(candidate.email!, subject, html), {
    subject,
    candidateId: candidate.id,
  });
}

/** Lien de réinitialisation du mot de passe (valable 1 heure, usage unique). */
export async function sendPasswordResetEmail(user: { email: string; name: string | null }, link: string) {
  const subject = `Réinitialisation de votre mot de passe — ${brand.shortName}`;
  const html = emailLayout({
    title: "Réinitialiser votre mot de passe",
    intro: `Bonjour${user.name ? ` ${user.name.split(/\s+/)[0]}` : ""}, une demande de réinitialisation a été faite pour votre compte de l'espace équipe.`,
    bodyHtml: `<p style="margin:0;font-size:14px;color:${brand.colors.muted}">Ce lien est valable <b>1 heure</b> et ne peut servir qu'une seule fois. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email : votre mot de passe actuel reste inchangé.</p>
      <p style="margin:16px 0 0;font-size:12px;color:${brand.colors.muted};word-break:break-all">Lien direct : ${escapeHtml(link)}</p>`,
    cta: { label: "Choisir un nouveau mot de passe", url: link },
  });
  return deliver("EMAIL", user.email, () => sendEmail(user.email, subject, html), { subject });
}

/** Alerte de sécurité après un changement de mot de passe. */
export async function sendPasswordChangedEmail(user: { email: string }) {
  const subject = `Votre mot de passe a été modifié — ${brand.shortName}`;
  const html = emailLayout({
    title: "Mot de passe modifié",
    intro: `Le mot de passe de votre compte a été modifié le ${new Date().toLocaleString("fr-FR", { timeZone: APP_TIME_ZONE })}.`,
    bodyHtml: `<p style="margin:0;font-size:14px;color:${brand.colors.muted}">Si vous n'êtes pas à l'origine de ce changement, contactez immédiatement un administrateur.</p>`,
    cta: { label: "Se connecter", url: teamUrl("/fr/login") },
  });
  return deliver("EMAIL", user.email, () => sendEmail(user.email, subject, html), { subject });
}

/** Invitation d'un nouveau membre : lien pour choisir son mot de passe (valable 7 jours). */
export async function sendTeamInvitationEmail(
  invitee: { email: string; name: string | null },
  invitedBy: string,
  link: string,
  loginUrl: string
) {
  const subject = `Invitation à l'espace équipe ${brand.name}`;
  const html = emailLayout({
    title: `Bienvenue dans l'équipe${invitee.name ? `, ${invitee.name.split(/\s+/)[0]}` : ""} !`,
    intro: `${invitedBy} vous a ajouté(e) à l'espace équipe d'${brand.name} (suivi des candidatures et des partenaires).`,
    bodyHtml: `<p style="margin:0;font-size:14px;color:${brand.colors.muted}">Pour activer votre compte, choisissez votre mot de passe avec le bouton ci-dessous. Ce lien est valable <b>7 jours</b> et ne sert qu'une fois.</p>
      <p style="margin:12px 0 0;font-size:14px;color:${brand.colors.muted}">Vous pouvez aussi vous connecter directement avec <b>Google</b> si ${escapeHtml(invitee.email)} est une adresse Google, depuis ${escapeHtml(loginUrl)}.</p>
      <p style="margin:16px 0 0;font-size:12px;color:${brand.colors.muted};word-break:break-all">Lien direct : ${escapeHtml(link)}</p>`,
    cta: { label: "Activer mon compte", url: link },
  });
  return deliver("EMAIL", invitee.email, () => sendEmail(invitee.email, subject, html), { subject });
}

const PROFILE_LABELS: Record<string, { fr: string; en: string }> = {
  student: { fr: "Étudiant(e) / ancien(ne) étudiant(e)", en: "Student / alumni" },
  teacher: { fr: "Enseignant(e) / encadrant(e)", en: "Teacher / mentor" },
  agency: { fr: "Agence / consultant(e)", en: "Agency / consultant" },
  creator: { fr: "Créateur(trice) de contenu", en: "Content creator" },
  counselor: { fr: "Conseiller(ère) d'orientation", en: "Guidance counsellor" },
  alumni_china: { fr: "Ancien(ne) étudiant(e) en Chine", en: "Former student in China" },
  association: { fr: "Association / école", en: "Association / school" },
  other: { fr: "Autre", en: "Other" },
};

export function partnerProfileLabel(profile: string, locale = "fr") {
  const entry = PROFILE_LABELS[profile];
  return entry ? entry[locale === "en" ? "en" : "fr"] : profile;
}

/** Nouvelle demande de partenariat : accusé de réception au demandeur + alerte équipe. */
export async function notifyPartnerApplication(app: PartnerApplication) {
  const en = app.locale === "en";
  const firstName = app.fullName.trim().split(/\s+/)[0] ?? "";
  const ackSubject = en ? "We received your partnership request" : "Nous avons bien reçu votre demande de partenariat";
  const ackHtml = emailLayout({
    title: en ? `Thank you ${firstName}!` : `Merci ${firstName} !`,
    intro: en
      ? `Your request to join the ${brand.name} partner program has been received. Our team checks it within 48 hours and sends you your contract on WhatsApp and by email.`
      : `Votre demande pour rejoindre le programme partenaires d'${brand.name} est bien enregistrée. Notre équipe la vérifie sous 48 h et vous envoie votre contrat sur WhatsApp et par e-mail.`,
    bodyHtml: emailRows([
      [en ? "Name" : "Nom", app.fullName],
      ["WhatsApp", app.whatsapp],
      [en ? "Profile" : "Profil", partnerProfileLabel(app.profile, app.locale)],
      [en ? "Country / city" : "Pays / ville", `${app.country}, ${app.city}`],
    ]),
  });

  const teamSubject = `Nouvelle demande de partenariat — ${app.fullName}`;
  const teamHtml = emailLayout({
    title: "Nouvelle demande de partenariat",
    intro: "À examiner dans le tableau de bord (Partenaires → Demandes).",
    bodyHtml: `${emailRows([
      ["Nom", app.fullName],
      ["Email", app.email],
      ["WhatsApp", app.whatsapp],
      ["Pays / ville", `${app.country}, ${app.city}`],
      ["Profil", partnerProfileLabel(app.profile)],
      ...(app.estimate ? [["Étudiants / an", app.estimate] as [string, string]] : []),
    ])}${app.motivation ? `<p style="margin:16px 0 4px;font-size:13px;color:#5B5B66">Motivation :</p>${textToHtml(app.motivation)}` : ""}`,
    cta: { label: "Examiner la demande", url: teamUrl("/fr/dashboard/partenaires?onglet=demandes") },
  });

  const recipients = await staffEmailRecipients();
  await Promise.all([
    deliver("EMAIL", app.email, () => sendEmail(app.email, ackSubject, ackHtml), { subject: ackSubject }),
    ...recipients.map((to) => deliver("EMAIL", to, () => sendEmail(to, teamSubject, teamHtml), { subject: teamSubject })),
    deliver(
      "PUSH",
      "équipe",
      () =>
        sendPush({
          title: "Nouvelle demande de partenariat",
          body: `${app.fullName} · ${app.country}`,
          url: "/fr/dashboard/partenaires?onglet=demandes",
        }, { badge: true }),
      { subject: "Demande de partenariat" }
    ),
  ]);
}

/** Décision de l'équipe envoyée au demandeur, avec le message rédigé dans le dashboard. */
export async function sendPartnerApplicationDecision(
  app: PartnerApplication,
  decision: "APPROVED" | "REJECTED",
  note: string,
  partner?: Partner | null
) {
  const en = app.locale === "en";
  const firstName = app.fullName.trim().split(/\s+/)[0] ?? "";
  const noteHtml = note.trim() ? textToHtml(note) : "";

  if (decision === "APPROVED" && partner) {
    const link = referralLink(partner.referralCode);
    const portal = `${publicSiteUrl()}/${en ? "en" : "fr"}/espace-partenaire/${partner.referralCode}`;
    const subject = en ? "Your partnership request has been accepted 🎉" : "Votre demande de partenariat est acceptée 🎉";
    const html = emailLayout({
      title: en ? `Welcome aboard, ${firstName}!` : `Bienvenue parmi nos partenaires, ${firstName} !`,
      intro: en
        ? "Share your personal link: everyone who applies through it is automatically credited to you, no code to type."
        : "Partagez votre lien personnel : chaque personne qui dépose son dossier depuis ce lien vous est attribuée automatiquement, sans code à taper.",
      bodyHtml: `${noteHtml}${emailRows([
        [en ? "Your code" : "Votre code", partner.referralCode],
        [en ? "Your link" : "Votre lien", link],
      ])}<p style="margin:16px 0 0;font-size:14px;color:${brand.colors.muted}">${
        en ? "Track your referrals and points in your partner area:" : "Suivez vos dossiers et vos points dans votre espace partenaire :"
      } <a href="${escapeHtml(portal)}" style="color:${brand.colors.ink};font-weight:700">${escapeHtml(portal)}</a></p>`,
      cta: { label: en ? "Open my link" : "Ouvrir mon lien", url: link },
    });
    return deliver("EMAIL", app.email, () => sendEmail(app.email, subject, html), { subject });
  }

  const subject = en ? "About your partnership request" : "Votre demande de partenariat";
  const html = emailLayout({
    title: en ? `Hello ${firstName},` : `Bonjour ${firstName},`,
    intro: en
      ? `Thank you for your interest in the ${brand.name} partner program. After review, we are unable to accept your request at this time.`
      : `Merci pour l'intérêt que vous portez au programme partenaires d'${brand.name}. Après étude, nous ne pouvons pas donner suite à votre demande pour le moment.`,
    bodyHtml: noteHtml,
  });
  return deliver("EMAIL", app.email, () => sendEmail(app.email, subject, html), { subject });
}

/** Email rédigé dans le dashboard et envoyé à un candidat (réponses vers l'auteur). */
export async function sendCandidateEmail(
  candidate: Candidate,
  message: { subject: string; html: string; attachments: EmailAttachment[] },
  sender: { email: string; name: string | null }
) {
  const to = candidate.email!;
  const html = emailLayout({
    title: message.subject,
    intro: `${candidate.locale === "en" ? "File" : "Dossier"} ${candidate.code}`,
    bodyHtml: styleRichHtml(message.html),
    footer:
      candidate.locale === "en"
        ? `${brand.name} — ${sender.name ?? "the team"}. You can reply directly to this email.`
        : `${brand.name} — ${sender.name ?? "l'équipe"}. Vous pouvez répondre directement à cet email.`,
  });

  let error: string | undefined;
  const ok = await deliver(
    "EMAIL",
    to,
    async () => {
      try {
        return await sendEmail(to, message.subject, html, {
          attachments: message.attachments,
          replyTo: { email: sender.email, name: sender.name ?? undefined },
        });
      } catch (err) {
        error = String(err).slice(0, 500);
        throw err;
      }
    },
    { subject: message.subject, candidateId: candidate.id }
  );
  return { ok, error };
}

// ============================================================
// ESPACE ÉTUDIANT (e-mails dans la langue du compte, FR ou EN)
// ============================================================

type PortalRecipient = { id: string; email: string; name: string; locale: string; role: "STUDENT" | "PARENT" };
const firstWord = (name: string) => name.trim().split(/\s+/)[0] || "";
const PORTAL_ICON = brand.icons.portal192;

/** Invitation : lien pour choisir son mot de passe (valable 14 jours) ; Google possible aussi. */
export async function sendPortalInvitation(account: PortalRecipient, candidateCode: string, link: string) {
  const en = account.locale === "en";
  const parent = account.role === "PARENT";
  const subject = en ? `Your personal ${brand.name} space` : `Votre espace personnel ${brand.name}`;
  const html = emailLayout({
    title: en ? `Welcome, ${firstWord(account.name)}!` : `Bienvenue, ${firstWord(account.name)} !`,
    intro: en
      ? `Your ${brand.shortName} advisor has opened ${parent ? "a parent access to" : "your personal space for"} application ${candidateCode}.`
      : `Votre conseiller ${brand.shortName} a ouvert ${parent ? "un accès parent au" : "votre espace personnel pour le"} dossier ${candidateCode}.`,
    bodyHtml: `<p style="margin:0;font-size:14px;color:${brand.colors.muted}">${
      en
        ? "Follow every step of the application, exchange documents and write to the team. Choose your password with the button below (link valid for <b>14 days</b>, single use)."
        : "Suivez chaque étape du dossier, échangez vos documents et écrivez à l'équipe. Choisissez votre mot de passe avec le bouton ci-dessous (lien valable <b>14 jours</b>, à usage unique)."
    }</p>
      <p style="margin:12px 0 0;font-size:14px;color:${brand.colors.muted}">${
        en
          ? `You can also sign in with <b>Google</b> if ${escapeHtml(account.email)} is a Google address.`
          : `Vous pouvez aussi vous connecter avec <b>Google</b> si ${escapeHtml(account.email)} est une adresse Google.`
      }</p>
      <p style="margin:16px 0 0;font-size:12px;color:${brand.colors.muted};word-break:break-all">${en ? "Direct link" : "Lien direct"} : ${escapeHtml(link)}</p>`,
    cta: { label: en ? "Activate my space" : "Activer mon espace", url: link },
  });
  return deliver("EMAIL", account.email, () => sendEmail(account.email, subject, html), { subject });
}

export async function sendPortalPasswordReset(account: PortalRecipient, link: string) {
  const en = account.locale === "en";
  const subject = en ? `Reset your password — ${brand.shortName}` : `Réinitialisation de votre mot de passe — ${brand.shortName}`;
  const html = emailLayout({
    title: en ? "Reset your password" : "Réinitialiser votre mot de passe",
    intro: en ? `Hello ${firstWord(account.name)}, a password reset was requested for your personal space.` : `Bonjour ${firstWord(account.name)}, une réinitialisation a été demandée pour votre espace personnel.`,
    bodyHtml: `<p style="margin:0;font-size:14px;color:${brand.colors.muted}">${
      en
        ? "This link is valid for <b>2 hours</b> and can be used once. If you did not ask for it, ignore this email."
        : "Ce lien est valable <b>2 heures</b> et ne sert qu'une fois. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail."
    }</p><p style="margin:16px 0 0;font-size:12px;color:${brand.colors.muted};word-break:break-all">${escapeHtml(link)}</p>`,
    cta: { label: en ? "Choose a new password" : "Choisir un nouveau mot de passe", url: link },
  });
  return deliver("EMAIL", account.email, () => sendEmail(account.email, subject, html), { subject });
}

/** Comptes actifs (étudiant et parents) d'un dossier, destinataires des alertes. */
async function portalRecipients(candidateId: string): Promise<PortalRecipient[]> {
  return prisma.portalAccount.findMany({
    where: { candidateId, disabledAt: null },
    select: { id: true, email: true, name: true, locale: true, role: true },
  });
}

/** Alerte l'étudiant / le parent (e-mail + notification) : nouveau message, document, étape. */
export async function notifyPortalAccounts(
  candidateId: string,
  kind: "message" | "document" | "stage" | "report",
  detail: { fr: string; en: string },
  path: string,
  exceptAccountId?: string
) {
  const accounts = (await portalRecipients(candidateId)).filter((a) => a.id !== exceptAccountId);
  if (accounts.length === 0) return;
  const titles = {
    message: { fr: `Nouveau message de l'équipe ${brand.shortName}`, en: `New message from the ${brand.shortName} team` },
    document: { fr: "Nouveau document dans votre espace", en: "New document in your space" },
    stage: { fr: "Votre dossier avance", en: "Your application is moving forward" },
    report: { fr: `Votre dossier ${brand.shortName}`, en: `Your ${brand.shortName} application` },
  }[kind];
  await Promise.all([
    ...accounts.map((a) => {
      const en = a.locale === "en";
      const subject = en ? titles.en : titles.fr;
      const html = emailLayout({
        title: subject,
        intro: en ? `Hello ${firstWord(a.name)},` : `Bonjour ${firstWord(a.name)},`,
        bodyHtml: `<p style="margin:0;font-size:15px;color:${brand.colors.ink}">${escapeHtml(en ? detail.en : detail.fr)}</p>`,
        cta: { label: en ? "Open my space" : "Ouvrir mon espace", url: portalUrl(`/${en ? "en" : "fr"}${path}`) },
      });
      return deliver("EMAIL", a.email, () => sendEmail(a.email, subject, html), { subject, candidateId });
    }),
    deliver(
      "PUSH",
      "espace étudiant",
      () => sendPush({ title: titles.fr, body: detail.fr.slice(0, 160), url: `/fr${path}`, icon: PORTAL_ICON }, { portalAccountIds: accounts.map((a) => a.id) }),
      { subject: titles.fr, candidateId }
    ),
  ]);
}

/** Alerte l'équipe : message ou document reçu depuis l'espace étudiant. */
export async function notifyTeamFromPortal(
  candidate: { id: string; code: string; fullName: string },
  kind: "message" | "document" | "validation",
  authorName: string,
  preview: string
) {
  const TITLES = {
    message: { subject: "Nouveau message", title: "Nouveau message dans l'espace étudiant" },
    document: { subject: "Nouveau document", title: "Nouveau document envoyé" },
    validation: { subject: "Dossier validé par l'étudiant", title: "Rapport validé dans l'espace étudiant" },
  }[kind];
  const subject = `${TITLES.subject} — ${candidate.fullName} (${candidate.code})`;
  const detailPath = `/fr/dashboard/candidatures/${candidate.id}`;
  const html = emailLayout({
    title: TITLES.title,
    intro: `${authorName} · dossier ${candidate.code}`,
    bodyHtml: `<p style="margin:0;font-size:15px;color:${brand.colors.ink};white-space:pre-line">${escapeHtml(preview.slice(0, 600))}</p>`,
    cta: { label: "Ouvrir le dossier", url: teamUrl(detailPath) },
  });
  const recipients = await staffEmailRecipients();
  await Promise.all([
    ...recipients.map((to) => deliver("EMAIL", to, () => sendEmail(to, subject, html), { subject, candidateId: candidate.id })),
    deliver(
      "PUSH",
      "équipe",
      () => sendPush({ title: TITLES.subject, body: `${candidate.fullName} : ${preview.slice(0, 120)}`, url: detailPath }, { badge: true }),
      { subject, candidateId: candidate.id }
    ),
  ]);
}

/** Tâche mensuelle de conservation (PACK-10) : dossiers dont les documents doivent être supprimés. */
export async function notifyRetentionList(
  list: { id: string; code: string; fullName: string; stageUpdatedAt: Date | null }[],
  months: number,
) {
  const subject = `Conservation des documents : ${list.length} dossier${list.length > 1 ? "s" : ""} à traiter`;
  const rows = list
    .map(
      (c) =>
        `<li style="margin:0 0 6px"><a href="${teamUrl(`/fr/dashboard/candidatures/${c.id}`)}" style="color:${brand.colors.ink}">${escapeHtml(c.fullName)} (${c.code})</a> — terminé le ${c.stageUpdatedAt?.toLocaleDateString("fr-FR") ?? "?"}</li>`,
    )
    .join("");
  const html = emailLayout({
    title: "Documents à supprimer",
    intro: `Ces dossiers sont terminés depuis plus de ${months} mois. Ouvrez chaque fiche et utilisez « Supprimer tous les documents du dossier » (administrateur).`,
    bodyHtml: `<ul style="margin:0;padding-left:18px;font-size:15px;color:${brand.colors.ink}">${rows}</ul>`,
    cta: { label: "Ouvrir les candidatures", url: teamUrl("/fr/dashboard/candidatures") },
  });
  const recipients = await staffEmailRecipients();
  await Promise.all(recipients.map((to) => deliver("EMAIL", to, () => sendEmail(to, subject, html), { subject })));
}

// ─── PACK-11 : contrat partenaire ───

/** Lien de signature du contrat (objet « Votre contrat de partenariat Odysseo »). */
export async function sendPartnerContractLink(app: PartnerApplication, link: string, note = "") {
  const en = app.locale === "en";
  const firstName = app.firstName || app.fullName.trim().split(/\s+/)[0] || "";
  const subject = en ? `Your ${brand.shortName} partnership contract` : `Votre contrat de partenariat ${brand.shortName}`;
  const html = emailLayout({
    title: en ? `Welcome, ${firstName}! 🎉` : `Bienvenue, ${firstName} ! 🎉`,
    intro: en
      ? "Your partnership request has been accepted. Read and sign your contract online (2 minutes): your referral link is activated as soon as it is signed."
      : "Votre demande de partenariat est acceptée. Lisez et signez votre contrat en ligne (2 minutes) : votre lien de parrainage est activé dès la signature.",
    bodyHtml: `${note.trim() ? textToHtml(note) : ""}<p style="margin:16px 0 0;font-size:12px;color:${brand.colors.muted};word-break:break-all">${en ? "Direct link" : "Lien direct"} : ${escapeHtml(link)}</p>`,
    cta: { label: en ? "Read and sign my contract" : "Lire et signer mon contrat", url: link },
  });
  return deliver("EMAIL", app.email, () => sendEmail(app.email, subject, html), { subject });
}

/** Code à usage unique pour signer. */
export async function sendContractOtp(email: string, code: string, minutes: number, locale = "fr") {
  const en = locale === "en";
  const subject = en ? `Your signing code: ${code}` : `Votre code de signature : ${code}`;
  const html = emailLayout({
    title: en ? "Your signing code" : "Votre code de signature",
    intro: en ? `Enter this code to sign your ${brand.shortName} partnership contract. It is valid for ${minutes} minutes.` : `Saisissez ce code pour signer votre contrat de partenariat ${brand.shortName}. Il est valable ${minutes} minutes.`,
    bodyHtml: `<p style="margin:8px 0;font-size:32px;font-weight:800;letter-spacing:6px;color:${brand.colors.ink}">${escapeHtml(code)}</p><p style="margin:0;font-size:13px;color:${brand.colors.muted}">${
      en ? "If you did not request it, ignore this email." : "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail."
    }</p>`,
  });
  return deliver("EMAIL", email, () => sendEmail(email, subject, html), { subject });
}

/** Code à usage unique pour se connecter à l'espace partenaire. */
export async function sendPartnerSpaceCode(email: string, code: string, minutes: number, locale = "fr") {
  const en = locale === "en";
  const subject = en ? `Your partner space code: ${code}` : `Votre code d'accès à l'espace partenaire : ${code}`;
  const html = emailLayout({
    title: en ? "Your access code" : "Votre code d'accès",
    intro: en ? `Enter this code to open your ${brand.shortName} partner space. It is valid for ${minutes} minutes.` : `Saisissez ce code pour ouvrir votre espace partenaire ${brand.shortName}. Il est valable ${minutes} minutes.`,
    bodyHtml: `<p style="margin:8px 0;font-size:32px;font-weight:800;letter-spacing:6px;color:${brand.colors.ink}">${escapeHtml(code)}</p><p style="margin:0;font-size:13px;color:${brand.colors.muted}">${
      en ? "If you did not request it, ignore this email: nobody can open your space without this code." : "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : personne ne peut ouvrir votre espace sans ce code."
    }</p>`,
  });
  return deliver("EMAIL", email, () => sendEmail(email, subject, html), { subject });
}

/** Contrat signé (PDF joint) au partenaire, copie à l'adresse de contact d'Odysseo. */
export async function sendSignedContract(partner: Partner, number: string, pdf: Buffer, locale = "fr") {
  const en = locale === "en";
  const link = referralLink(partner.referralCode);
  const portal = `${publicSiteUrl()}/${en ? "en" : "fr"}/espace-partenaire/${partner.referralCode}`;
  const subject = en ? `Contract signed ✅ – your link is active (${number})` : `Contrat signé ✅ – votre lien est actif (${number})`;
  const html = emailLayout({
    title: en ? "Your contract is signed" : "Votre contrat est signé",
    intro: en
      ? "Thank you! Your signed contract is attached. Your referral link is now active: everyone who applies through it is credited to you."
      : "Merci ! Votre contrat signé est en pièce jointe. Votre lien de parrainage est maintenant actif : chaque étudiant qui dépose son dossier depuis ce lien vous est attribué.",
    bodyHtml: `${emailRows([
      [en ? "Your code" : "Votre code", partner.referralCode],
      [en ? "Your link" : "Votre lien", link],
    ])}<p style="margin:16px 0 0;font-size:14px;color:${brand.colors.muted}">${en ? "Your partner area:" : "Votre espace partenaire :"} <a href="${escapeHtml(portal)}" style="color:${brand.colors.ink};font-weight:700">${escapeHtml(portal)}</a></p>`,
    cta: { label: en ? "Open my link" : "Ouvrir mon lien", url: link },
  });
  const attachments = [{ name: `Contrat_${number}.pdf`, content: pdf.toString("base64") }];
  const copyTo = process.env.CONTRACT_COPY_EMAIL || brand.contacts.email;
  return Promise.all([
    deliver("EMAIL", partner.email, () => sendEmail(partner.email, subject, html, { attachments }), { subject }),
    deliver("EMAIL", copyTo, () => sendEmail(copyTo, `[Copie] Contrat ${number} signé — ${partner.fullName}`, html, { attachments }), { subject }),
  ]);
}

/** Paiement déclaré depuis l'espace : l'équipe doit vérifier la preuve et confirmer. */
export async function notifyPaymentDeclared(p: { candidateId: string; code: string; fullName: string; amount: number; method: string; declaredBy: string }) {
  const recipients = await staffEmailRecipients();
  const subject = `Paiement à vérifier – ${p.fullName} (${p.code})`;
  const html = emailLayout({
    title: "Paiement à vérifier",
    intro: `${escapeHtml(p.declaredBy)} a déclaré un paiement depuis son espace.`,
    bodyHtml: emailRows([
      ["Dossier", `${p.fullName} (${p.code})`],
      ["Montant", `${new Intl.NumberFormat("fr-FR").format(p.amount)} FCFA`],
      ["Moyen", p.method],
    ]),
    cta: { label: "Vérifier et confirmer", url: teamUrl(`/fr/dashboard/candidatures/${p.candidateId}#paiements`) },
  });
  await Promise.all(recipients.map((to) => deliver("EMAIL", to, () => sendEmail(to, subject, html), { subject, candidateId: p.candidateId })));
}

/** Paiement confirmé : reçu PDF par e-mail à l'étudiant et au parent (+ notification). Renvoie le nombre d'e-mails partis. */
export async function notifyPaymentConfirmed(p: { candidateId: string; receiptNumber: string; amount: number; pdf: Buffer }) {
  const accounts = await portalRecipients(p.candidateId);
  const amount = new Intl.NumberFormat("fr-FR").format(p.amount);
  const attachments: EmailAttachment[] = [{ name: `Recu-${p.receiptNumber}.pdf`, content: p.pdf.toString("base64") }];
  const results = await Promise.all(
    accounts.map((a) => {
      const en = a.locale === "en";
      const subject = en ? `Your ${brand.shortName} receipt ${p.receiptNumber}` : `Votre reçu ${brand.shortName} ${p.receiptNumber}`;
      const html = emailLayout({
        title: en ? "Payment confirmed" : "Paiement confirmé",
        intro: en ? `Hello ${firstWord(a.name)},` : `Bonjour ${firstWord(a.name)},`,
        bodyHtml: `<p style="margin:0;font-size:15px;color:${brand.colors.ink}">${escapeHtml(
          en
            ? `We have received and checked your payment of ${amount} FCFA${equivSuffix(p.amount, "en")}. Your receipt ${p.receiptNumber} is attached and stays available in your space.`
            : `Nous avons bien reçu et vérifié votre paiement de ${amount} FCFA${equivSuffix(p.amount)}. Votre reçu ${p.receiptNumber} est joint à cet e-mail et reste disponible dans votre espace.`,
        )}</p>`,
        cta: { label: en ? "Open my space" : "Ouvrir mon espace", url: portalUrl(`/${en ? "en" : "fr"}/espace`) },
      });
      return deliver("EMAIL", a.email, () => sendEmail(a.email, subject, html, { attachments }), { subject, candidateId: p.candidateId });
    }),
  );
  await deliver(
    "PUSH",
    "espace étudiant",
    () => sendPush({ title: "Paiement confirmé", body: `Reçu ${p.receiptNumber} : ${amount} FCFA${equivSuffix(p.amount)}`, url: "/fr/espace", icon: PORTAL_ICON }, { portalAccountIds: accounts.map((a) => a.id) }),
    { candidateId: p.candidateId },
  );
  return results.filter(Boolean).length;
}
