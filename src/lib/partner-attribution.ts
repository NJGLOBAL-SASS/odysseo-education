import "server-only";

import type { NextRequest } from "next/server";
import type { Partner } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { brand } from "@/brand";
import { looksLikeOfferRef, type Attribution } from "@/lib/attribution";
import { parseSourceParam } from "@/lib/live/sources";
import { findPartnerByCode, logBlockedAttribution } from "@/lib/points";
import { REFERRAL_COOKIE } from "@/lib/referral";

/** Une référence d'offre (?ref=MA-24) ou une provenance (?src=facebook) n'est jamais un code partenaire. */
const asCode = (v?: string | null) => {
  const code = v?.trim();
  return code && !looksLikeOfferRef(code) && !parseSourceParam(code) ? code : undefined;
};

/**
 * Partenaire à qui attribuer un dossier ou une réponse courte (mêmes règles pour les deux), dans l'ordre :
 * 1. O2 : partenaire déjà enregistré sur une réponse courte du même WhatsApp, même après la fin du cookie ;
 * 2. lien de parrainage (?ref=), cookie posé par /r/CODE, premier contact (?partenaire= / ?ref=) ;
 * 3. code tapé à la main.
 * `code` = code d'origine reçu par le lien (enregistré tel quel, même sans partenaire trouvé).
 */
export async function resolvePartner(
  req: NextRequest,
  i: { srcParam?: string | null; declared?: string | null; attribution?: Attribution | null; whatsapp: string },
): Promise<{ partner: Partner | null; code: string | undefined }> {
  const code =
    asCode(i.srcParam) ||
    req.cookies.get(REFERRAL_COOKIE)?.value ||
    asCode(i.attribution?.partner) ||
    asCode(i.attribution?.ref) ||
    undefined;

  if (brand.features.partners && brand.features.strictIntake) {
    const earlier = await prisma.prospect
      .findFirst({
        where: { whatsapp: i.whatsapp, partnerId: { not: null } },
        orderBy: { createdAt: "asc" },
        select: { referralCode: true, partner: { select: { referralCode: true } } },
      })
      .catch((err) => {
        console.error("[partenaire] réponse courte illisible :", err);
        return null;
      });
    // findPartnerByCode revérifie que le partenaire est actif et que son contrat est signé.
    const partner = await findPartnerByCode(earlier?.partner?.referralCode);
    if (partner) return { partner, code: code ?? earlier?.referralCode ?? undefined };
  }

  const partner = (await findPartnerByCode(code)) || (await findPartnerByCode(i.declared));
  // PACK-11 : code d'un partenaire au contrat non signé → aucune attribution, événement journalisé.
  if (!partner) await logBlockedAttribution(code || i.declared, req.headers.get("user-agent"));
  return { partner, code };
}
