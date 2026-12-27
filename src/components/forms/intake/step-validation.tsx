"use client";

import { useLocale, useTranslations } from "next-intl";

import { Link2 } from "lucide-react";

import { Field, TextInput, ChipGroup, CheckboxField } from "./fields";
import type { IntakeDraft, StepErrors, ReferralInfo } from "./types";
import { brand } from "@/brand";
import { liveTexts } from "@/brand/live-texts";
import { BRAND_DISCOVERY_OPTIONS } from "@/lib/live/sources";
import { formatPrix } from "@/brand/price";
import { PAYERS, START_READINESS } from "@/lib/qualification";
import { PROGRAM_BY_LEVEL, firstInstallment, isSurDevis, tarifOf } from "@/lib/pricing/tarifs";
import { DocUpload } from "./doc-upload";
import { PassportDetails } from "./passport-details";

export function StepValidation({
  data,
  errors,
  onChange,
  referral,
}: {
  data: IntakeDraft;
  errors: StepErrors;
  onChange: <K extends keyof IntakeDraft>(field: K, value: IntakeDraft[K]) => void;
  referral?: ReferralInfo | null;
}) {
  const t = useTranslations("intake");
  const locale = useLocale() === "en" ? "en" : "fr";
  const lt = liveTexts(locale);
  const program = PROGRAM_BY_LEVEL[data.targetLevel];
  const opening = firstInstallment(program);
  const total = isSurDevis(program) ? null : (tarifOf(program)?.prix ?? null);

  return (
    <section>
      <h2 className="text-xl font-extrabold">{t("steps.validation.title")}</h2>
      <p className="mb-3 text-sm text-gris">{brand.features.liveTracking ? lt.form.intro : t("steps.validation.intro")}</p>

      {!brand.features.partners ? null : referral ? (
        <div className="mb-3.5 rounded-brand border-[1.5px] border-noir bg-fond p-3.5">
          <p className="mb-1 flex items-center gap-2 text-[15px] font-semibold">
            <Link2 className="h-4 w-4 text-rouge" />
            {t("referral.lockedTitle")}
          </p>
          <p className="text-sm text-gris">
            {t("referral.lockedText", { name: referral.partnerName })}{" "}
            <span className="font-mono font-bold text-noir">{referral.code}</span>
          </p>
        </div>
      ) : (
        <>
          <Field label={t("fields.referred.label")} required error={errors.referred}>
            <ChipGroup
              name="referred"
              value={data.referred}
              onChange={(v) => onChange("referred", v as IntakeDraft["referred"])}
              column
              options={[
                { value: "no", label: t("fields.referred.options.no") },
                { value: "yes", label: t("fields.referred.options.yes") },
              ]}
            />
          </Field>

          {data.referred === "yes" && (
            <Field
              label={t("fields.partnerDeclared.label")}
              hint={t("fields.partnerDeclared.hint")}
              required
              error={errors.partnerDeclared}
            >
              <TextInput
                value={data.partnerDeclared}
                onChange={(v) => onChange("partnerDeclared", v.toUpperCase())}
                maxLength={60}
                error={errors.partnerDeclared}
              />
            </Field>
          )}
        </>
      )}

      {brand.features.liveTracking ? (
        // ODY-51 §2.3 : une seule question obligatoire, pré-remplie selon le lien utilisé.
        <Field label={lt.form.question(brand.name)} required error={errors.discoverySource}>
          <ChipGroup
            name="discovery"
            value={data.discoverySource}
            onChange={(v) => onChange("discoverySource", v)}
            column
            options={BRAND_DISCOVERY_OPTIONS.map((value) => ({ value, label: lt.form.options[value] }))}
          />
        </Field>
      ) : (
        <Field
          label={`${t("fields.discovery.label")} ${t("fields.discovery.optional")}`}
        >
          <ChipGroup
            name="discovery"
            value={data.discoverySource}
            onChange={(v) => onChange("discoverySource", v)}
            options={[
              { value: "tiktok", label: t("fields.discovery.options.tiktok") },
              { value: "facebook", label: t("fields.discovery.options.facebook") },
              { value: "friend", label: t("fields.discovery.options.friend") },
              { value: "partner", label: t("fields.discovery.options.partner") },
              { value: "other", label: t("fields.discovery.options.other") },
            ]}
          />
        </Field>
      )}

      {/* ODY-55 §2 : questions d'engagement, prix annoncé avant l'envoi, pièces facultatives. */}
      {/* 2026-12-10 : formulaire strict → déjà posée au premier écran. */}
      {!brand.features.strictIntake && (
        <Field label={t("fields.readiness.label")} required error={errors.startReadiness}>
          <ChipGroup
            name="readiness"
            value={data.startReadiness}
            onChange={(v) => onChange("startReadiness", v)}
            column
            options={START_READINESS.map((v) => ({ value: v, label: t(`fields.readiness.options.${v}`) }))}
          />
        </Field>
      )}

      {/* ODY-59 : langue du rapport (consigne transmise pour la rédaction, messages et relances). */}
      <Field label={t("fields.reportLanguage.label")} hint={t("fields.reportLanguage.hint")} required error={errors.reportLanguage}>
        <ChipGroup
          name="reportLanguage"
          value={data.reportLanguage}
          onChange={(v) => onChange("reportLanguage", v as IntakeDraft["reportLanguage"])}
          options={[
            { value: "fr", label: t("fields.reportLanguage.options.fr") },
            { value: "en", label: t("fields.reportLanguage.options.en") },
          ]}
        />
      </Field>

      <Field label={t("fields.payer.label")} required error={errors.payer}>
        <ChipGroup
          name="payer"
          value={data.payer}
          onChange={(v) => onChange("payer", v)}
          options={PAYERS.map((v) => ({ value: v, label: t(`fields.payer.options.${v}`) }))}
        />
      </Field>

      {/* ODY-58 : pièces déjà exigées aux étapes Parcours (relevé) et Projet (passeport). */}
      {!brand.features.strictIntake && (
      <Field label={t("fields.uploads.title")} hint={t("fields.uploads.hint")}>
        {!data.averageUnknown && (
          <DocUpload
            kind="transcripts"
            label={t("fields.uploads.transcripts")}
            value={data.transcriptsUrl}
            onChange={(url) => onChange("transcriptsUrl", url)}
          />
        )}
        <DocUpload
          kind="passport"
          label={t("fields.uploads.passport")}
          value={data.passportScanUrl}
          onChange={(url) => onChange("passportScanUrl", url)}
        />
      </Field>
      )}

      {/* 2026-12-10 : passeport en dernier (formulaire strict), quand le dossier est presque envoyé. */}
      {brand.features.strictIntake && data.passportStatus === "valid" && (
        <PassportDetails data={data} errors={errors} onChange={onChange} withScan title={t("fields.passportBlock")} />
      )}

      {opening != null && total != null && (
        <div className={`mb-3.5 rounded-brand border-[1.5px] bg-fond p-3.5 ${errors.priceAcknowledged ? "border-rouge" : "border-noir"}`}>
          <p className="mb-1 text-[15px] font-extrabold">{t("fields.price.title")}</p>
          <p className="text-[14.5px]">
            {t("fields.price.text", { opening: formatPrix(opening, locale), total: formatPrix(total, locale) })}
          </p>
          <label className="mt-2.5 flex min-h-[44px] cursor-pointer items-center gap-2 text-[15px] font-bold">
            <input
              type="checkbox"
              checked={data.priceAcknowledged}
              onChange={(e) => onChange("priceAcknowledged", e.target.checked)}
              className="h-5 w-5"
            />
            {t("fields.price.ack")}
          </label>
          {errors.priceAcknowledged && <p className="mt-1 text-[13.5px] font-semibold text-rouge">{errors.priceAcknowledged}</p>}
        </div>
      )}

      <CheckboxField
        checked={data.consentGiven}
        onChange={(v) => onChange("consentGiven", v)}
        label={t("fields.consent.label")}
        error={errors.consentGiven}
      />

      {/* Anti-robot : champ invisible, doit rester vide */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="site_web">Ne pas remplir</label>
        <input
          id="site_web"
          tabIndex={-1}
          autoComplete="off"
          value={data.siteWeb}
          onChange={(e) => onChange("siteWeb", e.target.value)}
        />
      </div>
    </section>
  );
}
