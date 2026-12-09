"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";

import { budgetBandLabel } from "@/brand/price";
import { brand } from "@/brand";
import { PassportDetails } from "./passport-details";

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
  isScoredCertificate,
} from "@/lib/qualification";

/** Choix unique (formulaire strict) : certificat, ou « pas de certificat » + niveau. */
function englishChoice(d: IntakeDraft) {
  if (d.englishCertificate !== "none") return d.englishCertificate;
  if (d.englishLevel === "yes") return "none-yes";
  return d.englishLevel ? "none-little" : "";
}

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
  const strict = brand.features.strictIntake;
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

      {/* 2026-12-10 : formulaire strict (Audy) → numéro, date et photo à la dernière étape. */}
      {!brand.features.strictIntake && data.passportStatus === "valid" && (
        <PassportDetails data={data} errors={errors} onChange={onChange} withScan={false} />
      )}

      <Field label={t("fields.englishCertificate.label")} required error={errors.englishCertificate ?? (strict ? errors.englishLevel : undefined)}>
        {strict ? (
          // 2026-12-10 : une seule question (certificat, ou niveau sans certificat).
          <ChipGroup
            name="englishCertificate"
            column
            value={englishChoice(data)}
            onChange={(v) => {
              if (v === "none-yes" || v === "none-little") {
                onChange("englishCertificate", "none");
                onChange("englishLevel", v === "none-yes" ? "yes" : "little");
              } else {
                onChange("englishCertificate", v);
              }
            }}
            options={[
              ...ENGLISH_CERTIFICATES.filter((c) => c !== "none").map((c) => ({ value: c, label: t(`fields.englishCertificate.options.${c}`) })),
              { value: "none-yes", label: t("fields.englishCertificate.noneYes") },
              { value: "none-little", label: t("fields.englishCertificate.noneLittle") },
            ]}
          />
        ) : (
          <ChipGroup
            name="englishCertificate"
            value={data.englishCertificate}
            onChange={(v) => onChange("englishCertificate", v)}
            options={ENGLISH_CERTIFICATES.map((c) => ({ value: c, label: t(`fields.englishCertificate.options.${c}`) }))}
          />
        )}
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

      {!strict && asksEnglishLevel(data) && (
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

      <Field label={strict ? `${t("fields.hsk.label")} ${t("fields.discovery.optional")}` : t("fields.hsk.label")} required={!strict} error={errors.hsk}>
        <ChipGroup
          name="hsk"
          value={data.hsk}
          onChange={(v) => onChange("hsk", v)}
          options={HSK_LEVELS.map((h) => ({ value: h, label: t(`fields.hsk.options.${h}`) }))}
        />
      </Field>

      {/* 2026-12-10 : relevé bancaire (en USD) retiré du formulaire strict ; le budget en FCFA suffit. */}
      {!strict && (
        <Field label={t("fields.bankStatement.label")} hint={t("fields.bankStatement.hint")} required error={errors.bankStatement}>
          <ChipGroup
            name="bankStatement"
            value={data.bankStatement}
            onChange={(v) => onChange("bankStatement", v)}
            options={BANK_STATEMENT_BANDS.map((b) => ({ value: b, label: t(`fields.bankStatement.options.${b}`) }))}
          />
        </Field>
      )}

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
