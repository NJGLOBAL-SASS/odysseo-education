/**
 * Devis PDF de la rubrique Business d'Audy, établis au nom du client, CÔTÉ SERVEUR (pdfkit) :
 * « S'installer en Chine » et « Société à Hong Kong », en français ou en anglais.
 * Gabarit Audy : fond crème, bandeau bordeaux avec le logo blanc, filet or, titres Playfair.
 * Prix : src/brand/audy/business.ts (FCFA, €, CA$). Textes : src/brand/audy/quote-texts.ts.
 */
import "server-only";

import path from "node:path";
import PDFDocument from "pdfkit";

import { brand } from "@/brand";
import { BUSINESS, type Tri } from "@/brand/audy/business";
import { QUOTE_TEXTS, type QuoteLocale, type QuotePack } from "@/brand/audy/quote-texts";
import { parseRich } from "@/lib/report/pdf/rich";
import { money } from "./pricing";

const ROOT = process.cwd();
const FONT_R = path.join(ROOT, "src/assets/fonts/Inter-Regular.ttf");
const FONT_B = path.join(ROOT, "src/assets/fonts/Inter-ExtraBold.ttf");
const FONT_H = path.join(ROOT, "public/brand/audy/fonts/PlayfairDisplay-Bold.ttf");
const LOGO = path.join(ROOT, "public/brand/audy/logo-full-white.png");

const ROUGE = brand.colors.primary;
const OR = brand.colors.accent;
const NOIR = brand.colors.ink;
const FOND = brand.colors.bg;
const TEINTE = brand.pdf.colors.tint;
const GRIS = brand.pdf.colors.muted;
const BORD = brand.pdf.colors.border;
const BLANC_DOUX = "#EBD3D8";
const OR_PALE = "#F3EAD8";

const W = 595.28;
const H = 841.89;
const M = 44;
const CW = W - 2 * M;
const TOP = 102;
const BOTTOM = H - 58;
const BODY = 9.6;
const GAP = 1.3;

export type QuoteInput = { pack: QuotePack; locale: QuoteLocale; code: string; fullName: string; issuedAt: Date };

const fmtDate = (d: Date, locale: QuoteLocale) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Africa/Douala" }).format(d);
const longDate = (iso: string, locale: QuoteLocale) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const nf = (n: number) => n.toLocaleString("fr-FR").replace(/[  ]/g, " ");
/** Les trois prix d'une ligne : FCFA, €, CA$. */
const tri = (t: Tri) => [money(t.XAF, "XAF"), money(t.EUR, "EUR"), money(t.CAD, "CAD")];
const triText = (t: Tri) => tri(t).join(" / ");

type Row = { cells: string[]; tone?: "pack" | "total" };

/** Nom du fichier téléchargé : « Audy_Consulting_Devis_Installation_Chine_2027_BIZ-012.pdf ». */
export function quoteFileName(pack: QuotePack, locale: QuoteLocale, code: string) {
  return `${QUOTE_TEXTS[locale].common.fileName[pack]}_${code}.pdf`;
}

export function renderQuotePdf(q: QuoteInput): Promise<Buffer> {
  const t = QUOTE_TEXTS[q.locale];
  const c = t.common;
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: TOP, bottom: H - BOTTOM, left: M, right: M },
    bufferPages: true,
    autoFirstPage: false,
    info: { Title: `${q.pack === "china" ? t.china.title : t.hongkong.title} · ${c.quote(q.code)}`, Author: brand.name, Subject: c.quote(q.code) },
  });
  doc.registerFont("R", FONT_R);
  doc.registerFont("B", FONT_B);
  doc.registerFont("H", FONT_H);
  const chunks: Buffer[] = [];
  doc.on("data", (b: Buffer) => chunks.push(b));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));

  doc.on("pageAdded", () => {
    doc.rect(0, 0, W, H).fill(FOND);
    doc.rect(0, 0, W, 76).fill(ROUGE);
    doc.rect(0, 76, W, 3).fill(OR);
    doc.image(LOGO, M, 22, { height: 30 });
    doc.font("R").fontSize(8.5).fillColor(BLANC_DOUX).text(c.tagline, M, 56, { lineBreak: false });
    doc.font("B").fontSize(11).fillColor("#FFFFFF").text(c.quote(q.code), M, 18, { width: CW, align: "right" });
    doc.font("R").fontSize(9).fillColor(BLANC_DOUX).text(c.issued(fmtDate(q.issuedAt, q.locale)), M, 34, { width: CW, align: "right" });
    doc.font("B").fontSize(9).fillColor("#FFFFFF").text(c.forName(q.fullName), M, 48, { width: CW, align: "right", lineBreak: false, ellipsis: true });
    doc.x = M;
    doc.y = TOP;
  });
  doc.addPage();

  // ── Primitives ──
  const ensure = (h: number) => {
    if (doc.y + h > BOTTOM) doc.addPage();
  };
  const plain = (s: string) => parseRich(s).map((x) => x.text).join("");
  const heightOf = (s: string, width: number, size = BODY) => doc.font("B").fontSize(size).heightOfString(plain(s) || " ", { width, lineGap: GAP });
  /** Texte avec **gras** à (x, y) ; renvoie la hauteur. */
  const rich = (s: string, x: number, y: number, width: number, o: { size?: number; color?: string; bold?: boolean } = {}) => {
    const segs = parseRich(s);
    segs.forEach((seg, i) => {
      doc.font(seg.bold || o.bold ? "B" : "R").fontSize(o.size ?? BODY).fillColor(o.color ?? NOIR);
      const opts = { width, lineGap: GAP, continued: i < segs.length - 1 };
      if (i === 0) doc.text(seg.text, x, y, opts);
      else doc.text(seg.text, opts);
    });
    return doc.y - y;
  };
  const para = (s: string, o: { size?: number; color?: string; after?: number } = {}) => {
    ensure(heightOf(s, CW, o.size) + 2);
    rich(s, M, doc.y, CW, o);
    doc.y += o.after ?? 6;
  };
  const h2 = (s: string, sub?: string) => {
    ensure(70);
    doc.y += 6;
    doc.font("H").fontSize(15.5).fillColor(ROUGE).text(s, M, doc.y, { width: CW });
    if (sub) doc.font("R").fontSize(9.5).fillColor(GRIS).text(sub, M, doc.y + 1, { width: CW });
    doc.y += 6;
  };
  const h3 = (s: string) => {
    ensure(40);
    doc.font("B").fontSize(10.5).fillColor(NOIR).text(s, M, doc.y, { width: CW });
    doc.y += 3;
  };
  const bullets = (items: readonly string[]) => {
    for (const it of items) {
      const h = heightOf(it, CW - 14);
      ensure(h + 3);
      const y = doc.y;
      doc.rect(M + 1, y + 3.5, 4.5, 4.5).fill(OR);
      rich(it, M + 14, y, CW - 14);
      doc.y = y + h + 3;
    }
    doc.y += 3;
  };
  const box = (s: string, tone: "soft" | "gold" = "soft") => {
    const pad = 9;
    const h = heightOf(s, CW - 2 * pad - 4) + 2 * pad;
    ensure(h + 6);
    const y = doc.y;
    doc.rect(M, y, CW, h).fill(tone === "gold" ? OR_PALE : "#FFFFFF");
    doc.rect(M, y, 3, h).fill(OR);
    rich(s, M + pad + 4, y + pad, CW - 2 * pad - 4);
    doc.y = y + h + 7;
  };
  const table = (head: readonly string[], rows: Row[], widths: number[], align: ("left" | "right")[]) => {
    const pad = 5;
    // La 1re colonne est toujours en gras : elle est mesurée en gras, sinon le texte déborde.
    const cellH = (cells: string[], bold: boolean) =>
      Math.max(...cells.map((s, i) => doc.font(bold || i === 0 ? "B" : "R").fontSize(BODY).heightOfString(s || " ", { width: widths[i] - 2 * pad, lineGap: GAP }))) + 2 * pad;
    const drawRow = (cells: string[], y: number, h: number, o: { bg: string; color: string; bold: boolean; boldFirst?: boolean }) => {
      doc.rect(M, y, CW, h).fill(o.bg);
      let x = M;
      cells.forEach((s, i) => {
        doc.font(o.bold || (o.boldFirst && i === 0) ? "B" : "R").fontSize(BODY).fillColor(o.color).text(s, x + pad, y + pad, { width: widths[i] - 2 * pad, align: align[i], lineGap: GAP });
        x += widths[i];
      });
    };
    const header = () => {
      const h = cellH([...head], true);
      ensure(h + 24);
      const y = doc.y;
      drawRow([...head], y, h, { bg: ROUGE, color: "#FFFFFF", bold: true });
      doc.y = y + h;
    };
    header();
    for (const r of rows) {
      const bold = !!r.tone;
      const h = cellH(r.cells, bold);
      if (doc.y + h > BOTTOM) {
        doc.addPage();
        header();
      }
      const y = doc.y;
      drawRow(r.cells, y, h, {
        bg: r.tone === "total" ? OR : r.tone === "pack" ? TEINTE : "#FFFFFF",
        color: NOIR,
        bold,
        boldFirst: true,
      });
      doc.moveTo(M, y + h).lineTo(M + CW, y + h).lineWidth(0.6).strokeColor(BORD).stroke();
      doc.y = y + h;
    }
    doc.y += 8;
  };
  const priceHead = (first: string, last?: string) => [first, "FCFA", "€", "CA$", ...(last ? [last] : [])];
  const priceRow = (label: string, price: Tri | null, last?: string, tone?: Row["tone"]): Row => ({
    cells: [label, ...(price ? tri(price) : [c.included, "", ""]), ...(last !== undefined ? [last] : [])],
    tone,
  });
  const nextBox = () => {
    const pad = 14;
    const text = `${c.next(q.code, brand.contacts.whatsappDisplay)}\n${c.consultation(triText(BUSINESS.consultation.price), BUSINESS.consultation.deductionDays)}`;
    const h = 22 + doc.font("R").fontSize(10).heightOfString(text, { width: CW - 2 * pad, lineGap: GAP }) + 2 * pad;
    ensure(h + 4);
    const y = doc.y;
    doc.rect(M, y, CW, h).fill(ROUGE);
    doc.rect(M, y, CW, 3).fill(OR);
    doc.font("H").fontSize(14).fillColor(OR).text(c.nextTitle, M + pad, y + pad, { width: CW - 2 * pad });
    doc.font("R").fontSize(10).fillColor("#FFFFFF").text(text, M + pad, doc.y + 4, { width: CW - 2 * pad, lineGap: GAP });
    doc.y = y + h + 6;
  };
  const intro = (kicker: string, title: string, text: string) => {
    doc.font("R").fontSize(9).fillColor(GRIS).text(kicker, M, doc.y, { width: CW });
    doc.font("H").fontSize(24).fillColor(ROUGE).text(title, M, doc.y + 2, { width: CW });
    doc.y += 4;
    para(text, { size: 10.2 });
  };
  const visaUntil = longDate(BUSINESS.visa.visaFreeUntil, q.locale);
  const validity = c.validity(longDate(BUSINESS.quotesValidUntil, q.locale));
  const consultation = triText(BUSINESS.consultation.price);

  if (q.pack === "china") {
    const x = t.china;
    const L = BUSINESS.installChina.lines;
    intro(x.kicker, x.title, x.intro);
    h3(x.getTitle);
    bullets(x.get);

    h2(x.f1Title, x.f1Sub);
    const svc = 205;
    table(
      priceHead(c.service, c.delay),
      [
        priceRow(x.rows.company[0], L.company, x.rows.company[1]),
        priceRow(x.rows.permits[0], L.permits, x.rows.permits[1]),
        priceRow(x.rows.bank[0], null, x.rows.bank[1]),
        priceRow(x.rows.family[0], null, x.rows.family[1]),
        priceRow(x.rows.fee[0], L.fee, x.rows.fee[1]),
        priceRow(x.rows.pack[0], L.pack, x.rows.pack[1], "pack"),
        priceRow(x.rows.office[0], L.virtualOffice, x.rows.office[1]),
        priceRow(x.rows.total[0], BUSINESS.installChina.from, x.rows.total[1], "total"),
      ],
      [svc, 76, 58, 64, CW - svc - 76 - 58 - 64],
      ["left", "right", "right", "right", "left"],
    );
    box(x.realOffice(nf(BUSINESS.installChina.realOfficeRmb.min), nf(BUSINESS.installChina.realOfficeRmb.max)));
    box(x.accounting);

    h2(x.f2Title);
    para(x.f2Text);
    const o = BUSINESS.installChina.otherCities;
    table(
      priceHead(x.f2Budget),
      [{ cells: [x.f2Row, ...(["XAF", "EUR", "CAD"] as const).map((k) => x.range(nf(o.min[k]), money(o.max[k], k)))], tone: "pack" }],
      [170, 125, 100, CW - 395],
      ["left", "right", "right", "right"],
    );
    para(x.f2Note, { size: 8.8, color: GRIS });
    para(x.cities(BUSINESS.installChina.cities.join(", ")));

    h2(x.notIncludedTitle);
    bullets(x.notIncluded);
    h2(x.docsTitle);
    for (const g of x.docs) {
      h3(g.title);
      bullets(g.items);
    }
    box(x.docsNote, "gold");

    h2(x.stepsTitle);
    table(x.stepsHead, x.steps(consultation).map((r) => ({ cells: r })), [128, CW - 128 - 108, 108], ["left", "left", "left"]);
    box(x.visaNote(BUSINESS.visa.visaFreeMaxDays, visaUntil));
    box(x.otherPack, "gold");

    h2(x.goodTitle);
    bullets([...x.good, validity, c.payment]);
  } else {
    const x = t.hongkong;
    const L = BUSINESS.hongKong.lines;
    intro(x.kicker, x.title, x.intro);
    box(`**${x.warning}**`, "gold");

    h2(x.packTitle);
    const svc = 245;
    table(
      priceHead(c.service),
      [
        priceRow(x.rows.company, L.company),
        priceRow(x.rows.secretary, null),
        priceRow(x.rows.account, L.account),
        priceRow(x.rows.fee, L.fee),
        priceRow(x.rows.pack, BUSINESS.hongKong.from, undefined, "total"),
        { cells: [`${x.rows.yearly}, ${c.perYear}`, ...tri(BUSINESS.hongKong.yearly)] },
      ],
      [svc, 90, 80, CW - svc - 170],
      ["left", "right", "right", "right"],
    );
    para(x.packNote, { size: 8.8, color: GRIS });

    h2(x.stepsTitle);
    table(x.stepsHead, x.steps(consultation).map((r) => ({ cells: r })), [128, CW - 128 - 108, 108], ["left", "left", "left"]);

    h2(x.compareTitle);
    table(
      x.compareHead,
      x.compare(triText(BUSINESS.installChina.from), triText(BUSINESS.hongKong.from)).map((r) => ({ cells: r })),
      [130, (CW - 130) / 2, (CW - 130) / 2],
      ["left", "left", "left"],
    );

    h2(x.goodTitle);
    bullets([...x.good, validity, c.payment]);
  }

  nextBox();

  // ── Pieds de page ──
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(range.start + i);
    doc.page.margins.bottom = 0; // sous la marge : sans cela, pdfkit ajoute une page
    const y = H - 40;
    doc.moveTo(M, y - 6).lineTo(M + CW, y - 6).lineWidth(1.2).strokeColor(ROUGE).stroke();
    const contacts = [brand.name, `WhatsApp ${brand.contacts.whatsappDisplay}`, brand.contacts.tiktokHandle && `TikTok ${brand.contacts.tiktokHandle}`, brand.contacts.email];
    doc.font("R").fontSize(8.5).fillColor(GRIS).text(contacts.filter(Boolean).join(" · "), M, y, { width: CW - 80, lineBreak: false });
    doc.font("B").fontSize(8.5).fillColor(ROUGE).text(c.page(i + 1, range.count), M, y, { width: CW, align: "right", lineBreak: false });
  }
  doc.end();
  return done;
}
