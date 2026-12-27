import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteBlobs } from "@/lib/documents-server";
import { VIDEO_MAX_COUNT } from "@/lib/kits/rules";
import { verifyVideo } from "@/lib/kits/server";

const schema = z.object({ url: z.string().url(), name: z.string().trim().min(1).max(200) });

/** Ajoute une vidéo (déjà envoyée au stockage) à un kit : type et taille vérifiés côté serveur. */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const body = schema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const kit = await prisma.kit.findUnique({ where: { id: params.id }, include: { _count: { select: { videos: true } } } });
  if (!kit) return NextResponse.json({ error: "notFound" }, { status: 404 });
  const video = await verifyVideo(body.data);
  if ("error" in video) return NextResponse.json({ error: video.error }, { status: 400 });
  if (kit._count.videos >= VIDEO_MAX_COUNT) {
    await deleteBlobs([video.blobUrl]);
    return NextResponse.json({ error: "tooManyVideos" }, { status: 400 });
  }
  const created = await prisma.kitVideo.create({ data: { kitId: kit.id, position: kit._count.videos, ...video } });
  return NextResponse.json({ video: { id: created.id, fileName: created.fileName, fileSize: created.fileSize } }, { status: 201 });
}
