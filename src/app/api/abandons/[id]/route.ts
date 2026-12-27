import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** O5 : enregistre la relance d'un formulaire abandonné (qui, quand, combien de fois). */
export async function PATCH(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  const now = new Date();
  // Requête directe : « updated_at » (dernière activité du candidat, base des 60 jours) ne doit pas bouger.
  const changed = await prisma.$executeRaw`UPDATE intake_drafts
    SET followed_up_at = ${now}, followed_up_by = ${session.user.name || session.user.email || null}, follow_up_count = follow_up_count + 1
    WHERE id = ${params.id} AND candidate_id IS NULL`;
  if (changed === 0) return NextResponse.json({ error: "notFound" }, { status: 404 });
  return NextResponse.json({ ok: true, at: now.toISOString() });
}
