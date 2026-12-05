/**
 * ODY-55 : pièces facultatives du formulaire (photo du passeport, relevés de notes).
 * Stockage privé, chemin imposé : documents/formulaire/{kind}/{AAAAMMJJ-HHMMSS}-{n}.{ext}
 * (le stockage ajoute un suffixe aléatoire). Visibles par l'équipe uniquement.
 */
export const INTAKE_FILE_KINDS = ["passport", "transcripts"] as const;
export type IntakeFileKind = (typeof INTAKE_FILE_KINDS)[number];
export const INTAKE_FILE_PREFIX = "documents/formulaire/";
export const INTAKE_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"];
export const INTAKE_FILE_MAX_MB = 10;

export function isIntakeFileUrl(url: string | null | undefined, kind: IntakeFileKind) {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".blob.vercel-storage.com") && u.pathname.startsWith(`/${INTAKE_FILE_PREFIX}${kind}/`);
  } catch {
    return false;
  }
}
