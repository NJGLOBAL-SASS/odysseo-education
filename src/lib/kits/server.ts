import "server-only";

import { get } from "@vercel/blob";
import sharp from "sharp";
import { verifyUploadedFiles, deleteBlobs } from "@/lib/documents-server";
import { sniffFileType } from "@/lib/admission/file-type";
import { FLYER_MAX_MB, VIDEO_MAX_MB, VIDEO_PREFIX } from "./rules";
import { prisma } from "@/lib/prisma";
import { findPartnerByCode } from "@/lib/points";
import { ATTRIBUTING_CONTRACT_STATUSES } from "@/lib/contracts/rules";
import { publicSiteUrl } from "@/lib/referral";
import { kitPageUrl, kitReferralLink, partnerFirstName, renderTemplate, whatsappMessage, type QrPosition } from "./rules";

/**
 * Kit visible publiquement pour un partenaire : kit « prêt » (ou archivé, déjà envoyé) avec un flyer,
 * partenaire actif qui peut attribuer des étudiants. Sinon null (→ 404).
 */
export async function publicKit(slug: string, code: string) {
  const [kit, partner] = await Promise.all([
    prisma.kit.findUnique({ where: { slug } }),
    findPartnerByCode(code),
  ]);
  if (!kit || !partner || kit.status === "brouillon" || !kit.imageUrl) return null;
  return { kit, partner, ...partnerKitContent(kit, partner) };
}

/** Lien tracé, texte rempli, page du kit et message WhatsApp pour un partenaire. */
export function partnerKitContent(kit: { slug: string; template: string }, partner: { fullName: string; referralCode: string }) {
  const site = publicSiteUrl();
  const firstName = partnerFirstName(partner.fullName);
  const link = kitReferralLink(site, partner.referralCode, kit.slug);
  const text = renderTemplate(kit.template, { firstName, link, code: partner.referralCode });
  const kitUrl = kitPageUrl(site, kit.slug, partner.referralCode);
  return { firstName, link, text, kitUrl, message: whatsappMessage({ firstName, kitUrl, text }) };
}

/** Partenaires actifs (statut ACTIVE et contrat qui attribue) : destinataires des kits. */
export async function activePartners() {
  return prisma.partner.findMany({
    where: { status: "ACTIVE", contractStatus: { in: ATTRIBUTING_CONTRACT_STATUSES } },
    select: { id: true, fullName: true, phone: true, referralCode: true },
    orderBy: { fullName: "asc" },
  });
}

export const asPosition = (p: string) => p as QrPosition;


/** Flyers envoyés par l'équipe : documents/kits/flyers/{AAAAMMJJ-HHMMSS}-{n}.{ext}. */
export const FLYER_PREFIX = "documents/kits/flyers/";

/** Flyer envoyé : chemin, taille (10 Mo), type réel JPG/PNG ; renvoie l'adresse et les dimensions. */
export async function verifyFlyer(file: { url: string; name: string }) {
  if (!new URL(file.url).pathname.slice(1).startsWith(FLYER_PREFIX)) return { error: "invalid" as const };
  const [f] = (await verifyUploadedFiles([file])) ?? [];
  if (!f) return { error: "fileMissing" as const };
  const blob = await get(f.blobUrl, { access: "private" }).catch(() => null);
  const bytes = blob && blob.statusCode === 200 ? Buffer.from(await new Response(blob.stream).arrayBuffer()) : null;
  const type = bytes && f.size <= FLYER_MAX_MB * 1024 * 1024 ? sniffFileType(bytes.subarray(0, 64)) : null;
  if (!bytes || (type !== "jpg" && type !== "png")) {
    await deleteBlobs([f.blobUrl]);
    return { error: f.size > FLYER_MAX_MB * 1024 * 1024 ? ("tooBig" as const) : ("badType" as const) };
  }
  const meta = await sharp(bytes).rotate().metadata();
  return { imageUrl: f.blobUrl, imageWidth: meta.width ?? null, imageHeight: meta.height ?? null };
}

/** Slug unique : « titre », puis « titre-2 », « titre-3 »… */
export async function uniqueSlug(base: string, exceptId?: string) {
  for (let i = 1; i < 100; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    const taken = await prisma.kit.findUnique({ where: { slug }, select: { id: true } });
    if (!taken || taken.id === exceptId) return slug;
  }
  return `${base}-${Date.now()}`;
}

/** Vidéo envoyée : chemin, taille (100 Mo) et type réel MP4/MOV vérifiés ; sinon supprimée du stockage. */
export async function verifyVideo(file: { url: string; name: string }) {
  if (!new URL(file.url).pathname.slice(1).startsWith(VIDEO_PREFIX)) return { error: "invalid" as const };
  const [f] = (await verifyUploadedFiles([file])) ?? [];
  if (!f) return { error: "fileMissing" as const };
  const blob = await get(f.blobUrl, { access: "private", headers: { Range: "bytes=0-63" } }).catch(() => null);
  const head = blob && blob.statusCode === 200 ? new Uint8Array(await new Response(blob.stream).arrayBuffer()).subarray(0, 64) : null;
  const type = head ? sniffFileType(head) : null;
  if (f.size > VIDEO_MAX_MB * 1024 * 1024 || (type !== "mp4" && type !== "mov")) {
    await deleteBlobs([f.blobUrl]);
    return { error: f.size > VIDEO_MAX_MB * 1024 * 1024 ? ("tooBig" as const) : ("badType" as const) };
  }
  return {
    blobUrl: f.blobUrl,
    fileName: file.name.slice(0, 200),
    fileSize: f.size,
    contentType: type === "mov" ? "video/quicktime" : "video/mp4",
  };
}

/**
 * Sert une vidéo privée en flux, avec prise en charge des plages d'octets (Range) : nécessaire
 * pour la lecture sur iPhone et pour reprendre un téléchargement. Réponse en flux, donc sans
 * la limite de 4,5 Mo des fonctions Vercel.
 */
export async function videoResponse(req: Request, video: { blobUrl: string; fileName: string; contentType: string }, download: boolean) {
  const range = req.headers.get("range");
  const blob = await get(video.blobUrl, { access: "private", headers: range ? { Range: range } : undefined }).catch(() => null);
  if (!blob || blob.statusCode !== 200) return new Response("Vidéo indisponible.", { status: 502 });
  const ascii = video.fileName.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  const headers: Record<string, string> = {
    "Content-Type": video.contentType,
    "Accept-Ranges": "bytes",
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(video.fileName)}`,
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
  };
  const length = blob.headers.get("content-length");
  if (length) headers["Content-Length"] = length;
  const contentRange = blob.headers.get("content-range");
  if (contentRange) headers["Content-Range"] = contentRange;
  return new Response(blob.stream, { status: contentRange ? 206 : 200, headers });
}
