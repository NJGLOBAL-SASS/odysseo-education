import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";

import { firstNameOf } from "@/lib/tracking-stages";
import { formatFcfa } from "@/lib/programs";
import { SITE_URL } from "@/lib/seo";
import { toPortalReport } from "@/lib/admission/server";
import { reportByToken } from "@/lib/report/private-link";
import { ReportOfferCard } from "@/components/portal/report-offer-card";
import { equivSuffix } from "@/brand/price";
import { ensureCatalogue } from "@/lib/matching/catalogue";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: (await getTranslations("portal.report"))("title"), robots: { index: false, follow: false } };
}

/**
 * ODY-55 §7 : rapport d'admissibilité ouvert par lien privé, sans espace étudiant. Le OUI se donne
 * sur WhatsApp ; l'espace étudiant s'ouvre après le OUI, le contrat accepté et le 1er versement.
 */
export default async function PrivateReportPage({ params }: { params: { locale: string; jeton: string } }) {
  await ensureCatalogue();
  setRequestLocale(params.locale);
  const row = await reportByToken(params.jeton).catch(() => null);
  const locale = params.locale === "en" ? "en" : "fr";
  const report = row?.publishedAt ? toPortalReport(row, locale) : null;
  if (!row || !report) notFound();

  const t = await getTranslations("portal.report");
  const tp = await getTranslations("privateReport");
  const waNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const waYes = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(tp("yesMessage", { code: row.candidate.code }))}` : null;
  const waQuestion = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(t("waMessage", { code: row.candidate.code }))}` : null;
  const anyHidden = report.offers.some((o) => !o.university);

  return (
    <div className="wrap-site max-w-[720px] space-y-4 py-8 sm:py-12">
      <div className="card p-5">
        <h1 className="text-2xl font-extrabold">{t("title")}</h1>
        <p className="mt-1 text-[15px]">{t("hello", { name: firstNameOf(row.candidate.fullName) })}</p>
      </div>

      {report.comment && (
        <div className="rounded-brand border-l-[4px] border-rouge bg-white p-5 shadow-card">
          <p className="text-[13px] font-bold uppercase tracking-wide text-gris">{t("advisor")}</p>
          <p className="mt-1 whitespace-pre-line text-[15px]">{report.comment}</p>
        </div>
      )}

      <section aria-labelledby="report-offers" className="space-y-2">
        <h2 id="report-offers" className="px-1 text-lg font-extrabold">
          {t("offersTitle")}
        </h2>
        <ul className="space-y-3">
          {report.offers.map((o) => (
            <li key={o.ref}>
              <ReportOfferCard offer={o} />
            </li>
          ))}
        </ul>
        {anyHidden && <p className="px-1 text-[13px] text-gris">{t("hiddenNote")}</p>}
        <p className="px-1 text-[12px] text-gris">{t("note")}</p>
      </section>

      {report.program && (
        <section className="card p-5" aria-labelledby="report-price">
          <h2 id="report-price" className="text-lg font-extrabold">
            {t("priceTitle", { program: report.program.name })}
          </h2>
          {report.program.surDevis || report.program.price == null ? (
            <p className="mt-1 text-[15px]">{report.program.quoteText}</p>
          ) : (
            <>
              <p className="mt-1 text-[15px]">{t.rich("priceTotal", { amount: formatFcfa(report.program.price, locale), b: (c) => <b>{c}</b> })}</p>
              <ol className="mt-3 divide-y divide-bord rounded-[10px] border border-bord">
                {report.program.payments.map((p, i) => (
                  <li key={i} className="flex items-start justify-between gap-3 px-3 py-2.5 text-[14px]">
                    <span>{t("priceStep", { label: p.label, when: p.when })}</span>
                    <b className="whitespace-nowrap tabular-nums">
                      {formatFcfa(p.amount, locale)} FCFA{equivSuffix(p.amount, locale)}
                    </b>
                  </li>
                ))}
              </ol>
            </>
          )}
          {report.program.slug && (
            <a href={`${SITE_URL}/${locale}/cursus/${report.program.slug}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[13px] font-semibold underline underline-offset-2">
              {t("priceConditions")}
            </a>
          )}
        </section>
      )}

      <div className="card space-y-3 p-5">
        <p className="text-[15px]">{tp("next")}</p>
        {waYes && (
          <a href={waYes} target="_blank" rel="noopener noreferrer" className="btn-dark !min-h-[48px]">
            <MessageCircle className="h-4 w-4" /> {tp("yes")}
          </a>
        )}
        {waQuestion && (
          <a href={waQuestion} target="_blank" rel="noopener noreferrer" className="btn-ghost !min-h-[48px]">
            <MessageCircle className="h-4 w-4" /> {t("question")}
          </a>
        )}
      </div>
    </div>
  );
}
