import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { MessageCircle, Mail, Music2 } from "lucide-react";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { Link } from "@/i18n/navigation";
import { ManageCookiesButton } from "@/components/cookies/manage-cookies-button";
import { NewsletterForm } from "@/components/marketing/newsletter-form";
import { audyWhatsappLink } from "./wa";
import { StudentOnly } from "./track-nav";

/** Pied de page Audy : bordeaux foncé, filet or, trois colonnes. */
export async function AudyFooter() {
  const locale = await getLocale();
  const t = audyTexts(locale);
  const tNav = await getTranslations("nav");
  const tFoot = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="print:hidden">
      {/* Newsletter par e-mail : seulement si la marque envoie des e-mails (D12). */}
      {brand.features.emails && (
        <div className="bg-carte">
          <div className="wrap-site py-8 sm:py-10">
            <NewsletterForm />
          </div>
        </div>
      )}
      <div className="h-[3px] bg-or" />
      <div className="bg-rouge-fonce text-white">
        <div className="wrap-site grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Image src={brand.logo.fullWhite} alt={brand.name} width={860} height={160} className="h-9 w-auto" />
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-white/75">{t.footer.about}</p>
          </div>
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-or">{t.footer.explore}</h3>
            <ul className="space-y-2.5 text-[15px] text-white/85">
              <li><Link href="/etudes" className="hover:text-white">{t.nav.etudes}</Link></li>
              <StudentOnly>
                <li><Link href="/cursus" className="hover:text-white">{t.nav.cursus}</Link></li>
                <li><Link href="/offres" className="hover:text-white">{t.nav.offres}</Link></li>
                <li><Link href="/universites" className="hover:text-white">{tNav("universities")}</Link></li>
              </StudentOnly>
              <li><Link href="/business" className="hover:text-white">{t.nav.business}</Link></li>
              <StudentOnly>
                <li><Link href="/faq" className="hover:text-white">{tNav("faq")}</Link></li>
              </StudentOnly>
              <li><Link href="/a-propos" className="hover:text-white">{t.navExtra.about}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-or">{t.footer.contact}</h3>
            <ul className="space-y-2.5 text-[15px] text-white/85">
              <li><Link href="/contact" className="hover:text-white">{t.navExtra.contact}</Link></li>
              <li>
                <a href={audyWhatsappLink(t.waTag)} target="_blank" rel="noopener noreferrer" data-track-location="footer" className="inline-flex items-center gap-2 hover:text-white">
                  <MessageCircle className="h-4 w-4" /> {brand.contacts.whatsappDisplay}
                </a>
              </li>
              {brand.contacts.tiktok && (
                <li>
                  <a href={brand.contacts.tiktok} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
                    <Music2 className="h-4 w-4" /> TikTok {brand.contacts.tiktokHandle}
                  </a>
                </li>
              )}
              {brand.contacts.email && (
                <li>
                  <a href={`mailto:${brand.contacts.email}`} className="inline-flex items-center gap-2 hover:text-white">
                    <Mail className="h-4 w-4" /> {brand.contacts.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-or">{t.footer.legal}</h3>
            <ul className="space-y-2.5 text-[15px] text-white/85">
              <li><Link href="/mentions-legales" className="hover:text-white">{tFoot("legalNotice")}</Link></li>
              <li><Link href="/conditions-generales" className="hover:text-white">{tFoot("terms")}</Link></li>
              <li><Link href="/confidentialite" className="hover:text-white">{tFoot("privacy")}</Link></li>
              <li><Link href="/cookies" className="hover:text-white">{tFoot("cookies")}</Link></li>
              <li><Link href="/credits-photos" className="hover:text-white">{tFoot("photoCredits")}</Link></li>
              <li><ManageCookiesButton className="hover:text-white">{tFoot("manageCookies")}</ManageCookiesButton></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="wrap-site py-5 pb-24 text-center text-xs text-white/60 sm:pb-5 sm:text-left">
            © {year} {brand.name} · {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
