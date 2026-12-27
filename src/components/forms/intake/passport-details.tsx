"use client";

import { useTranslations } from "next-intl";

import { DocUpload } from "./doc-upload";
import { Field, TextInput } from "./fields";
import type { IntakeDraft, StepErrors } from "./types";
import { isFuturePassportExpiry, passportExpiresSoon } from "@/lib/qualification";

/**
 * Numéro, date d'expiration et (formulaire strict) photo du passeport. Audy le demande à la
 * dernière étape (2026-12-10 : trop d'abandons quand il fallait sortir le passeport à l'étape 3).
 */
export function PassportDetails({
  data,
  errors,
  onChange,
  withScan,
  title,
}: {
  data: IntakeDraft;
  errors: StepErrors;
  onChange: <K extends keyof IntakeDraft>(field: K, value: IntakeDraft[K]) => void;
  withScan: boolean;
  title?: string;
}) {
  const t = useTranslations("intake");
  return (
    <>
      {title && <p className="mb-2 mt-1 text-[16px] font-extrabold">{title}</p>}
      <Field label={t("fields.passportNumber.label")} hint={t("fields.passportNumber.hint")} required error={errors.passportNumber}>
        <TextInput
          value={data.passportNumber}
          onChange={(v) => onChange("passportNumber", v.toUpperCase())}
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={t("fields.passportNumber.placeholder")}
          error={errors.passportNumber}
        />
      </Field>

      <Field label={t("fields.passportExpiry.label")} required error={errors.passportExpiry}>
        <TextInput type="date" value={data.passportExpiry} onChange={(v) => onChange("passportExpiry", v)} error={errors.passportExpiry} />
        {isFuturePassportExpiry(data.passportExpiry) && passportExpiresSoon(data.passportExpiry) && (
          <p className="mt-1.5 text-[13.5px] font-semibold text-rouge">{t("fields.passportExpiry.soon")}</p>
        )}
      </Field>

      {withScan && (
        <div className="mb-3.5">
          <DocUpload
            kind="passport"
            label={t("fields.uploads.passport")}
            value={data.passportScanUrl}
            onChange={(url) => onChange("passportScanUrl", url)}
            error={errors.passportScanUrl}
          />
        </div>
      )}
    </>
  );
}
