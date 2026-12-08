import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { isAcceptablePhone } from "@/lib/phone";
import { normalizePhone } from "@/lib/validations/intake";
import { countryByCode, OTHER_COUNTRY } from "@/lib/countries";
import { currencyFor } from "@/lib/business/pricing";
import { nextBizCode, notifyNewBusinessRequest } from "@/lib/business/server";
import { quoteFileName, renderQuotePdf } from "@/lib/business/quote-pdf";
import { OFFER_LABEL } from "@/lib/business/options";
import { brand } from "@/brand";

export const runtime = "nodejs";

/** Pack → offre enregistrée dans la demande. */
const OFFER = { china: "install_china", hongkong: "hong_kong" } as const;
/** Même numéro WhatsApp, même pack, dans ce délai : le même devis est renvoyé, sans nouvelle alerte. */
const REUSE_DAYS = 30;

const schema = z.object({
  pack: z.enum(["china", "hongkong"]),
  locale: z.enum(["fr", "en"]).default("fr"),
  fullName: z.string().trim().min(3).max(120).refine((v) => v.split(/\s+/).length >= 2),
  whatsapp: z.string().refine(isAcceptablePhone),
  whatsappCountry: z.string().max(4).optional().or(z.literal("")),
  consentGiven: z.literal(true),
  siteWeb: z.string().max(0).optional().or(z.literal("")),
});

/**
 * Devis PDF « S'installer en Chine » ou « Société à Hong Kong », au nom du client : le
 * téléchargement crée une demande BIZ-xxx (source « devis_pdf ») et alerte l'équipe.
 * Réponse : le PDF, avec son numéro dans l'en-tête X-Quote-Code.
 */
export async function POST(req: NextRequest) {
  if (!brand.features.business) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const raw = await req.json().catch(() => null);
  if (raw && typeof raw.siteWeb === "string" && raw.siteWeb) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const d = parsed.data;
  const offer = OFFER[d.pack];
  const whatsapp = normalizePhone(d.whatsapp);

  let code: string;
  try {
    const since = new Date(Date.now() - REUSE_DAYS * 86_400_000);
    const existing = await prisma.businessRequest.findFirst({
      where: { whatsapp, offer, createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      select: { code: true },
    });
    if (existing) {
      code = existing.code;
    } else {
      code = await nextBizCode();
      const country = countryByCode(d.whatsappCountry)?.fr ?? OTHER_COUNTRY;
      const request = await prisma.businessRequest.create({
        data: {
          code,
          fullName: d.fullName,
          whatsapp,
          country,
          currency: currencyFor(country),
          profile: "explorer",
          offer,
          products: `Devis PDF téléchargé : ${OFFER_LABEL[offer]} (${d.locale.toUpperCase()})`,
          budgetRange: "unknown",
          source: "devis_pdf",
          locale: d.locale,
        },
      });
      await notifyNewBusinessRequest(request).catch((err) => console.error("[business] alerte devis :", err));
    }
  } catch (err) {
    console.error("[business] devis : enregistrement impossible :", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  const pdf = await renderQuotePdf({ pack: d.pack, locale: d.locale, code, fullName: d.fullName, issuedAt: new Date() });
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${quoteFileName(d.pack, d.locale, code)}"`,
      "X-Quote-Code": code,
      "Cache-Control": "no-store",
    },
  });
}
