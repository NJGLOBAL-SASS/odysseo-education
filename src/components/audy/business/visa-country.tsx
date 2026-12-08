"use client";

import { useState } from "react";
import { FileText, Info, MessageCircle } from "lucide-react";

import { BUSINESS_TEXTS } from "@/brand/audy/business-texts";
import { CountrySelect } from "@/components/forms/country-fields";
import { maybeVisaFree } from "@/lib/business/pricing";
import { visaWhatsappMessage } from "@/lib/business/options";
import { audyWhatsappLink } from "@/components/audy/wa";
import { chooseFormula } from "./choose";

/** Bloc Visa : la nationalité choisie pré-remplit le message WhatsApp et signale un pays peut-être exempté. */
export function VisaCountry() {
  const t = BUSINESS_TEXTS.visa;
  const [country, setCountry] = useState("");
  const free = maybeVisaFree(country);

  return (
    <div>
      <label className="mb-1.5 block text-[15px] font-semibold">{t.countryLabel}</label>
      <CountrySelect value={country} onChange={(v) => setCountry(v)} placeholder={t.countryPlaceholder} />
      {free && (
        <p className="mt-3 flex items-start gap-2 rounded-brand border border-or bg-fond p-3 text-sm">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" /> {t.visaFree}
        </p>
      )}
      <div className="mt-4 flex flex-col gap-2.5">
        <button type="button" onClick={() => chooseFormula("visa")} className="btn-primary w-full" data-track-location="business-visa-formulaire">
          <FileText className="h-5 w-5" /> {t.ctaForm}
        </button>
        <a
          href={audyWhatsappLink(visaWhatsappMessage(country || "…"))}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost w-full"
          data-track-location="business-visa-whatsapp"
        >
          <MessageCircle className="h-5 w-5" /> {t.ctaWhatsapp}
        </a>
      </div>
    </div>
  );
}
