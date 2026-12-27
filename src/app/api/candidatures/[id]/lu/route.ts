/** ODY-56 · Bloc 5 · « Marquer comme non lu » (pour CE membre seulement). */
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { markUnread } from "@/lib/candidate-reads";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  await markUnread(session.user.id, params.id);
  return NextResponse.json({ ok: true });
}
