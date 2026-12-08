import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { isAcceptablePhone } from "@/lib/phone";
import { normalizePhone } from "@/lib/validations/intake";
import { SOURCE_COOKIE } from "@/lib/live/sources";
import { BUDGETS, FORMULAS, NEEDS_VISA, RESALE_MARKETS, RESIDENCES, isTravelPeriod, parseBizSource } from "@/lib/business/options";
import { nextBizCode, notifyNewBusinessRequest } from "@/lib/business/server";
import { brand } from "@/brand";

/** Formulaire de la rubrique Business (/business) : une demande BIZ-xxx, alerte à l'équipe. */
const schema = z.object({
  fullName: z.string().trim().min(3).max(120).refine((v) => v.split(/\s+/).length >= 2),
  whatsapp: z.string().refine(isAcceptablePhone),
  country: z.enum(RESIDENCES),
  nationality: z.string().trim().min(2).max(80),
  formula: z.enum(FORMULAS),
  needsVisa: z.enum(NEEDS_VISA),
  products: z.string().trim().min(3).max(300),
  resaleMarket: z.enum(RESALE_MARKETS),
  budgetRange: z.enum(BUDGETS),
  travelPeriod: z.string().refine(isTravelPeriod),
  source: z.string().max(30).optional(),
  locale: z.enum(["fr", "en"]).default("fr"),
  consentGiven: z.literal(true),
  siteWeb: z.string().max(0).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  if (!brand.features.business) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const raw = await req.json().catch(() => null);
  // Pot de miel : un robot remplit le champ caché, on lui répond « ok » sans rien enregistrer.
  if (raw && typeof raw.siteWeb === "string" && raw.siteWeb) return NextResponse.json({ ok: true, code: "BIZ-000" });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "invalid", issues: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;

  try {
    const code = await nextBizCode();
    const request = await prisma.businessRequest.create({
      data: {
        code,
        fullName: d.fullName,
        whatsapp: normalizePhone(d.whatsapp),
        country: d.country,
        nationality: d.nationality,
        formula: d.formula,
        needsVisa: d.needsVisa,
        products: d.products,
        resaleMarket: d.resaleMarket,
        budgetRange: d.budgetRange,
        travelPeriod: d.travelPeriod,
        source: parseBizSource(d.source) ?? parseBizSource(req.cookies.get(SOURCE_COOKIE)?.value),
        locale: d.locale,
      },
    });
    await notifyNewBusinessRequest(request).catch((err) => console.error("[business] alerte :", err));
    return NextResponse.json({ ok: true, code });
  } catch (err) {
    console.error("[business] enregistrement impossible :", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
