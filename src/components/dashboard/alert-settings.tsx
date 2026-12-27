"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

/** ODY-56 · Blocs 2 et 4 · Références qui se suivent et destinataires des alertes « Nouveau dossier ». */
export function AlertSettings({
  nextNumber,
  prefix,
  emails,
  members,
  pushUserIds,
}: {
  nextNumber: number | null;
  prefix: string;
  emails: string[];
  members: { id: string; label: string }[];
  pushUserIds: string[];
}) {
  const t = useTranslations("dashboard.settings.alerts");
  const [start, setStart] = useState(String(nextNumber ?? 1));
  const [mails, setMails] = useState(emails.join("\n"));
  const [push, setPush] = useState(new Set(pushUserIds));
  const [state, setState] = useState<"idle" | "saving" | "ok" | "error">("idle");

  async function save(body: Record<string, unknown>) {
    setState("saving");
    const res = await fetch("/api/parametres/alertes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    setState(res?.ok ? "ok" : "error");
  }

  const list = mails.split(/[\s,;]+/).map((m) => m.trim()).filter(Boolean);
  const n = Number(start);
  return (
    <div className="space-y-5">
      {nextNumber != null && (
      <div>
        <p className="text-sm font-semibold">{t("next")}</p>
        <p className="mb-2 text-xs text-gris">
          {t.rich("nextHint", {
            code: `${prefix}-${String(Number.isInteger(n) && n > 0 ? n : 0).padStart(3, "0")}`,
            b: (chunks) => <b className="font-mono">{chunks}</b>,
          })}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input type="number" min={1} value={start} onChange={(e) => setStart(e.target.value)} className="field-input w-32" />
          <button type="button" className="btn-sm-dark" disabled={!Number.isInteger(n) || n < 1 || state === "saving"} onClick={() => save({ codeStart: n })}>
            {t("save")}
          </button>
        </div>
      </div>
      )}
      <div>
        <p className="text-sm font-semibold">{t("emails")}</p>
        <p className="mb-2 text-xs text-gris">{t("emailsHint")}</p>
        <textarea rows={3} value={mails} onChange={(e) => setMails(e.target.value)} className="field-input font-mono text-sm" />
      </div>
      <div>
        <p className="text-sm font-semibold">{t("push")}</p>
        <div className="mt-1 space-y-1">
          {members.map((m) => (
            <label key={m.id} className="flex min-h-[36px] items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={push.has(m.id)}
                onChange={(e) => {
                  const next = new Set(push);
                  if (e.target.checked) next.add(m.id);
                  else next.delete(m.id);
                  setPush(next);
                }}
              />
              {m.label}
            </label>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className="btn-sm-dark" disabled={state === "saving"} onClick={() => save({ alertEmails: list, pushUserIds: [...push] })}>
          {t("saveRecipients")}
        </button>
        {state === "ok" && <span className="text-sm text-ok">{t("saved")}</span>}
        {state === "error" && <span className="text-sm text-erreur">{t("failed")}</span>}
      </div>
    </div>
  );
}
