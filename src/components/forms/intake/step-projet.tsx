"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";

import { budgetBandLabel } from "@/brand/price";
import { brand } from "@/brand";
import { DocUpload } from "./doc-upload";

import { Field, TextInput, ChipGroup, MultiChipGroup } from "./fields";
import type { IntakeDraft, StepErrors } from "./types";
import { asksEnglishLevel } from "./validate-step";
import {
  BANK_STATEMENT_BANDS,
  BUDGET_BANDS,
  BUDGET_BAND_FCFA,
  INTAKES,
  allowedLevels,
  DOMAIN_CODES,
  ENGLISH_CERTIFICATES,
  HSK_LEVELS,
  MAX_DOMAINS,
  isFuturePassportExpiry,
  isScoredCertificate,
  passportExpiresSoon,
} from "@/lib/qualification";

export function StepProjet({
  data,
  errors,
  onChange,
}: {
  data: IntakeDraft;
  errors: StepErrors;
  onChange: <K extends keyof IntakeDraft>(field: K, value: IntakeDraft[K]) => void;
}) {
  const t = useTranslations("intake");
  const locale = useLocale() as "fr" | "en";
  const levels = allowedLevels(data.highestDegree);
  // ODY-55 : un niveau que le diplôme ne permet pas (ex. Master avec un DUT, ou lien d'offre) est retiré.
  useEffect(() => {
    if (data.targetLevel && !levels.includes(data.targetLevel)) onChange("targetLevel", "");
  }, [data.targetLevel, levels, onChange]);

  return (
    <section>
      <h2 className="text-xl font-extrabold">{t("steps.projet.title")}</h2>
      <p className="mb-3 text-sm text-gris">{t("steps.projet.intro")}</p>

      <Field label={t("fields.level.label")} hint={t("fields.levelHint")} required error={errors.targetLevel}>
        <ChipGroup
          name="level"
          value={data.targetLevel}
          onChange={(v) => onChange("targetLevel", v)}
          options={levels.map((v) => ({ value: v, label: t(`fields.level.options.${v}`) }))}
        />
      </Field>

      <Field label={t("fields.field.label")} hint={t("fields.field.hint")} required error={errors.domains}>
        <MultiChipGroup
          value={data.domains}
          onChange={(v) => onChange("domains", v)}
          max={MAX_DOMAINS}
          options={DOMAIN_CODES.map((c) => ({ value: c, label: t(`fields.field.options.${c}`) }))}
        />
      </Field>

      {data.domains.includes("autre") && (
        <Field label={t("fields.fieldOther.label")} required error={errors.fieldOther}>
          <TextInput
            value={data.fieldOther}
            onChange={(v) => onChange("fieldOther", v)}
            maxLength={80}
            error={errors.fieldOther}
          />
        </Field>
      )}

      {/* ODY-58 : avec le formulaire en deux voies, le passeport valide est déjà acquis (premier écran). */}
      {!brand.features.strictIntake && (
      <Field label={t("fields.passport.label")} required error={errors.passportStatus}>
        <ChipGroup
          name="passport"
          value={data.passportStatus}
          onChange={(v) => onChange("passportStatus", v)}
          options={[
            { value: "valid", label: t("fields.passport.options.valid") },
            { value: "inProgress", label: t("fields.passport.options.inProgress") },
            { value: "none", label: t("fields.passport.options.none") },
          ]}
        />
      </Field>
      )}
      {brand.features.strictIntake && errors.passportStatus && (
        <p className="mb-3.5 text-[13.5px] font-semibold text-rouge">{errors.passportStatus}</p>
      )}

      {data.passportStatus === "valid" && (
        <>
          <Field
            label={t("fields.passportNumber.label")}
            hint={t("fields.passportNumber.hint")}
            required
            error={errors.passportNumber}
          >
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
            <TextInput
              type="date"
              value={data.passportExpiry}
              onChange={(v) => onChange("passportExpiry", v)}
              error={errors.passportExpiry}
            />
            {isFuturePassportExpiry(data.passportExpiry) && passportExpiresSoon(data.passportExpiry) && (
              <p className="mt-1.5 text-[13.5px] font-semibold text-rouge">{t("fields.passportExpiry.soon")}</p>
            )}
          </Field>

          {brand.features.strictIntake && (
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
      )}

      <Field label={t("fields.englishCertificate.label")} required error={errors.englishCertificate}>
        <ChipGroup
          name="englishCertificate"
          value={data.englishCertificate}
          onChange={(v) => onChange("englishCertificate", v)}
          options={ENGLISH_CERTIFICATES.map((c) => ({ value: c, label: t(`fields.englishCertificate.options.${c}`) }))}
        />
      </Field>

      {isScoredCertificate(data.englishCertificate) && (
        <Field
          label={t("fields.englishScore.label", { type: t(`fields.englishCertificate.options.${data.englishCertificate}`) })}
          hint={t(`fields.englishScore.hint.${data.englishCertificate}`)}
          required
          error={errors.englishScore}
        >
          <div className="w-32">
            <TextInput
              value={data.englishScore}
              onChange={(v) => onChange("englishScore", v.replace(/[^\d.,]/g, ""))}
              inputMode="decimal"
              maxLength={5}
              error={errors.englishScore}
            />
          </div>
        </Field>
      )}

      {asksEnglishLevel(data) && (
        <Field label={t("fields.english.label")} required error={errors.englishLevel}>
          <ChipGroup
            name="english"
            value={data.englishLevel}
            onChange={(v) => onChange("englishLevel", v)}
            options={[
              { value: "yes", label: t("fields.english.options.yes") },
              { value: "little", label: t("fields.english.options.little") },
              { value: "no", label: t("fields.english.options.no") },
            ]}
          />
        </Field>
      )}

      <Field label={t("fields.hsk.label")} required error={errors.hsk}>
        <ChipGroup
          name="hsk"
          value={data.hsk}
          onChange={(v) => onChange("hsk", v)}
          options={HSK_LEVELS.map((h) => ({ value: h, label: t(`fields.hsk.options.${h}`) }))}
        />
      </Field>

      <Field label={t("fields.bankStatement.label")} hint={t("fields.bankStatement.hint")} required error={errors.bankStatement}>
        <ChipGroup
          name="bankStatement"
          value={data.bankStatement}
          onChange={(v) => onChange("bankStatement", v)}
          options={BANK_STATEMENT_BANDS.map((b) => ({ value: b, label: t(`fields.bankStatement.options.${b}`) }))}
        />
      </Field>

      <Field label={t("fields.budget.label")} hint={t("fields.budget.hint")} required error={errors.budgetBand}>
        <ChipGroup
          name="budget"
          value={data.budgetBand}
          onChange={(v) => onChange("budgetBand", v)}
          column
          options={BUDGET_BANDS.map((b) => ({
            value: b,
            label: budgetBandLabel(t(`fields.budget.options.${b}`), BUDGET_BAND_FCFA[b]!.min, BUDGET_BAND_FCFA[b]!.max, locale),
          }))}
        />
      </Field>

      <Field label={t("fields.intake.label")} required error={errors.targetIntake}>
        <ChipGroup
          name="intake"
          value={data.targetIntake}
          onChange={(v) => onChange("targetIntake", v)}
          options={INTAKES.map((v) => ({ value: v, label: t(`fields.intake.options.${v}`) }))}
        />
      </Field>
    </section>
  );
}
