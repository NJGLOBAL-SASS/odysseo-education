"use client";

import { useState } from "react";
import { ArrowDown, CheckCircle2, FileText, MessageCircle } from "lucide-react";

import { BUSINESS } from "@/brand/audy/business";
import { BUSINESS_TEXTS } from "@/brand/audy/business-texts";
import { CountrySelect } from "@/components/forms/country-fields";
import { money, visaAfricaRange, visaCase } from "@/lib/business/pricing";
import { visaWhatsappMessage } from "@/lib/business/options";
import { audyWhatsappLink } from "@/components/audy/wa";
import { chooseOffer } from "./choose";

const until = (iso: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/**
 * Bloc Visa d'affaires : résidence + nationalité → les trois cas de la règle du fondateur.
 * Exempté : pas de procédure, on oriente vers l'accompagnement. Afrique : fourchette (si fixée),
 * devis selon le profil. Diaspora soumise au visa : étude, puis rapport avec le tarif.
 */
export function VisaCountry() {
  const t = BUSINESS_TEXTS.visa;
  const [residence, setResidence] = useState("");
  const [nationality, setNationality] = useState("");
  const c = visaCase(residence, nationality);
  const range = visaAfricaRange();
  const v = BUSINESS.visa;

  return (
    <div>
      <label className="mb-1.5 block text-[15px] font-semibold">{t.residence}</label>
      <CountrySelect value={residence} onChange={(x) => setResidence(x)} placeholder={t.placeholder} />
      <label className="mb-1.5 mt-4 block text-[15px] font-semibold">{t.nationality}</label>
      <CountrySelect value={nationality} onChange={(x) => setNationality(x)} placeholder={t.placeholder} />

      {c === "exempt" && (
        <div className="mt-4 rounded-brand border-2 border-ok bg-fond p-4" aria-live="polite">
          <p className="flex items-start gap-2 font-semibold">
            <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-ok" /> {t.exempt.title}
          </p>
          <p className="mt-2 text-[15px]">{t.exempt.text(v.visaFreeMaxDays, until(v.visaFreeUntil))}</p>
          <p className="mt-2 text-[15px] font-semibold">{t.exempt.offer}</p>
          <a href="#sur-place" className="btn-primary mt-4 w-full" data-track-location="business-visa-exempte">
            {t.exempt.cta} <ArrowDown className="h-5 w-5" />
          </a>
        </div>
      )}

      {c === "africa" && (
        <div className="mt-4 rounded-brand border border-or bg-fond p-4" aria-live="polite">
          <p className="font-semibold">{t.africa.title}</p>
          <p className="mt-2 text-[17px] font-bold text-rouge">{range ? t.africa.range(range) : t.africa.noRange}</p>
          <p className="mt-2 text-[15px]">{t.africa.text}</p>
          <p className="mt-2 text-sm text-gris">{t.africa.invitation(money(v.invitationLetter.XAF, "XAF"))}</p>
        </div>
      )}

      {c === "diaspora" && (
        <div className="mt-4 rounded-brand border border-or bg-fond p-4" aria-live="polite">
          <p className="font-semibold">{t.diaspora.title}</p>
          <p className="mt-2 text-[15px]">{t.diaspora.text}</p>
        </div>
      )}

      {c !== "exempt" && (
        <div className="mt-4 flex flex-col gap-2.5">
          <button type="button" onClick={() => chooseOffer("visa")} className="btn-primary w-full" data-track-location="business-visa-formulaire">
            <FileText className="h-5 w-5" /> {t.ctaForm}
          </button>
          <a
            href={audyWhatsappLink(visaWhatsappMessage(residence || nationality || "…"))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost w-full"
            data-track-location="business-visa-whatsapp"
          >
            <MessageCircle className="h-5 w-5" /> {t.ctaWhatsapp}
          </a>
        </div>
      )}
    </div>
  );
}
