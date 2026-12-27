import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { documentKinds } from "@/lib/documents";
import { canDelete, deleteBlobs, folderInclude, logDocumentActivity } from "@/lib/documents-server";
import { notifyPortalAccounts } from "@/lib/notifications";
import { brand } from "@/brand";

const patchSchema = z.object({
  kind: z.string().optional(),
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(2000).optional(),
  // Espace étudiant : « Approuver et rendre visible » (true) ou « Masquer » (false).
  visibleToCandidate: z.boolean().optional(),
});

/** Modifie le type, le nom ou la description d'un lot de documents. */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const body = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!body.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const existing = await prisma.documentFolder.findUnique({ where: { id: params.id }, include: { checklistItem: { select: { id: true } } } });
  if (!existing) return NextResponse.json({ error: "notFound" }, { status: 404 });
  // Lot de la checklist (PACK-10) : géré depuis « Rapport et documents » (jamais partagé au parent).
  if (existing.checklistItem) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (body.data.kind && !documentKinds(existing.candidateId ? "candidate" : "internal").includes(body.data.kind)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const { visibleToCandidate, ...fields } = body.data;
  // Seuls les documents d'un dossier peuvent être partagés ; un envoi de l'étudiant lui reste toujours visible.
  if (visibleToCandidate !== undefined && (!existing.candidateId || existing.uploadedByPortalId)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const sharing =
    visibleToCandidate === undefined || visibleToCandidate === existing.visibleToCandidate
      ? {}
      : visibleToCandidate
        ? { visibleToCandidate: true, approvedById: session.user.id, approvedAt: new Date() }
        : { visibleToCandidate: false, approvedById: null, approvedAt: null };

  const folder = await prisma.$transaction(async (tx) => {
    const updated = await tx.documentFolder.update({
      where: { id: params.id },
      data: { ...fields, ...sharing, description: fields.description === undefined ? undefined : fields.description || null },
      include: folderInclude,
    });
    await logDocumentActivity(tx, { action: "UPDATE", actor: session.user, folder: updated, req });
    return updated;
  });
  if (sharing.visibleToCandidate && folder.candidateId) {
    notifyPortalAccounts(
      folder.candidateId,
      "document",
      { fr: `L'équipe ${brand.shortName} a ajouté un document à votre espace : ${folder.title}.`, en: `The ${brand.shortName} team added a document to your space: ${folder.title}.` },
      "/espace/documents",
    ).catch((err) => console.error("[portal] alerte document :", err));
  }
  return NextResponse.json({ folder });
}

/** Supprime le lot et tous ses fichiers (auteur ou administrateur). Le journal garde la trace. */
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const folder = await prisma.documentFolder.findUnique({ where: { id: params.id }, include: { files: true } });
  if (!folder) return NextResponse.json({ error: "notFound" }, { status: 404 });
  if (!canDelete(session.user, folder.createdById)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  await prisma.$transaction([
    prisma.documentFolder.delete({ where: { id: folder.id } }),
    logDocumentActivity(prisma, { action: "DELETE_FOLDER", actor: session.user, folder, req, deleted: "folder" }),
  ]);
  await deleteBlobs(folder.files.map((f) => f.blobUrl));

  return NextResponse.json({ ok: true });
}
