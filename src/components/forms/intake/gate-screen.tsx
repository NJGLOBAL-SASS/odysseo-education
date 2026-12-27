"use client";

import { useTranslations } from "next-intl";
import { ChevronRight, FileCheck2 } from "lucide-react";

import { Field, ChipGroup } from "./fields";
import type { IntakeDraft, StepErrors } from "./types";
import { BAC_PENDING } from "@/lib/strict-intake";

/**
 * ODY-58 : premier écran du formulaire en deux voies (Audy). Passeport, diplôme et projet décident de la
 * voie : dossier complet (analyse + rapport) ou réponse courte (prospect, sans rapport).
 */
export function GateScreen({
  data,
  errors,
  onChange,
  onContinue,
}: {
  data: IntakeDraft;
  errors: StepErrors;
  onChange: <K extends keyof IntakeDraft>(field: K, value: IntakeDraft[K]) => void;
  onContinue: () => void;
}) {
  const t = useTranslations("intake.gate");
  const degreeOptions = useTranslations("intake").raw("fields.degree.options") as string[];

  return (
    <section>
      <h2 className="text-xl font-extrabold">{t("title")}</h2>
      <p className="mb-3 text-sm text-gris">{t("intro")}</p>

      <Field label={t("passport.label")} required error={errors.passportStatus}>
        <ChipGroup
          name="gatePassport"
          value={data.passportStatus}
          onChange={(v) => onChange("passportStatus", v)}
          column
          options={(["valid", "inProgress", "none"] as const).map((v) => ({ value: v, label: t(`passport.options.${v}`) }))}
        />
      </Field>

      <Field label={t("degree.label")} hint={t("degree.hint")} required error={errors.highestDegree}>
        <ChipGroup
          name="gateDegree"
          value={data.highestDegree}
          onChange={(v) => onChange("highestDegree", v)}
          column
          options={[...degreeOptions.map((o) => ({ value: o, label: o })), { value: BAC_PENDING, label: t("degree.pending") }]}
        />
      </Field>

      <Field label={t("readiness.label")} required error={errors.startReadiness}>
        <ChipGroup
          name="gateReadiness"
          value={data.startReadiness}
          onChange={(v) => onChange("startReadiness", v)}
          column
          options={(["week", "month", "browsing"] as const).map((v) => ({ value: v, label: t(`readiness.options.${v}`) }))}
        />
      </Field>

      <div className="mb-3.5 rounded-brand border border-bord bg-fond p-3.5 text-[14px]">
        <p className="mb-1.5 flex items-center gap-2 font-bold">
          <FileCheck2 className="h-4 w-4 flex-shrink-0 text-rouge" /> {t("needTitle")}
        </p>
        <ul className="list-disc space-y-1 pl-5 text-gris">
          <li>{t("needPassport")}</li>
          <li>{t("needTranscripts")}</li>
        </ul>
      </div>

      <button type="button" onClick={onContinue} className="btn-primary w-full">
        {t("continue")} <ChevronRight className="h-4 w-4" />
      </button>
    </section>
  );
}
