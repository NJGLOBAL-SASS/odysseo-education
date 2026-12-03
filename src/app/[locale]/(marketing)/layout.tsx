import type { ReactNode } from "react";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CookieConsentBanner } from "@/components/cookies/cookie-consent-banner";
import { SiteTracking } from "@/components/tracking/site-tracking";
import { FloatingWhatsapp } from "@/components/trust/floating-whatsapp";
import { floatingWhatsappNumber } from "@/lib/content/trust";
import { brand } from "@/brand";
import { AudyHeader } from "@/components/audy/header";
import { AudyFooter } from "@/components/audy/footer";
import { RevealObserver } from "@/components/audy/reveal";
import { WaSourceTag } from "@/components/tracking/wa-source-tag";

/** Marque « portail » (Audy) : en-tête, pied de page et animations propres (structure distincte d'Odysseo). */
const PORTAIL = brand.homeVariant === "portail";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      {PORTAIL ? <AudyHeader /> : <Header />}
      <main className="flex-1">{children}</main>
      {PORTAIL ? <AudyFooter /> : <Footer />}
      {PORTAIL && <RevealObserver />}
      <CookieConsentBanner />
      <SiteTracking />
      <FloatingWhatsapp number={floatingWhatsappNumber()} />
      {brand.features.liveTracking && <WaSourceTag />}
    </div>
  );
}
