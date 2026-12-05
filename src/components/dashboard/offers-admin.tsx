"use client";

import { useMemo, useState } from "react";
import { AlarmClock, Search } from "lucide-react";

/** Une offre de la base, telle que l'équipe la voit (nom réel compris : page protégée). */
export interface AdminOffer {
  id: number;
  ref: string;
  program: string;
  cycle: string;
  language: string | null;
  university: string;
  masked: string;
  city: string;
  province: string;
  totalFcfa: number | null;
  free: boolean;
  deadline: string | null;
  daysLeft: number | null;
  isActive: boolean;
  eligible: boolean;
  inactiveReason: string | null;
  note: string;
}

type Status = "open" | "inactive" | "closed";
const statusOf = (o: AdminOffer): Status => (!o.isActive || !o.eligible ? "inactive" : o.daysLeft != null && o.daysLeft < 0 ? "closed" : "open");

const TEXTS = {
  fr: {
    title: "Offres",
    intro: "Catalogue importé dans la base. Une offre fermée ou désactivée disparaît du site et de l'analyse.",
    unavailable: "Les offres ne peuvent pas être lues (base indisponible ou import pas encore fait).",
    open: "Ouvertes",
    closingSoon: "Ferment dans 7 jours",
    inactive: "Désactivées",
    closed: "Date limite passée",
    search: "Rechercher (programme, université, ville, référence)",
    allCycles: "Tous les cycles",
    allStatus: "Tous les statuts",
    cycles: { langue: "Langue", preparatoire: "Préparatoire", bachelor: "Licence", master: "Master", phd: "Doctorat", mbbs: "Médecine", court: "Court" } as Record<string, string>,
    deadline: "Date limite",
    days: (n: number) => (n < 0 ? "fermée" : n === 0 ? "aujourd'hui" : `J-${n}`),
    cost: "Coût annuel",
    free: "Scolarité offerte",
    note: "Note interne",
    save: "Enregistrer",
    saved: "Enregistré",
    activate: "Activer",
    deactivate: "Désactiver",
    error: "Échec, réessayez.",
    count: (n: number) => `${n} offre${n > 1 ? "s" : ""}`,
  },
  en: {
    title: "Offers",
    intro: "Catalogue imported into the database. A closed or deactivated offer disappears from the website and the assessment.",
    unavailable: "Offers cannot be read (database unavailable or import not done yet).",
    open: "Open",
    closingSoon: "Close within 7 days",
    inactive: "Deactivated",
    closed: "Deadline passed",
    search: "Search (programme, university, city, reference)",
    allCycles: "All levels",
    allStatus: "All statuses",
    cycles: { langue: "Language", preparatoire: "Foundation", bachelor: "Bachelor", master: "Master", phd: "PhD", mbbs: "Medicine", court: "Short" } as Record<string, string>,
    deadline: "Deadline",
    days: (n: number) => (n < 0 ? "closed" : n === 0 ? "today" : `D-${n}`),
    cost: "Yearly cost",
    free: "Free tuition",
    note: "Internal note",
    save: "Save",
    saved: "Saved",
    activate: "Activate",
    deactivate: "Deactivate",
    error: "Failed, try again.",
    count: (n: number) => `${n} offer${n > 1 ? "s" : ""}`,
  },
};

const fcfa = (n: number) => `${n.toLocaleString("fr-FR").replace(/[  ]/g, " ")} FCFA`;

export function OffersAdmin({ offers: initial, locale, unavailable }: { offers: AdminOffer[]; locale: "fr" | "en"; unavailable: boolean }) {
  const t = TEXTS[locale];
  const [offers, setOffers] = useState(initial);
  const [q, setQ] = useState("");
  const [cycle, setCycle] = useState("");
  const [status, setStatus] = useState<Status | "soon" | "">("");

  const cycles = [...new Set(offers.map((o) => o.cycle))];
  const openOffers = offers.filter((o) => statusOf(o) === "open");
  const soon = openOffers.filter((o) => o.daysLeft != null && o.daysLeft <= 7);

  const visible = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return offers.filter((o) => {
      const s = statusOf(o);
      if (status === "soon" ? !(s === "open" && o.daysLeft != null && o.daysLeft <= 7) : status && s !== status) return false;
      if (cycle && o.cycle !== cycle) return false;
      const hay = `${o.ref} ${o.program} ${o.university} ${o.masked} ${o.city} ${o.province}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [offers, q, cycle, status]);

  async function patch(id: number, body: { isActive?: boolean; internalNote?: string | null }) {
    const res = await fetch(`/api/offres/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(String(res.status));
    const { offer } = (await res.json()) as { offer: { isActive: boolean; inactiveReason: string | null; internalNote: string | null } };
    setOffers((list) => list.map((o) => (o.id === id ? { ...o, isActive: offer.isActive, inactiveReason: offer.inactiveReason, note: offer.internalNote ?? "" } : o)));
  }

  if (unavailable) {
    return (
      <div className="space-y-4">
        <h1 className="page-title">{t.title}</h1>
        <p className="card p-6 text-gris">{t.unavailable}</p>
      </div>
    );
  }

  const stat = (label: string, value: number, key: Status | "soon", highlight = false) => (
    <button
      type="button"
      onClick={() => setStatus(status === key ? "" : key)}
      aria-pressed={status === key}
      className={`card p-4 text-left ${status === key ? "ring-2 ring-rouge" : ""}`}
    >
      <p className={`text-2xl font-extrabold tabular-nums ${highlight && value > 0 ? "text-rouge" : ""}`}>{value}</p>
      <p className="flex items-center gap-1.5 text-[13px] font-semibold text-gris">
        {key === "soon" && <AlarmClock className="h-3.5 w-3.5" aria-hidden="true" />} {label}
      </p>
    </button>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">{t.title}</h1>
        <p className="mt-1 text-sm text-gris">{t.intro}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stat(t.open, openOffers.length, "open")}
        {stat(t.closingSoon, soon.length, "soon", true)}
        {stat(t.inactive, offers.filter((o) => statusOf(o) === "inactive").length, "inactive")}
        {stat(t.closed, offers.filter((o) => statusOf(o) === "closed").length, "closed")}
      </div>

      <div className="card grid gap-3 p-4 sm:grid-cols-[1fr_200px_200px]">
        <label className="relative block">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gris" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} className="field-input !pl-9" />
        </label>
        <select value={cycle} onChange={(e) => setCycle(e.target.value)} className="field-input" aria-label={t.allCycles}>
          <option value="">{t.allCycles}</option>
          {cycles.map((c) => (
            <option key={c} value={c}>
              {t.cycles[c] ?? c}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as Status | "soon" | "")} className="field-input" aria-label={t.allStatus}>
          <option value="">{t.allStatus}</option>
          <option value="open">{t.open}</option>
          <option value="soon">{t.closingSoon}</option>
          <option value="inactive">{t.inactive}</option>
          <option value="closed">{t.closed}</option>
        </select>
      </div>

      <p className="text-sm font-bold">{t.count(visible.length)}</p>
      <ul className="space-y-3">
        {visible.map((o) => (
          <OfferRow key={o.id} offer={o} t={t} onPatch={(body) => patch(o.id, body)} />
        ))}
      </ul>
    </div>
  );
}

function OfferRow({ offer: o, t, onPatch }: { offer: AdminOffer; t: (typeof TEXTS)["fr"]; onPatch: (b: { isActive?: boolean; internalNote?: string | null }) => Promise<void> }) {
  const [note, setNote] = useState(o.note);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const s = statusOf(o);

  async function run(body: { isActive?: boolean; internalNote?: string | null }, ok?: string) {
    setBusy(true);
    setMsg("");
    try {
      await onPatch(body);
      if (ok) setMsg(ok);
    } catch {
      setMsg(t.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={`card p-4 ${s !== "open" ? "opacity-70" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-gris">
            {o.ref} · {t.cycles[o.cycle] ?? o.cycle}
            {o.language ? ` · ${o.language}` : ""}
          </p>
          <p className="font-extrabold">{o.program}</p>
          <p className="text-sm">
            {o.university} <span className="text-gris">({o.masked}) · {o.city}{o.province ? `, ${o.province}` : ""}</span>
          </p>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
            {o.deadline && (
              <span className={o.daysLeft != null && o.daysLeft >= 0 && o.daysLeft <= 7 ? "font-bold text-rouge" : ""}>
                {t.deadline} : {o.deadline} ({t.days(o.daysLeft ?? 0)})
              </span>
            )}
            {o.totalFcfa != null && (
              <span>
                {t.cost} : {fcfa(o.totalFcfa)}
              </span>
            )}
            {o.free && <span className="font-bold text-ok">{t.free}</span>}
            {o.inactiveReason && <span className="text-gris">« {o.inactiveReason} »</span>}
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => run({ isActive: !o.isActive })}
          className={o.isActive ? "btn-sm-ghost" : "btn-sm-dark"}
        >
          {o.isActive ? t.deactivate : t.activate}
        </button>
      </div>
      <form
        className="mt-3 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          run({ internalNote: note.trim() || null }, t.saved);
        }}
      >
        <label className="flex-1">
          <span className="sr-only">{t.note}</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.note} maxLength={1000} className="field-input" />
        </label>
        <button type="submit" disabled={busy || note === o.note} className="btn-sm-dark">
          {t.save}
        </button>
      </form>
      {msg && <p className="mt-1 text-[13px] text-gris" aria-live="polite">{msg}</p>}
    </li>
  );
}
