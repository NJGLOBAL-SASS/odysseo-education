import Image from "next/image";
import { ArrowDown, ArrowRight, Check, ChevronDown, MessageCircle, Music2, ShieldAlert, X } from "lucide-react";

import { brand } from "@/brand";
import { BUSINESS } from "@/brand/audy/business";
import { BUSINESS_TEXTS as T } from "@/brand/audy/business-texts";
import { AUDREY_PHOTOS } from "@/brand/audy/team";
import { Link } from "@/i18n/navigation";
import { travelMonths } from "@/lib/business/options";
import { eur, fcfa, fcfaEquivalents, usd, usdToFcfa } from "@/lib/business/pricing";
import { Eyebrow } from "@/components/audy/sections";
import { audyWhatsappLink } from "@/components/audy/wa";
import { ChooseButton } from "./choose";
import { BusinessForm } from "./form";
import { OnSiteSimulator } from "./simulator";
import { VisaCountry } from "./visa-country";

const B = BUSINESS;
const O = T.offers;

/** Prix en FCFA suivi de son équivalent (« environ 76 € »). */
function Price({ amount, big = false }: { amount: number; big?: boolean }) {
  return (
    <p className="mt-3">
      <span className={`${big ? "text-[2rem]" : "text-[1.7rem]"} font-extrabold leading-none tabular-nums text-rouge`}>{fcfa(amount)}</span>
      <span className="mt-1 block text-sm text-gris">{fcfaEquivalents(amount)}</span>
    </p>
  );
}

function Card({ children, highlight = false, className = "" }: { children: React.ReactNode; highlight?: boolean; className?: string }) {
  return (
    <li className={`reveal relative flex flex-col rounded-brand bg-carte p-5 sm:p-6 ${highlight ? "border-2 border-rouge" : "border border-bord"} ${className}`}>
      {children}
    </li>
  );
}

function Choose({ formula, primary = false }: { formula: Parameters<typeof ChooseButton>[0]["formula"]; primary?: boolean }) {
  return (
    <div className="mt-auto pt-5">
      <ChooseButton formula={formula} className={`${primary ? "btn-primary" : "btn-ghost"} w-full`}>
        {O.choose} <ArrowRight className="h-4 w-4" />
      </ChooseButton>
    </div>
  );
}

/** Page /business d'Audy : formules, visa d'affaires, preuves réelles, infos pratiques, FAQ, demande. */
export function AudyBusinessPage() {
  const wa = audyWhatsappLink(T.hero.waText);
  const p = AUDREY_PHOTOS.business;
  const faq = T.faq.items({ deductionDays: B.consultation.premiumDeductionDays, visaPrice: fcfa(B.visa.fcfa), franceShipping: B.franceShippingNote });

  return (
    <>
      {/* 1. En-tête */}
      <section className="relative isolate overflow-hidden bg-noir text-white">
        <div className="relative aspect-[16/9] w-full md:absolute md:inset-0 md:-z-10 md:aspect-auto">
          <Image src={p.src} alt="" fill priority sizes="100vw" className="object-cover object-[75%_center]" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-noir via-noir/80 to-transparent md:block" />
        </div>
        <div className="wrap-site pb-12 pt-8 md:flex md:min-h-[540px] md:items-center md:py-20">
          <div className="reveal max-w-xl">
            <Eyebrow light>{T.hero.eyebrow}</Eyebrow>
            <h1 className="mt-4 text-[2.3rem] leading-[1.08] sm:text-6xl">{T.hero.title}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-white/85">{T.hero.subtitle}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a href="#demande" className="btn-primary sm:!w-auto sm:px-7" data-track-location="business-hero">
                {T.hero.cta} <ArrowDown className="h-5 w-5" />
              </a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn border border-white/50 text-white hover:bg-white/10" data-track-location="business-hero-wa">
                <MessageCircle className="h-5 w-5" /> {T.hero.whatsapp}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Pour qui */}
      <section className="bg-fond py-12 sm:py-16">
        <div className="wrap-site reveal max-w-3xl">
          <Eyebrow>{T.forWho.eyebrow}</Eyebrow>
          <h2 className="mt-3 text-3xl sm:text-4xl">{T.forWho.title}</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-gris">{T.forWho.text}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {T.forWho.tags.map((tag) => (
              <li key={tag} className="rounded-full border border-or/70 bg-carte px-3.5 py-1.5 text-sm font-semibold">
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Formules */}
      <section id="formules" className="scroll-mt-20 bg-carte py-14 sm:py-20">
        <div className="wrap-site">
          <div className="reveal">
            <Eyebrow>{O.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{O.title}</h2>
          </div>

          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <h3 className="text-2xl">{O.consultation.name}</h3>
              <Price amount={B.consultation.fcfa} />
              <p className="mt-4 text-[15px] leading-relaxed">{O.consultation.text(B.consultation.minutes)}</p>
              <p className="mt-3 text-sm font-semibold text-rouge">{O.consultation.note(B.consultation.premiumDeductionDays)}</p>
              <Choose formula="consultation" />
            </Card>

            <Card highlight>
              <span className="absolute -top-3 left-5 rounded-full bg-rouge px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">{O.best}</span>
              <h3 className="text-2xl">{O.premium.name}</h3>
              <Price amount={B.premium.fcfa} big />
              <ul className="mt-4 space-y-2 text-[15px]">
                {O.premium.points(B.premium.suppliersMin, B.premium.suppliersMax, B.premium.followUpDaysPerWeek).map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" strokeWidth={3} /> {pt}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-gris">{O.premium.note}</p>
              {B.premiumSectorsNote && <p className="mt-1 text-sm text-gris">{B.premiumSectorsNote}</p>}
              <Choose formula="premium" primary />
            </Card>

            <Card>
              <h3 className="text-2xl">{O.productSearch.name}</h3>
              <Price amount={B.productSearch.fcfa} />
              <p className="mt-4 text-[15px] leading-relaxed">{O.productSearch.text(B.productSearch.maxProducts)}</p>
              <p className="mt-3 text-sm text-gris">{O.productSearch.note}</p>
              <Choose formula="product_search" />
            </Card>

            {/* Accompagnement sur place : tableau + simulateur, sur toute la largeur. */}
            <Card className="md:col-span-2 lg:col-span-3">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
                <div className="min-w-0">
                  <h3 className="text-2xl">{O.onSite.name}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed">{O.onSite.text}</p>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[300px] border-collapse text-left text-[15px]">
                      <thead>
                        <tr className="border-b-2 border-or">
                          <th className="py-2 pr-3 font-semibold">{O.onSite.colDuration}</th>
                          <th className="py-2 pr-3 font-semibold">{O.onSite.colAllIn}</th>
                          <th className="py-2 font-semibold">{O.onSite.colExpenses}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {B.onSite.tiers.map((tier) => (
                          <tr key={tier.from} className="border-b border-bord">
                            <td className="py-2.5 pr-3">{O.onSite.days(tier.from, tier.to)}</td>
                            <td className="py-2.5 pr-3 font-bold tabular-nums">
                              {usd(tier.allIn)} <span className="font-normal text-gris">{O.perDay}</span>
                              {usdToFcfa(tier.allIn) && <span className="block text-xs font-normal text-gris">{usdToFcfa(tier.allIn)}</span>}
                            </td>
                            <td className="py-2.5 font-bold tabular-nums">
                              {usd(tier.expenses)} <span className="font-normal text-gris">{O.perDay}</span>
                              {usdToFcfa(tier.expenses) && <span className="block text-xs font-normal text-gris">{usdToFcfa(tier.expenses)}</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <ul className="mt-4 space-y-1.5 text-sm">
                    <li><strong>{O.onSite.colAllIn} :</strong> {O.onSite.allIn}</li>
                    <li><strong>{O.onSite.colExpenses} :</strong> {O.onSite.expenses}</li>
                  </ul>
                  <ul className="mt-3 space-y-1 text-sm text-gris">
                    {O.onSite.conditions(B.onSite.minDays, B.onSite.depositPercent, B.onSite.maxDays).map((c) => (
                      <li key={c}>· {c}</li>
                    ))}
                  </ul>
                </div>
                <div className="min-w-0">
                  <OnSiteSimulator />
                </div>
              </div>
              <Choose formula="on_site" primary />
            </Card>

            <Card>
              <h3 className="text-2xl">{O.turnkey.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{O.turnkey.text}</p>
              <ul className="mt-4 divide-y divide-bord border-y border-bord text-[15px]">
                {O.turnkey.tiers.map((tier) => (
                  <li key={tier} className="py-2 font-semibold">{tier}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm">{O.turnkey.min(fcfa(B.turnkey.minFeeFcfa))}</p>
              <p className="mt-2 text-sm text-gris">{O.turnkey.included}</p>
              <p className="text-sm font-semibold">{O.turnkey.excluded}</p>
              <Choose formula="turnkey" />
            </Card>

            <Card>
              <h3 className="text-2xl">{O.visaCard.name}</h3>
              <p className="mt-3">
                <span className="text-[1.7rem] font-extrabold leading-none tabular-nums text-rouge">{fcfa(B.visa.fcfa)}</span>
                <span className="mt-1 block text-sm text-gris">
                  ou {eur(B.visa.eur)} {T.visa.priceEurNote}
                </span>
              </p>
              <p className="mt-4 text-[15px] leading-relaxed">{O.visaCard.text}</p>
              <p className="mt-3 text-sm font-semibold text-rouge">{O.visaCard.note}</p>
              <a href="#visa" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-rouge">
                {O.visaCard.more} <ArrowDown className="h-4 w-4" />
              </a>
              <Choose formula="visa" />
            </Card>
          </ul>
        </div>
      </section>

      {/* 3 bis. Visa d'affaires */}
      <section id="visa" className="scroll-mt-20 bg-fond py-14 sm:py-20">
        <div className="wrap-site grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="reveal min-w-0">
            <Eyebrow>{T.visa.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{T.visa.title}</h2>
            <p className="mt-3 text-[17px] leading-relaxed text-gris">{T.visa.forWho}</p>
            <p className="mt-5">
              <span className="text-[2rem] font-extrabold tabular-nums text-rouge">{fcfa(B.visa.fcfa)}</span>
              <span className="block text-[15px] text-gris">
                ou <strong className="text-texte">{eur(B.visa.eur)}</strong> {T.visa.priceEurNote}
              </span>
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-brand border border-bord bg-carte p-4">
                <p className="font-semibold">{T.visa.includedTitle}</p>
                <ul className="mt-2 space-y-2 text-[15px]">
                  {T.visa.included.map((i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-ok" strokeWidth={3} /> {i}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-brand border-2 border-rouge bg-rouge-50 p-4">
                <p className="font-semibold text-rouge">{T.visa.excludedTitle}</p>
                <ul className="mt-2 space-y-2 text-[15px]">
                  {T.visa.excluded.map((i, n) => (
                    <li key={i} className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" strokeWidth={3} /> {n === 0 ? <strong>{i}</strong> : i}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-5 font-semibold">{T.visa.documentsTitle}</p>
            <p className="mt-1 text-[15px] text-gris">{T.visa.documents}</p>
            {B.visa.paymentTerms && <p className="mt-3 text-[15px]">{B.visa.paymentTerms}</p>}
            {B.visa.refusalPolicy && <p className="mt-2 text-[15px]">{B.visa.refusalPolicy}</p>}

            <p className="mt-5 flex items-start gap-2 rounded-brand border border-or bg-carte p-3.5 text-[15px] font-semibold">
              <ShieldAlert className="mt-0.5 h-5 w-5 flex-shrink-0 text-rouge" /> {T.visa.disclaimer}
            </p>
          </div>
          <div className="reveal min-w-0 self-start rounded-brand border border-bord bg-carte p-5 sm:p-6">
            <VisaCountry />
          </div>
        </div>
      </section>

      {/* 4. Comment ça marche */}
      <section className="bg-carte py-14 sm:py-20">
        <div className="wrap-site">
          <div className="reveal">
            <Eyebrow>{T.how.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{T.how.title}</h2>
          </div>
          <ol className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {T.how.steps.map((s, i) => (
              <li key={s.title} className="reveal border-t border-or pt-5">
                <span className="font-heading text-3xl text-rouge">{i + 1}</span>
                <h3 className="mt-2 text-xl">{s.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-gris">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Exemples terrain (preuves réelles uniquement) */}
      <section className="bg-fond py-14 sm:py-20">
        <div className="wrap-site">
          <div className="reveal">
            <Eyebrow>{T.proofs.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{T.proofs.title}</h2>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {T.proofs.items.map((item) => {
              const media = B.proofMedia[item.key];
              return (
                <li key={item.key} className="reveal overflow-hidden rounded-brand border border-bord bg-carte">
                  {media && (
                    <div className="relative aspect-[4/3]">
                      <Image src={media} alt={item.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="text-xl">{item.title}</h3>
                    <ul className="mt-2 space-y-1 text-[15px]">
                      {item.lines.map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-gris">{T.proofs.note}</p>

          {B.testimonials.length > 0 && (
            <div className="mt-10">
              <h3 className="text-2xl">{T.proofs.testimonialsTitle}</h3>
              <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {B.testimonials.map((r) => (
                  <li key={r.name} className="rounded-brand border border-bord bg-carte p-5">
                    <p className="text-[15px] leading-relaxed">« {r.text} »</p>
                    <p className="mt-2 text-sm font-semibold">
                      {r.name} · {r.country}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {brand.contacts.tiktok && (
            <div className="reveal mt-10 flex flex-col gap-4 rounded-brand bg-noir p-6 text-white sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-heading text-2xl">{T.proofs.tiktokTitle}</p>
                <p className="mt-1 text-[15px] text-white/80">{T.proofs.tiktokText}</p>
              </div>
              <a href={brand.contacts.tiktok} target="_blank" rel="noopener noreferrer" className="btn flex-shrink-0 bg-white text-rouge hover:bg-fond" data-track-location="business-tiktok">
                <Music2 className="h-5 w-5" /> {T.proofs.tiktokCta} {brand.contacts.tiktokHandle}
              </a>
            </div>
          )}
        </div>
      </section>

      {/* 6. Infos pratiques */}
      <section className="bg-carte py-14 sm:py-20">
        <div className="wrap-site">
          <div className="reveal">
            <Eyebrow>{T.practical.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{T.practical.title}</h2>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {T.practical.items.map((it) => (
              <li key={it.title} className="reveal border-t border-or pt-5">
                <h3 className="text-xl">{it.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-gris">{it.text}</p>
              </li>
            ))}
            <li className="reveal border-t border-or pt-5">
              <h3 className="text-xl">{T.practical.paymentTitle}</h3>
              <ul className="mt-1.5 space-y-1 text-[15px] leading-relaxed text-gris">
                {T.practical.payment(B.europePayment).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </li>
          </ul>
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="bg-fond py-14 sm:py-20">
        <div className="wrap-site grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="reveal">
            <Eyebrow>{T.faq.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{T.faq.title}</h2>
          </div>
          <div className="reveal min-w-0 divide-y divide-bord border-y border-bord">
            {faq.map((q) => (
              <details key={q.q} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold text-texte">
                  {q.q}
                  <ChevronDown className="h-5 w-5 flex-shrink-0 text-rouge transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-[15px] leading-relaxed text-gris">{q.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Formulaire de demande */}
      <section id="demande" className="scroll-mt-20 bg-rouge-50 py-14 sm:py-20">
        <div className="wrap-site max-w-2xl">
          <div className="text-center">
            <Eyebrow>{T.form.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{T.form.title}</h2>
            <p className="mt-2 text-[15px] text-gris">{T.form.intro}</p>
          </div>
          <div className="form-audy mt-6">
            <BusinessForm months={travelMonths()} />
          </div>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-4 w-full bg-carte" data-track-location="business-fin-wa">
            <MessageCircle className="h-5 w-5" /> {T.hero.whatsapp}
          </a>
        </div>
      </section>

      {/* Seul lien croisé autorisé vers le parcours Étudiant. */}
      <section className="bg-fond py-8">
        <p className="wrap-site text-center text-sm text-gris">
          {T.crossLink.text}{" "}
          <Link href="/etudes" className="font-semibold text-rouge underline underline-offset-2">
            {T.crossLink.cta}
          </Link>
        </p>
      </section>
    </>
  );
}
