import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { currentLive } from "@/lib/live/server";
import { sendTelegram } from "@/lib/notifications/telegram";
import { liveTexts } from "@/brand/audy/live-texts";
import { brand } from "@/brand";

/** ODY-51 §2.2 : bouton « Démarrer le live » du dashboard (marque qui suit ses lives). */
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Live en cours (null s'il n'y en a pas). */
export async function GET() {
  if (!brand.features.liveTracking) return bad("Indisponible.", 404);
  const session = await auth();
  if (!session?.user) return bad("Non authentifié.", 401);
  return NextResponse.json({ live: await currentLive() });
}

const startSchema = z.object({ title: z.string().trim().max(80).optional() });

/** Démarre un live. Un seul à la fois : s'il y en a déjà un, il est renvoyé tel quel. */
export async function POST(req: NextRequest) {
  if (!brand.features.liveTracking) return bad("Indisponible.", 404);
  const session = await auth();
  if (!session?.user) return bad("Non authentifié.", 401);
  const body = startSchema.safeParse(await req.json().catch(() => ({})));
  if (!body.success) return bad("Titre trop long (80 caractères maximum).");

  const existing = await currentLive();
  if (existing) return NextResponse.json({ live: existing });

  const live = await prisma.liveSession.create({
    data: { title: body.data.title || null, startedByName: session.user.name || session.user.email || null },
  });
  const t = liveTexts("fr");
  sendTelegram(t.telegram.started(live.title || t.lives.untitled)).catch((err) => console.error("[live] Telegram :", err));
  return NextResponse.json({ live: { ...live, received: 0 } }, { status: 201 });
}
