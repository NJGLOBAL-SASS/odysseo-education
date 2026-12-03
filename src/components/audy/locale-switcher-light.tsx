"use client";

import { useLocale } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";
import { locales } from "@/i18n/config";

/** Sélecteur de langue pour fond clair (en-tête Audy). */
export function LocaleSwitcherLight() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  return (
    <div className="flex items-center text-xs font-bold tracking-wide">
      {locales.map((l, i) => (
        <button
          key={l}
          onClick={() => router.replace(pathname, { locale: l })}
          className={`px-1.5 py-1 ${l === locale ? "text-rouge" : "text-gris hover:text-texte"} ${i > 0 ? "border-l border-bord" : ""}`}
          aria-current={l === locale}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
