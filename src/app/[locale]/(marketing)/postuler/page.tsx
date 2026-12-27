import { setRequestLocale } from "next-intl/server";
import { Check } from "lucide-react";

import { IntakeForm } from "@/components/forms/intake/intake-form";
import { BrandWatermark } from "@/components/layout/brand-watermark";
import { publicPageMetadata } from "@/lib/seo";
import { brand } from "@/brand";
import { ApplyHero } from "@/components/audy/apply-hero";
import { siteTexts } from "@/components/site/texts";

export function generateMetadata({ params }: { params: { locale: string } }) {
  return publicPageMetadata("apply", params.locale);
}

export default async function PostulerPage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const t = siteTexts(params.locale).apply;

  // Audy : en-tête et formulaire à son image (cartes numérotées), distincts d'Odysseo.
  if (brand.homeVariant === "portail") {
    return (
      <div className="relative isolate min-h-[calc(100vh-4rem)] bg-fond">
        <ApplyHero locale={params.locale} />
        <div className="form-audy relative pb-12">
          <IntakeForm />
        </div>
      </div>
    );
  }

  return (
    <div className="relative isolate min-h-[calc(100vh-4rem)] bg-fond">
      <BrandWatermark />
      <div className="relative overflow-hidden bg-noir py-7 text-white sm:py-9">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={brand.logo.markWhite}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 top-1/2 w-72 -translate-y-1/2 opacity-[0.08]"
        />
        <div className="wrap relative">
          <p className="text-sm font-extrabold uppercase tracking-wide text-rouge">{t.eyebrow}</p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{t.title}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#D4D4DA]">{t.text}</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold">
            {t.pills(brand.replyHours).map((p) => (
              <li key={p} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 flex-shrink-0 text-rouge" strokeWidth={3} aria-hidden="true" /> {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative pb-10">
        <IntakeForm />
      </div>
    </div>
  );
}
