import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileNav } from "./mobile-nav";
import { brand } from "@/brand";

export async function Header() {
  const t = await getTranslations("nav");

  return (
    <header className="bg-noir text-white print:hidden">
      <div className="wrap-site flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src={brand.logo.fullWhite}
            alt={t("brand")}
            width={860}
            height={310}
            priority
            className="h-7 w-auto"
          />
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-[#EDEDF2] md:flex">
          <Link href="/cursus" className="hover:text-white">
            {t("programs")}
          </Link>
          <Link href="/offres" className="hover:text-white">
            {t("offers")}
          </Link>
          <Link href="/services" className="hover:text-white">
            {t("services")}
          </Link>
          {brand.features.partners && (
            <Link href="/partenaires" className="hover:text-white">
              {t("partners")}
            </Link>
          )}
          <Link href="/a-propos" className="hidden hover:text-white lg:inline">
            {t("about")}
          </Link>
          <Link href="/contact" className="hidden hover:text-white lg:inline">
            {t("contact")}
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <LocaleSwitcher />
          <Link href="/postuler" className="btn-primary hidden !min-h-[38px] !px-4 text-sm sm:inline-flex">
            {t("apply")}
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
