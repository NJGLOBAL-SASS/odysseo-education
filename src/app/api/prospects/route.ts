import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { isAcceptablePhone } from "@/lib/phone";
import { normalizePhone } from "@/lib/validations/intake";
import { SOURCE_COOKIE, parseSourceParam, sourceFromCampaign } from "@/lib/live/sources";
import { PROSPECT_REASONS, followUpDate } from "@/lib/strict-intake";
import { countFormEvent } from "@/lib/form-counters-server";
import { brand } from "@/brand";
import { attributionSchema } from "@/lib/attribution";
import { resolvePartner } from "@/lib/partner-attribution";

/**
 * ODY-58 : « réponse courte » du formulaire (pas de passeport valide, ou « je me renseigne »).
 * Enregistre un prospect, sans analyse ni rapport. Même WhatsApp dans les 30 jours : mise à jour.
 */
const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  whatsapp: z.string().refine(isAcceptablePhone),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  targetLevel: z.string().trim().max(40).optional().or(z.literal("")),
  field: z.string().trim().max(120).optional().or(z.literal("")),
  reason: z.enum(PROSPECT_REASONS),
  locale: z.enum(["fr", "en"]).default("fr"),
  consentGiven: z.literal(true),
  siteWeb: z.string().max(0).optional().or(z.literal("")),
  srcParam: z.string().trim().max(60).optional().catch(undefined),
  attribution: attributionSchema.nullish().catch(null),
  draftId: z.string().regex(/^[A-Za-z0-9_-]{20,40}$/).optional().catch(undefined),
});

export async function POST(req: NextRequest) {
  if (!brand.features.strictIntake) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const raw = await req.json().catch(() => null);
  if (raw && typeof raw.siteWeb === "string" && raw.siteWeb) return NextResponse.json({ ok: true });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "invalid", issues: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;

  const fields = {
    fullName: d.fullName,
    whatsapp: normalizePhone(d.whatsapp),
    country: d.country || null,
    targetLevel: d.targetLevel || null,
    field: d.field || null,
    reason: d.reason,
    locale: d.locale,
    followUpAt: followUpDate(d.reason),
  };

  try {
    // O2 : même attribution que le dossier complet ; un partenaire déjà enregistré est conservé.
    const { partner, code } = await resolvePartner(req, { srcParam: d.srcParam, attribution: d.attribution, whatsapp: fields.whatsapp });
    const referral = partner ? { partnerId: partner.id, referralCode: code ?? partner.referralCode } : {};
    const existing = await prisma.prospect.findFirst({
      where: { whatsapp: fields.whatsapp, createdAt: { gte: new Date(Date.now() - 30 * 86_400_000) } },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });
    const prospect = existing
      ? await prisma.prospect.update({ where: { id: existing.id }, data: { ...fields, ...referral, status: "new" } })
      : await prisma.prospect.create({
          data: {
            ...fields,
            ...referral,
            source: partner ? "partner" : (parseSourceParam(req.cookies.get(SOURCE_COOKIE)?.value) ?? sourceFromCampaign(d.attribution) ?? null),
          },
        });
    // Le brouillon du formulaire n'est pas un abandon : il est rattaché au prospect.
    if (d.draftId) {
      await prisma.intakeDraft
        .updateMany({ where: { id: d.draftId, candidateId: null }, data: { candidateId: `prospect:${prospect.id}` } })
        .catch(() => {});
    }
    if (!existing) await countFormEvent("short");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[prospects] enregistrement impossible :", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
