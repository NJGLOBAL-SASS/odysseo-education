/**
 * ODY-56 · Bloc 0 · Ajoute les offres RK de septembre 2027 (catalogue JSON) dans la table offers.
 * Ajout uniquement (ON CONFLICT DO NOTHING) : une offre déjà présente n'est jamais modifiée.
 * Usage : npx tsx scripts/ody56-import-rk.ts [--apply]   (sans --apply : simulation)
 */
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const apply = process.argv.includes("--apply");
const cat = JSON.parse(readFileSync("data/offres/offres_2027.json", "utf8"));
const internes = JSON.parse(readFileSync("data/offres/offres_2027_internes.json", "utf8"));
const intern = new Map<string, any>(internes.offres.map((o: any) => [o.ref, o]));
const CSC = /\b(csc|sgsc)\b/i;

function inactiveReason(o: any, note: string | null): string | null {
  if (/ne pas utiliser/i.test(note ?? "")) return "À ne pas utiliser (note interne)";
  if (CSC.test(o.bourse_texte ?? "") || CSC.test(note ?? "") && /type a = (csc|bourse csc)/i.test(note ?? "")) return "Bourse CSC/SGSC : à activer manuellement";
  if (o.statut === "non_eligible_afrique") return "Non éligible Afrique";
  if (o.statut !== "active" || !o.publiable) return "À vérifier";
  return null;
}

async function main() {
  const p = new PrismaClient();
  const offers = cat.offres.filter((o: any) => o.rentree === "2027-09");
  const plan = offers.map((o: any) => {
    const i = intern.get(o.ref);
    const note: string | null = i?.note_interne ?? null;
    const langs = new Set(o.filieres.map((f: any) => f.langue));
    return {
      o, note, uni: i?.universite as string,
      reason: inactiveReason(o, note),
      lang: langs.size > 1 ? "bilingue" : [...langs][0] ?? null,
    };
  });
  for (const x of plan) if (!x.uni) throw new Error(`Université inconnue pour ${x.o.ref}`);
  console.log(`${plan.length} offres · ${plan.filter((x: any) => !x.reason).length} actives`);
  for (const x of plan.filter((x: any) => x.reason)) console.log(`  désactivée ${x.o.ref} : ${x.reason}`);
  if (!apply) return p.$disconnect();

  const n = await p.$transaction(async (tx) => {
    let added = 0;
    for (const x of plan) {
      const o = x.o;
      await tx.$executeRawUnsafe(
        `INSERT INTO universities (university_name, masked_name, city, province, eligible_afrique)
         VALUES ($1,$2,$3,$4,true) ON CONFLICT (university_name) DO NOTHING`,
        x.uni, o.nom_public, o.ville, o.province || null);
      const [{ id }] = await tx.$queryRawUnsafe<{ id: number }[]>(`SELECT id FROM universities WHERE university_name = $1`, x.uni);
      added += await tx.$executeRawUnsafe(
        `INSERT INTO offers (source, source_offer_id, ref, university_id, program_name, cycle, teaching_language,
           intake, scholarship_type, tuition_free, age_min, age_max, deadline, is_active, inactive_reason,
           internal_note, catalog_data)
         VALUES ('RK',$1,$1,$2,$3,$4,$5,'2027-09',$6,$7,$8,$9,$10::date,$11,$12,$13,$14::jsonb)
         ON CONFLICT (source, source_offer_id) DO NOTHING`,
        o.ref, id, o.filieres.map((f: any) => f.nom).join(" · ").slice(0, 500), o.cycle, x.lang,
        o.bourse_texte, Boolean(o.scolarite_offerte_garantie), o.criteres?.age_min ?? null, o.criteres?.age_max ?? null,
        o.date_limite, !x.reason, x.reason, x.note, JSON.stringify(o));
    }
    return added;
  }, { timeout: 120_000, maxWait: 20_000 });
  console.log(`${n} offres ajoutées.`);
  await p.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
