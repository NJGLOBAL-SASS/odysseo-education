import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FOLLOW_UP_DAYS, type ProspectReason } from "@/lib/strict-intake";

/**
 * ODY-58 : suivi d'un prospect par l'équipe.
 * contacted : message envoyé (prochaine relance dans 30 à 45 jours) · ready : formulaire complet envoyé ·
 * archived : plus de relance · reopen : de nouveau à suivre.
 */
const ACTIONS = ["contacted", "ready", "archived", "reopen"] as const;

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { action?: string } | null;
  const action = body?.action as (typeof ACTIONS)[number];
  if (!ACTIONS.includes(action)) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const prospect = await prisma.prospect.findUnique({ where: { id: params.id }, select: { reason: true } });
  if (!prospect) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const days = FOLLOW_UP_DAYS[prospect.reason as ProspectReason] ?? 30;
  const now = new Date();

  const data =
    action === "contacted"
      ? { status: "contacted", contactedAt: now, contactCount: { increment: 1 }, followUpAt: new Date(now.getTime() + days * 86_400_000) }
      : action === "ready"
        ? { status: "ready", contactedAt: now, contactCount: { increment: 1 } }
        : action === "archived"
          ? { status: "archived" }
          : { status: "contacted", followUpAt: now };

  await prisma.prospect.update({ where: { id: params.id }, data });
  return NextResponse.json({ ok: true });
}
