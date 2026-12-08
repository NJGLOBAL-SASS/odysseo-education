"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Info, MessageCircle } from "lucide-react";

import { BUSINESS } from "@/brand/audy/business";
import { BUSINESS_TEXTS } from "@/brand/audy/business-texts";
import { Field, TextInput, ChipGroup, CheckboxField } from "@/components/forms/intake/fields";
import { CountrySelect, PhoneInput } from "@/components/forms/country-fields";
import { Spinner } from "@/components/ui/spinner";
import { isAcceptablePhone } from "@/lib/phone";
import {
  BUDGETS,
  BUDGET_LABEL,
  FORMULAS,
  FORMULA_LABEL,
  NEEDS_VISA,
  NEEDS_VISA_LABEL,
  RESALE_LABEL,
  RESALE_MARKETS,
  RESIDENCES,
  TRAVEL_REMOTE,
  TRAVEL_UNDECIDED,
  bizConfirmMessage,
  travelMonths,
  type Formula,
} from "@/lib/business/options";
import { maybeVisaFree } from "@/lib/business/pricing";
import { audyWhatsappLink } from "@/components/audy/wa";
import { CHOOSE_EVENT } from "./choose";

type Data = {
  fullName: string;
  whatsapp: string;
  whatsappCountry: string;
  country: string;
  nationality: string;
  formula: Formula | "";
  needsVisa: string;
  products: string;
  resaleMarket: string;
  budgetRange: string;
  travelPeriod: string;
  siteWeb: string;
};

const EMPTY: Data = {
  fullName: "",
  whatsapp: "",
  whatsappCountry: "",
  country: "",
  nationality: "",
  formula: "",
  needsVisa: "",
  products: "",
  resaleMarket: "",
  budgetRange: "",
  travelPeriod: "",
  siteWeb: "",
};

/** Indicatif proposé selon le pays de résidence (modifiable). */
const RESIDENCE_DIAL: Record<string, string> = {
  Cameroun: "CM",
  Gabon: "GA",
  "Côte d'Ivoire": "CI",
  Sénégal: "SN",
  Tchad: "TD",
  Mali: "ML",
  Guinée: "GN",
  France: "FR",
  Belgique: "BE",
};

const isFormula = (v: string | null): v is Formula => !!v && (FORMULAS as readonly string[]).includes(v);

/**
 * Formulaire de demande Business : un seul écran, dix questions. Envoi → numéro BIZ-xxx et bouton
 * WhatsApp pré-rempli.
 */
export function BusinessForm({ months: initialMonths }: { months: { value: string; label: string }[] }) {
  const t = BUSINESS_TEXTS.form;
  // Page générée au déploiement : les mois sont recalculés dans le navigateur (jamais figés).
  const [months, setMonths] = useState(initialMonths);
  const [data, setData] = useState<Data>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Data | "consent", string>>>({});
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState<{ code: string; formula: Formula } | null>(null);
  const [source, setSource] = useState<string | undefined>();
  const sending = useRef(false);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => setData((d) => ({ ...d, [k]: v }));

  useEffect(() => {
    setMonths(travelMonths());
    const params = new URLSearchParams(window.location.search);
    const f = params.get("formule");
    if (isFormula(f)) setData((d) => ({ ...d, formula: f, needsVisa: f === "visa" ? "yes" : d.needsVisa }));
    setSource(params.get("src") ?? undefined);
    const onChoose = (e: Event) => {
      const v = (e as CustomEvent<Formula>).detail;
      if (isFormula(v)) setData((d) => ({ ...d, formula: v, needsVisa: v === "visa" ? "yes" : d.needsVisa }));
    };
    window.addEventListener(CHOOSE_EVENT, onChoose);
    return () => window.removeEventListener(CHOOSE_EVENT, onChoose);
  }, []);

  async function submit() {
    const e: typeof errors = {};
    const name = data.fullName.trim();
    if (!name) e.fullName = t.required;
    else if (name.split(/\s+/).length < 2) e.fullName = t.fullNameError;
    if (!data.whatsapp.trim()) e.whatsapp = t.required;
    else if (!isAcceptablePhone(data.whatsapp)) e.whatsapp = t.whatsappError;
    for (const k of ["country", "nationality", "formula", "needsVisa", "resaleMarket", "budgetRange", "travelPeriod"] as const) {
      if (!data[k]) e[k] = t.required;
    }
    if (data.products.trim().length < 3) e.products = data.products.trim() ? t.productsError : t.required;
    if (!consent) e.consent = t.consentError;
    setErrors(e);
    if (Object.keys(e).length > 0) {
      const first = document.querySelector("#demande [data-error='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (sending.current) return;

    sending.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name,
          whatsapp: data.whatsapp,
          country: data.country,
          nationality: data.nationality,
          formula: data.formula,
          needsVisa: data.needsVisa,
          products: data.products.trim(),
          resaleMarket: data.resaleMarket,
          budgetRange: data.budgetRange,
          travelPeriod: data.travelPeriod,
          source,
          locale: "fr",
          consentGiven: true,
          siteWeb: data.siteWeb,
        }),
      });
      const json = (await res.json().catch(() => null)) as { code?: string } | null;
      if (!res.ok || !json?.code) throw new Error("error");
      setDone({ code: json.code, formula: data.formula as Formula });
      document.getElementById("demande")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setSubmitError(t.generic);
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="text-center" aria-live="polite">
        <div className="mx-auto mb-3 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-rouge text-white">
          <Check className="h-7 w-7" strokeWidth={3} />
        </div>
        <h3 className="font-heading text-2xl">{t.doneTitle(done.code)}</h3>
        <p className="mx-auto mt-2 max-w-md text-[15px] text-gris">{t.doneText(BUSINESS.replyDelay)}</p>
        <a
          href={audyWhatsappLink(bizConfirmMessage(done.code, done.formula))}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-5 w-full sm:!w-auto sm:px-7"
          data-track-location="business-confirmation"
        >
          <MessageCircle className="h-5 w-5" /> {t.doneWhatsapp}
        </a>
        <p className="mt-2 text-[13px] text-gris">{t.doneHint}</p>
      </div>
    );
  }

  const err = (k: keyof typeof errors) => errors[k];
  const wrap = (k: keyof typeof errors, node: React.ReactNode) => (
    <div data-error={err(k) ? "true" : undefined}>{node}</div>
  );

  return (
    <form
      noValidate
      onSubmit={(ev) => {
        ev.preventDefault();
        submit();
      }}
      className="intake-card"
    >
      {/* Pot de miel anti-robots : invisible pour les visiteurs. */}
      <input
        type="text"
        name="siteWeb"
        tabIndex={-1}
        autoComplete="off"
        value={data.siteWeb}
        onChange={(e) => set("siteWeb", e.target.value)}
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />

      {wrap(
        "fullName",
        <Field label={t.fullName} required error={err("fullName")}>
          <TextInput value={data.fullName} onChange={(v) => set("fullName", v)} placeholder={t.fullNamePlaceholder} maxLength={120} autoComplete="name" error={err("fullName")} />
        </Field>,
      )}

      {wrap(
        "whatsapp",
        <Field label={t.whatsapp} required error={err("whatsapp")}>
          <PhoneInput
            value={data.whatsapp}
            country={data.whatsappCountry}
            onChange={(v, code) => setData((d) => ({ ...d, whatsapp: v, whatsappCountry: code }))}
            error={err("whatsapp")}
          />
        </Field>,
      )}

      {wrap(
        "country",
        <Field label={t.country} required error={err("country")}>
          <ChipGroup
            name="bizCountry"
            value={data.country}
            onChange={(v) =>
              setData((d) => ({ ...d, country: v, whatsappCountry: !d.whatsapp.trim() && RESIDENCE_DIAL[v] ? RESIDENCE_DIAL[v] : d.whatsappCountry }))
            }
            options={RESIDENCES.map((r) => ({ value: r, label: r }))}
          />
        </Field>,
      )}

      {wrap(
        "nationality",
        <Field label={t.nationality} hint={t.nationalityHint} required error={err("nationality")}>
          <CountrySelect value={data.nationality} onChange={(v) => set("nationality", v)} placeholder={t.nationalityPlaceholder} error={err("nationality")} />
          {maybeVisaFree(data.nationality) && (
            <p className="mt-2 flex items-start gap-2 rounded-brand border border-or bg-fond p-3 text-sm">
              <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" /> {BUSINESS_TEXTS.visa.visaFree}
            </p>
          )}
        </Field>,
      )}

      {wrap(
        "formula",
        <Field label={t.formula} required error={err("formula")}>
          <select
            value={data.formula}
            onChange={(e) => {
              const v = e.target.value;
              setData((d) => ({ ...d, formula: v as Formula, needsVisa: v === "visa" ? "yes" : d.needsVisa }));
            }}
            className={`${err("formula") ? "field-error" : "field-input"} appearance-none`}
          >
            <option value="">{t.formulaPlaceholder}</option>
            {FORMULAS.map((f) => (
              <option key={f} value={f}>
                {FORMULA_LABEL[f]}
              </option>
            ))}
          </select>
        </Field>,
      )}

      {wrap(
        "needsVisa",
        <Field label={t.needsVisa} required error={err("needsVisa")}>
          <ChipGroup name="bizVisa" value={data.needsVisa} onChange={(v) => set("needsVisa", v)} options={NEEDS_VISA.map((v) => ({ value: v, label: NEEDS_VISA_LABEL[v] }))} />
        </Field>,
      )}

      {wrap(
        "products",
        <Field label={t.products} required error={err("products")}>
          <TextInput value={data.products} onChange={(v) => set("products", v)} placeholder={t.productsPlaceholder} maxLength={300} error={err("products")} />
        </Field>,
      )}

      {wrap(
        "resaleMarket",
        <Field label={t.resale} required error={err("resaleMarket")}>
          <ChipGroup name="bizResale" value={data.resaleMarket} onChange={(v) => set("resaleMarket", v)} options={RESALE_MARKETS.map((v) => ({ value: v, label: RESALE_LABEL[v] }))} />
        </Field>,
      )}

      {wrap(
        "budgetRange",
        <Field label={t.budget} required error={err("budgetRange")}>
          <ChipGroup name="bizBudget" value={data.budgetRange} onChange={(v) => set("budgetRange", v)} options={BUDGETS.map((v) => ({ value: v, label: BUDGET_LABEL[v] }))} />
        </Field>,
      )}

      {wrap(
        "travelPeriod",
        <Field label={t.travel} required error={err("travelPeriod")}>
          <select
            value={data.travelPeriod}
            onChange={(e) => set("travelPeriod", e.target.value)}
            className={`${err("travelPeriod") ? "field-error" : "field-input"} appearance-none`}
          >
            <option value="">{t.travelPlaceholder}</option>
            <option value={TRAVEL_REMOTE}>{t.travelRemote}</option>
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label.charAt(0).toUpperCase() + m.label.slice(1)}
              </option>
            ))}
            <option value={TRAVEL_UNDECIDED}>{t.travelUndecided}</option>
          </select>
        </Field>,
      )}

      {wrap("consent", <CheckboxField checked={consent} onChange={setConsent} label={t.consent} error={err("consent")} />)}

      {submitError && (
        <div className="mb-3.5 rounded-[10px] border-[1.5px] border-erreur bg-erreur-fond p-3 text-sm" role="alert">
          <strong className="text-erreur">{submitError}</strong>
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting && <Spinner />} {t.submit}
      </button>
    </form>
  );
}
