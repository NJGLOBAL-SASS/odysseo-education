import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { isAcceptablePhone } from "@/lib/phone";
import { normalizePhone } from "@/lib/validations/intake";
import { countryByValue } from "@/lib/countries";
import { SOURCE_COOKIE } from "@/lib/live/sources";
import {
  BUDGETS,
  CHINA_CITIES,
  DESTINATIONS,
  ECOM_LEVELS,
  NEEDS_VISA,
  OFFERS,
  PROFILES,
  isTravelPeriod,
  parseBizSource,
  showCity,
  showDestination,
  showEcomLevel,
  showNationality,
  showTravel,
  showVisaQuestion,
} from "@/lib/business/options";
import { currencyFor, visaCase } from "@/lib/business/pricing";
import { nextBizCode, notifyNewBusinessRequest } from "@/lib/business/server";
import { brand } from "@/brand";

/** Formulaire de la rubrique Business (/business) : une demande BIZ-xxx, alerte à l'équipe. */
const opt = <T extends z.ZodTypeAny>(s: T) => s.optional().or(z.literal(""));
const schema = z.object({
  fullName: z.string().trim().min(3).max(120).refine((v) => v.split(/\s+/).length >= 2),
  whatsapp: z.string().refine(isAcceptablePhone),
  email: opt(z.string().trim().email().max(160)),
  country: z.string().trim().min(2).max(80).refine((v) => !!countryByValue(v)),
  profile: z.enum(PROFILES),
  offer: z.enum(OFFERS),
  products: z.string().trim().min(3).max(300),
  budgetRange: z.enum(BUDGETS),
  destination: opt(z.enum(DESTINATIONS)),
  needsVisa: opt(z.enum(NEEDS_VISA)),
  nationality: opt(z.string().trim().max(80).refine((v) => !!countryByValue(v))),
  travelPeriod: opt(z.string().refine(isTravelPeriod)),
  chinaCity: opt(z.enum(CHINA_CITIES)),
  ecomLevel: opt(z.enum(ECOM_LEVELS)),
  source: z.string().max(30).optional(),
  locale: z.enum(["fr", "en"]).default("fr"),
  consentGiven: z.literal(true),
  siteWeb: z.string().max(0).optional().or(z.literal("")),
});

/** Champs obligatoires selon l'offre (mêmes règles que le formulaire). */
function missingConditional(d: z.infer<typeof schema>) {
  const missing: string[] = [];
  if (showDestination(d.offer) && !d.destination) missing.push("destination");
  if (showVisaQuestion(d.offer) && d.offer !== "visa" && !d.needsVisa) missing.push("needsVisa");
  if (showNationality(d.offer, d.needsVisa ?? "") && !d.nationality) missing.push("nationality");
  if (showTravel(d.offer) && !d.travelPeriod) missing.push("travelPeriod");
  if (showCity(d.offer) && !d.chinaCity) missing.push("chinaCity");
  if (showEcomLevel(d.offer) && !d.ecomLevel) missing.push("ecomLevel");
  return missing;
}

export async function POST(req: NextRequest) {
  if (!brand.features.business) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const raw = await req.json().catch(() => null);
  // Pot de miel : un robot remplit le champ caché, on lui répond « ok » sans rien enregistrer.
  if (raw && typeof raw.siteWeb === "string" && raw.siteWeb) return NextResponse.json({ ok: true, code: "BIZ-000" });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "invalid", issues: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;
  const missing = missingConditional(d);
  if (missing.length) return NextResponse.json({ error: "invalid", missing }, { status: 400 });

  // Seuls les champs affichés pour cette offre sont gardés.
  const keepNationality = showNationality(d.offer, d.needsVisa ?? "");
  const nationality = keepNationality ? d.nationality || null : null;
  try {
    const code = await nextBizCode();
    const request = await prisma.businessRequest.create({
      data: {
        code,
        fullName: d.fullName,
        whatsapp: normalizePhone(d.whatsapp),
        email: d.email || null,
        country: d.country,
        currency: currencyFor(d.country),
        profile: d.profile,
        offer: d.offer,
        products: d.products,
        budgetRange: d.budgetRange,
        destination: showDestination(d.offer) ? d.destination || null : null,
        needsVisa: d.offer === "visa" ? "yes" : showVisaQuestion(d.offer) ? d.needsVisa || null : null,
        nationality,
        visaCase: nationality ? visaCase(d.country, nationality) : null,
        travelPeriod: showTravel(d.offer) ? d.travelPeriod || null : null,
        chinaCity: showCity(d.offer) ? d.chinaCity || null : null,
        ecomLevel: showEcomLevel(d.offer) ? d.ecomLevel || null : null,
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
