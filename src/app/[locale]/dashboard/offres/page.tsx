import { prisma } from "@/lib/prisma";
import { dbOfferRef } from "@/lib/offers/db-offers";
import { OffersAdmin, type AdminOffer } from "@/components/dashboard/offers-admin";

export const dynamic = "force-dynamic";

/**
 * ODY-53 §4.7 : « Offres » (équipe). Toutes les offres de la base, ouvertes ou non, avec le nom
 * réel de l'université (page protégée, jamais publique) : filtre, activer / désactiver, note interne.
 */
export default async function OffersAdminPage({ params }: { params: { locale: string } }) {
  const locale = params.locale === "en" ? "en" : "fr";
  const rows = await prisma.offer
    .findMany({
      include: { university: { select: { universityName: true, maskedName: true, cityFr: true, city: true, province: true, eligibleAfrique: true } } },
      orderBy: [{ deadline: "asc" }, { id: "asc" }],
    })
    .catch((err) => {
      console.error("[offres] lecture impossible :", err);
      return null;
    });

  const today = new Date().toISOString().slice(0, 10);
  const offers: AdminOffer[] = (rows ?? []).map((o) => {
    const deadline = o.deadline ? o.deadline.toISOString().slice(0, 10) : null;
    const daysLeft = deadline ? Math.round((Date.parse(deadline) - Date.parse(today)) / 86_400_000) : null;
    return {
      id: o.id,
      ref: dbOfferRef(o.id, o.ref),
      program: o.programName,
      cycle: o.cycle,
      language: o.teachingLanguage,
      university: o.university?.universityName ?? "?",
      masked: o.university?.maskedName ?? "",
      city: o.university?.cityFr || o.university?.city || "",
      province: o.university?.province ?? "",
      totalFcfa: o.totalAfterFcfaYear,
      free: Boolean(o.tuitionFree),
      deadline,
      daysLeft,
      isActive: o.isActive !== false,
      eligible: o.university?.eligibleAfrique !== false,
      inactiveReason: o.inactiveReason,
      note: o.internalNote ?? "",
    };
  });

  return <OffersAdmin offers={offers} locale={locale} unavailable={rows === null} />;
}
