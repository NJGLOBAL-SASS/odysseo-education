import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { isAcceptablePhone } from "@/lib/phone";
import { normalizePhone } from "@/lib/validations/intake";
import { SOURCE_COOKIE, parseSourceParam } from "@/lib/live/sources";

/**
 * ODY-55 §4 : brouillon du formulaire, enregistré à chaque étape (après l'étape 1 : WhatsApp connu).
 * L'identifiant est un jeton aléatoire (lien « reprendre là où vous vous êtes arrêté »).
 * Jamais de numéro de passeport ni de consentement dans le brouillon.
 */
const MAX_BYTES = 20_000;
const OMIT = ["passportNumber", "consentGiven", "siteWeb", "priceAcknowledged"];
const TOKEN_RE = /^[A-Za-z0-9_-]{20,40}$/;

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { id?: string; step?: number; data?: Record<string, unknown>; locale?: string } | null;
  const data = body?.data && typeof body.data === "object" ? { ...body.data } : null;
  if (!data || typeof data.whatsapp !== "string" || !isAcceptablePhone(data.whatsapp)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (typeof data.siteWeb === "string" && data.siteWeb) return NextResponse.json({ ok: true });
  for (const k of OMIT) delete data[k];
  if (JSON.stringify(data).length > MAX_BYTES) return NextResponse.json({ error: "tooBig" }, { status: 413 });

  const fields = {
    whatsapp: normalizePhone(data.whatsapp as string),
    fullName: typeof data.fullName === "string" ? data.fullName.trim().slice(0, 120) : null,
    step: Math.max(1, Math.min(4, Number(body?.step) || 1)),
    data: data as Prisma.InputJsonValue,
    locale: body?.locale === "en" ? "en" : "fr",
  };
  try {
    const existing = body?.id && TOKEN_RE.test(body.id) ? await prisma.intakeDraft.findUnique({ where: { id: body.id } }) : null;
    if (existing && !existing.candidateId) {
      await prisma.intakeDraft.update({ where: { id: existing.id }, data: fields });
      return NextResponse.json({ id: existing.id });
    }
    const id = randomBytes(18).toString("base64url");
    await prisma.intakeDraft.create({
      data: { id, ...fields, source: parseSourceParam(req.cookies.get(SOURCE_COOKIE)?.value) ?? null },
    });
    return NextResponse.json({ id });
  } catch (err) {
    console.error("[brouillon] enregistrement impossible :", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

/** Reprise : renvoie l'étape et les réponses d'un brouillon non envoyé. */
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!TOKEN_RE.test(id)) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const draft = await prisma.intakeDraft.findUnique({ where: { id } }).catch(() => null);
  if (!draft || draft.candidateId) return NextResponse.json({ error: "notFound" }, { status: 404 });
  return NextResponse.json({ id: draft.id, step: draft.step, data: draft.data }, { headers: { "Cache-Control": "no-store" } });
}
