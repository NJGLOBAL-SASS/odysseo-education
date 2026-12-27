"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { upload } from "@vercel/blob/client";
import { Check, Upload } from "lucide-react";

import { INTAKE_FILE_MAX_MB, INTAKE_FILE_PREFIX, type IntakeFileKind } from "@/lib/intake-files";

const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
const extOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

/** Photo réduite (côté le plus long 2 000 px, JPEG 0,8) ; PDF et HEIC passent tels quels. */
async function compressImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.8));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/** ODY-55 : dépôt d'une photo (passeport ou relevés) ; renvoie l'adresse privée du fichier. */
export function DocUpload({
  kind,
  label,
  value,
  onChange,
  error,
}: {
  kind: IntakeFileKind;
  label: string;
  value: string;
  onChange: (url: string) => void;
  error?: string;
}) {
  const t = useTranslations("intake.fields.uploads");
  const [state, setState] = useState<{ busy?: boolean; error?: boolean; name?: string }>({});

  async function send(file: File | undefined) {
    if (!file) return;
    setState({ busy: true });
    try {
      const ready = await compressImage(file);
      if (ready.size > INTAKE_FILE_MAX_MB * 1024 * 1024) return setState({ error: true });
      const ext = extOf(ready.name) === "jpeg" ? "jpg" : extOf(ready.name) || "jpg";
      const blob = await upload(`${INTAKE_FILE_PREFIX}${kind}/${stamp()}-1.${ext}`, ready, {
        access: "private",
        handleUploadUrl: "/api/candidatures/upload",
        contentType: ready.type || undefined,
      });
      onChange(blob.url);
      setState({ name: ready.name });
    } catch {
      setState({ error: true });
    }
  }

  return (
    <div className="mt-2.5">
      <label
        className={`flex min-h-[48px] cursor-pointer items-center gap-2 rounded-brand border-[1.5px] border-dashed px-3 py-2 text-[14px] font-semibold ${
          error ? "border-rouge" : "border-bord"
        }`}
      >
        {value ? <Check className="h-4 w-4 flex-shrink-0 text-ok" strokeWidth={3} /> : <Upload className="h-4 w-4 flex-shrink-0 text-gris" />}
        <span className="flex-1">
          {state.busy ? t("sending") : value ? t("sent", { name: state.name ?? label }) : label}
        </span>
        <span className="text-[13px] text-gris">{value ? t("replace") : t("choose")}</span>
        <input
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          disabled={state.busy}
          onChange={(e) => send(e.target.files?.[0])}
        />
      </label>
      {(state.error || error) && <p className="mt-1 text-[13.5px] font-semibold text-rouge">{state.error ? t("error") : error}</p>}
    </div>
  );
}
