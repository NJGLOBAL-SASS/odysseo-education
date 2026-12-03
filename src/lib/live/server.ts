/**
 * Lives TikTok et sources (ODY-51 §2) côté serveur : rattachement d'un dossier, live en cours,
 * chiffres des écrans « Mes lives » et « Sources ».
 */
import { prisma } from "@/lib/prisma";
import { confirmedTotal } from "@/lib/payments/rules";
import { reportStatus } from "@/lib/report/status";
import { LIVE_GRACE_MS, LIVE_MAX_MS, SOURCES, isLiveOn, liveEnd, pickLive, type Source } from "./sources";

/** Lives qui peuvent encore recevoir un dossier (en cours, ou terminés depuis moins de 3 h). */
async function recentLives(at: Date) {
  return prisma.liveSession.findMany({
    where: { startedAt: { lte: at, gte: new Date(at.getTime() - LIVE_MAX_MS - LIVE_GRACE_MS) } },
    orderBy: { startedAt: "desc" },
    take: 10,
  });
}

/** Live auquel rattacher un dossier reçu maintenant (le plus récent), ou null. */
export async function attachableLiveId(at = new Date()) {
  return pickLive(await recentLives(at), at.getTime())?.id ?? null;
}

/** Live en cours (bouton du dashboard, bandeau de /live), avec le nombre de dossiers déjà reçus. */
export async function currentLive(now = new Date()) {
  const live = (await recentLives(now)).find((l) => isLiveOn(l, now.getTime()));
  if (!live) return null;
  const received = await prisma.candidate.count({ where: { liveSessionId: live.id } });
  return { ...live, received };
}

/** Champs nécessaires au calcul de l'entonnoir d'un dossier. */
export const funnelSelect = {
  id: true,
  source: true,
  liveSessionId: true,
  createdAt: true,
  admissionReport: { select: { status: true, publishedAt: true, paymentReceivedAt: true, paymentAmount: true, ouiAt: true } },
  payments: { select: { status: true, amount: true } },
} as const;

type FunnelCandidate = {
  admissionReport: { status: string | null; publishedAt: Date | null; paymentReceivedAt: Date | null; paymentAmount: number | null; ouiAt: Date | null } | null;
  payments: { status: string; amount: number }[];
};

export interface Funnel {
  received: number;
  sent: number;
  oui: number;
  payments: number;
  amount: number;
  /** Rapports prêts à envoyer (statut « a_valider »). */
  ready: number;
}

const SENT = ["envoye", "lu", "oui_recu", "premier_versement_recu"];
const OUI = ["oui_recu", "premier_versement_recu"];

export function funnelOf(candidates: FunnelCandidate[]): Funnel {
  const f: Funnel = { received: 0, sent: 0, oui: 0, payments: 0, amount: 0, ready: 0 };
  for (const c of candidates) {
    const r = c.admissionReport;
    const status = reportStatus(r);
    f.received++;
    if (r?.publishedAt || (status && SENT.includes(status))) f.sent++;
    if (r?.ouiAt || (status && OUI.includes(status))) f.oui++;
    if (r?.paymentReceivedAt || status === "premier_versement_recu") f.payments++;
    if (status === "a_valider") f.ready++;
    f.amount += confirmedTotal(c.payments, r?.paymentAmount);
  }
  return f;
}

/** Écran « Mes lives » : chaque live avec ses chiffres, du plus récent au plus ancien. */
export async function liveSummaries(limit = 100) {
  const lives = await prisma.liveSession.findMany({
    orderBy: { startedAt: "desc" },
    take: limit,
    include: { candidates: { select: funnelSelect } },
  });
  const now = Date.now();
  return lives.map(({ candidates, ...live }) => ({
    ...live,
    ongoing: isLiveOn(live, now),
    endMs: Math.min(liveEnd(live), now),
    funnel: funnelOf(candidates),
  }));
}

/** Écran « Sources » : chiffres par source sur une période (dossiers reçus depuis `since`). */
export async function sourceSummaries(since: Date) {
  const candidates = await prisma.candidate.findMany({ where: { createdAt: { gte: since } }, select: funnelSelect });
  const bySource = new Map<Source, FunnelCandidate[]>(SOURCES.map((s) => [s, []]));
  for (const c of candidates) {
    const s = (SOURCES as readonly string[]).includes(c.source ?? "") ? (c.source as Source) : "direct";
    bySource.get(s)!.push(c);
  }
  return {
    rows: SOURCES.map((source) => ({ source, funnel: funnelOf(bySource.get(source)!) })),
    total: funnelOf(candidates),
  };
}
