import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { publicKit, videoResponse } from "@/lib/kits/server";

/** Vidéo d'un kit pour un partenaire (mêmes conditions que sa page de kit). ?download pour l'enregistrer. */
export async function GET(req: NextRequest, { params }: { params: { slug: string; code: string; videoId: string } }) {
  const ctx = await publicKit(params.slug, decodeURIComponent(params.code).toUpperCase());
  if (!ctx) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const video = await prisma.kitVideo.findFirst({ where: { id: params.videoId, kitId: ctx.kit.id } });
  if (!video) return NextResponse.json({ error: "notFound" }, { status: 404 });
  return videoResponse(req, video, req.nextUrl.searchParams.has("download"));
}
