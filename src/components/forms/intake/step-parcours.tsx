"use client";

import { useTranslations } from "next-intl";

import { Field, TextInput, SelectInput, ChipGroup } from "./fields";
import { DocUpload } from "./doc-upload";
import { brand } from "@/brand";
import type { IntakeDraft, StepErrors } from "./types";
import {
  degreeRank,
  BAC_DETAIL_REQUIRED,
  BAC_DETAIL_SHOWN,
  BAC_SERIES_GROUPS,
  DEGREE_FIELD_REQUIRED_INDEXES,
  DEGREE_FIELD_SHOWN_INDEXES,
  asksBacSeries,
  usesBacSeriesMenu,
} from "@/lib/qualification";
import suggestions from "../../../../content/filieres_suggestions.json";

const FIELD_SUGGESTIONS = (suggestions as { filieres: string[] }).filieres;

const YEARS = Array.from({ length: new Date().getFullYear() + 1 - 1990 + 1 }, (_, i) =>
  String(new Date().getFullYear() + 1 - i)
);

export function StepParcours({
  data,
  errors,
  onChange,
}: {
  data: IntakeDraft;
  errors: StepErrors;
  onChange: <K extends keyof IntakeDraft>(field: K, value: IntakeDraft[K]) => void;
}) {
  const t = useTranslations("intake");
  const degreeOptions = t.raw("fields.degree.options") as string[];
  const rank = degreeRank(data.highestDegree);

  return (
    <section>
      <h2 className="text-xl font-extrabold">{t("steps.parcours.title")}</h2>
      <p className="mb-3 text-sm text-gris">{t("steps.parcours.intro")}</p>

      <Field label={t("fields.situation.label")} required error={errors.currentSituation}>
        <ChipGroup
          name="situation"
          value={data.currentSituation}
          onChange={(v) => onChange("currentSituation", v)}
          options={[
            { value: "pupil", label: t("fields.situation.options.pupil") },
            { value: "student", label: t("fields.situation.options.student") },
            { value: "working", label: t("fields.situation.options.working") },
            { value: "none", label: t("fields.situation.options.none") },
          ]}
        />
      </Field>

      <Field label={t("fields.degree.label")} required error={errors.highestDegree}>
        <SelectInput
          value={data.highestDegree}
          onChange={(v) => onChange("highestDegree", v)}
          options={degreeOptions}
          placeholder={t("fields.degree.placeholder")}
          error={errors.highestDegree}
        />
      </Field>

      {(data.currentSituation === "pupil" || data.currentSituation === "student") && (
        <Field label={t("fields.currentDegree.label")} hint={t("fields.currentDegree.hint")} required error={errors.currentDegree}>
          <select
            value={data.currentDegree}
            onChange={(e) => onChange("currentDegree", e.target.value)}
            className={`${errors.currentDegree ? "field-error" : "field-input"} appearance-none`}
          >
            <option value="">{t("fields.currentDegree.placeholder")}</option>
            {degreeOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
            <option value="none">{t("fields.currentDegree.none")}</option>
          </select>
        </Field>
      )}

      {asksBacSeries(data.highestDegree) && <BacSeriesField data={data} errors={errors} onChange={onChange} />}

      <Field label={t("fields.degreeYear.label")} required error={errors.degreeYear}>
        <SelectInput
          value={data.degreeYear}
          onChange={(v) => onChange("degreeYear", v)}
          options={YEARS}
          placeholder={t("fields.degreeYear.placeholder")}
          error={errors.degreeYear}
        />
      </Field>

      {DEGREE_FIELD_SHOWN_INDEXES.includes(rank) && (
        <Field
          label={t("fields.degreeField.label")}
          hint={t("fields.degreeField.hint")}
          required={DEGREE_FIELD_REQUIRED_INDEXES.includes(rank)}
          error={errors.degreeField}
        >
          {/* Autocomplétion native (datalist) : non bloquante, on peut taper autre chose. */}
          <TextInput
            value={data.degreeField}
            onChange={(v) => onChange("degreeField", v)}
            maxLength={120}
            list="filieres-suggestions"
            autoComplete="off"
            placeholder={t("fields.degreeField.placeholder")}
            error={errors.degreeField}
          />
          <datalist id="filieres-suggestions">
            {FIELD_SUGGESTIONS.map((f) => (
              <option key={f} value={f} />
            ))}
          </datalist>
        </Field>
      )}

      <Field
        label={t("fields.degreeAverage.label")}
        hint={t("fields.degreeAverage.hint")}
        required
        error={errors.averageValue}
      >
        {!data.averageUnknown && (
          <div className="flex items-center gap-2">
            <div className="w-32">
              <TextInput
                value={data.averageValue}
                onChange={(v) => onChange("averageValue", v.replace(/[^\d.,]/g, ""))}
                inputMode="decimal"
                maxLength={5}
                placeholder={t("fields.degreeAverage.placeholder")}
                error={errors.averageValue}
                aria-label={t("fields.degreeAverage.label")}
              />
            </div>
            <span className="text-[15px] font-bold">/20</span>
          </div>
        )}
        {/* ODY-55 : plus de « Je ne sais pas » ; à la place, la photo des relevés devient obligatoire. */}
        <label className="mt-2.5 flex cursor-pointer items-start gap-2 text-[14px]">
          <input
            type="checkbox"
            checked={data.averageUnknown}
            onChange={(e) => onChange("averageUnknown", e.target.checked)}
            className="mt-0.5 h-5 w-5 flex-shrink-0"
          />
          <span>{t("fields.degreeAverage.unknown")}</span>
        </label>
        {/* ODY-58 : relevé de la dernière année obligatoire pour tous (formulaire en deux voies). */}
        {(data.averageUnknown || brand.features.strictIntake) && (
          <DocUpload
            kind="transcripts"
            label={brand.features.strictIntake ? t("fields.uploads.transcriptsLast") : t("fields.uploads.transcripts")}
            value={data.transcriptsUrl}
            onChange={(url) => onChange("transcriptsUrl", url)}
            error={errors.transcriptsUrl}
          />
        )}
      </Field>

      <Field label={t("fields.originalDiplomas.label")} required error={errors.originalDiplomas}>
        <ChipGroup
          name="originalDiplomas"
          value={data.originalDiplomas}
          onChange={(v) => onChange("originalDiplomas", v as IntakeDraft["originalDiplomas"])}
          options={[
            { value: "yes", label: t("fields.originalDiplomas.options.yes") },
            { value: "notYet", label: t("fields.originalDiplomas.options.notYet") },
          ]}
        />
      </Field>
    </section>
  );
}

/**
 * ODY-52 : série du bac. Cameroun → menu détaillé (bac général, technique, GCE A Level) ;
 * autre pays → nature et spécialité du bac en texte libre.
 */
function BacSeriesField({
  data,
  errors,
  onChange,
}: {
  data: IntakeDraft;
  errors: StepErrors;
  onChange: <K extends keyof IntakeDraft>(field: K, value: IntakeDraft[K]) => void;
}) {
  const t = useTranslations("intake.fields");

  if (!usesBacSeriesMenu(data.country)) {
    return (
      <Field
        label={t("bacSeriesDetail.labelForeign")}
        hint={t("bacSeriesDetail.hintForeign")}
        required
        error={errors.bacSeriesDetail}
      >
        <TextInput
          value={data.bacSeriesDetail}
          onChange={(v) => onChange("bacSeriesDetail", v)}
          maxLength={120}
          placeholder={t("bacSeriesDetail.placeholderForeign")}
          error={errors.bacSeriesDetail}
        />
      </Field>
    );
  }

  const kind = data.bacSeries.startsWith("gce-") ? "Gce" : data.bacSeries === "other" ? "Other" : "Technical";
  return (
    <>
      <Field label={t("bacSeries.label")} hint={t("bacSeries.hint")} required error={errors.bacSeries}>
        <select
          value={data.bacSeries}
          onChange={(e) => onChange("bacSeries", e.target.value)}
          className={`${errors.bacSeries ? "field-error" : "field-input"} appearance-none`}
        >
          <option value="">{t("bacSeries.placeholder")}</option>
          {(Object.keys(BAC_SERIES_GROUPS) as (keyof typeof BAC_SERIES_GROUPS)[]).map((group) => (
            <optgroup key={group} label={t(`bacSeries.groups.${group}`)}>
              {BAC_SERIES_GROUPS[group].map((code) => (
                <option key={code} value={code}>
                  {t(`bacSeries.options.${code}`)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>

      {BAC_DETAIL_SHOWN.includes(data.bacSeries) && (
        <Field
          label={t(`bacSeriesDetail.label${kind}`)}
          hint={kind === "Gce" ? t("bacSeriesDetail.hintGce") : undefined}
          required={BAC_DETAIL_REQUIRED.includes(data.bacSeries)}
          error={errors.bacSeriesDetail}
        >
          <TextInput
            value={data.bacSeriesDetail}
            onChange={(v) => onChange("bacSeriesDetail", v)}
            maxLength={120}
            placeholder={t(`bacSeriesDetail.placeholder${kind}`)}
            error={errors.bacSeriesDetail}
          />
        </Field>
      )}
    </>
  );
}
