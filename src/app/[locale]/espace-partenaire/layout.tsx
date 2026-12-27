import type { ReactNode } from "react";

import { Link } from "@/i18n/navigation";
import { brand } from "@/brand";

// Dépend du code de parrainage dans l'URL et de la base de données : jamais statique.
export const dynamic = "force-dynamic";

export default function PartnerPortalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-fond">
      <header className="bg-noir py-4">
        <div className="wrap-site">
          <Link href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brand.logo.fullWhite} alt={brand.shortName} className="h-7 w-auto" />
          </Link>
        </div>
      </header>
      <main className="wrap-site py-8">{children}</main>
    </div>
  );
}
