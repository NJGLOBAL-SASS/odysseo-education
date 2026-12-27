import { brand } from "@/brand";
import type { ProspectReason } from "@/lib/strict-intake";

/**
 * ODY-58 : messages WhatsApp préparés pour les « réponses courtes » (jamais d'envoi automatique).
 * Premier message selon la raison, relance, puis lien du formulaire complet quand la personne est prête.
 */
type L = "fr" | "en";

function links() {
  const { whatsappChannel, tiktok } = brand.contacts;
  return [whatsappChannel, tiktok].filter(Boolean).join(" · ");
}

export function prospectFirstMessage(firstName: string, reason: ProspectReason, locale: L) {
  const l = links();
  if (locale === "en") {
    const why = {
      bacPending: "Chinese universities require the Bac, BT or GCE A Level already obtained. Focus on your exam: we will contact you after the results.",
      noPassport: "A valid passport is required to apply to a Chinese university, so we cannot analyse your application yet. Start your passport application now: it is the first step.",
      passportInProgress: "As soon as you receive your passport, we can analyse your application.",
      browsing: "To help you prepare your project, here is where we share our advice, scholarships and deadlines.",
    }[reason];
    return `Hello ${firstName}, thank you for your interest in ${brand.name}. ${why} Follow our advice${brand.features.lives ? " and lives" : ""}: ${l}. When you are ready, reply to this message and we will send you the full form.`;
  }
  const why = {
    bacPending: "Les universités chinoises demandent le Bac, le BT ou le GCE A Level déjà obtenu. Concentrez-vous sur votre examen : nous vous recontacterons après les résultats.",
    noPassport: "Un passeport valide est indispensable pour candidater dans une université chinoise : nous ne pouvons donc pas encore analyser votre dossier. Lancez dès maintenant la demande de passeport, c'est la première étape.",
    passportInProgress: "Dès que vous aurez reçu votre passeport, nous pourrons analyser votre dossier.",
    browsing: "Pour bien préparer votre projet, voici où nous partageons nos conseils, les bourses et les dates limites.",
  }[reason];
  return `Bonjour ${firstName}, merci pour votre intérêt pour ${brand.name}. ${why} Suivez nos conseils${brand.features.lives ? " et nos lives" : ""} : ${l}. Quand vous serez prêt(e), répondez à ce message et nous vous enverrons le formulaire complet.`;
}

export function prospectFollowUpMessage(firstName: string, reason: ProspectReason, locale: L) {
  if (reason === "bacPending") {
    return locale === "en"
      ? `Hello ${firstName}, ${brand.name} here. Congratulations if you passed your Bac or A Level! If so, reply "YES" and we will send you the form for your free analysis.`
      : `Bonjour ${firstName}, c'est ${brand.name}. Félicitations si vous avez obtenu votre Bac ou votre GCE ! Si c'est le cas, répondez « OUI » et nous vous enverrons le formulaire de votre analyse gratuite.`;
  }
  if (locale === "en") {
    return reason === "browsing"
      ? `Hello ${firstName}, ${brand.name} here. Are you now ready to start your application to study in China? If so, reply "YES" and we will send you the form for your free analysis.`
      : `Hello ${firstName}, ${brand.name} here. Have you received your passport? If so, reply "YES" and we will send you the form for your free analysis.`;
  }
  return reason === "browsing"
    ? `Bonjour ${firstName}, c'est ${brand.name}. Êtes-vous maintenant prêt(e) à lancer votre dossier pour étudier en Chine ? Si oui, répondez « OUI » et nous vous enverrons le formulaire de votre analyse gratuite.`
    : `Bonjour ${firstName}, c'est ${brand.name}. Avez-vous reçu votre passeport ? Si oui, répondez « OUI » et nous vous enverrons le formulaire de votre analyse gratuite.`;
}

export function prospectFormMessage(firstName: string, formUrl: string, locale: L) {
  return locale === "en"
    ? `Great ${firstName}! Here is the form for your free analysis (have your passport and your latest transcript ready): ${formUrl}`
    : `Parfait ${firstName} ! Voici le formulaire de votre analyse gratuite (gardez sous la main votre passeport et votre dernier relevé de notes) : ${formUrl}`;
}
