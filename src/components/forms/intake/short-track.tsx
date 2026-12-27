"use client";

import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronLeft, Info, MessageCircle, PlayCircle } from "lucide-react";

import { Field, TextInput, ChipGroup, CheckboxField } from "./fields";
import { CountrySelect, PhoneInput } from "@/components/forms/country-fields";
import type { IntakeDraft, StepErrors } from "./types";
import { Spinner } from "@/components/ui/spinner";
import { getAttributionClient } from "@/lib/attribution";
import { isAcceptablePhone } from "@/lib/phone";
import { ALL_LEVELS } from "@/lib/qualification";
import type { ProspectReason } from "@/lib/strict-intake";
import { brand } from "@/brand";

/**
 * ODY-58 : « réponse courte » (pas de passeport valide, ou « je me renseigne »). Message clair,
 * quatre champs, aucun rapport : la personne est enregistrée comme prospect à relancer.
 */
export function ShortTrack({
  reason,
  data,
  onChange,
  onBack,
  onDone,
  draftId,
  refCode,
}: {
  reason: ProspectReason;
  data: IntakeDraft;
  onChange: <K extends keyof IntakeDraft>(field: K, value: IntakeDraft[K]) => void;
  onBack: () => void;
  onDone: () => void;
  draftId: string;
  /** Code du lien de parrainage, comme dans le dossier complet. */
  refCode?: string;
}) {
  const t = useTranslations("intake.shortTrack");
  const ti = useTranslations("intake");
  const locale = useLocale() === "en" ? "en" : "fr";
  const [errors, setErrors] = useState<StepErrors>({});
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState(false);
  const sending = useRef(false);

  async function submit() {
    const e: StepErrors = {};
    if (data.fullName.trim().split(/\s+/).length < 2) e.fullName = data.fullName.trim() ? ti("errors.fullName") : ti("errors.required");
    if (!isAcceptablePhone(data.whatsapp)) e.whatsapp = data.whatsapp.trim() ? ti("errors.whatsapp") : ti("errors.required");
    if (!data.country) e.country = ti("errors.required");
    setErrors(e);
    setConsentError(consent ? "" : ti("errors.consent"));
    if (Object.keys(e).length > 0 || !consent || sending.current) return;

    sending.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.fullName.trim(),
          whatsapp: data.whatsapp,
          country: data.country,
          targetLevel: data.targetLevel,
          field: data.prospectField.trim(),
          reason,
          locale,
          consentGiven: true,
          siteWeb: data.siteWeb,
          draftId: draftId || undefined,
          srcParam: refCode || undefined,
          attribution: getAttributionClient(),
        }),
      });
      if (!res.ok) throw new Error("error");
      setDone(true);
      onDone();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(ti("errors.generic"));
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  }

  const { whatsappChannel, tiktok } = brand.contacts;

  if (done) {
    return (
      <section className="text-center">
        <div className="mx-auto mb-3 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-noir text-white">
          <Check className="h-7 w-7" strokeWidth={3} />
        </div>
        <h2 className="text-xl font-extrabold">{t("doneTitle")}</h2>
        <p className="mx-auto mb-4 mt-1.5 max-w-md text-sm text-gris">{t("doneText")}</p>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          {whatsappChannel && (
            <a href={whatsappChannel} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> {t("channel")}
            </a>
          )}
          {tiktok && (
            <a href={tiktok} target="_blank" rel="noreferrer" className="btn-ghost">
              <PlayCircle className="h-4 w-4" /> {t(brand.features.lives ? "tiktok" : "tiktokPage")}
            </a>
          )}
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-4 rounded-brand border-[1.5px] border-rouge bg-erreur-fond p-3.5">
        <p className="mb-1 flex items-start gap-2 text-[16px] font-extrabold">
          <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-rouge" /> {t(`${reason}.title`)}
        </p>
        <p className="text-[14.5px]">{t(`${reason}.text`)}</p>
      </div>

      <Field label={ti("fields.fullName.label")} required error={errors.fullName}>
        <TextInput
          value={data.fullName}
          onChange={(v) => onChange("fullName", v)}
          placeholder={ti("fields.fullName.placeholder")}
          maxLength={80}
          error={errors.fullName}
        />
      </Field>

      <Field label={ti("fields.whatsapp.label")} required error={errors.whatsapp}>
        <PhoneInput
          value={data.whatsapp}
          country={data.whatsappCountry}
          onChange={(v, code) => {
            onChange("whatsapp", v);
            onChange("whatsappCountry", code);
          }}
          error={errors.whatsapp}
        />
      </Field>

      <Field label={ti("fields.country.label")} required error={errors.country}>
        <CountrySelect
          value={data.country}
          onChange={(country, code) => {
            onChange("country", country);
            if (code && !data.whatsapp.trim()) onChange("whatsappCountry", code);
          }}
          placeholder={ti("fields.country.placeholder")}
          error={errors.country}
        />
      </Field>

      <Field label={t("level")}>
        <ChipGroup
          name="prospectLevel"
          value={data.targetLevel}
          onChange={(v) => onChange("targetLevel", v)}
          options={(reason === "bacPending" ? ALL_LEVELS.slice(0, 2) : ALL_LEVELS).map((v) => ({ value: v, label: ti(`fields.level.options.${v}`) }))}
        />
      </Field>

      <Field label={t("field")}>
        <TextInput
          value={data.prospectField}
          onChange={(v) => onChange("prospectField", v)}
          placeholder={t("fieldPlaceholder")}
          maxLength={120}
        />
      </Field>

      <CheckboxField checked={consent} onChange={setConsent} label={t("consent")} error={consentError} />

      {submitError && (
        <div className="mb-3.5 rounded-[10px] border-[1.5px] border-erreur bg-erreur-fond p-3 text-sm">
          <strong className="text-erreur">{submitError}</strong>
        </div>
      )}

      <div className="mt-1 flex gap-2.5">
        <button type="button" onClick={onBack} className="btn-ghost" disabled={submitting} aria-label={t("back")}>
          <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">{t("back")}</span>
        </button>
        <button type="button" onClick={submit} disabled={submitting} className="btn-primary flex-1">
          {submitting && <Spinner />} {t("submit")}
        </button>
      </div>
    </section>
  );
}
