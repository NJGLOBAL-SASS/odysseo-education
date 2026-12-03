import { brand } from "@/brand";

/** Lien WhatsApp d'Audy avec l'étiquette de provenance (ODY-51 §2.4 : « …je viens du SITE »). */
export function audyWhatsappLink(text: string) {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || brand.contacts.whatsapp).replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
