import "server-only";

import { prisma } from "@/lib/prisma";
import type { FormEvent } from "@/lib/form-counters";

const dayOf = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

/** Ajoute 1 au compteur du jour. Ne lève jamais : la mesure ne doit pas bloquer le formulaire. */
export async function countFormEvent(event: FormEvent, now = new Date()) {
  const day = dayOf(now);
  try {
    // Requête directe : ajout atomique, même quand deux visiteurs arrivent en même temps.
    await prisma.$executeRaw`INSERT INTO form_counters (day, event, count) VALUES (${day}::date, ${event}, 1)
      ON CONFLICT (day, event) DO UPDATE SET count = form_counters.count + 1`;
  } catch (err) {
    console.error("[formulaire] compteur :", err);
  }
}

/** Totaux par événement sur les derniers jours. */
export async function formEventTotals(days: number, now = new Date()): Promise<Partial<Record<FormEvent, number>>> {
  const rows = await prisma.formCounter
    .groupBy({ by: ["event"], where: { day: { gte: dayOf(new Date(now.getTime() - days * 86_400_000)) } }, _sum: { count: true } })
    .catch((err) => {
      console.error("[formulaire] compteurs illisibles :", err);
      return [];
    });
  return Object.fromEntries(rows.map((r) => [r.event, r._sum.count ?? 0]));
}
