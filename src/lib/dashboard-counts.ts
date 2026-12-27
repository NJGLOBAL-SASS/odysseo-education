import { prisma } from "@/lib/prisma";
import { brand } from "@/brand";
import { unreadCount } from "@/lib/candidate-reads";

/**
 * messages : messages de l'espace étudiant non lus par l'équipe (tous dossiers).
 * documents : documents de checklist reçus, pas encore vérifiés (PACK-10).
 */
export type DashboardCounts = { candidates: number; partnerRequests: number; newsletter: number; messages: number; documents: number };

/**
 * Nouveautés d'un membre de l'équipe : dossiers et inscriptions newsletter depuis
 * sa dernière visite de la section, demandes de partenariat en attente de réponse.
 * Alimente la sidebar et le badge de l'icône de l'application (PWA).
 */
export async function getDashboardCounts(userId: string): Promise<DashboardCounts> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { candidatesSeenAt: true, newsletterSeenAt: true, createdAt: true },
  });
  const since = (d?: Date | null) => d ?? user?.createdAt ?? new Date(0);

  const [candidates, partnerRequests, newsletter, messages, documents] = await Promise.all([
    // ODY-56 · Bloc 5 : option unreadPerMember : dossiers que CE membre n'a pas encore ouverts.
    brand.features.unreadPerMember ? unreadCount(userId) : prisma.candidate.count({ where: { createdAt: { gt: since(user?.candidatesSeenAt) } } }),
    prisma.partnerApplication.count({ where: { status: "PENDING" } }),
    prisma.newsletterSubscriber.count({ where: { createdAt: { gt: since(user?.newsletterSeenAt) } } }),
    prisma.portalMessage.count({ where: { authorType: { not: "TEAM" }, readByTeamAt: null } }),
    prisma.checklistItem.count({ where: { status: "recu", removedAt: null } }),
  ]);
  return { candidates, partnerRequests, newsletter, messages, documents };
}

export function badgeTotal(c: DashboardCounts) {
  return c.candidates + c.partnerRequests + c.newsletter + (c.messages ?? 0) + (c.documents ?? 0);
}
