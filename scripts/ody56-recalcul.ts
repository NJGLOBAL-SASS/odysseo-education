/**
 * ODY-56 · Bloc 0 · Recalcule les recommandations de toutes les candidatures sur la base d'offres.
 * Ne modifie QUE "recommendations" et "matchingVersion" (aucune réponse de l'étudiant).
 * Usage : npx tsx --conditions=react-server scripts/ody56-recalcul.ts [--apply]
 */
import { prisma } from "@/lib/prisma";
import { catalogueLabel, ensureCatalogue } from "@/lib/matching/catalogue";
import { matchingFor } from "@/lib/report/draft";

async function main() {
  const apply = process.argv.includes("--apply");
  await ensureCatalogue();
  const label = catalogueLabel();
  const all = await prisma.candidate.findMany({ orderBy: { createdAt: "asc" } });
  for (const c of all) {
    const m = matchingFor(c);
    const recs = m.stored.map(({ ref, role }) => ({ ref, role }));
    const before = JSON.stringify(c.recommendations ?? []);
    console.log(`${c.code} · ${c.targetLevel} ${c.targetIntake ?? ""} · avant ${before} → après ${JSON.stringify(recs)}`);
    if (apply) await prisma.candidate.update({ where: { id: c.id }, data: { recommendations: recs, matchingVersion: label } });
  }
  console.log(`${all.length} dossiers · libellé : ${label}${apply ? " · enregistré" : " · simulation"}`);
  await prisma.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
