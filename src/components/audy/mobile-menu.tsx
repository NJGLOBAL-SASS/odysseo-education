"use client";

import { useEffect, useState } from "react";
import { Menu, MessageCircle, X } from "lucide-react";

import { Link, usePathname } from "@/i18n/navigation";
import { visibleLinks, type NavLink } from "./track-nav";

/** Menu mobile Audy : panneau crème qui descend sous l'en-tête. */
export function AudyMobileMenu({
  links,
  whatsapp,
  labels,
}: {
  links: NavLink[];
  whatsapp: { href: string; label: string };
  labels: { menu: string; close: string };
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? labels.close : labels.menu}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-bord text-texte"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      <div
        className={`fixed inset-x-0 top-[68px] z-40 origin-top border-b border-or/60 bg-fond px-4 pb-6 pt-2 shadow-pop transition-all duration-300 ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav className="flex flex-col">
          {visibleLinks(links, pathname.startsWith("/business")).map((l) => (
            <Link key={l.href} href={l.href} className="font-heading border-b border-bord py-4 text-2xl text-texte">
              {l.label}
            </Link>
          ))}
        </nav>
        <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" data-track-location="menu-mobile" className="btn-primary mt-5 w-full">
          <MessageCircle className="h-5 w-5" /> {whatsapp.label}
        </a>
      </div>
    </div>
  );
}
