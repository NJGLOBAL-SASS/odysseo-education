import { NextResponse, type NextRequest } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

import { blobConfigured } from "@/lib/documents-server";
import { INTAKE_FILE_KINDS, INTAKE_FILE_MAX_MB, INTAKE_FILE_PREFIX, INTAKE_FILE_TYPES } from "@/lib/intake-files";

/**
 * ODY-55 : jeton d'envoi direct navigateur → stockage privé, pour la photo du passeport ou des
 * relevés déposée dans le formulaire (avant la création du dossier, donc sans session).
 */
export async function POST(req: NextRequest) {
  if (!blobConfigured()) return NextResponse.json({ error: "storageNotConfigured" }, { status: 503 });
  const body = (await req.json().catch(() => null)) as HandleUploadBody | null;
  if (!body) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const result = await handleUpload({
      request: req,
      body,
      onBeforeGenerateToken: async (pathname) => {
        const rest = pathname.startsWith(INTAKE_FILE_PREFIX) ? pathname.slice(INTAKE_FILE_PREFIX.length) : "";
        const [kind, file] = rest.split("/");
        if (!(INTAKE_FILE_KINDS as readonly string[]).includes(kind ?? "") || !/^\d{8}-\d{6}-\d+\.[a-z0-9]{2,4}$/.test(file ?? "")) {
          throw new Error("Chemin refusé.");
        }
        return { allowedContentTypes: INTAKE_FILE_TYPES, maximumSizeInBytes: INTAKE_FILE_MAX_MB * 1024 * 1024, addRandomSuffix: true };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "uploadFailed" }, { status: 400 });
  }
}
