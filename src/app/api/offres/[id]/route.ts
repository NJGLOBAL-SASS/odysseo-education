import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { invalidateDbCatalogue } from "@/lib/offers/db-offers";
import { TEAM_INACTIVE_REASON } from "@/lib/offers/constants";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const schema = z
  .object({
    isActive: z.boolean().optional(),
    internalNote: z.string().trim().max(1000).nullable().optional(),
  })
  .refine((d) => d.isActive !== undefined || d.internalNote !== undefined);

/** ODY-53 : page « Offres » du dashboard (activer / désactiver une offre, note interne). */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return bad("Non authentifié.", 401);
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return bad("Offre inconnue.", 404);
  const body = schema.safeParse(await req.json().catch(() => null));
  if (!body.success) return bad("Requête invalide.");
  const { isActive, internalNote } = body.data;

  const offer = await prisma.offer.findUnique({ where: { id }, select: { id: true } });
  if (!offer) return bad("Offre inconnue.", 404);
  const updated = await prisma.offer.update({
    where: { id },
    data: {
      ...(isActive !== undefined ? { isActive, inactiveReason: isActive ? null : TEAM_INACTIVE_REASON } : {}),
      ...(internalNote !== undefined ? { internalNote: internalNote || null } : {}),
      updatedAt: new Date(),
    },
    select: { id: true, isActive: true, inactiveReason: true, internalNote: true },
  });
  invalidateDbCatalogue();
  return NextResponse.json({ offer: updated });
}
