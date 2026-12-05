/**
 * ODY-56 · Blocs 2 et 4 · Réglages Audy : point de départ des références, destinataires des alertes.
 * Réservé aux administrateurs.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { requireAdmin } from "@/lib/team";
import { setSetting } from "@/lib/settings";
import { setCandidateCodeStart } from "@/lib/candidate-code";

const schema = z.object({
  codeStart: z.number().int().min(1).max(999_999).optional(),
  alertEmails: z.array(z.string().trim().toLowerCase().email()).max(10).optional(),
  pushUserIds: z.array(z.string().min(1)).max(20).optional(),
});

export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Réglages invalides." }, { status: 400 });
  const d = parsed.data;
  if (d.codeStart != null) {
    await setCandidateCodeStart(d.codeStart);
    await setSetting("candidate_code_start", d.codeStart);
  }
  if (d.alertEmails) await setSetting("alert_emails", [...new Set(d.alertEmails)]);
  if (d.pushUserIds) await setSetting("alert_push_user_ids", [...new Set(d.pushUserIds)]);
  return NextResponse.json({ ok: true });
}
