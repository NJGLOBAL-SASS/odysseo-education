/**
 * Essai des lots 1 à 4 (reprise des améliorations d'Audy) sur une base LOCALE jetable.
 * Même préparation que scripts/essai-parcours.mjs, sur une base neuve ; serveurs lancés avec
 * CRON_SECRET=essai-cron et EFFACEMENT_AUTO=oui.
 *   DATABASE_URL=postgresql://test@127.0.0.1:55432/essai node scripts/essai-lots.mjs
 */
import { createRequire } from "node:module";
import crypto from "node:crypto";
import fs from "node:fs";
const require = createRequire(process.cwd() + "/package.json");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
if (!process.env.DATABASE_URL?.includes("127.0.0.1:55432")) throw new Error("Base locale 127.0.0.1:55432 uniquement.");
const p = new PrismaClient();
const O = process.env.ESSAI_URL || "http://127.0.0.1:3411"; // serveur Odysseo branché sur la même base
const TEAM = { "x-forwarded-host": "team.localhost" };
let ko = 0;
const ok = (name, cond, extra = "") => { console.log(cond ? "OK " : "KO ", name, extra); if (!cond) ko++; };
const post = (u, d, h = {}, method = "POST") => fetch(O + u, { method, headers: { "content-type": "application/json", ...h }, body: JSON.stringify(d) });
const plain = (h) => h.replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const pw = crypto.randomUUID();
const member = async (n) => p.user.create({ data: { email: `membre${n}@example.test`, name: `Membre ${n}`, role: "ADMIN", passwordHash: await bcrypt.hash(pw, 4), createdAt: new Date(Date.now() - 864e5) } });
const login = async (user) => {
  const jar = {};
  const keep = (r) => { for (const s of r.headers.getSetCookie()) { const [k, ...v] = s.split(";")[0].split("="); jar[k] = v.join("="); } };
  const cookie = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
  let r = await fetch(O + "/api/auth/csrf", { headers: TEAM }); keep(r);
  const { csrfToken } = await r.json();
  r = await fetch(O + "/api/auth/callback/credentials", { method: "POST", redirect: "manual", headers: { ...TEAM, cookie: cookie(), "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ csrfToken, email: user.email, password: pw }) }); keep(r);
  return { ...TEAM, cookie: cookie() };
};
const deg = JSON.parse(fs.readFileSync("src/i18n/messages/fr.json", "utf8")).intake.fields.degree.options;
const file = (k) => `https://essai.private.blob.vercel-storage.com/documents/formulaire/${k}/20261227-100000-1.jpg`;
const dossier = (n, more = {}) => ({ fullName: `Candidat ${n}`, whatsapp: `+2376600000${String(n).padStart(2, "0")}`, email: `c${n}@example.test`, dateOfBirth: "2000-01-01", country: "Cameroun", city: "Douala", filledBy: "student", managedBy: "self", currentSituation: "student", currentDegree: "none", highestDegree: deg[1], degreeYear: "2024", degreeField: "Génie civil", bacSeries: "bac-d", averageValue: "13,5", averageScale: "20", originalDiplomas: "yes", targetLevel: "master", domains: ["ingenierie"], passportStatus: "valid", passportNumber: "AA1234567", passportExpiry: "2032-01-31", englishCertificate: "ielts", englishScore: "6,5", hsk: "0", bankStatement: "5000-10000", budgetBand: "3000-5000", targetIntake: "september", referred: "no", consentGiven: true, submissionDurationSec: 60, startReadiness: "week", payer: "self", priceAcknowledged: true, reportLanguage: "fr", locale: "fr", discoverySource: "whatsapp", passportScanUrl: file("passport"), transcriptsUrl: file("transcripts"), ...more });

const [m1, m2] = [await member(1), await member(2)];
const [h1, h2] = [await login(m1), await login(m2)];
const page = async (u, h) => { const r = await fetch(O + u, { headers: h, redirect: "manual" }); return { status: r.status, html: await r.text(), location: r.headers.get("location"), cookies: r.headers.getSetCookie().join(" | ") }; };

// Lot 1 : abandons
let r = await post("/api/candidatures/brouillon", { step: 2, locale: "fr", data: { whatsapp: "+237670000001", fullName: "Abandon Essai", passportNumber: "AA1", consentGiven: true } });
const draftId = (await r.json()).id;
ok("brouillon enregistré sans passeport ni consentement", !!draftId && !JSON.stringify((await p.intakeDraft.findUnique({ where: { id: draftId } })).data).match(/passportNumber|consentGiven/));
let v = await page("/fr/dashboard/abandons", h1);
ok("pas encore un abandon avant 24 h", v.status === 200 && !v.html.includes("Abandon Essai"), v.status);
await p.$executeRaw`UPDATE intake_drafts SET updated_at = now() - interval '25 hours' WHERE id = ${draftId}`;
v = await page("/fr/dashboard/abandons", h1);
ok("visible dans Abandons après 24 h", v.html.includes("Abandon Essai"));
r = await fetch(`${O}/api/candidatures/brouillon?id=${draftId}`); let j = await r.json();
ok("reprise par le lien", j.step === 2 && j.data.fullName === "Abandon Essai");
ok("page de reprise", (await page(`/fr/postuler?reprise=${draftId}`, {})).status === 200);
r = await post(`/api/abandons/${draftId}`, {}, h1, "PATCH");
let d = await p.intakeDraft.findUnique({ where: { id: draftId } });
ok("relance enregistrée sans changer l'activité", r.status === 200 && d.followUpCount === 1 && d.followedUpBy === "Membre 1" && Date.now() - d.updatedAt > 24 * 36e5);
ok("relance refusée sans connexion", (await post(`/api/abandons/${draftId}`, {}, {}, "PATCH")).status === 401);
for (const event of ["open", "gate", "step1", "bidon"]) await post("/api/candidatures/etape", { event });
await pause(300);
ok("compteurs par étape", (await p.formCounter.findMany()).map((c) => c.event).sort().join() === "gate,open,step1");
// effacement 60 jours / 12 mois
await p.$executeRaw`INSERT INTO intake_drafts (id, whatsapp, updated_at) VALUES ('vieuxvieuxvieuxvieuxvieux', '+237670000009', now() - interval '61 days')`;
await p.prospect.create({ data: { fullName: "Ancien", whatsapp: "+237670000008", reason: "browsing", followUpAt: new Date(), createdAt: new Date(Date.now() - 400 * 864e5), updatedAt: new Date(Date.now() - 400 * 864e5) } });
await fetch(O + "/api/cron/rapports", { headers: { authorization: "Bearer essai-cron" } });
ok("brouillon de 61 jours et prospect de 13 mois effacés, le récent gardé", !(await p.intakeDraft.findUnique({ where: { id: "vieuxvieuxvieuxvieuxvieux" } })) && !(await p.prospect.findFirst({ where: { fullName: "Ancien" } })) && !!(await p.intakeDraft.findUnique({ where: { id: draftId } })));
v = await page("/fr/confidentialite", {});
ok("Confidentialité : brouillons et réponses courtes décrits", /60 jours/.test(plain(v.html)) && /12 mois/.test(plain(v.html)));

// Lot 2 : références, non-lus, alertes
// Cas fictifs du lot 3 : 3 et 4 moyens, 5 sans offre au catalogue (licence, septembre).
const WEAK = { 3: { averageValue: "11", startReadiness: "month" }, 4: { averageValue: "12,5", startReadiness: "month", payer: "unknown" }, 5: { averageValue: "8", startReadiness: "month", payer: "unknown", targetLevel: "licence", highestDegree: deg[0], degreeField: "" } };
const many = await Promise.all([1, 2, 3, 4, 5].map((n) => post("/api/candidatures", dossier(n, WEAK[n])).then((x) => x.json())));
const codes = many.map((x) => x.code);
ok("cinq envois simultanés : cinq références qui se suivent", new Set(codes).size === 5 && codes.every((c) => /^ODY-10\d\d$/.test(c)), codes.join(" ") + many.filter((x) => !x.code).map((x) => JSON.stringify(x.issues?.fieldErrors ?? x)).join(" "));
const first = await p.candidate.findUnique({ where: { code: codes[0] } });
const count = async (h) => (await (await fetch(O + "/api/dashboard/counts", { headers: h })).json());
const before = [await count(h1), await count(h2)];
await page(`/fr/dashboard/candidatures/${first.id}`, h1);
await pause(300);
const after = [await count(h1), await count(h2)];
const num = (c) => c.candidates ?? c.candidatures ?? c.unread;
ok("non-lus : le membre 1 ouvre un dossier, le compteur du membre 2 ne bouge pas", num(after[0]) === num(before[0]) - 1 && num(after[1]) === num(before[1]), JSON.stringify([before, after]));
await fetch(`${O}/api/candidatures/${first.id}/lu`, { method: "DELETE", headers: h1 });
ok("marquer comme non lu", num(await count(h1)) === num(before[0]));
const mailTo = async (candidateId) => (await p.notificationLog.findMany({ where: { candidateId, channel: "EMAIL" } })).map((l) => l.recipient);
ok("sans réglage : destinataires habituels", (await mailTo(first.id)).length > 0, (await mailTo(first.id)).join(", "));
r = await post("/api/parametres/alertes", { alertEmails: ["choisi@example.test"] }, h1, "PATCH");
j = await (await post("/api/candidatures", dossier(6))).json(); await pause(500);
const six = await p.candidate.findUnique({ where: { code: j.code } });
const to = (await mailTo(six.id)).filter((x) => x !== six.email);
ok("alerte au destinataire choisi seulement", r.status === 200 && to.length === 1 && to[0] === "choisi@example.test", to.join(", "));

// Lot 3 : partenaire, sources
const partner = await p.partner.create({ data: { fullName: "Partenaire Essai", email: "part@example.test", referralCode: "ESSAI-7" } });
v = await page("/r/ESSAI-7", { "user-agent": "Mozilla/5.0" });
const refCookie = v.cookies.split(" | ").map((c) => c.split(";")[0]).join("; ");
ok("/r/CODE : source Partenaire mémorisée", /partner/.test(v.cookies), refCookie);
r = await post("/api/prospects", { fullName: "Prospect Essai", whatsapp: "+237660000020", reason: "browsing", locale: "fr", consentGiven: true }, { cookie: refCookie });
const pros = await p.prospect.findFirst({ where: { whatsapp: "+237660000020" } });
ok("prospect rattaché au partenaire", r.status === 200 && pros?.partnerId === partner.id && pros.source === "partner");
j = await (await post("/api/candidatures", dossier(20))).json();
const full = await p.candidate.findUnique({ where: { code: j.code } });
ok("dossier complet plus tard, sans cookie : même partenaire", full?.partnerId === partner.id, j.code);
await post("/api/prospects", { fullName: "Attente Essai", whatsapp: "+237660000030", reason: "browsing", locale: "fr", consentGiven: true });
await p.candidate.update({ where: { id: full.id }, data: { whatsapp: "+237660000031" } });
v = await page("/fr/dashboard/prospects", h1);
ok("sans dossier du même numéro : reste à contacter", /Prospect Essai/.test(v.html) && /Attente Essai/.test(v.html) && /À contacter<!-- --> \(2\)|À contacter \(2\)/.test(v.html));
await p.candidate.update({ where: { id: full.id }, data: { whatsapp: "+237660000020" } });
v = await page("/fr/dashboard/prospects", h1);
ok("dossier reçu : n'est plus à contacter, l'autre reste", !/Prospect Essai/.test(v.html) && /Attente Essai/.test(v.html));
v = await page("/en/dashboard/prospects?vue=received", h1);
ok("vue « Dossier reçu » avec lien vers le dossier", /Prospect Essai/.test(v.html) && !/Attente Essai/.test(v.html) && v.html.includes(`/dashboard/candidatures/${full.id}`) && /Full application received/.test(v.html));
await p.candidate.update({ where: { id: full.id }, data: { createdAt: new Date(pros.createdAt.getTime() - 60_000) } });
v = await page("/fr/dashboard/prospects", h1);
ok("dossier antérieur à la réponse courte : reste à contacter", /Prospect Essai/.test(v.html));
await p.candidate.update({ where: { id: full.id }, data: { createdAt: full.createdAt } });
await p.prospect.deleteMany({ where: { whatsapp: "+237660000030" } });
v = await page(`/en/dashboard/candidatures/${full.id}`, h1);
ok("fiche en anglais : libellés traduits", v.status === 200 && !/>(étudiant|l&#x27;étudiant|français)</.test(v.html) && /the student/.test(v.html));
v = await page("/fb", { "user-agent": "Mozilla/5.0" });
ok("/fb : source Facebook", /facebook/.test(v.cookies), `${v.status} ${v.location}`);
await post("/api/candidatures", dossier(21, { discoverySource: "facebook" }), { cookie: v.cookies.split(";")[0] });
for (const u of ["/fr/dashboard/sources", "/fr/dashboard/statistiques", "/en/dashboard/sources"]) {
  const s = await page(u, h1);
  ok(`${u} : Facebook et Partenaire`, s.status === 200 && /Facebook/.test(s.html) && /Partenaire|Partner/.test(s.html) && !/Audy|Audrey/.test(s.html), s.status);
}
v = await page("/fr/dashboard/lives", h1);
const home = await page("/fr/dashboard", h1);
ok("lives absents chez Odysseo", (v.status === 404 || /NEXT_NOT_FOUND/.test(v.html)) && !/href="[^"]*\/dashboard\/lives/.test(home.html), v.status);
const bands = (await p.candidate.findMany({ orderBy: { code: "asc" } })).map((c) => `${c.seriousnessBand}${c.seriousnessScore}`);
ok("les cas fictifs se répartissent entre A, B et C", ["A", "B", "C"].every((b) => bands.some((x) => x.startsWith(b))), bands.join(" "));

// Lot 4 : pages publiques
for (const l of ["fr", "en"]) for (const u of ["", "/cursus", "/cursus/master", "/cursus/doctorat", "/cursus/bachelor", "/cursus/langue-chinoise", "/services", "/offres", "/faq", "/a-propos", "/contact", "/videos", "/universites"]) {
  const s = await page(`/${l}${u}`, {});
  const main = s.html.slice(s.html.indexOf("<main"), s.html.indexOf("</main>"));
  const reds = [...main.matchAll(/<a [^>]*class="[^"]*btn-primary[^"]*"[^>]*>/g)].map((m) => m[0].match(/href="([^"]*)"/)?.[1]);
  ok(`/${l}${u} : un seul objectif principal`, s.status === 200 && reds.length > 0 && reds.every((h) => h.startsWith(`/${l}/postuler`)) && !/Audy|Audrey|13005158051/.test(s.html), `${s.status} ${[...new Set(reds)]}`);
}
await p.$disconnect();
console.log(ko ? `${ko} ECHEC(S)` : "TOUT PASSE");
process.exitCode = ko ? 1 : 0;
