import { brand } from "@/brand";
/** Numéro WhatsApp de la marque (réponses « OUI » des étudiants), sans « + ». */
export const BRAND_WHATSAPP = (process.env.NEXT_PUBLIC_ODYSSEO_WHATSAPP || brand.contacts.whatsapp).replace(/\D/g, "");
