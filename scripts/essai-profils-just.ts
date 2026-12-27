/**
 * MAJ-OFFRES 27/12/2026 : les 4 profils de test, avec le vrai moteur et la base (lecture seule).
 *   DATABASE_URL=… NEXT_PUBLIC_BRAND=audy npx tsx --conditions=react-server scripts/essai-profils-just.ts
 */
import type { CandidateForMatching } from "@/lib/matching/profil";
import { ensureCatalogue, getOffer, listOffers, recommendForCandidate } from "@/lib/matching/catalogue";
import { profilDepuisCandidature, profilMarsDepuisCandidature } from "@/lib/matching/profil";
import { recommander } from "@/lib/matching/recommander";
import { recommanderMars } from "@/lib/matching/recommanderMars";
import { deadlineText, tuitionText } from "@/lib/matching/offer-text";

const base = { country: "Cameroun", targetIntake: "september", passportStatus: "valid", averagePct: 70, originalDiplomas: true, fundingPlan: "familyPart", englishCertificate: "none", hskLevel: 0 };
const profils: { nom: string; ref: string; attendu: boolean; p: CandidateForMatching }[] = [
  { nom: "Bac S, 19 ans, informatique", ref: "B-08", attendu: true, p: { ...base, targetLevel: "licence", highestDegree: "Baccalauréat", studyFields: ["informatique"], age: 19 } },
  { nom: "Licence génie civil, 27 ans", ref: "MA-28", attendu: true, p: { ...base, targetLevel: "master", highestDegree: "Licence", studyFields: ["ingenierie"], degreeField: "Civil Engineering", age: 27 } },
  { nom: "Master matériaux, 33 ans", ref: "P-15", attendu: true, p: { ...base, targetLevel: "doctorat", highestDegree: "Master", studyFields: ["ingenierie"], degreeField: "Materials Science", age: 33 } },
  { nom: "Licence, 31 ans", ref: "MA-28", attendu: false, p: { ...base, targetLevel: "master", highestDegree: "Licence", studyFields: ["ingenierie"], degreeField: "Civil Engineering", age: 31 } },
];

/** Offre compatible avec le profil (âge, cycle, filière), même si trois autres passent devant. */
function compatible(p: (typeof profils)[number]["p"], ref: string) {
  const o = getOffer(ref)!;
  const mars = profilMarsDepuisCandidature(p);
  return (mars ? recommanderMars(mars, [o]).recommandations : recommander([o], profilDepuisCandidature(p)!)).length > 0;
}

async function main() {
  await ensureCatalogue();
  const db = listOffers().filter((o) => o.db);
  console.log(`Offres lues dans la base : ${db.length} · ${["B-08", "MA-28", "P-15"].map((r) => `${r} : ${db.find((o) => o.ref === r)?.filieres.length ?? 0} filières`).join(" · ")}`);
  let ko = 0;
  let hors = 0;
  for (const { nom, ref, attendu, p } of profils)
    for (const variante of [p, { ...p, degreeField: null }]) {
      const r = recommendForCandidate(variante);
      const ok = compatible(variante, ref) === attendu;
      const montree = r.stored.some((x) => x.ref === ref);
      if (!ok) ko++;
      if (attendu && !montree) hors++;
      console.log(`${ok ? "OK" : "KO"}  ${nom}${variante.degreeField ? ` (${variante.degreeField})` : ""} → ${attendu ? "" : "PAS "}${ref} | ${montree ? "PROPOSÉE dans les 3" : attendu ? "compatible, mais HORS des 3" : "exclue"} | ${r.stored.map((x) => `${x.ref} ${x.role} (${getOffer(x.ref)?.score}, ${getOffer(x.ref)?.allocation_min_rmb_mois} RMB/mois)`).join(", ") || "aucune"}`);
      const o = montree ? r.offers.find((x) => x.ref === ref) : null;
      if (o) console.log(`      ${o.lieu_affiche} · ${o.filieres_correspondantes.join(", ")} · ${tuitionText(getOffer(ref)!)} · ${deadlineText(getOffer(ref)!)}`);
      if (/Science and Technology \(JUST\)|Jiangsu University/.test(JSON.stringify(r.offers))) { ko++; console.log("KO  nom réel visible"); }
    }
  console.log(ko ? `${ko} ECHEC(S)` : `Compatibilité et noms masqués : conformes. Attendue mais hors des 3 offres proposées : ${hors} cas sur ${2 * profils.filter((x) => x.attendu).length}`);
  process.exit(ko ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
