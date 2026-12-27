"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";

import { Spinner } from "@/components/ui/spinner";
import { BIZ_STATUSES, BIZ_STATUS_LABEL, type BizStatus } from "@/lib/business/options";

/** Demande Business : statut, notes internes, et lien WhatsApp (jamais d'envoi automatique). */
export function BusinessRequestActions({ id, status, notes, waHref }: { id: string; status: string; notes: string; waHref: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [text, setText] = useState(notes);
  const [busy, setBusy] = useState<"status" | "notes" | null>(null);
  const [error, setError] = useState("");

  async function save(body: { status?: BizStatus; notes?: string }, kind: "status" | "notes") {
    setBusy(kind);
    setError("");
    const res = await fetch(`/api/business/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    setBusy(null);
    if (!res?.ok) {
      setError("Enregistrement impossible. Réessayez.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-primary !min-h-[40px] !px-4 text-sm">
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">Statut</span>
          <select
            value={value}
            disabled={busy !== null}
            onChange={(e) => {
              setValue(e.target.value);
              save({ status: e.target.value as BizStatus }, "status");
            }}
            className="field-input !min-h-[40px] !py-1.5 text-sm"
          >
            {BIZ_STATUSES.map((s) => (
              <option key={s} value={s}>
                {BIZ_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
          {busy === "status" && <Spinner />}
        </label>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gris">Notes internes</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={5000}
          className="field-input min-h-[64px] w-full text-sm"
          placeholder="Ex. consultation fixée au 12/12, intéressée par le Premium"
        />
        {text !== notes && (
          <button type="button" onClick={() => save({ notes: text }, "notes")} disabled={busy !== null} className="btn-ghost mt-1.5 !min-h-[36px] !px-3 text-sm">
            {busy === "notes" && <Spinner />} Enregistrer la note
          </button>
        )}
      </div>
      {error && <p className="text-sm font-semibold text-erreur">{error}</p>}
    </div>
  );
}
