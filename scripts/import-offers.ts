/**
 * ODY-53 · Import idempotent du catalogue d'offres (universités + offres) depuis les CSV normalisés.
 *
 *   DATABASE_URL=… npx tsx scripts/import-offers.ts data/offres.csv data/universites.csv
 *
 * Clé d'unicité : (source, source_offer_id). Une offre de la même source absente du nouveau fichier
 * passe en is_active = false (« retirée de la source »). Rien n'est supprimé. Tout se fait dans une
 * seule transaction : en cas d'erreur, la base reste inchangée. Une offre désactivée par l'équipe
 * (inactive_reason = « désactivée par l'équipe », voir src/lib/offers/constants.ts) n'est jamais réactivée.
 * Affiche { created, updated, deactivated }.
 *
 * Options :
 *   --no-deactivate  import partiel : aucune offre absente du fichier n'est désactivée ;
 *   --sql            affiche le SQL exact (valeurs comprises) sans se connecter à la base.
 *
 * MAJ-OFFRES 27/12/2026 : « MA-28-07 » dont le préfixe est une référence du catalogue
 * (data/offres/offres_2027.json) reçoit ref = « MA-28 » et la fiche complète (catalog_data). Une ligne par
 * filière, regroupées à la lecture par src/lib/offers/group-by-ref.ts.
 */
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

/** Lecteur CSV (RFC 4180 : guillemets, virgules et retours à la ligne dans les champs). */
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v !== "")) rows.push(row);
  const [header, ...data] = rows;
  if (!header) return [];
  return data.map((r) => Object.fromEntries(header.map((h, j) => [h, r[j] ?? ""])));
}

const args = process.argv.slice(2);
const noDeactivate = args.includes("--no-deactivate");
const sqlOnly = args.includes("--sql");
const [offersPath, unisPath] = args.filter((a) => !a.startsWith("--"));
if (!offersPath || !unisPath) {
  console.error("Usage : npx tsx scripts/import-offers.ts <offres.csv> <universites.csv> [--no-deactivate] [--sql]");
  process.exit(1);
}
const read = (p: string) => parseCsv(readFileSync(p, "utf8"));
const n = (v: string | undefined) => (v === "" || v == null ? null : Number(v));
const b = (v: string | undefined) => v === "True";

const catalogue = new Map<string, unknown>(
  (JSON.parse(readFileSync("data/offres/offres_2027.json", "utf8")).offres as { ref: string }[]).map((o) => [o.ref, o]),
);
/** « MA-28-07 » → « MA-28 » si cette référence existe au catalogue, sinon null. */
function refOf(sourceOfferId: string) {
  const ref = sourceOfferId.match(/^([A-Z]{1,2}-\d{2})-\d{2}$/)?.[1];
  return ref && catalogue.has(ref) ? ref : null;
}

/** Valeur SQL littérale (option --sql). */
const lit = (v: unknown): string =>
  v == null ? "NULL" : typeof v === "number" || typeof v === "boolean" ? String(v) : Array.isArray(v) ? `ARRAY[${v.map(lit).join(", ")}]` : `'${String(v).replace(/'/g, "''")}'`;
const render = (sql: string, params: unknown[]) => sql.replace(/\$(\d+)/g, (_, i) => lit(params[Number(i) - 1])).replace(/^ {10}/gm, "") + ";\n";

type Tx = { $queryRawUnsafe: <T>(sql: string, ...p: unknown[]) => Promise<T>; $executeRawUnsafe: (sql: string, ...p: unknown[]) => Promise<number> };

async function main() {
  const unis = read(unisPath!);
  const rows = read(offersPath!);
  if (rows.length === 0) throw new Error("Fichier d'offres vide.");
  const source = rows[0]!.source!;
  if (rows.some((o) => o.source !== source)) throw new Error("Une seule source par fichier d'offres.");

  const run = async (tx: Tx) => {
      const uniId = new Map<string, number>();
      for (const u of unis) {
        const r = await tx.$queryRawUnsafe<{ id: number }[]>(
          `INSERT INTO universities (university_name, masked_name, city, city_fr, province, offers_count)
           VALUES ($1,$2,$3,$4,$5,$6)
           ON CONFLICT (university_name) DO UPDATE SET offers_count = EXCLUDED.offers_count
           RETURNING id`,
          u.university_name, u.masked_name, u.city, u.city_fr || null, u.province || null, n(u.offers_count),
        );
        uniId.set(u.university_name!, r[0]!.id);
      }

      let created = 0;
      let updated = 0;
      for (const o of rows) {
        if (!uniId.has(o.university_name!)) throw new Error(`Université inconnue pour l'offre ${o.source_offer_id}.`);
        const r = await tx.$queryRawUnsafe<{ inserted: boolean }[]>(
          `INSERT INTO offers (source, source_offer_id, source_product_id, university_id, program_name, cycle,
             teaching_language, duration_years, intake, scholarship_type, tuition_original_rmb_year,
             tuition_after_rmb_year, tuition_free, housing_options, housing_min_rmb_year, housing_min_room,
             housing_is_estimate, total_after_rmb_year, total_after_fcfa_year, age_min, age_max, deadline,
             is_active, inactive_reason, ref, catalog_data)
           VALUES ($1,$2,$3,(SELECT id FROM universities WHERE university_name = $4),$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22::date,$23,$24,$25,$26::jsonb)
           ON CONFLICT (source, source_offer_id) DO UPDATE SET
             program_name=EXCLUDED.program_name, scholarship_type=EXCLUDED.scholarship_type,
             tuition_original_rmb_year=EXCLUDED.tuition_original_rmb_year,
             tuition_after_rmb_year=EXCLUDED.tuition_after_rmb_year, tuition_free=EXCLUDED.tuition_free,
             housing_options=EXCLUDED.housing_options, housing_min_rmb_year=EXCLUDED.housing_min_rmb_year,
             housing_min_room=EXCLUDED.housing_min_room, housing_is_estimate=EXCLUDED.housing_is_estimate,
             total_after_rmb_year=EXCLUDED.total_after_rmb_year, total_after_fcfa_year=EXCLUDED.total_after_fcfa_year,
             age_min=EXCLUDED.age_min, age_max=EXCLUDED.age_max, deadline=EXCLUDED.deadline,
             -- Une offre désactivée par l'équipe (dashboard « Offres ») le reste.
             is_active = CASE WHEN offers.inactive_reason = 'désactivée par l''équipe' THEN false ELSE EXCLUDED.is_active END,
             inactive_reason = CASE WHEN offers.inactive_reason = 'désactivée par l''équipe' THEN offers.inactive_reason ELSE EXCLUDED.inactive_reason END,
             -- Référence et fiche : jamais effacées par un import qui n'en a pas.
             ref = COALESCE(EXCLUDED.ref, offers.ref), catalog_data = COALESCE(EXCLUDED.catalog_data, offers.catalog_data),
             updated_at=now()
           RETURNING (xmax = 0) AS inserted`,
          o.source, o.source_offer_id, o.source_product_id || null, o.university_name, o.program_name, o.cycle,
          o.teaching_language || null, n(o.duration_years), o.intake, o.scholarship_type || null,
          n(o.tuition_original_rmb_year), n(o.tuition_after_rmb_year), b(o.tuition_free), o.housing_options || null,
          n(o.housing_min_rmb_year), o.housing_min_room || null, b(o.housing_is_estimate), n(o.total_after_rmb_year),
          n(o.total_after_fcfa_year), n(o.age_min), n(o.age_max), o.deadline || null, b(o.is_active),
          o.inactive_reason || null, refOf(o.source_offer_id!),
          refOf(o.source_offer_id!) ? JSON.stringify(catalogue.get(refOf(o.source_offer_id!)!)) : null,
        );
        if (r[0]!.inserted) created++;
        else updated++;
      }

      const ids = rows.map((o) => o.source_offer_id!);
      const deactivated = noDeactivate ? 0 : await tx.$executeRawUnsafe(
        `UPDATE offers SET is_active=false, inactive_reason='retirée de la source', updated_at=now()
         WHERE source=$1 AND is_active AND NOT (source_offer_id = ANY($2::text[]))`,
        source, ids,
      );
      return { created, updated, deactivated };
  };

  if (sqlOnly) {
    const out: string[] = [];
    await run({
      $queryRawUnsafe: async <T,>(sql: string, ...p: unknown[]) => (out.push(render(sql, p)), [{ id: 0, inserted: true }] as T),
      $executeRawUnsafe: async (sql, ...p) => (out.push(render(sql, p)), 0),
    });
    console.log(["BEGIN;\n", ...out, "COMMIT;"].join("\n"));
    return;
  }
  const db = new PrismaClient();
  try {
    console.log(await db.$transaction((tx) => run(tx as unknown as Tx), { timeout: 120_000, maxWait: 20_000 }));
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
