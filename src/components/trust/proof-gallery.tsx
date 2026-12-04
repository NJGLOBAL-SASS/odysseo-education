"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Maximize2, X } from "lucide-react";

export type ProofItem = { id: string; image: string; caption: string };

/**
 * Vignettes cliquables + agrandissement plein écran (Échap, clic sur le fond ou bouton pour fermer).
 * `layout="marquee"` : une ligne qui défile, mur des admissions de l'accueil.
 * `layout="compact"` : petites vignettes, 3 / 4 / 6 par ligne (admissions Audy par rentrée).
 */
export function ProofGallery({ items, layout = "grid" }: { items: ProofItem[]; layout?: "grid" | "marquee" | "compact" }) {
  const t = useTranslations("proof");
  const [open, setOpen] = useState<ProofItem | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      triggerRef.current?.focus();
    };
  }, [open]);

  const marquee = layout === "marquee";
  const compact = layout === "compact";
  const card = (p: ProofItem, copy: boolean) => (
    <>
      <button
        type="button"
        tabIndex={copy ? -1 : undefined}
        onClick={(e) => {
          triggerRef.current = e.currentTarget;
          setOpen(p);
        }}
        className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[6px] border border-bord bg-white"
        aria-label={t("enlarge", { name: p.caption })}
      >
        <Image
          src={p.image}
          alt=""
          fill
          sizes={marquee ? "180px" : compact ? "(min-width: 1024px) 190px, (min-width: 640px) 25vw, 33vw" : "(min-width: 900px) 280px, 33vw"}
          className={`object-cover transition-transform group-hover:scale-105 ${marquee ? "object-top" : ""}`}
        />
        <span className="absolute bottom-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-noir/75 text-white">
          <Maximize2 className="h-4 w-4" />
        </span>
      </button>
      <p className={`mt-1.5 text-xs leading-snug text-gris ${marquee ? "line-clamp-3" : compact ? "line-clamp-2" : "sm:text-sm"}`}>{p.caption}</p>
    </>
  );

  return (
    <>
      {marquee ? (
        // Une seule ligne qui défile (comme les logos) ; arrêt au survol ou au doigt ;
        // immobile et défilable à la main si l'utilisateur a demandé moins d'animations.
        <div className="group/m relative overflow-x-auto motion-safe:overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_5%,#000_95%,transparent)]">
          <ul
            className="flex w-max gap-3 px-3 motion-safe:animate-marquee group-hover/m:[animation-play-state:paused] group-active/m:[animation-play-state:paused]"
            style={{ ["--marquee-duration" as string]: `${Math.max(40, items.length * 4.5)}s` }}
          >
            {/* Liste doublée pour une boucle continue ; la copie est masquée aux lecteurs d'écran. */}
            {[...items, ...items].map((p, i) => {
              const copy = i >= items.length;
              return (
                <li key={`${p.id}-${i}`} aria-hidden={copy || undefined} className={`${copy ? "motion-reduce:hidden " : ""}w-[150px] flex-shrink-0 sm:w-[180px]`}>
                  {card(p, copy)}
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <ul className={compact ? "grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6" : "grid grid-cols-3 gap-3"}>
          {items.map((p) => (
            <li key={p.id}>{card(p, false)}</li>
          ))}
        </ul>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={open.caption}
          className="fixed inset-0 z-[90] flex flex-col bg-noir/95 p-3 sm:p-6"
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(null)}
        >
          <div className="flex justify-end">
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(null)}
              className="flex h-12 w-12 items-center justify-center rounded-full text-white hover:bg-white/10"
              aria-label={t("close")}
            >
              <X className="h-7 w-7" />
            </button>
          </div>
          <div className="relative flex-1" onMouseDown={(e) => e.target === e.currentTarget && setOpen(null)}>
            <Image src={open.image} alt={open.caption} fill sizes="100vw" className="object-contain" />
          </div>
          <p className="mt-3 text-center text-sm text-[#D4D4DA]">{open.caption}</p>
        </div>
      )}
    </>
  );
}
