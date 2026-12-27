"use client";

import { useLocale, useTranslations } from "next-intl";
import { LayoutDashboard, Users, Handshake, Mail, Settings, X, UserCog, FolderOpen, MessageCircle, FileCheck2, Megaphone, Radio, Route, GraduationCap, BarChart3, UserX, Hourglass, Briefcase } from "lucide-react";

import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useDashboardCounts, type DashboardCounts } from "./dashboard-counts";
import { brand } from "@/brand";
import { liveTexts } from "@/brand/audy/live-texts";

const NAV: { href: string; icon: typeof Users; key: string; count?: keyof DashboardCounts }[] = [
  { href: "/dashboard", icon: LayoutDashboard, key: "overview" },
  { href: "/dashboard/candidatures", icon: Users, key: "candidates", count: "candidates" },
  { href: "/dashboard/business", icon: Briefcase, key: "business" },
  { href: "/dashboard/offres", icon: GraduationCap, key: "offers" },
  { href: "/dashboard/prospects", icon: Hourglass, key: "prospects" },
  { href: "/dashboard/abandons", icon: UserX, key: "abandons" },
  { href: "/dashboard/statistiques", icon: BarChart3, key: "stats" },
  { href: "/dashboard/lives", icon: Radio, key: "lives" },
  { href: "/dashboard/sources", icon: Route, key: "sources" },
  { href: "/dashboard/partenaires", icon: Handshake, key: "partners", count: "partnerRequests" },
  { href: "/dashboard/kits", icon: Megaphone, key: "kits" },
  { href: "/dashboard/newsletter", icon: Mail, key: "newsletter", count: "newsletter" },
  { href: "/dashboard/donnees", icon: FolderOpen, key: "data" },
  { href: "/dashboard/equipe", icon: UserCog, key: "team" },
  { href: "/dashboard/parametres", icon: Settings, key: "settings" },
];

/** Pages masquées quand la marque n'a pas de programme partenaires (ODY-51). */
const PARTNER_PAGES = ["/dashboard/partenaires", "/dashboard/kits"];
/** Pages du suivi des lives TikTok (ODY-51 §2.5), seulement pour une marque qui suit ses lives. */
const LIVE_PAGES = ["/dashboard/lives", "/dashboard/sources"];
const VISIBLE_NAV = NAV.filter(
  (item) =>
    (brand.features.partners || !PARTNER_PAGES.includes(item.href)) &&
    (brand.features.liveTracking || !LIVE_PAGES.includes(item.href)) &&
    // ODY-58 : « réponses courtes », seulement avec le formulaire en deux voies.
    (brand.features.strictIntake || item.href !== "/dashboard/prospects") &&
    // Rubrique Business : demandes BIZ-xxx, séparées des candidatures.
    (brand.features.business || item.href !== "/dashboard/business"),
);

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("dashboard.nav");
  const tRoot = useTranslations("dashboard");
  const liveNav = liveTexts(useLocale()).nav;
  const pathname = usePathname();
  const { counts } = useDashboardCounts();

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* Voile mobile */}
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-noir/50 backdrop-blur-[2px] transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-noir text-white transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/dashboard" onClick={onClose}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brand.logo.fullWhite} alt={brand.shortName} className="h-8 w-auto" />
          </Link>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#C9C9D1] hover:bg-white/10 hover:text-white lg:hidden"
            aria-label={t("closeMenu")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="px-6 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7C7C88]">
          {t("teamSpace")}
        </p>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
          {VISIBLE_NAV.map((item) => {
            const active = isActive(item.href);
            const count = item.count ? counts[item.count] : 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-white/[0.09] font-semibold text-white"
                    : "font-medium text-[#B4B4BE] hover:bg-white/[0.05] hover:text-white"
                )}
              >
                <span
                  className={cn(
                    "absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-rouge transition-opacity",
                    active ? "opacity-100" : "opacity-0"
                  )}
                />
                <item.icon className={cn("h-[18px] w-[18px]", active ? "text-rouge" : "text-current")} />
                <span className="flex-1">{item.key === "lives" || item.key === "sources" ? liveNav[item.key] : t(item.key)}</span>
                {item.key === "candidates" && counts.messages > 0 && (
                  <span
                    className="flex h-5 items-center gap-1 rounded-full bg-white px-1.5 text-[11px] font-bold tabular-nums text-noir"
                    title={tRoot("candidate.portalMessages.title")}
                  >
                    <MessageCircle className="h-3 w-3" /> {counts.messages > 99 ? "99+" : counts.messages}
                  </span>
                )}
                {item.key === "candidates" && (counts.documents ?? 0) > 0 && (
                  <span
                    className="flex h-5 items-center gap-1 rounded-full bg-white px-1.5 text-[11px] font-bold tabular-nums text-noir"
                    title={tRoot("candidate.admission.toReview")}
                  >
                    <FileCheck2 className="h-3 w-3" /> {counts.documents > 99 ? "99+" : counts.documents}
                  </span>
                )}
                {count > 0 && (
                  <span
                    className="flex h-5 min-w-[20px] animate-fade-up items-center justify-center rounded-full bg-rouge px-1.5 text-[11px] font-bold tabular-nums text-white"
                    aria-label={t("newItems", { count })}
                  >
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="relative m-3 overflow-hidden rounded-brand border border-white/10 bg-white/[0.04] p-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={brand.logo.iconWhite}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 -right-3 w-20 opacity-10"
          />
          <p className="text-xs font-semibold">{brand.name}</p>
          <p className="mt-0.5 text-[11px] text-[#9A9AA6]">{tRoot("version")}</p>
        </div>
      </aside>
    </>
  );
}
