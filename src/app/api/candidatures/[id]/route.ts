import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { syncCandidatePoints } from "@/lib/points";
import { ALL_STAGES, PUBLIC_NOTE_MAX, appendStage, normalizeHistory } from "@/lib/tracking-stages";
import { notifyPortalAccounts } from "@/lib/notifications";
import { en, fr } from "@/i18n/branded-messages";
import { deleteBlobs } from "@/lib/documents-server";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const candidate = await prisma.candidate.findUnique({
    where: { id: params.id },
    include: { partner: true, notificationLogs: true },
  });
  if (!candidate) return NextResponse.json({ error: "Introuvable." }, { status: 404 });

  return NextResponse.json({ candidate });
}

const patchSchema = z.object({
  status: z
    .enum([
      "NOUVEAU",
      "QUALIFIE",
      "DOSSIER_EN_COURS",
      "BOURSE_SOUMISE",
      "ADMIS",
      "VISA_EN_COURS",
      "CLOTURE",
      "REFUSE",
    ])
    .optional(),
  internalNotes: z.string().optional(),
  // Suivi en ligne (PACK-08) : étape visible par l'étudiant et note publique.
  stage: z.enum(ALL_STAGES).optional(),
  publicNote: z.string().trim().max(PUBLIC_NOTE_MAX).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const body = patchSchema.safeParse(await req.json());
  if (!body.success) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });

  const existing = await prisma.candidate.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Introuvable." }, { status: 404 });

  const { stage, publicNote, ...rest } = body.data;
  const stageChanged = stage !== undefined && stage !== existing.stage;
  const now = new Date();
  const candidate = await prisma.candidate.update({
    where: { id: params.id },
    data: {
      ...rest,
      ...(publicNote !== undefined && { publicNote: publicNote || null }),
      ...(stageChanged && {
        stage,
        stageUpdatedAt: now,
        stageHistory: appendStage(normalizeHistory(existing.stageHistory, existing.createdAt), existing.stage, stage, now),
      }),
    },
  });

  // Espace étudiant : l'étudiant et le parent sont prévenus du changement d'étape.
  if (stageChanged && stage) {
    notifyPortalAccounts(
      candidate.id,
      "stage",
      {
        fr: `Votre dossier passe à l'étape : ${fr.suivi.stages[stage].label}.`,
        en: `Your application moves to the step: ${en.suivi.stages[stage].label}.`,
      },
      "/espace",
    ).catch((err) => console.error("[portal] alerte étape :", err));
  }

  // Points du partenaire : ajout si le dossier monte de palier, retrait s'il redescend.
  if (body.data.status) {
    await syncCandidatePoints(candidate, existing.status, body.data.status, session.user.id);
  }

  return NextResponse.json({ candidate });
}

/**
 * Suppression définitive d'un profil (fondateur, 08/12/2026) depuis la fiche dossier.
 * Administrateur seulement, après avoir retapé le code du dossier. Refusée si un paiement a été
 * confirmé (client réel : on clôture plutôt le dossier). Tout ce qui dépend du dossier est supprimé
 * (rapports, relances, messages, documents, paiements en attente) ainsi que les fichiers privés.
 */
const deleteSchema = z.object({ confirmCode: z.string().trim().min(1) });

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const body = deleteSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const c = await prisma.candidate.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      code: true,
      transcriptsUrl: true,
      passportScanUrl: true,
      documentFolders: { select: { files: { select: { blobUrl: true } } } },
      reportDocuments: { select: { blobUrl: true } },
      payments: { select: { status: true, proofBlobUrl: true } },
    },
  });
  if (!c) return NextResponse.json({ error: "notFound" }, { status: 404 });
  if (body.data.confirmCode.toUpperCase() !== c.code.toUpperCase()) return NextResponse.json({ error: "codeMismatch" }, { status: 400 });
  if (c.payments.some((p) => p.status === "confirme")) return NextResponse.json({ error: "hasPayments" }, { status: 409 });

  const urls = [
    c.transcriptsUrl,
    c.passportScanUrl,
    ...c.documentFolders.flatMap((f) => f.files.map((x) => x.blobUrl)),
    ...c.reportDocuments.map((d) => d.blobUrl),
    ...c.payments.map((p) => p.proofBlobUrl),
  ].filter((u): u is string => Boolean(u) && /^https:\/\//.test(u as string));

  await prisma.candidate.delete({ where: { id: c.id } });
  // Le brouillon du formulaire garde une copie des réponses : effacé avec le dossier.
  await prisma.intakeDraft.deleteMany({ where: { candidateId: c.id } });
  await deleteBlobs(urls);
  console.info(`[candidatures] dossier ${c.code} supprimé par ${session.user.email ?? session.user.id} (${urls.length} fichiers)`);
  return NextResponse.json({ ok: true, code: c.code, files: urls.length });
}
