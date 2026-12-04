import Image from "next/image";
import { getLocale } from "next-intl/server";
import { MessageCircle } from "lucide-react";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcherLight } from "./locale-switcher-light";
import { AudyMobileMenu } from "./mobile-menu";
import { audyWhatsappLink } from "./wa";

/** En-tête Audy : fond crème, filet or, logo bordeaux, menu court (ODY-50 §4). */
export async function AudyHeader() {
  const locale = await getLocale();
  const t = audyTexts(locale);
  const links = [
    { href: "/etudes", label: t.nav.etudes },
    { href: "/cursus", label: t.nav.cursus },
    { href: "/offres", label: t.nav.offres },
    { href: "/business", label: t.nav.business },
    { href: "/a-propos", label: t.navExtra.about },
  ];
  // Menu mobile : la page Contact en plus (sur ordinateur, le bouton « Nous écrire » ouvre WhatsApp).
  const mobileLinks = [...links, { href: "/contact", label: t.navExtra.contact }];
  const wa = audyWhatsappLink(t.waTag);

  return (
    <header className="sticky top-0 z-40 border-b border-or/60 bg-fond/95 backdrop-blur print:hidden">
      <div className="wrap-site flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center" aria-label={brand.name}>
          <Image src={brand.logo.full} alt={brand.name} width={860} height={160} priority className="h-8 w-auto sm:h-9" />
        </Link>
        <nav className="hidden items-center gap-6 text-[15px] lg:gap-7 font-semibold text-texte md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="audy-underline hover:text-rouge">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LocaleSwitcherLight />
          <a href={wa} target="_blank" rel="noopener noreferrer" data-track-location="entete" className="btn-primary hidden !min-h-[40px] !px-4 text-sm sm:inline-flex">
            <MessageCircle className="h-4 w-4" /> {t.nav.contact}
          </a>
          <AudyMobileMenu links={mobileLinks} whatsapp={{ href: wa, label: t.nav.contact }} labels={{ menu: t.nav.menu, close: t.nav.close }} />
        </div>
      </div>
    </header>
  );
}
