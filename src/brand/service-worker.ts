import fs from "node:fs";
import path from "node:path";

import { brand } from "./index";

/**
 * Service worker de la marque (servi par src/app/sw.js/route.ts).
 * Modèle : src/brand/sw-template.js, écrit avec les valeurs d'Odysseo ; chacune est remplacée
 * par celle de la marque. Pour Odysseo, le résultat est identique au modèle (aucune mise à
 * jour forcée du service worker chez les membres de l'équipe).
 */
export function buildServiceWorker(b = brand) {
  const tpl = fs.readFileSync(path.join(process.cwd(), "src/brand/sw-template.js"), "utf8");
  const pairs: [string, string][] = [
    ["l'application équipe Odysseo", `l'application équipe ${b.shortName}`],
    ["`odysseo-static-${VERSION}`", `\`${b.storagePrefix}-static-\${VERSION}\``],
    ["`odysseo-pages-${VERSION}`", `\`${b.storagePrefix}-pages-\${VERSION}\``],
    ['"/icons/icon-192.png"', JSON.stringify(b.icons.app192)],
    ['"/icons/icon-96.png"', JSON.stringify(b.icons.app96)],
    ['"/images/logo/logo-full-white-tight.png"', JSON.stringify(b.logo.fullWhite)],
    ['"Odysseo Education"', JSON.stringify(b.name)],
    ['payload.url || "odysseo"', `payload.url || ${JSON.stringify(b.storagePrefix)}`],
    [
      'url.pathname.startsWith("/images/")',
      'url.pathname.startsWith("/images/")' + (b.icons.app96.startsWith("/icons/") ? "" : ' ||\n    url.pathname.startsWith("/brand/")'),
    ],
  ];
  let out = tpl;
  for (const [from, to] of pairs) {
    if (!out.includes(from)) throw new Error(`sw-template.js : « ${from} » introuvable`);
    out = out.split(from).join(to);
  }
  return out;
}
