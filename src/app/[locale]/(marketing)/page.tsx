import { setRequestLocale } from "next-intl/server";

import { Hero } from "@/components/marketing/hero";
import { UniversityLogos } from "@/components/home/university-logos";
import { AdmissionWall } from "@/components/home/admission-wall";
import { VideoTestimonials } from "@/components/home/video-testimonials";
import { CampusVideos } from "@/components/home/campus-videos";
import { FinalCta, HomeFaq, HowItWorks, PaymentTrust, ProgramsStrip } from "@/components/home/sections";
import { OffersClosingSoon } from "@/components/offers/closing-soon";
import { getAdmissionLetters } from "@/lib/content/trust";
import { publicPageMetadata, toLocale } from "@/lib/seo";
import { brand } from "@/brand";
import { AudyHome } from "@/components/audy/pages";
import { ScholarshipSection } from "@/components/site/sections";

// Bloc « Offres à date limite proche » : recalculé chaque jour (les dates limites passent).
export const revalidate = 86400;

export function generateMetadata({ params }: { params: { locale: string } }) {
  return publicPageMetadata("home", params.locale);
}

/**
 * Accueil : la preuve d'abord, puis un parcours simple.
 * Les blocs de preuves (logos, lettres, vidéos, chiffres) ne s'affichent que si
 * leur fichier dans content/ a des entrées réelles publiées (voir content/README.md).
 */
export default function HomePage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const locale = toLocale(params.locale);
  // Marque « portail » (Audy) : accueil général sur la Chine, deux portes Études / Business.
  if (brand.homeVariant === "portail") return <AudyHome locale={locale} />;

  return (
    <>
      <Hero locale={locale} hasAdmissions={getAdmissionLetters().length > 0} />
      <UniversityLogos />
      <AdmissionWall locale={locale} />
      <VideoTestimonials locale={locale} />
      <HowItWorks />
      <ProgramsStrip locale={locale} />
      <ScholarshipSection locale={locale} className="wrap-site py-7 sm:py-10" />
      <CampusVideos locale={locale} />
      <OffersClosingSoon locale={locale} />
      <PaymentTrust />
      <HomeFaq locale={locale} />
      <FinalCta locale={locale} />
    </>
  );
}
