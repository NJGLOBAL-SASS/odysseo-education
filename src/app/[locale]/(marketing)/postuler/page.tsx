import { setRequestLocale, getTranslations } from "next-intl/server";

import { IntakeForm } from "@/components/forms/intake/intake-form";
import { BrandWatermark } from "@/components/layout/brand-watermark";
import { publicPageMetadata } from "@/lib/seo";
import { brand } from "@/brand";
import { ApplyHero } from "@/components/audy/apply-hero";

export function generateMetadata({ params }: { params: { locale: string } }) {
  return publicPageMetadata("apply", params.locale);
}

export default async function PostulerPage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const t = await getTranslations("home.hero");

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
      <div className="relative overflow-hidden bg-noir py-7 text-center text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={brand.logo.markWhite}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 top-1/2 w-72 -translate-y-1/2 opacity-[0.08]"
        />
        <h1 className="relative px-4 text-xl font-extrabold sm:text-2xl">{t("tagline")}</h1>
        <div className="relative mx-auto mt-3 h-[3px] w-12 rounded-full bg-rouge" />
      </div>
      <div className="relative pb-10">
        <IntakeForm />
      </div>
    </div>
  );
}
