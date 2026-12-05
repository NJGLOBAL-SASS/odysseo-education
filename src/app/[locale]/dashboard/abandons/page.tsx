import { getTranslations } from "next-intl/server";
import { MessageCircle } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { brand } from "@/brand";
import { SITE_URL } from "@/lib/seo";
import { waLink } from "@/lib/band-messages";
import { firstNameOf } from "@/lib/tracking-stages";

export const dynamic = "force-dynamic";

const ABANDON_AFTER_MS = 24 * 3_600_000;

/**
 * ODY-55 §4.16 : formulaires commencés (WhatsApp connu) et non envoyés depuis 24 h, avec un
 * message WhatsApp de relance pré-rempli et le lien pour reprendre là où le candidat s'est arrêté.
 */
export default async function AbandonsPage({ params }: { params: { locale: string } }) {
  const t = await getTranslations("dashboard.abandons");
  const L = params.locale === "en" ? "en" : "fr";
  const drafts = await prisma.intakeDraft
    .findMany({
      where: { candidateId: null, updatedAt: { lt: new Date(Date.now() - ABANDON_AFTER_MS) } },
      orderBy: { updatedAt: "desc" },
      take: 200,
    })
    .catch((err) => {
      console.error("[abandons] lecture impossible :", err);
      return [];
    });
  const date = new Intl.DateTimeFormat(L, { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Douala" });

  return (
    <div>
      <h1 className="page-title">{t("title")}</h1>
      <p className="mb-5 text-sm text-gris">{t("intro")}</p>
      {drafts.length === 0 ? (
        <p className="card p-6 text-center text-gris">{t("empty")}</p>
      ) : (
        <ul className="space-y-3">
          {drafts.map((d) => {
            const resume = `${SITE_URL}/${d.locale}/postuler?reprise=${d.id}`;
            const name = firstNameOf(d.fullName ?? "");
            const text =
              d.locale === "en"
                ? `Hello ${name}, you started your free analysis request with ${brand.name} but did not finish it. You can pick up where you left off here: ${resume}`
                : `Bonjour ${name}, vous avez commencé votre demande d'analyse gratuite chez ${brand.name} sans la terminer. Vous pouvez reprendre là où vous vous êtes arrêté(e) ici : ${resume}`;
            return (
              <li key={d.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-semibold">{d.fullName || "—"}</p>
                  <p className="text-sm text-gris">
                    <span className="tabular-nums">{d.whatsapp}</span> · {t("step", { step: d.step })} · {t("lastActivity", { date: date.format(d.updatedAt) })}
                  </p>
                </div>
                <a href={waLink(d.whatsapp, text)} target="_blank" rel="noreferrer" className="btn-sm-dark">
                  <MessageCircle className="h-4 w-4" /> {t("remind")}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
