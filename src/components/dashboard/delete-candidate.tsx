"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import { useRouter } from "@/i18n/navigation";

const ERRORS: Record<string, string> = {
  codeMismatch: "Le code tapé ne correspond pas à ce dossier.",
  hasPayments: "Ce dossier a un paiement confirmé : il ne peut pas être supprimé. Clôturez-le plutôt (étape « Dossier clôturé »).",
  forbidden: "Seul un administrateur peut supprimer un profil.",
};

/** Zone « Supprimer ce profil » de la fiche (administrateurs) : il faut retaper le code du dossier. */
export function DeleteCandidate({ candidateId, code }: { candidateId: string; code: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ok = typed.trim().toUpperCase() === code.toUpperCase();

  async function remove() {
    if (!ok || busy) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/candidatures/${candidateId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmCode: typed.trim() }),
    }).catch(() => null);
    if (res?.ok) {
      router.replace("/dashboard/candidatures");
      router.refresh();
      return;
    }
    const err = ((await res?.json().catch(() => null)) as { error?: string } | null)?.error ?? "";
    setError(ERRORS[err] ?? "La suppression a échoué. Réessayez.");
    setBusy(false);
  }

  return (
    <section className="card border-erreur/40 p-5">
      <h2 className="section-title mb-1 text-erreur">Supprimer ce profil</h2>
      <p className="text-xs text-gris">
        Suppression définitive : fiche, rapports, relances, messages, documents et fichiers. À réserver aux doublons, aux tests et aux demandes de suppression.
      </p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="btn-sm mt-3 border border-erreur text-erreur hover:bg-erreur-fond">
          <Trash2 className="h-4 w-4" /> Supprimer le profil…
        </button>
      ) : (
        <div className="mt-3 space-y-2">
          <label className="block text-sm font-semibold" htmlFor="delete-code">
            Tapez le code du dossier <span className="font-mono">{code}</span> pour confirmer
          </label>
          <input
            id="delete-code"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            className="w-full rounded-[10px] border border-bord px-3 py-2 font-mono text-[16px]"
            placeholder={code}
          />
          {error && (
            <p className="rounded-[10px] bg-erreur-fond px-3 py-2 text-sm font-semibold text-erreur" role="alert">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!ok || busy} onClick={remove} className="btn-sm bg-erreur text-white disabled:opacity-40">
              <Trash2 className="h-4 w-4" /> {busy ? "Suppression…" : "Supprimer définitivement"}
            </button>
            <button type="button" onClick={() => { setOpen(false); setTyped(""); setError(""); }} className="btn-sm border border-bord">
              Annuler
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
