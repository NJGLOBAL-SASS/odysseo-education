"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MailWarning } from "lucide-react";

import { useRouter } from "@/i18n/navigation";
import { useDashboardCounts } from "./dashboard-counts";

/** ODY-56 · Bloc 5 · Remet le dossier en « non lu » pour ce membre puis revient à la liste. */
export function MarkUnreadButton({ candidateId }: { candidateId: string }) {
  const t = useTranslations("dashboard.candidate");
  const router = useRouter();
  const { refresh } = useDashboardCounts();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="btn-sm-ghost"
      onClick={async () => {
        setBusy(true);
        const res = await fetch(`/api/candidatures/${encodeURIComponent(candidateId)}/lu`, { method: "DELETE" }).catch(() => null);
        setBusy(false);
        if (res?.ok) {
          refresh();
          router.push("/dashboard/candidatures");
        }
      }}
    >
      <MailWarning className="h-4 w-4" /> {t("markUnread")}
    </button>
  );
}
