import { NextRequest, NextResponse } from "next/server";
import { get } from "@vercel/blob";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** ODY-55 : photo du passeport ou des relevés déposée dans le formulaire (équipe uniquement). */
export async function GET(_req: NextRequest, { params }: { params: { id: string; kind: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (params.kind !== "passport" && params.kind !== "transcripts") return NextResponse.json({ error: "notFound" }, { status: 404 });
  const c = await prisma.candidate.findUnique({ where: { id: params.id }, select: { transcriptsUrl: true, passportScanUrl: true } });
  const url = params.kind === "passport" ? c?.passportScanUrl : c?.transcriptsUrl;
  if (!url) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const blob = await get(url, { access: "private" }).catch(() => null);
  if (!blob || blob.statusCode !== 200) return NextResponse.json({ error: "storageUnavailable" }, { status: 502 });
  const type = blob.blob.contentType ?? "application/octet-stream";
  const headers: Record<string, string> = {
    "Content-Type": type,
    "Content-Disposition": `inline; filename="${params.kind}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (type !== "application/pdf") headers["Content-Security-Policy"] = "sandbox; default-src 'none'";
  return new Response(blob.stream, { headers });
}
