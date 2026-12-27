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

/**
 * Statut lisible d'une offre (décision du fondateur, 05/12/2026) :
 * - open   : en ligne sur le site et proposée par l'analyse ;
 * - closed : date limite passée, retirée du site AUTOMATIQUEMENT (aucune action à faire) ;
 * - team   : retirée du site par l'équipe (bouton « Remettre en ligne ») ;
 * - import : écartée dès l'import (camp court, retirée de la source, université non éligible…).
 */
type Status = "open" | "closed" | "team" | "import";
const TEAM_REASON = "désactivée par l'équipe";
const statusOf = (o: AdminOffer): Status =>
  o.daysLeft != null && o.daysLeft < 0 ? "closed" : !o.isActive && o.inactiveReason === TEAM_REASON ? "team" : !o.isActive || !o.eligible ? "import" : "open";
const STATUS_STYLE: Record<Status, string> = {
  open: "bg-ok/15 text-ok",
  closed: "bg-fond text-gris",
  team: "bg-rouge/10 text-rouge-fonce",
  import: "bg-fond text-gris",
};

const TEXTS = {
  fr: {
    title: "Offres",
    intro: "« En ligne » : visible sur le site et proposée par l'analyse. Une offre dont la date limite passe est retirée du site automatiquement : rien à faire. « Retirer du site » sert seulement à masquer vous-même une offre encore ouverte.",
    unavailable: "Les offres ne peuvent pas être lues (base indisponible ou import pas encore fait).",
    open: "En ligne",
    closingSoon: "Ferment dans 7 jours",
    closed: "Date limite passée",
    team: "Retirées par l'équipe",
    import: "Écartées à l'import",
    badge: {
      open: "En ligne sur le site",
      closed: "Date limite passée · retirée du site automatiquement",
      team: "Retirée du site par l'équipe",
      import: "Écartée à l'import",
    } as Record<Status, string>,
    notEligible: "université non éligible (Afrique)",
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
    activate: "Remettre en ligne",
    deactivate: "Retirer du site",
    error: "Échec, réessayez.",
    count: (n: number) => `${n} offre${n > 1 ? "s" : ""}`,
  },
  en: {
    title: "Offers",
    intro: "“Online”: visible on the website and suggested by the assessment. An offer whose deadline passes is removed from the website automatically: nothing to do. “Remove from website” is only for hiding an offer that is still open.",
    unavailable: "Offers cannot be read (database unavailable or import not done yet).",
    open: "Online",
    closingSoon: "Close within 7 days",
    closed: "Deadline passed",
    team: "Removed by the team",
    import: "Excluded at import",
    badge: {
      open: "Online on the website",
      closed: "Deadline passed · removed from the website automatically",
      team: "Removed from the website by the team",
      import: "Excluded at import",
    } as Record<Status, string>,
    notEligible: "university not eligible (Africa)",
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
    activate: "Put back online",
    deactivate: "Remove from website",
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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stat(t.open, openOffers.length, "open")}
        {stat(t.closingSoon, soon.length, "soon", true)}
        {stat(t.closed, offers.filter((o) => statusOf(o) === "closed").length, "closed")}
        {stat(t.team, offers.filter((o) => statusOf(o) === "team").length, "team")}
        {stat(t.import, offers.filter((o) => statusOf(o) === "import").length, "import")}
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
          <option value="closed">{t.closed}</option>
          <option value="team">{t.team}</option>
          <option value="import">{t.import}</option>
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
    <li className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className={`mb-1.5 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-bold ${STATUS_STYLE[s]}`}>
            {t.badge[s]}
            {s === "import" && (o.inactiveReason || !o.eligible) ? ` : ${o.inactiveReason ?? t.notEligible}` : ""}
          </p>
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
          </p>
        </div>
        {(s === "open" || s === "team") && (
          <button type="button" disabled={busy} onClick={() => run({ isActive: s !== "open" })} className={s === "open" ? "btn-sm-ghost" : "btn-sm-dark"}>
            {s === "open" ? t.deactivate : t.activate}
          </button>
        )}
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
