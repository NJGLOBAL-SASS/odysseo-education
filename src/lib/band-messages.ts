import { brand } from "@/brand";

/**
 * ODY-55 §3.13 : message-type pour une demande de tranche C (bouton WhatsApp, jamais d'envoi
 * automatique) : renvoie vers la chaîne WhatsApp et les lives, sans rapport personnalisé.
 */
export function bandCMessage(firstName: string, code: string, locale = "fr") {
  const { whatsappChannel, tiktok } = brand.contacts;
  const links = [whatsappChannel, tiktok].filter(Boolean).join(" · ");
  if (locale === "en") {
    return `Hello ${firstName}, thank you for your request ${code} with ${brand.name}. To prepare your project, follow our advice${brand.features.lives ? " and our lives" : ""}: ${links}. When you are ready to open your application, simply reply to this message.`;
  }
  return `Bonjour ${firstName}, merci pour votre demande ${code} chez ${brand.name}. Pour bien préparer votre projet, suivez nos conseils${brand.features.lives ? " et nos lives" : ""} : ${links}. Quand vous serez prêt(e) à lancer votre dossier, répondez simplement à ce message.`;
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
