// Word raporu üretir: node rapor/rapor.js  (repo kökünden)
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, WidthType, ShadingType, BorderStyle, LevelFormat,
  Footer, PageNumber,
} = require("docx");

const ROOT = path.resolve(__dirname, "..");
const G = (f) => fs.readFileSync(path.join(ROOT, "grafikler", f));
const FONT = "Arial";
const CONTENT = 9026; // A4, 1" kenar boşluğu → DXA
const NAVY = "1F3864";

const p = (text, opts = {}) =>
  new Paragraph({
    spacing: { after: 120, line: 276 },
    ...opts,
    children: (Array.isArray(text) ? text : [text]).map((t) =>
      typeof t === "string" ? new TextRun(t) : t),
  });
const b = (t) => new TextRun({ text: t, bold: true });
const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const bullet = (parts) =>
  new Paragraph({ numbering: { reference: "bul", level: 0 }, spacing: { after: 60, line: 276 },
    children: (Array.isArray(parts) ? parts : [parts]).map((t) => (typeof t === "string" ? new TextRun(t) : t)) });
const caption = (t) =>
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200 },
    children: [new TextRun({ text: t, italics: true, size: 18, color: "555555" })] });
const fig = (file, wpx, hpx) => {
  const w = file.startsWith("1_") ? 600 : 540, h = Math.round((hpx / wpx) * w);
  return new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120 },
    children: [new ImageRun({ type: "png", data: G(file), transformation: { width: w, height: h } })] });
};

const border = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(widths, header, rows, { shadeRows = [] } = {}) {
  const total = widths.reduce((a, x) => a + x, 0);
  const cell = (txt, w, { head = false, shade = null, bold = false, align = AlignmentType.CENTER } = {}) =>
    new TableCell({
      width: { size: w, type: WidthType.DXA }, borders,
      margins: { top: 50, bottom: 50, left: 80, right: 80 },
      shading: head ? { fill: NAVY, type: ShadingType.CLEAR, color: "auto" }
             : shade ? { fill: shade, type: ShadingType.CLEAR, color: "auto" } : undefined,
      verticalAlign: "center",
      children: [new Paragraph({ alignment: align, children: [new TextRun({ text: String(txt), size: 17,
        bold: head || bold, color: head ? "FFFFFF" : undefined })] })],
    });
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: header.map((t, i) => cell(t, widths[i], { head: true })) }),
      ...rows.map((r, ri) => new TableRow({ children: r.map((t, i) =>
        cell(t, widths[i], { shade: shadeRows.includes(ri) ? "FFF2CC" : (ri % 2 ? "F5F7FB" : null), bold: i === 0 })) })),
    ],
  });
}
const gap = () => new Paragraph({ spacing: { after: 80 }, children: [] });

// ---------------- İçerik
const children = [
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun("Loctite ve Tuflok Kaplı Cıvatalarda Sıkma Torku – Breakaway İlişkisi")] }),
  new Paragraph({ spacing: { after: 240 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: NAVY, space: 4 } },
    children: [new TextRun({ text: "Test değerlendirme raporu  ·  8 Aralık 2026", color: "555555" })] }),

  h1("1. Özet"),
  p("M2, M2.5 ve M3 cıvatalarda Loctite, Tuflok ve kaplamasız bağlantılar aynı sıkma torklarında karşılaştırıldı. Amaç, kaplamalı cıvataların kaplamasız bağlantıyla eşdeğer olması için ne kadar sıkılması gerektiğini belirlemektir."),
  bullet([b("Loctite: "), "Aynı torkta kaplamasızdan ortalama %20 daha yüksek breakaway verir. Kaplamasızla aynı torkta sıkılması yeterlidir."]),
  bullet([b("Tuflok: "), "Ekstra tork gerektirir. Aynı breakaway için gereken fazlalık küçüktür (–%2 ile +%9). Ancak Tuflok breakaway değerinin bir kısmı yamanın kendi direncinden gelir; aynı ön yük için gereken fazlalık +%13 ile +%28 arasındadır."]),
  bullet([b("Öneri: "), "Tuflok, nominal tork + yamanın kendi direnci (ön torksuz breakaway) kadar sıkılmalıdır: M2.5 için ≈ 0,94 Nm, M3 için ≈ 1,65–1,81 Nm. M2 için yama direnci ölçülmediğinden değer belirlenemedi."]),

  h1("2. Test düzeni ve veri"),
  p("Her boyuttan iki numune satırı, her satırda 13 pozisyon ölçüldü. Her pozisyonda uygulanan sıkma torku (kurşun kalem anahtar) ve ardından ölçülen breakaway torku (mavi anahtar) kaydedildi. Ön torksuz pozisyonlarda sıkma torku uygulanmadı; yalnızca breakaway ölçüldü."),
  table([1900, 2300, 1600, 1600, 1626],
    ["Kaplama", "Koşul", "M2 [Nm]", "M2.5 [Nm]", "M3 [Nm]"],
    [
      ["Kaplamasız", "Nominal / Yüksek tork", "0,39 / 0,59–0,60", "0,83 / 1,11", "1,41–1,42 / 1,86–1,87"],
      ["Loctite", "Nominal tork", "0,39", "0,81", "1,41–1,42"],
      ["Loctite", "Ön torksuz", "0 (sıkılmadı)", "0 (sıkılmadı)", "0 (sıkılmadı)"],
      ["Tuflok", "Nominal / Yüksek tork", "0,39 / 0,59–0,60", "0,83 / 1,11–1,12", "1,41–1,42 / 1,82–1,87"],
      ["Tuflok", "Ön torksuz", "0 (sıkılmadı)", "0 (sıkılmadı)", "0 (sıkılmadı)"],
    ]),
  caption("Tablo 1. Test matrisi ve uygulanan sıkma torkları (pozisyon başına 1–3 tekrar)."),
  p([b("Veri kalitesi: "), "M2.5 numune 2 hiç ölçülmemiştir. M2 numune 2'de kaplamasız (0,20 / 0,30 Nm) ve Loctite (0,27 / 0,28 Nm) breakaway değerleri diğer numunelerin yaklaşık yarısıdır; bu satır şüpheli kabul edilip ortalamalara dahil edilmemiştir. M2 için ön torksuz Tuflok breakaway değeri yoktur."]),

  h1("3. Yöntem"),
  bullet([b("Oran: "), "k = Breakaway / Sıkma torku. Kaplamaların aynı torktaki davranışı bu oranla karşılaştırılır."]),
  bullet([b("Aynı breakaway için gerekli tork: "), "T × k(kaplamasız) / k(kaplamalı)."]),
  bullet([b("Aynı ön yük için gerekli tork (Tuflok): "), "T + yama direnci. Yama direnci, aynı numunedeki ön torksuz Tuflok breakaway ortalamasıdır. Bu yaklaşım, Tuflok breakaway değerinin ön yükten gelen kısım ile yamanın kendi direncinin toplamı olduğunu varsayar."]),

  h1("4. Sonuçlar"),
  fig("1_breakaway_vs_tork.png", 2200, 720),
  caption("Şekil 1. Sıkma torku – breakaway (kesikli çizgi: B = T). M2 numune 2 hariç."),
  table([1050, 950, 950, 950, 950, 1350, 1300, 1526],
    ["Numune", "T [Nm]", "k Kaplamasız", "k Loctite", "k Tuflok", "Loctite tork farkı", "Tuflok – aynı breakaway", "Tuflok – aynı ön yük"],
    [
      ["M2 #1", "0,39", "0,897", "1,090", "0,913", "–%18", "–%2", "veri yok"],
      ["M2 #2 *", "0,39", "0,513", "0,705", "1,000", "–%27", "–%49", "veri yok"],
      ["M2.5 #1", "0,83", "0,916", "1,074", "0,892", "–%15", "+%3", "+%13 (0,94 Nm)"],
      ["M3 #1", "1,41", "0,922", "1,089", "0,848", "–%15", "+%9", "+%28 (1,81 Nm)"],
      ["M3 #2", "1,42", "0,845", "1,032", "0,799", "–%18", "+%6", "+%17 (1,66 Nm)"],
      ["Ortalama**", "", "0,895", "1,071", "0,863", "–%16", "+%4", "+%20"],
    ], { shadeRows: [1] }),
  caption("Tablo 2. Nominal tork seviyesinde sonuçlar. * Şüpheli, ortalamaya dahil değil. ** M2 #2 hariç."),
  fig("2_gerekli_tork_farki.png", 1500, 760),
  caption("Şekil 2. Kaplamasız nominal torka göre gerekli tork farkı (%). M2 için yama direnci ölçülmediğinden ön yük bazlı değer yoktur."),
  p("Yüksek tork seviyesinde de Tuflok için aynı breakaway farkı küçüktür (M2 +%1, M2.5 +%10, M3 –%3 / +%4). Yani breakaway bazında Tuflok ile kaplamasız arasındaki fark tork seviyesine göre tutarlı biçimde değişmemektedir."),

  h1("5. Değerlendirme"),
  fig("3_tuflok_breakaway_bilesenleri.png", 1500, 760),
  caption("Şekil 3. Nominal torkta kaplamasız ve Tuflok breakaway değerleri. Yama direnci: aynı numunenin ön torksuz Tuflok breakaway ortalaması."),
  p([b("Loctite. "), "Sıvı yapıştırıcı sıkma sırasında dişlerde yağlayıcı gibi davranır; torkun neredeyse tamamı ön yüke dönüşür. Kürlendikten sonra ek bir kilitleme direnci ekler. Bu nedenle aynı torkta breakaway kaplamasızdan yüksektir ve ek tork gerekmez."]),
  p([b("Tuflok. "), "Katı yama, sıkma sırasında dönmeye karşı direnç gösterir ve uygulanan torkun bir kısmı bu direnci yenmeye harcanır. Ön yük bu yüzden kaplamasıza göre düşer. Ölçülen breakaway değeri buna rağmen kaplamasıza yakın çıkar, çünkü sökme sırasında yama tekrar direnç gösterir. Örneğin M3 numune 1'de Tuflok breakaway değeri 1,19 Nm, kaplamasız 1,30 Nm'dir. Ancak Tuflok değerinin yaklaşık 0,40 Nm'si yamadan gelir; ön yükten gelen kısım yaklaşık 0,79 Nm'de kalır."]),
  p("Breakaway tek başına bağlantı güvenliği ölçütü olarak kullanılırsa Tuflok'taki ön yük kaybı gözden kaçar. Bu sonuç, Tuflok'un ekstra ön tork ile sıkılması gerektiği yönündeki ön değerlendirmeyi destekler; fark boyut büyüdükçe artmaktadır."),

  h1("6. Öneriler"),
  table([1500, 2400, 2300, 2826],
    ["Boyut", "Kaplamasız / Loctite [Nm]", "Tuflok yama direnci [Nm]", "Tuflok önerilen tork [Nm]"],
    [
      ["M2", "0,39", "ölçülmedi", "belirlenemedi – ölçüm gerekli"],
      ["M2.5", "0,83", "0,11", "≈ 0,94 (+%13)"],
      ["M3", "1,41", "0,24–0,40 (ort. 0,32)", "≈ 1,65–1,81 (ort. 1,73, +%23)"],
    ]),
  caption("Tablo 3. Önerilen sıkma torkları (aynı ön yük hedefi)."),
  bullet([b("Loctite: "), "Kaplamasızla aynı nominal tork kullanılabilir."]),
  bullet([b("Tuflok: "), "Nominal tork + yama direnci kullanılmalıdır. Testte uygulanan yüksek tork seviyesi (+%33–50) bu değeri karşılar."]),

  h1("7. Sınırlamalar ve sonraki adımlar"),
  bullet("Her koşulda 1–3 ölçüm vardır; yüzdeler kesin katsayı değil, eğilim olarak yorumlanmalıdır."),
  bullet("Ön torksuz breakaway, yamanın sıkma sırasındaki direncine yalnızca yaklaşık bir değerdir. Sıkma sırasında ölçülen dönme torku (prevailing torque) daha doğru sonuç verir."),
  bullet("Ön yük doğrudan ölçülmemiştir. Kesin karşılaştırma için yük hücresi veya ultrasonik ön yük ölçümü önerilir."),
  bullet("Tamamlanması gereken ölçümler: M2 Tuflok ön torksuz breakaway, M2.5 numune 2, M2 numune 2'nin tekrarı."),
  p([new TextRun({ text: "Ham veri ve hesaplar: olcumler.xlsx (Veri, Düzenli Tablo ve Analiz sayfaları).", italics: true, color: "555555", size: 18 })], { spacing: { before: 160 } }),
];

const doc = new Document({
  creator: "Tork analizi",
  title: "Loctite ve Tuflok Kaplı Cıvatalarda Sıkma Torku – Breakaway İlişkisi",
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", next: "Normal",
        run: { font: FONT, size: 36, bold: true, color: NAVY }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 26, bold: true, color: NAVY }, paragraph: { spacing: { before: 260, after: 100 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 23, bold: true }, paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "Sayfa ", size: 16, color: "888888" }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "888888" }), new TextRun({ text: " / ", size: 16, color: "888888" }), new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: "888888" })] })] }) },
    children,
  }],
});
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(path.join(ROOT, "rapor", "tork_analizi_raporu.docx"), buf);
  console.log("ok");
});
