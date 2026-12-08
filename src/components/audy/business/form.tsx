"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Info, MessageCircle } from "lucide-react";

import { BUSINESS } from "@/brand/audy/business";
import { BUSINESS_TEXTS } from "@/brand/audy/business-texts";
import { Field, TextInput, ChipGroup, CheckboxField } from "@/components/forms/intake/fields";
import { CountrySelect, PhoneInput } from "@/components/forms/country-fields";
import { Spinner } from "@/components/ui/spinner";
import { isAcceptablePhone } from "@/lib/phone";
import { countryByValue } from "@/lib/countries";
import {
  BUDGETS,
  CHINA_CITIES,
  CHINA_CITY_LABEL,
  DESTINATIONS,
  DESTINATION_LABEL,
  ECOM_LEVELS,
  ECOM_LEVEL_LABEL,
  FORM_PROFILES,
  NEEDS_VISA,
  NEEDS_VISA_LABEL,
  OFFERS,
  OFFER_LABEL,
  PROFILE_LABEL,
  TRAVEL_UNDECIDED,
  bizConfirmMessage,
  budgetLabel,
  isOffer,
  showCity,
  showDestination,
  showEcomLevel,
  showMinPurchase,
  showNationality,
  showTravel,
  showVisaQuestion,
  travelMonths,
  type Offer,
} from "@/lib/business/options";
import { currencyFor, money, visaCase } from "@/lib/business/pricing";
import { audyWhatsappLink } from "@/components/audy/wa";
import { CHOOSE_EVENT } from "./choose";
import { useCurrency } from "./currency";

type Data = {
  fullName: string;
  whatsapp: string;
  whatsappCountry: string;
  country: string;
  profile: string;
  offer: Offer | "";
  products: string;
  budgetRange: string;
  destination: string;
  needsVisa: string;
  nationality: string;
  travelPeriod: string;
  chinaCity: string;
  ecomLevel: string;
  email: string;
  siteWeb: string;
};

const EMPTY: Data = {
  fullName: "",
  whatsapp: "",
  whatsappCountry: "",
  country: "",
  profile: "",
  offer: "",
  products: "",
  budgetRange: "",
  destination: "",
  needsVisa: "",
  nationality: "",
  travelPeriod: "",
  chinaCity: "",
  ecomLevel: "",
  email: "",
  siteWeb: "",
};

type ErrKey = keyof Data | "consent";

/**
 * Formulaire de demande Business : un seul écran ; les questions dépendent de l'offre choisie
 * (destination, visa, nationalité, dates, ville, niveau e-commerce). Envoi → numéro BIZ-xxx et
 * bouton WhatsApp pré-rempli.
 */
export function BusinessForm({ months: initialMonths }: { months: { value: string; label: string }[] }) {
  const t = BUSINESS_TEXTS.form;
  const { currency, setCurrency } = useCurrency();
  // Page générée au déploiement : les mois sont recalculés dans le navigateur (jamais figés).
  const [months, setMonths] = useState(initialMonths);
  const [data, setData] = useState<Data>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<ErrKey, string>>>({});
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState<{ code: string; offer: Offer } | null>(null);
  const [source, setSource] = useState<string | undefined>();
  const sending = useRef(false);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => setData((d) => ({ ...d, [k]: v }));

  useEffect(() => {
    setMonths(travelMonths());
    const params = new URLSearchParams(window.location.search);
    const o = params.get("offre");
    if (isOffer(o)) setData((d) => ({ ...d, offer: o }));
    setSource(params.get("src") ?? undefined);
    const onChoose = (e: Event) => {
      const v = (e as CustomEvent<Offer>).detail;
      if (isOffer(v)) setData((d) => ({ ...d, offer: v }));
    };
    window.addEventListener(CHOOSE_EVENT, onChoose);
    return () => window.removeEventListener(CHOOSE_EVENT, onChoose);
  }, []);

  const o = data.offer;
  const askDestination = showDestination(o);
  const askVisa = showVisaQuestion(o) && o !== "visa";
  const askNationality = showNationality(o, data.needsVisa);
  const askTravel = showTravel(o);
  const askCity = showCity(o);
  const askEcom = showEcomLevel(o);
  const vCase = askNationality ? visaCase(data.country, data.nationality) : null;

  async function submit() {
    const e: typeof errors = {};
    const name = data.fullName.trim();
    if (!name) e.fullName = t.required;
    else if (name.split(/\s+/).length < 2) e.fullName = t.fullNameError;
    if (!data.whatsapp.trim()) e.whatsapp = t.required;
    else if (!isAcceptablePhone(data.whatsapp)) e.whatsapp = t.whatsappError;
    for (const k of ["country", "profile", "offer", "budgetRange"] as const) if (!data[k]) e[k] = t.required;
    if (data.products.trim().length < 3) e.products = data.products.trim() ? t.productsError : t.required;
    if (askDestination && !data.destination) e.destination = t.required;
    if (askVisa && !data.needsVisa) e.needsVisa = t.required;
    if (askNationality && !data.nationality) e.nationality = t.required;
    if (askTravel && !data.travelPeriod) e.travelPeriod = t.required;
    if (askCity && !data.chinaCity) e.chinaCity = t.required;
    if (askEcom && !data.ecomLevel) e.ecomLevel = t.required;
    if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) e.email = t.emailError;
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
          email: data.email.trim(),
          country: data.country,
          profile: data.profile,
          offer: data.offer,
          products: data.products.trim(),
          budgetRange: data.budgetRange,
          destination: askDestination ? data.destination : "",
          needsVisa: askVisa ? data.needsVisa : "",
          nationality: askNationality ? data.nationality : "",
          travelPeriod: askTravel ? data.travelPeriod : "",
          chinaCity: askCity ? data.chinaCity : "",
          ecomLevel: askEcom ? data.ecomLevel : "",
          source,
          locale: "fr",
          consentGiven: true,
          siteWeb: data.siteWeb,
        }),
      });
      const json = (await res.json().catch(() => null)) as { code?: string } | null;
      if (!res.ok || !json?.code) throw new Error("error");
      setDone({ code: json.code, offer: data.offer as Offer });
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
          href={audyWhatsappLink(bizConfirmMessage(done.code, done.offer))}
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

  const err = (k: ErrKey) => errors[k];
  const wrap = (k: ErrKey, node: React.ReactNode) => <div data-error={err(k) ? "true" : undefined}>{node}</div>;
  const note = (text: string) => (
    <p className="mt-2 flex items-start gap-2 rounded-brand border border-or bg-fond p-3 text-sm">
      <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" /> {text}
    </p>
  );
  const select = (k: keyof Data, placeholder: string, options: { value: string; label: string }[]) => (
    <select value={data[k]} onChange={(e) => set(k, e.target.value as never)} className={`${err(k) ? "field-error" : "field-input"} appearance-none`}>
      <option value="">{placeholder}</option>
      {options.map((x) => (
        <option key={x.value} value={x.value}>
          {x.label}
        </option>
      ))}
    </select>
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
        <Field label={t.country} hint={t.countryHint} required error={err("country")}>
          <CountrySelect
            value={data.country}
            onChange={(v) => {
              setCurrency(currencyFor(v));
              const code = countryByValue(v)?.code;
              setData((d) => ({ ...d, country: v, whatsappCountry: !d.whatsapp.trim() && code ? code : d.whatsappCountry }));
            }}
            placeholder={t.countryPlaceholder}
            error={err("country")}
          />
        </Field>,
      )}

      {wrap(
        "profile",
        <Field label={t.profile} required error={err("profile")}>
          <ChipGroup name="bizProfile" value={data.profile} onChange={(v) => set("profile", v)} options={FORM_PROFILES.map((p) => ({ value: p, label: PROFILE_LABEL[p] }))} />
        </Field>,
      )}

      {wrap(
        "offer",
        <Field label={t.offer} required error={err("offer")}>
          {select("offer", t.offerPlaceholder, OFFERS.map((x) => ({ value: x, label: OFFER_LABEL[x] })))}
        </Field>,
      )}

      {wrap(
        "products",
        <Field label={t.products} required error={err("products")}>
          <TextInput value={data.products} onChange={(v) => set("products", v)} placeholder={t.productsPlaceholder} maxLength={300} error={err("products")} />
        </Field>,
      )}

      {wrap(
        "budgetRange",
        <Field label={t.budget} required error={err("budgetRange")}>
          <ChipGroup name="bizBudget" value={data.budgetRange} onChange={(v) => set("budgetRange", v)} options={BUDGETS.map((b) => ({ value: b, label: budgetLabel(b, currency) }))} />
          {showMinPurchase(o, data.budgetRange) &&
            note(BUSINESS_TEXTS.offers.turnkey.calculator.belowMin(money(BUSINESS.turnkey.minPurchase[currency], currency)))}
        </Field>,
      )}

      {askDestination &&
        wrap(
          "destination",
          <Field label={t.destination} required error={err("destination")}>
            <ChipGroup name="bizDest" value={data.destination} onChange={(v) => set("destination", v)} options={DESTINATIONS.map((x) => ({ value: x, label: DESTINATION_LABEL[x] }))} />
          </Field>,
        )}

      {askVisa &&
        wrap(
          "needsVisa",
          <Field label={t.needsVisa} required error={err("needsVisa")}>
            <ChipGroup name="bizVisa" value={data.needsVisa} onChange={(v) => set("needsVisa", v)} options={NEEDS_VISA.map((v) => ({ value: v, label: NEEDS_VISA_LABEL[v] }))} />
          </Field>,
        )}

      {askNationality &&
        wrap(
          "nationality",
          <Field label={t.nationality} required error={err("nationality")}>
            <CountrySelect value={data.nationality} onChange={(v) => set("nationality", v)} placeholder={t.nationalityPlaceholder} error={err("nationality")} />
            {vCase === "exempt" && note(`${BUSINESS_TEXTS.visa.exempt.title}. ${BUSINESS_TEXTS.visa.exempt.offer}`)}
            {vCase === "diaspora" && note(BUSINESS_TEXTS.visa.diaspora.text)}
          </Field>,
        )}

      {askTravel &&
        wrap(
          "travelPeriod",
          <Field label={t.travel} required error={err("travelPeriod")}>
            {select("travelPeriod", t.travelPlaceholder, [
              ...months.map((m) => ({ value: m.value, label: m.label.charAt(0).toUpperCase() + m.label.slice(1) })),
              { value: TRAVEL_UNDECIDED, label: t.travelUndecided },
            ])}
          </Field>,
        )}

      {askCity &&
        wrap(
          "chinaCity",
          <Field label={t.city} required error={err("chinaCity")}>
            <ChipGroup name="bizCity" value={data.chinaCity} onChange={(v) => set("chinaCity", v)} options={CHINA_CITIES.map((x) => ({ value: x, label: CHINA_CITY_LABEL[x] }))} />
          </Field>,
        )}

      {askEcom &&
        wrap(
          "ecomLevel",
          <Field label={t.ecomLevel} required error={err("ecomLevel")}>
            <ChipGroup name="bizEcom" value={data.ecomLevel} onChange={(v) => set("ecomLevel", v)} options={ECOM_LEVELS.map((x) => ({ value: x, label: ECOM_LEVEL_LABEL[x] }))} />
          </Field>,
        )}

      {wrap(
        "email",
        <Field label={t.email} error={err("email")}>
          <TextInput value={data.email} onChange={(v) => set("email", v)} type="email" maxLength={160} autoComplete="email" error={err("email")} />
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
