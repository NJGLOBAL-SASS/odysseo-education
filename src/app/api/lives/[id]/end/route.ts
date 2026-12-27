import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { funnelOf, funnelSelect } from "@/lib/live/server";
import { durationLabel } from "@/lib/live/sources";
import { sendTelegram } from "@/lib/notifications/telegram";
import { liveTexts } from "@/brand/audy/live-texts";
import { brand } from "@/brand";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/**
 * ODY-51 §2.2 : « Terminer le live ». Les dossiers des 3 h suivantes restent rattachés à ce live.
 * Alerte Telegram (§3) : « Live terminé : 14 dossiers, 11 rapports prêts ».
 */
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!brand.features.liveTracking) return bad("Indisponible.", 404);
  const session = await auth();
  if (!session?.user) return bad("Non authentifié.", 401);

  const live = await prisma.liveSession.findUnique({ where: { id: params.id } });
  if (!live) return bad("Live introuvable.", 404);
  if (live.endedAt) return NextResponse.json({ live });

  const ended = await prisma.liveSession.update({
    where: { id: live.id },
    data: { endedAt: new Date(), endedByName: session.user.name || session.user.email || null },
  });

  const candidates = await prisma.candidate.findMany({ where: { liveSessionId: live.id }, select: funnelSelect });
  const f = funnelOf(candidates);
  const t = liveTexts("fr");
  const duration = durationLabel(live.startedAt.getTime(), ended.endedAt!.getTime());
  sendTelegram(t.telegram.ended(live.title || t.lives.untitled, f.received, f.ready, duration)).catch((err) =>
    console.error("[live] Telegram :", err),
  );
  return NextResponse.json({ live: ended, funnel: f });
}
