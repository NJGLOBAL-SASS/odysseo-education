import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteBlobs } from "@/lib/documents-server";
import { videoResponse } from "@/lib/kits/server";

async function find(id: string, videoId: string) {
  return prisma.kitVideo.findFirst({ where: { id: videoId, kitId: id } });
}

/** Lecture d'une vidéo du kit dans l'éditeur (équipe connectée). */
export async function GET(req: NextRequest, { params }: { params: { id: string; videoId: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const video = await find(params.id, params.videoId);
  if (!video) return NextResponse.json({ error: "notFound" }, { status: 404 });
  return videoResponse(req, video, req.nextUrl.searchParams.has("download"));
}

/** Retire une vidéo du kit et la supprime du stockage. */
export async function DELETE(_req: NextRequest, { params }: { params: { id: string; videoId: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const video = await find(params.id, params.videoId);
  if (!video) return NextResponse.json({ error: "notFound" }, { status: 404 });
  await prisma.kitVideo.delete({ where: { id: video.id } });
  await deleteBlobs([video.blobUrl]);
  return NextResponse.json({ ok: true });
}
