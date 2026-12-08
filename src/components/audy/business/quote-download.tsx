"use client";

import { useEffect, useRef, useState } from "react";
import { Download, MessageCircle } from "lucide-react";

import { QUOTE_TEXTS, type QuoteLocale, type QuotePack } from "@/brand/audy/quote-texts";
import { CheckboxField, Field, TextInput } from "@/components/forms/intake/fields";
import { PhoneInput } from "@/components/forms/country-fields";
import { Spinner } from "@/components/ui/spinner";
import { audyWhatsappLink } from "@/components/audy/wa";
import { isAcceptablePhone } from "@/lib/phone";

const KEY = "audy-business-quote-contact";

/**
 * « Télécharger mon devis (PDF) » : nom + WhatsApp, puis le devis à son nom (FR ou EN selon la langue
 * du site, l'autre langue en lien). Le contact est gardé dans le navigateur pour le second devis.
 */
export function QuoteDownload({ pack, locale, packName }: { pack: QuotePack; locale: QuoteLocale; packName: string }) {
  const t = QUOTE_TEXTS[locale].page;
  const p = t.panel;
  const other: QuoteLocale = locale === "fr" ? "en" : "fr";
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<QuoteLocale>(locale);
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [country, setCountry] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const sending = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as { fullName?: string; whatsapp?: string; country?: string } | null;
      if (saved) {
        setFullName(saved.fullName ?? "");
        setWhatsapp(saved.whatsapp ?? "");
        setCountry(saved.country ?? "");
      }
    } catch {
      /* rien de gardé */
    }
  }, []);

  const start = (l: QuoteLocale) => {
    setLang(l);
    setOpen(true);
    setDone(null);
    setError("");
  };

  async function submit() {
    const e: Record<string, string> = {};
    const name = fullName.trim();
    if (!name) e.fullName = p.required;
    else if (name.split(/\s+/).length < 2) e.fullName = p.nameError;
    if (!whatsapp.trim()) e.whatsapp = p.required;
    else if (!isAcceptablePhone(whatsapp)) e.whatsapp = p.whatsappError;
    if (!consent) e.consent = p.consentError;
    setErrors(e);
    if (Object.keys(e).length || sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/business/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pack, locale: lang, fullName: name, whatsapp, whatsappCountry: country, consentGiven: true, siteWeb: "" }),
      });
      const code = res.headers.get("X-Quote-Code");
      if (!res.ok || !code) throw new Error("error");
      const blob = await res.blob();
      const file = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? `${code}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      try {
        window.localStorage.setItem(KEY, JSON.stringify({ fullName: name, whatsapp, country }));
      } catch {
        /* navigation privée */
      }
      setDone(code);
      setOpen(false);
    } catch {
      setError(p.error);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mt-4 rounded-brand border border-ok bg-fond p-4" aria-live="polite">
        <p className="font-semibold">{p.done(done)}</p>
        <p className="mt-1 text-sm text-gris">{p.doneHint}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <a href={audyWhatsappLink(t.waQuote(done, packName))} target="_blank" rel="noopener noreferrer" className="btn-primary sm:!w-auto sm:px-5" data-track-location={`business-devis-${pack}-wa`}>
            <MessageCircle className="h-5 w-5" /> {p.doneWhatsapp}
          </a>
          <button type="button" onClick={() => start(lang)} className="btn-ghost sm:!w-auto sm:px-5">
            <Download className="h-4 w-4" /> {p.again}
          </button>
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="mt-4">
        <button type="button" onClick={() => start(locale)} className="btn-primary w-full" data-track-location={`business-devis-${pack}`}>
          <Download className="h-5 w-5" /> {t.download}
        </button>
        <button type="button" onClick={() => start(other)} className="mt-2 block w-full text-center text-sm font-semibold text-rouge underline underline-offset-2" data-track-location={`business-devis-${pack}-${other}`}>
          {t.otherLang}
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(ev) => {
        ev.preventDefault();
        submit();
      }}
      className="mt-4 rounded-brand border border-or bg-fond p-4"
    >
      <p className="font-heading text-lg">{p.title(packName)}</p>
      <p className="mb-3 mt-1 text-sm text-gris">{p.intro}</p>
      <Field label={p.name} required error={errors.fullName}>
        <TextInput value={fullName} onChange={setFullName} placeholder={p.namePlaceholder} maxLength={120} autoComplete="name" error={errors.fullName} />
      </Field>
      <Field label={p.whatsapp} required error={errors.whatsapp}>
        <PhoneInput
          value={whatsapp}
          country={country}
          onChange={(v, code) => {
            setWhatsapp(v);
            setCountry(code);
          }}
          error={errors.whatsapp}
        />
      </Field>
      <CheckboxField checked={consent} onChange={setConsent} label={p.consent} error={errors.consent} />
      {error && (
        <p className="mb-3 rounded-[10px] border-[1.5px] border-erreur bg-erreur-fond p-3 text-sm font-semibold text-erreur" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="submit" disabled={busy} className="btn-primary sm:!w-auto sm:px-6">
          {busy ? <Spinner /> : <Download className="h-5 w-5" />} {p.submit}
          {lang !== locale && ` (${lang.toUpperCase()})`}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-ghost sm:!w-auto sm:px-6">
          {p.cancel}
        </button>
      </div>
    </form>
  );
}
