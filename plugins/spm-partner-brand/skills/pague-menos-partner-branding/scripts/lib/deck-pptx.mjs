// PPTX backend: draws the layout primitives with pptxgenjs, using real slide masters
// (COVER, SECTION, CONTENT, CLOSING) so slides added later in PowerPoint keep the brand frame.
import { BuildError } from './core.mjs';

const hex = (color) => String(color).replace('#', '').toUpperCase();

export async function loadPptxGen() {
  try {
    const mod = await import('pptxgenjs');
    return mod.default?.default ?? mod.default ?? mod;
  } catch {
    return null;
  }
}

export async function renderPptx(deck, ctx, outFile) {
  const { T, meta, mode } = ctx;
  const PptxGen = await loadPptxGen();
  if (!PptxGen) throw new BuildError('pptxgenjs is not installed.');
  const face = ctx.safeFonts ? T['font.family.office-safe'] : T['font.family.office'];

  const pptx = new PptxGen();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = meta.author;
  pptx.company = meta.organization;
  pptx.title = meta.title;
  pptx.subject = [meta.classLabel, meta.dateLabel].join(' · ');
  pptx.theme = { headFontFace: face, bodyFontFace: face };

  const background = (bg) => (bg.image ? { path: bg.image } : { color: hex(bg.color) });
  const textOpts = (it) => ({
    x: it.x, y: it.y, w: it.w, h: it.h, margin: 0, fontFace: face, fontSize: it.size, color: hex(it.color),
    bold: it.bold, italic: it.italic, align: it.align, valign: it.valign === 'middle' ? 'middle' : it.valign, fit: 'none',
  });
  const textRuns = (it) => {
    const out = [];
    it.paras.forEach((p, pi) => {
      const last = pi === it.paras.length - 1;
      p.runs.forEach((r, ri) => {
        const o = { breakLine: ri === p.runs.length - 1 && !last };
        if (r.b) o.bold = true;
        if (r.c) o.color = hex(r.c);
        if (p.bullet) o.bullet = { indent: Math.round(it.size * 1.15) };
        if (p.gap) o.paraSpaceAfter = p.gap;
        out.push({ text: r.t, options: o });
      });
    });
    return out;
  };

  // Masters. The content master carries the footer: classification, author, date, logo and slide number.
  for (const [name, bg] of Object.entries(deck.masters)) pptx.defineSlideMaster({ title: name, background: background(bg) });
  const footerObjects = [];
  let slideNumber;
  for (const it of deck.footer) {
    if (it.k === 'pagenum') slideNumber = { x: it.x, y: it.y, w: it.w, h: it.h, fontFace: face, fontSize: it.size, color: hex(it.color), bold: true, margin: 0 };
    else if (it.k === 'text') footerObjects.push({ text: { text: it.paras.map((p) => p.runs.map((r) => r.t).join('')).join(' '), options: textOpts(it) } });
    else if (it.k === 'image') footerObjects.push({ image: { path: it.file, x: it.x, y: it.y, w: it.w, h: it.h } });
  }
  pptx.defineSlideMaster({ title: 'CONTENT', background: { color: hex(deck.pageBg) }, objects: footerObjects, slideNumber });

  for (const s of deck.slides) {
    const slide = pptx.addSlide({ masterName: s.master });
    for (const it of s.items) {
      if (it.k === 'rect') {
        const o = { x: it.x, y: it.y, w: it.w, h: it.h, fill: { color: hex(it.fill) }, line: it.line ? { color: hex(it.line), width: 0.75 } : { type: 'none' } };
        if (it.radius > 0) slide.addShape(pptx.ShapeType.roundRect, { ...o, rectRadius: it.radius });
        else slide.addShape(pptx.ShapeType.rect, o);
      } else if (it.k === 'ellipse') {
        slide.addShape(pptx.ShapeType.ellipse, { x: it.x, y: it.y, w: it.w, h: it.h, fill: { color: hex(it.fill) }, line: { type: 'none' } });
      } else if (it.k === 'image') {
        slide.addImage({ path: it.file, x: it.x, y: it.y, w: it.w, h: it.h });
      } else if (it.k === 'text') {
        slide.addText(textRuns(it), textOpts(it));
      } else if (it.k === 'table') {
        const border = { type: 'solid', pt: 0.5, color: hex(it.border) };
        const none = { type: 'none' };
        const cell = (t, o) => ({ text: t, options: { ...o, border: [none, none, border, none], margin: [7, 8, 7, 8], valign: 'middle' } });
        const rows = [
          it.head.map((h) => cell(h.t, { bold: true, color: hex(h.color), fill: { color: hex(h.fill) } })),
          ...it.rows.map((r) => r.map((c) => cell(c.t, { bold: !!c.bold, color: hex(c.color), fill: { color: hex(c.fill) } }))),
        ];
        slide.addTable(rows, { x: it.x, y: it.y, w: it.w, colW: it.colW, fontFace: face, fontSize: it.size });
      }
    }
    if (s.notes) slide.addNotes(String(s.notes));
  }
  await pptx.writeFile({ fileName: outFile });
}
