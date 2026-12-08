import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BIZ_STATUSES } from "@/lib/business/options";
import { brand } from "@/brand";

/** Tableau de bord : statut et notes internes d'une demande Business. */
const schema = z
  .object({ status: z.enum(BIZ_STATUSES).optional(), notes: z.string().max(5000).optional() })
  .refine((v) => v.status !== undefined || v.notes !== undefined);

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!brand.features.business) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { status, notes } = parsed.data;
  try {
    await prisma.businessRequest.update({
      where: { id: params.id },
      data: { ...(status ? { status } : {}), ...(notes !== undefined ? { notes: notes.trim() || null } : {}) },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "notFound" }, { status: 404 });
  }
}
