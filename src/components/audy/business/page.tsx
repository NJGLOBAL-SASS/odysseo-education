import Image from "next/image";
import { ArrowDown, ArrowRight, Check, ChevronDown, MessageCircle, Music2, ShieldAlert, X } from "lucide-react";

import { brand } from "@/brand";
import { BUSINESS, type Tri } from "@/brand/audy/business";
import { BUSINESS_TEXTS as T } from "@/brand/audy/business-texts";
import { QUOTE_TEXTS, type QuoteLocale } from "@/brand/audy/quote-texts";
import { AUDREY_PHOTOS } from "@/brand/audy/team";
import { Link } from "@/i18n/navigation";
import { travelMonths, type Offer } from "@/lib/business/options";
import { money, percent, usd } from "@/lib/business/pricing";
import { Eyebrow } from "@/components/audy/sections";
import { FieldSection } from "@/components/audy/field";
import { audyWhatsappLink } from "@/components/audy/wa";
import { ChooseButton } from "./choose";
import { CurrencyProvider, CurrencySwitch, Money, MoneyText } from "./currency";
import { BusinessForm } from "./form";
import { QuoteDownload } from "./quote-download";
import { GroupageCalculator, OnSiteSimulator, TurnkeyCalculator } from "./simulator";
import { VisaCountry } from "./visa-country";

const B = BUSINESS;
const O = T.offers;
/** Arguments « {0} », « {1} »… : le texte est rempli côté navigateur avec la devise choisie. */
const slot = (i: number) => `{${i}}`;

function Price({ value, from = false, big = false }: { value: Tri; from?: boolean; big?: boolean }) {
  return (
    <p className="mt-3">
      {from && <span className="mr-1.5 text-sm font-semibold text-gris">{O.from}</span>}
      <Money value={value} className={`${big ? "text-[2rem]" : "text-[1.7rem]"} font-extrabold leading-none text-rouge`} />
    </p>
  );
}

function Card({ children, highlight = false, className = "", id }: { children: React.ReactNode; highlight?: boolean; className?: string; id?: string }) {
  return (
    <li id={id} className={`reveal relative flex scroll-mt-24 flex-col rounded-brand bg-carte p-5 sm:p-6 ${highlight ? "border-2 border-rouge" : "border border-bord"} ${className}`}>
      {children}
    </li>
  );
}

function Points({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-4 space-y-2 text-[15px]">
      {items.map((pt) => (
        <li key={pt} className="flex items-start gap-2">
          <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" strokeWidth={3} /> <span>{pt}</span>
        </li>
      ))}
    </ul>
  );
}

function Choose({ offer, primary = false, label = O.choose }: { offer: Offer; primary?: boolean; label?: string }) {
  return (
    <div className="mt-auto pt-5">
      <ChooseButton offer={offer} className={`${primary ? "btn-primary" : "btn-ghost"} w-full`}>
        {label} <ArrowRight className="h-4 w-4" />
      </ChooseButton>
    </div>
  );
}

function Group({ id, g, tone, head: override, children }: { id: keyof typeof T.groups; g?: string; tone: "fond" | "carte"; head?: { eyebrow: string; title: string }; children: React.ReactNode }) {
  const head = override ?? T.groups[id];
  return (
    <section id={g ?? id} className={`scroll-mt-20 py-14 sm:py-20 ${tone === "fond" ? "bg-fond" : "bg-carte"}`}>
      <div className="wrap-site">
        <div className="reveal">
          <Eyebrow>{head.eyebrow}</Eyebrow>
          <h2 className="mt-3 text-3xl sm:text-4xl">{head.title}</h2>
        </div>
        {children}
      </div>
    </section>
  );
}

function Table({ head, rows }: { head: readonly string[]; rows: readonly (readonly React.ReactNode[])[] }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[300px] border-collapse text-left text-[15px]">
        <thead>
          <tr className="border-b-2 border-or">
            {head.map((h, i) => (
              <th key={i} className="py-2 pr-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-bord align-top">
              {r.map((c, j) => (
                <td key={j} className={`py-2.5 pr-3 ${j === 0 ? "" : "tabular-nums"}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Page /business d'Audy : offres par besoin, calculateurs, visa d'affaires, implantation en Asie, preuves, FAQ, demande. */
export function AudyBusinessPage({ locale = "fr" }: { locale?: QuoteLocale }) {
  const Q = QUOTE_TEXTS[locale].page;
  const wa = audyWhatsappLink(T.hero.waText);
  const p = AUDREY_PHOTOS.business;
  const faq = T.faq.items({ replyDelay: B.replyDelay, visaFreeDays: B.visa.visaFreeMaxDays });
  const tk = B.turnkey;
  const bandRows = tk.bands.map((b, i) => [
    i === 0 ? (
      <MoneyText key="b" template={O.turnkey.upTo(slot(0))} values={[b.upTo]} />
    ) : (
      <MoneyText key="b" template={O.turnkey.between(slot(0), slot(1))} values={[tk.bands[i - 1].upTo, b.upTo]} />
    ),
    <strong key="r">{percent(b.percent)}</strong>,
  ]);
  bandRows.push([
    <MoneyText key="b" template={O.turnkey.above(slot(0))} values={[tk.bands[tk.bands.length - 1].upTo]} />,
    <strong key="r">{percent(tk.abovePercent)}</strong>,
  ]);

  return (
    <CurrencyProvider>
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
            <p className="mt-3 text-[15px] font-semibold text-white">{T.hero.proof}</p>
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

      {/* 2. Pour qui : cinq profils, chacun mène à son groupe d'offres */}
      <section className="bg-fond py-12 sm:py-16">
        <div className="wrap-site">
          <div className="reveal">
            <Eyebrow>{T.profiles.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{T.profiles.title}</h2>
          </div>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {T.profiles.items.map((it) => (
              <li key={it.key} className="reveal">
                <a href={`#${it.target}`} className="flex h-full flex-col rounded-brand border border-bord bg-carte p-4 transition-colors hover:border-rouge">
                  <span className="font-heading text-lg leading-snug">{it.title}</span>
                  <span className="mt-1.5 text-sm text-gris">{it.text}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-rouge">
                    {T.profiles.cta} <ArrowDown className="h-4 w-4" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="reveal mt-8 flex flex-col gap-2 rounded-brand border border-or/70 bg-carte p-4 sm:flex-row sm:items-center sm:justify-between">
            <CurrencySwitch />
            <p className="text-sm text-gris">{T.currency.note}</p>
          </div>
        </div>
      </section>

      {/* 2 bis. Sur le terrain : photos et vidéos réelles des salons */}
      <FieldSection locale={locale} />

      {/* 3. Sourcing */}
      <Group id="sourcing" tone="carte">
        <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <h3 className="text-2xl">{O.productSearch.name}</h3>
            <Price value={B.productSearch.price} />
            <Points items={O.productSearch.points(B.productSearch.products, B.productSearch.deliveryDays)} />
            <p className="mt-3 text-sm text-gris">{O.productSearch.note(B.productSearch.deductionDays)}</p>
            <Choose offer="product_search" />
          </Card>
          <Card>
            <h3 className="text-2xl">{O.audit.name}</h3>
            <Price value={B.audit.price} />
            <Points items={O.audit.points(B.audit.reportDays, B.audit.includedKm)} />
            <Choose offer="audit" />
          </Card>
          <Card highlight>
            <span className="absolute -top-3 left-5 rounded-full bg-rouge px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">{O.best}</span>
            <h3 className="text-2xl">{O.premium.name}</h3>
            <Price value={B.premium.price} big />
            <Points items={O.premium.points(B.premium.suppliersMin, B.premium.suppliersMax, null).slice(0, B.premium.extraSector ? 3 : 4)} />
            {B.premium.extraSector && (
              <p className="mt-2 text-sm text-gris">
                <MoneyText template={O.premium.points(0, 0, slot(0))[3]} values={[B.premium.extraSector]} />
              </p>
            )}
            <Choose offer="premium" primary />
          </Card>
        </ul>
        <p className="reveal mt-4 text-[15px] text-gris">{O.compare}</p>

        <ul className="mt-6">
          <Card>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
              <div className="min-w-0">
                <h3 className="text-2xl">{O.turnkey.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed">{O.turnkey.intro}</p>
                <Table head={[O.turnkey.colBand, O.turnkey.colRate]} rows={bandRows} />
                <p className="mt-3 text-sm font-semibold">
                  <MoneyText template={O.turnkey.minimums(slot(0), slot(1))} values={[tk.minFee, tk.minPurchase]} />
                </p>
                <p className="mt-3 text-sm text-gris">{O.turnkey.included}</p>
                <p className="mt-2 text-sm text-gris">{O.turnkey.norms}</p>
                <p className="mt-2 text-sm font-semibold">{O.turnkey.excluded}</p>
              </div>
              <div className="min-w-0">
                <TurnkeyCalculator />
              </div>
            </div>
            <Choose offer="turnkey" primary />
          </Card>
        </ul>
      </Group>

      {/* 4. Conseils */}
      <Group id="conseils" tone="fond">
        <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <h3 className="text-2xl">{O.consultation.name}</h3>
            <Price value={B.consultation.price} />
            <Points items={O.consultation.points(B.consultation.minutes)} />
            <p className="mt-3 text-sm font-semibold text-rouge">{O.consultation.note(B.consultation.deductionDays)}</p>
            <Choose offer="consultation" primary />
          </Card>
          <Card>
            <span className="absolute -top-3 left-5 rounded-full bg-or px-3 py-1 text-xs font-bold uppercase tracking-wide text-noir">{O.equipmentStudy.badge}</span>
            <h3 className="text-2xl">{O.equipmentStudy.name}</h3>
            <Price value={B.equipmentStudy.price} />
            <Points items={O.equipmentStudy.points(B.equipmentStudy.delivery)} />
            <p className="mt-3 text-sm text-gris">{O.equipmentStudy.note(B.equipmentStudy.deductionDays)}</p>
            <Choose offer="equipment_study" />
          </Card>
        </ul>
      </Group>

      {/* 5. Venir en Chine : accompagnement, immersion, visa */}
      <Group id="voyage" tone="carte">
        <ul className="mt-8 grid grid-cols-1 gap-4">
          <Card id="sur-place">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
              <div className="min-w-0">
                <h3 className="text-2xl">{O.onSite.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed">{O.onSite.text}</p>
                <Table
                  head={[O.onSite.colDuration, O.onSite.colAllIn, O.onSite.colExpenses]}
                  rows={B.onSite.tiers.map((tier) => [
                    O.onSite.days(tier.from, tier.to),
                    <span key="a">
                      <strong>{usd(tier.allIn)}</strong> <span className="text-gris">{O.onSite.perDay}</span>
                    </span>,
                    <span key="e">
                      <strong>{usd(tier.expenses)}</strong> <span className="text-gris">{O.onSite.perDay}</span>
                    </span>,
                  ])}
                />
                <ul className="mt-4 space-y-1.5 text-sm">
                  <li>
                    <strong>{O.onSite.colAllIn} :</strong> {O.onSite.allIn}
                  </li>
                  <li>
                    <strong>{O.onSite.colExpenses} :</strong> {O.onSite.expenses}
                  </li>
                </ul>
                <p className="mt-3 text-sm text-gris">{O.onSite.conditions(B.onSite.minDays, B.onSite.depositPercent, B.onSite.maxDays)}</p>
              </div>
              <div className="min-w-0">
                <OnSiteSimulator />
              </div>
            </div>
            <Choose offer="on_site" primary />
          </Card>

          <Card>
            <h3 className="text-2xl">{O.immersion.name}</h3>
            <Price value={B.immersion.price} big />
            <Points items={O.immersion.points} />
            <p className="mt-3 text-sm font-semibold">{O.immersion.excluded}</p>
            {B.immersion.extraPerson && (
              <p className="mt-2 text-sm text-gris">
                <MoneyText template={O.immersion.extraPerson(slot(0))} values={[B.immersion.extraPerson]} />
              </p>
            )}
            {B.immersion.groupDates && <p className="mt-2 text-sm text-gris">{O.immersion.groupDates(B.immersion.groupDates.join(", "))}</p>}
            <Choose offer="immersion" />
          </Card>
        </ul>

        {/* Visa d'affaires : trois cas selon résidence et nationalité */}
        <div id="visa" className="mt-12 grid scroll-mt-20 grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="reveal min-w-0">
            <Eyebrow>{T.visa.eyebrow}</Eyebrow>
            <h3 className="mt-3 text-3xl">{T.visa.title}</h3>
            <p className="mt-3 text-[17px] leading-relaxed text-gris">{T.visa.intro}</p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-brand border border-bord bg-fond p-4">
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

            <p className="mt-5 text-[15px] text-gris">{T.visa.documents}</p>
            {B.visa.appointmentCountries && <p className="mt-2 text-[15px]">{T.visa.appointments(B.visa.appointmentCountries.join(", "))}</p>}
            <p className="mt-2 text-[15px]">{T.visa.payment}</p>
            {B.visa.refusalPolicy && <p className="mt-2 text-[15px]">{B.visa.refusalPolicy}</p>}

            <p className="mt-5 flex items-start gap-2 rounded-brand border border-or bg-fond p-3.5 text-[15px] font-semibold">
              <ShieldAlert className="mt-0.5 h-5 w-5 flex-shrink-0 text-rouge" /> {T.visa.disclaimer}
            </p>
          </div>
          <div className="reveal min-w-0 self-start rounded-brand border border-bord bg-fond p-5 sm:p-6">
            <VisaCountry />
          </div>
        </div>

        {/* Foire de Canton et conseils de période */}
        <div className="reveal mt-12">
          <Eyebrow>{T.practical.eyebrow}</Eyebrow>
          <h3 className="mt-3 text-3xl">{T.practical.title}</h3>
          <Table head={["", "Dates", "Produits"]} rows={T.practical.phases.map(([a, b, c]) => [<strong key="p">{a}</strong>, b, c])} />
          <p className="mt-2 text-sm text-gris">{T.practical.fairNote}</p>
          <ul className="mt-4 space-y-2 text-[15px]">
            {T.practical.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" strokeWidth={3} /> <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </Group>

      {/* 6. Logistique */}
      <Group id="logistique" tone="fond">
        <ul className="mt-8">
          <Card>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
              <div className="min-w-0">
                <h3 className="text-2xl">{O.groupage.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed">{O.groupage.intro}</p>
                <Table
                  head={[O.groupage.colDestination, O.groupage.colRate]}
                  rows={[
                    ...B.groupage.destinations.map((d) => [
                      d.label,
                      <span key="r">
                        <strong>{money(d.perCbm, "XAF")}</strong> <span className="text-gris">{O.groupage.perCbm}</span>
                      </span>,
                    ]),
                    [O.groupage.others, O.onQuote],
                    [O.groupage.europe, O.groupage.europeRate],
                  ]}
                />
                <p className="mt-3 text-sm text-gris">{O.groupage.note(B.groupage.delays)}</p>
              </div>
              <div className="min-w-0">
                <GroupageCalculator />
              </div>
            </div>
            <Choose offer="groupage" />
          </Card>
        </ul>
      </Group>

      {/* 7. S'implanter en Asie : Chine et Hong Kong, devis PDF au nom du client (FR ou EN) */}
      <Group id="asie" tone="carte" head={{ eyebrow: Q.eyebrow, title: Q.title }}>
        <ul className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="text-2xl">{Q.china.name}</h3>
            <p className="text-[15px] font-semibold text-gris">{Q.china.subtitle}</p>
            <Price value={B.installChina.lines.pack} from={false} big />
            <p className="mt-4 text-[15px] leading-relaxed">{Q.china.intro}</p>
            <p className="mt-3 text-sm">
              <MoneyText template={Q.china.guangzhou(slot(0), slot(1), slot(2))} values={[B.installChina.lines.pack, B.installChina.from, B.installChina.fee]} />
            </p>
            <p className="mt-2 text-sm">
              <MoneyText template={Q.china.others(slot(0), slot(1))} values={[B.installChina.otherCities.min, B.installChina.otherCities.max]} />
            </p>
            <p className="mt-2 text-sm">{Q.china.delay}</p>
            <p className="mt-3 flex items-start gap-2 rounded-brand border border-or bg-fond p-3 text-sm font-semibold">
              <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" /> {Q.china.disclaimer}
            </p>
            <div className="mt-auto">
              <QuoteDownload pack="china" locale={locale} packName={Q.china.name} />
            </div>
          </Card>

          <Card>
            <h3 className="text-2xl">{Q.hongkong.name}</h3>
            <Price value={B.hongKong.from} big />
            <p className="mt-4 text-[15px] leading-relaxed">{Q.hongkong.intro}</p>
            <p className="mt-3 text-sm">
              <MoneyText template={Q.hongkong.price(slot(0), slot(1))} values={[B.hongKong.from, B.hongKong.yearly]} />
            </p>
            <p className="mt-3 text-sm font-semibold">{Q.hongkong.warning}</p>
            <p className="mt-3 flex items-start gap-2 rounded-brand border border-or bg-fond p-3 text-sm font-semibold">
              <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" /> {Q.hongkong.disclaimer}
            </p>
            <div className="mt-auto">
              <QuoteDownload pack="hongkong" locale={locale} packName={Q.hongkong.name} />
            </div>
          </Card>
        </ul>

        <div className="reveal mt-6 flex flex-col gap-3 rounded-brand border border-bord bg-fond p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px]">
            <MoneyText template={Q.consultation(slot(0))} values={[B.consultation.price]} />
          </p>
          <ChooseButton offer="consultation" className="btn-ghost flex-shrink-0 sm:!w-auto sm:px-5">
            {Q.bookConsultation} <ArrowRight className="h-4 w-4" />
          </ChooseButton>
        </div>

        <div className="reveal mt-8">
          <h3 className="text-2xl">{Q.compareTitle}</h3>
          <Table
            head={Q.compareHead}
            rows={[
              ...QUOTE_TEXTS[locale].hongkong.compare("", "").slice(0, 3).map(([a, b, c]) => [<strong key="k">{a}</strong>, b, c]),
              [
                <strong key="k">{Q.budget}</strong>,
                <span key="c">
                  {Q.from} <Money value={B.installChina.from} className="font-bold" />
                </span>,
                <span key="h">
                  {Q.from} <Money value={B.hongKong.from} className="font-bold" />
                </span>,
              ],
            ]}
          />
        </div>
      </Group>

      {/* 8. E-commerce */}
      <Group id="ecommerce" tone="fond">
        <ul className="mt-8">
          <Card>
            <h3 className="text-2xl">{O.ecommerce.name}</h3>
            <Points items={O.ecommerce.points} />
            <p className="mt-4 text-[15px] font-semibold text-rouge">{O.ecommerce.price}</p>
            <Choose offer="ecommerce" primary label={O.ecommerce.cta} />
          </Card>
        </ul>
      </Group>

      {/* 9. Exemples terrain (preuves réelles uniquement) */}
      <section className="bg-carte py-14 sm:py-20">
        <div className="wrap-site">
          <div className="reveal">
            <Eyebrow>{T.proofs.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{T.proofs.title}</h2>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {T.proofs.items.map((item) => {
              const media = B.proofMedia[item.key];
              return (
                <li key={item.key} className="reveal overflow-hidden rounded-brand border border-bord bg-fond">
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
                  <li key={r.name} className="rounded-brand border border-bord bg-fond p-5">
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

      {/* 10. Paiement */}
      <section className="bg-fond py-14 sm:py-20">
        <div className="wrap-site reveal">
          <h2 className="text-3xl sm:text-4xl">{T.payment.title}</h2>
          <p className="mt-3 text-[15px] text-gris">{T.payment.rule}</p>
          <Table head={["Offre", "Paiement"]} rows={T.payment.rows(B.onSiteBalance)} />
          <p className="mt-3 text-[15px]">{T.payment.africa}</p>
          <p className="mt-1 text-[15px]">{T.payment.europe(B.europeCanadaPayment)}</p>
        </div>
      </section>

      {/* 11. FAQ */}
      <section className="bg-carte py-14 sm:py-20">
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

      {/* 12. Formulaire de demande */}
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
    </CurrencyProvider>
  );
}
