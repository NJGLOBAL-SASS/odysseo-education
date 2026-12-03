/**
 * Base de données Audy Consulting (ODY-50 étape D) : schéma Prisma sans données, puis comptes
 * de l'équipe (D9). Aucun étudiant, aucun partenaire, aucune donnée d'Odysseo.
 *
 *   npm run audy:db -- push    → applique prisma/schema.prisma à la base Audy (vide)
 *     (ajouter --accept-data-loss seulement si la base est vide, ex. après un push interrompu)
 *   npm run audy:db -- seed    → crée les comptes de l'équipe + liens d'activation (7 jours)
 *
 * Réglages dans .env.audy.local (jamais commité : .env*.local est dans .gitignore) :
 *   DATABASE_URL="postgresql://…"            base Neon d'Audy (PAS celle d'Odysseo)
 *   AUDY_TEAM_URL="https://…"                adresse de l'espace équipe Audy (liens d'activation)
 *   AUDY_TEAM='[{"name":"Audrey","email":"…","role":"ADMIN"}, …]'
 *
 * Garde-fou : refuse de s'exécuter si la base visée est celle du .env d'Odysseo.
 * Pas de mot de passe partagé : chaque membre choisit le sien via son lien (envoyé sur WhatsApp,
 * Audy n'envoie pas d'e-mails, D12).
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readEnvFile(file: string): Record<string, string> {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return {};
  const out: Record<string, string> = {};
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2]!;
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[m[1]!] = v;
  }
  return out;
}

const hostOf = (url: string | undefined) => {
  try {
    return url ? new URL(url).hostname : "";
  } catch {
    return "";
  }
};

const audy = readEnvFile(".env.audy.local");
const odysseoHost = hostOf(readEnvFile(".env").DATABASE_URL);
const audyUrl = audy.DATABASE_URL;
const audyHost = hostOf(audyUrl);

function guard() {
  if (!audyUrl || !audyHost) throw new Error("DATABASE_URL manquant dans .env.audy.local (base Neon d'Audy).");
  if (odysseoHost && audyHost === odysseoHost) {
    throw new Error(`Refus : ${audyHost} est la base d'Odysseo. Créez une base séparée pour Audy (ODY-50 D2).`);
  }
  console.log(`Base visée : ${audyHost} (Odysseo : ${odysseoHost || "inconnue"})`);
}

type Member = { name: string; email: string; role: "ADMIN" | "STAFF" };

function team(): Member[] {
  if (!audy.AUDY_TEAM) throw new Error("AUDY_TEAM manquant dans .env.audy.local (liste JSON des membres, D9).");
  const list = JSON.parse(audy.AUDY_TEAM) as Member[];
  for (const m of list) {
    if (!m.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.email) || !["ADMIN", "STAFF"].includes(m.role)) {
      throw new Error(`Membre invalide : ${JSON.stringify(m)}`);
    }
  }
  if (!list.some((m) => m.role === "ADMIN")) throw new Error("Il faut au moins un administrateur.");
  return list;
}

async function seed() {
  const members = team();
  const teamUrl = (audy.AUDY_TEAM_URL || "").replace(/\/+$/, "");
  if (!/^https?:\/\//.test(teamUrl)) throw new Error("AUDY_TEAM_URL manquant ou invalide dans .env.audy.local.");
  process.env.DATABASE_URL = audyUrl; // avant tout import de Prisma
  const { prisma } = await import("@/lib/prisma");
  const { INVITE_TOKEN_TTL_MS, createPasswordToken } = await import("@/lib/password-reset");

  const candidates = await prisma.candidate.count();
  console.log(`Dossiers dans la base Audy : ${candidates} (attendu : 0 au départ)`);

  for (const m of members) {
    const user = await prisma.user.upsert({
      where: { email: m.email.toLowerCase() },
      update: { name: m.name, role: m.role },
      create: { email: m.email.toLowerCase(), name: m.name, role: m.role, notificationPrefs: { create: {} } },
    });
    const token = await createPasswordToken(user.id, INVITE_TOKEN_TTL_MS);
    console.log(`\n${m.name} (${m.role === "ADMIN" ? "administrateur" : "membre"}) — ${user.email}`);
    console.log(`  Lien d'activation (7 jours, à envoyer sur WhatsApp) :\n  ${teamUrl}/fr/reset-password?token=${token}&invite=1`);
  }
  await prisma.$disconnect();
}

async function main() {
  const cmd = process.argv[2];
  guard();
  if (cmd === "push") {
    // Option transmise à Prisma : --accept-data-loss (seulement si la base est vérifiée vide, ex. après un push interrompu).
    const extra = process.argv.includes("--accept-data-loss") ? " --accept-data-loss" : "";
    execSync(`npx prisma db push --skip-generate${extra}`, { stdio: "inherit", env: { ...process.env, DATABASE_URL: audyUrl } });
  } else if (cmd === "seed") {
    await seed();
  } else {
    console.log("Usage : npm run audy:db -- push | seed");
  }
}

main().then(
  () => process.exit(0),
  (e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  },
);
