// Turns a deck spec into a list of slides made of simple primitives (rect, ellipse, text, image, table).
// All coordinates are in inches on a 13.333 x 7.5 slide. The HTML and PPTX backends draw the same primitives,
// so both outputs share one layout.
import path from 'node:path';
import fs from 'node:fs';
import { BuildError, inline, plain, fitImage, num } from './core.mjs';

export const W = 13.333;
export const H = 7.5;

const KNOWN = ['agenda', 'section', 'content', 'two-column', 'cards', 'stat', 'table', 'comparison', 'flow', 'quote', 'closing'];

export function layoutDeck(ctx) {
  const { spec, T, mode, meta, L, root } = ctx;
  const MX = num(T['slide.margin-x']);
  const CW = W - 2 * MX;
  const R = num(T['radius.card']);
  const sz = (k) => num(T[`font.size.slide.${k}`]);
  const c = (k) => T[`color.${k}`];
  const warn = ctx.warn;

  // ---------- primitives ----------
  const rect = (x, y, w, h, fill, o = {}) => ({ k: 'rect', x, y, w, h, fill, radius: o.radius ?? 0, line: o.line });
  const ellipse = (x, y, d, fill) => ({ k: 'ellipse', x, y, w: d, h: d, fill });
  const para = (t, o = {}) => ({ runs: typeof t === 'string' ? inline(t) : t, ...o });
  const text = (x, y, w, h, content, o = {}) => ({
    k: 'text', x, y, w, h,
    paras: (Array.isArray(content) ? content : [content]).map((p) => (typeof p === 'string' ? para(p) : p)),
    size: o.size ?? sz('body'), color: o.color ?? c('text.primary'), bold: !!o.bold, italic: !!o.italic,
    align: o.align ?? 'left', valign: o.valign ?? 'top', heading: !!o.heading,
  });
  const image = (file, box, align, valign) => ({ k: 'image', file, ...fitImage(file, box, align, valign) });
  const bullets = (items, o = {}) => (items ?? []).map((t) => para(t, { bullet: true, gap: o.gap ?? 8 }));

  // Rough height (inches) a list of strings needs at a given width and size. Used to keep cards from stretching.
  const estimate = (strings, w, size, gap = 8) => (strings ?? []).reduce((sum, t) => {
    const perLine = Math.max(8, Math.floor((w * 72) / (size * 0.52)));
    return sum + Math.ceil(Math.max(1, plain(t).length) / perLine) * ((size * 1.22) / 72) + gap / 72;
  }, 0);

  // ---------- logos and palettes ----------
  const logoFile = (which, surface) => {
    const def = mode.logos[which];
    if (!def) return null;
    const variant = surface === 'page' ? 'onLight' : surface === 'inverse' ? 'onDark' : 'onBrand';
    if (def === '$partner') {
      const p = spec.partner ?? {};
      const chosen = (variant !== 'onLight' && p.logoOnDark) || p.logo;
      if (!chosen) {
        warn('partner.logo is not set: a placeholder box is used. Add the path to your company logo (PNG).');
        return path.join(root, 'brands', 'partner-neutral', 'assets', 'partner-logo-placeholder.png');
      }
      const abs = path.resolve(ctx.specDir, chosen);
      if (!fs.existsSync(abs)) throw new BuildError(`partner logo not found: ${abs}`);
      return abs;
    }
    return path.join(root, 'brands', def[variant]);
  };
  const palette = (surface) => {
    if (surface === 'inverse') return { bg: c('surface.inverse'), title: c('text.inverse'), accent: c('text.inverse-accent'), body: c('text.inverse'), muted: c('text.inverse-muted') };
    if (surface === 'brand') return { bg: c('surface.brand'), title: c('text.on-brand-heading'), accent: c('text.on-brand-body'), body: c('text.on-brand-body'), muted: c('text.on-brand-body') };
    return { bg: c('surface.page'), title: c('text.primary'), accent: c('text.accent'), body: c('text.secondary'), muted: c('text.muted') };
  };
  const bgOf = (def) => ({ color: palette(def.surface).bg, image: def.image ? path.join(root, 'brands', def.image) : null });
  const byline = [meta.author, meta.team, meta.dateLabel].filter(Boolean).join(' · ');

  // ---------- shared pieces ----------
  const footerLine = [meta.classLabel, meta.footerOrg, meta.author, meta.dateLabel].filter(Boolean).join(' · ');
  const footer = () => {
    const fw = num(T['slide.footer-logo-width']);
    return [
      { k: 'pagenum', x: MX, y: 6.9, w: 0.4, h: 0.25, size: sz('caption'), color: c('text.accent') },
      text(MX + 0.42, 6.9, 8.6, 0.25, footerLine, { size: sz('caption'), color: c('text.muted'), valign: 'middle' }),
      image(logoFile('primary', 'page'), { x: W - MX - fw, y: 6.7, w: fw, h: 0.58 }, 'right', 'middle'),
    ];
  };
  const title = (t) => {
    if (!t) throw new BuildError('Every content slide needs a "title".');
    if (plain(t).length > 85) warn(`Title is long (${plain(t).length} chars) and may wrap to three lines: "${plain(t).slice(0, 50)}..."`);
    return text(MX, 0.45, CW, 0.95, plain(t), { size: sz('title'), bold: true, heading: true, valign: 'top' });
  };
  const sourceLine = (s) => (s.source ? [text(MX, 6.5, CW, 0.25, `${L.sources}: ${plain(s.source)}`, { size: sz('caption'), color: c('text.muted'), valign: 'middle' })] : []);
  const callout = (s, body) => {
    if (!s.callout) return [];
    const y = body.y + body.h + 0.18;
    const runs = [];
    if (s.callout.label) runs.push({ t: `${plain(s.callout.label)}: `, b: true, c: c('callout.label') });
    runs.push(...inline(s.callout.text));
    return [rect(MX, y, CW, 0.8, c('callout.bg'), { radius: R }), text(MX + 0.3, y, CW - 0.6, 0.8, [para(runs)], { size: sz('body-dense'), color: c('callout.text'), valign: 'middle' })];
  };
  const bodyBox = (s) => {
    const top = 1.55;
    let bottom = s.source ? 6.35 : 6.45;
    if (s.callout) bottom -= 0.98;
    return { x: MX, y: top, w: CW, h: bottom - top };
  };
  const badge = (x, y, d, label) => [
    ellipse(x, y, d, c('surface.brand')),
    text(x, y, d, d, String(label), { size: d > 0.5 ? 15 : 12, bold: true, color: c('text.on-brand-heading'), align: 'center', valign: 'middle', heading: true }),
  ];

  // ---------- slide types ----------
  const types = {
    agenda(s) {
      const b = bodyBox(s);
      const items = s.items ?? [];
      if (!items.length) throw new BuildError('agenda: "items" is empty.');
      if (items.length > 10) warn('agenda: more than 10 items will not fit.');
      const cols = items.length > 5 ? 2 : 1;
      const perCol = Math.ceil(items.length / cols);
      const colW = (b.w - (cols - 1) * 0.5) / cols;
      const rowH = Math.min(0.85, b.h / perCol);
      const out = [];
      items.forEach((it, i) => {
        const col = Math.floor(i / perCol);
        const x = b.x + col * (colW + 0.5);
        const y = b.y + (i % perCol) * rowH;
        out.push(...badge(x, y + (rowH - 0.5) / 2, 0.5, i + 1));
        out.push(text(x + 0.75, y, colW - 0.75, rowH, it, { size: sz('lead'), valign: 'middle' }));
      });
      return out;
    },

    content(s) {
      const b = bodyBox(s);
      const out = [];
      let y = b.y;
      let w = b.w;
      if (s.image) {
        const file = path.resolve(ctx.specDir, s.image);
        if (!fs.existsSync(file)) throw new BuildError(`content: image not found: ${file}`);
        w = b.w * 0.5;
        out.push(image(file, { x: b.x + w + 0.4, y: b.y, w: b.w - w - 0.4, h: b.h }, 'center', 'middle'));
      }
      if (s.lead) {
        const lh = plain(s.lead).length > (w > 8 ? 120 : 60) ? 1.05 : 0.7;
        out.push(text(b.x, y, w, lh, s.lead, { size: sz('lead'), color: c('text.secondary') }));
        y += lh + 0.15;
      }
      const items = s.bullets ?? [];
      if (!s.lead && !items.length) throw new BuildError(`content: slide "${plain(s.title)}" has no "lead" and no "bullets".`);
      if (items.length > 6) warn(`content: "${plain(s.title)}" has ${items.length} bullets. Six is the limit; split the slide.`);
      const dense = items.length > 4 || items.some((t) => plain(t).length > 130);
      if (items.length) out.push(text(b.x, y, w, b.y + b.h - y, bullets(items, { gap: dense ? 7 : 10 }), { size: dense ? sz('body-dense') : sz('body') }));
      return out;
    },

    'two-column'(s, b) {
      const gap = 0.35;
      const w = (b.w - gap) / 2;
      const out = [];
      if (!s.left || !s.right) throw new BuildError('two-column: both "left" and "right" are required.');
      const need = Math.max(...[s.left, s.right].map((col) => estimate([col.text, ...(col.bullets ?? [])].filter(Boolean), w - 0.6, sz('body-dense')))) + 1.3;
      b.h = Math.min(b.h, Math.max(2.6, need));
      [s.left, s.right].forEach((col, i) => {
        const x = b.x + i * (w + gap);
        out.push(rect(x, b.y, w, b.h, c('surface.card'), { radius: R }));
        let y = b.y + 0.3;
        if (col.heading) {
          out.push(text(x + 0.3, y, w - 0.6, 0.45, plain(col.heading), { size: sz('lead'), bold: true, heading: true, color: i === 1 && col.accent !== false ? c('text.accent') : c('text.primary') }));
          y += 0.6;
        }
        const paras = [];
        if (col.text) paras.push(para(col.text, { gap: 8 }));
        paras.push(...bullets(col.bullets));
        if ((col.bullets ?? []).length > 6) warn('two-column: more than 6 bullets in one column will overflow.');
        out.push(text(x + 0.3, y, w - 0.6, b.y + b.h - y - 0.25, paras, { size: sz('body-dense') }));
      });
      return out;
    },

    cards(s, b) {
      const cards = s.cards ?? [];
      if (cards.length < 2 || cards.length > 6) throw new BuildError('cards: use 2 to 6 cards.');
      const out = [];
      let top = b.y;
      if (s.lead) { out.push(text(b.x, top, b.w, 0.7, s.lead, { size: sz('lead'), color: c('text.secondary') })); top += 0.85; }
      const rows = cards.length > 4 ? 2 : 1;
      const perRow = Math.ceil(cards.length / rows);
      const gap = 0.3;
      const cw = (b.w - gap * (perRow - 1)) / perRow;
      const avail = (b.y + b.h - top - gap * (rows - 1)) / rows;
      const need = Math.max(...cards.map((card) => estimate([card.text ?? ''], cw - 0.56, sz('body-dense'), 0))) + 1.95;
      const ch = Math.min(avail, Math.max(2.4, need));
      const compact = avail < 2.4;
      b.h = top + rows * ch + (rows - 1) * gap - b.y;
      cards.forEach((card, i) => {
        const x = b.x + (i % perRow) * (cw + gap);
        const y = top + Math.floor(i / perRow) * (ch + gap);
        out.push(rect(x, y, cw, ch, c('surface.card'), { radius: R }));
        const d = compact ? 0.42 : 0.55;
        out.push(...badge(x + 0.28, y + 0.28, d, card.badge ?? i + 1));
        const ty = compact ? y + 0.25 : y + 1.0;
        const tx = compact ? x + 0.28 + d + 0.2 : x + 0.28;
        const tw = x + cw - 0.28 - tx;
        out.push(text(tx, ty, tw, 0.5, plain(card.title), { size: compact ? sz('body-dense') : sz('body'), bold: true, heading: true, valign: compact ? 'middle' : 'top' }));
        if (card.text) out.push(text(x + 0.28, ty + (compact ? 0.6 : 0.6), cw - 0.56, y + ch - ty - 0.75, card.text, { size: compact ? sz('small') : sz('body-dense'), color: c('text.secondary') }));
        if (plain(card.text).length > (compact ? 150 : 230)) warn(`cards: text of "${plain(card.title)}" is long and may overflow.`);
      });
      return out;
    },

    stat(s) {
      const b = bodyBox(s);
      const stats = s.stats ?? [];
      if (stats.length < 1 || stats.length > 4) throw new BuildError('stat: use 1 to 4 numbers.');
      const out = [];
      let top = b.y;
      if (s.lead) { out.push(text(b.x, top, b.w, 0.7, s.lead, { size: sz('lead'), color: c('text.secondary') })); top += 0.9; }
      const gap = 0.3;
      const cw = (b.w - gap * (stats.length - 1)) / stats.length;
      const ch = Math.min(3.2, b.y + b.h - top);
      stats.forEach((st, i) => {
        const x = b.x + i * (cw + gap);
        const hero = st.highlight === true;
        out.push(rect(x, top, cw, ch, hero ? c('surface.brand') : c('surface.card'), { radius: R }));
        if (plain(st.value).length > 9 && stats.length > 2) warn(`stat: value "${st.value}" is long for a ${stats.length}-number row.`);
        out.push(text(x + 0.3, top + 0.3, cw - 0.6, 1.2, plain(st.value), { size: sz('stat'), bold: true, heading: true, color: hero ? c('text.on-brand-heading') : c('text.accent'), valign: 'middle' }));
        out.push(text(x + 0.3, top + 1.6, cw - 0.6, ch - 1.85, st.label, { size: sz('body-dense'), color: hero ? c('text.on-brand-body') : c('text.secondary') }));
      });
      return out;
    },

    table(s) {
      const b = bodyBox(s);
      const cols = s.columns ?? [];
      const rows = s.rows ?? [];
      if (!cols.length || !rows.length) throw new BuildError('table: "columns" and "rows" are required.');
      if (rows.length > 8) warn(`table: ${rows.length} rows. More than 8 rows will not fit on one slide.`);
      if (cols.length > 6) warn('table: more than 6 columns becomes unreadable.');
      rows.forEach((r, i) => { if (r.length !== cols.length) throw new BuildError(`table: row ${i + 1} has ${r.length} cells but there are ${cols.length} columns.`); });
      const weights = s.widths ?? cols.map((_, i) => (i === 0 ? 1.3 : 1));
      const total = weights.reduce((a, v) => a + v, 0);
      const hi = Number.isInteger(s.highlightColumn) ? s.highlightColumn : -1;
      const size = rows.length > 6 || cols.length > 4 ? sz('small') - 1 : sz('small');
      return [{
        k: 'table', x: b.x, y: b.y, w: b.w, colW: weights.map((v) => (b.w * v) / total), size,
        head: cols.map((t, i) => ({ t: plain(t), fill: i === hi ? c('table.highlight-bg') : c('table.header-bg'), color: i === hi ? c('table.highlight-text') : c('table.header-text') })),
        rows: rows.map((r, ri) => r.map((cell, ci) => ({ t: plain(cell), bold: ci === 0, fill: ri % 2 === 1 ? c('table.row-alt') : c('surface.page'), color: ci === 0 ? c('text.primary') : c('text.secondary') }))),
        border: c('border.default'),
      }];
    },

    comparison(s, b) {
      const gap = 0.35;
      const w = (b.w - gap) / 2;
      const out = [];
      if (!s.left || !s.right) throw new BuildError('comparison: both "left" and "right" are required.');
      const need = Math.max(...[s.left, s.right].map((side) => estimate(side.items, w - 0.6, sz('body-dense')))) + 1.4;
      b.h = Math.min(b.h, Math.max(2.6, need));
      [s.left, s.right].forEach((side, i) => {
        const x = b.x + i * (w + gap);
        const strong = i === 1;
        out.push(rect(x, b.y, w, b.h, strong ? c('surface.brand') : c('surface.card'), { radius: R }));
        out.push(text(x + 0.3, b.y + 0.3, w - 0.6, 0.5, plain(side.label), { size: sz('lead'), bold: true, heading: true, color: strong ? c('text.on-brand-heading') : c('text.secondary') }));
        if ((side.items ?? []).length > 6) warn('comparison: more than 6 items per side will overflow.');
        out.push(text(x + 0.3, b.y + 0.95, w - 0.6, b.h - 1.2, bullets(side.items), { size: sz('body-dense'), color: strong ? c('text.on-brand-body') : c('text.primary') }));
      });
      return out;
    },

    flow(s) {
      const b = bodyBox(s);
      const steps = s.steps ?? [];
      if (steps.length < 2 || steps.length > 5) throw new BuildError('flow: use 2 to 5 steps.');
      const out = [];
      let top = b.y;
      if (s.lead) { out.push(text(b.x, top, b.w, 0.7, s.lead, { size: sz('lead'), color: c('text.secondary') })); top += 0.9; }
      const arrow = 0.5;
      const bw = (b.w - arrow * (steps.length - 1)) / steps.length;
      const bh = Math.min(2.4, b.y + b.h - top - (s.note ? 0.6 : 0));
      steps.forEach((st, i) => {
        const x = b.x + i * (bw + arrow);
        const strong = st.highlight === true;
        out.push(rect(x, top, bw, bh, strong ? c('surface.brand') : c('surface.card'), { radius: R }));
        out.push(text(x + 0.22, top + 0.22, bw - 0.44, 0.3, String(i + 1).padStart(2, '0'), { size: sz('small'), bold: true, color: strong ? c('text.on-brand-body') : c('text.accent') }));
        out.push(text(x + 0.22, top + 0.58, bw - 0.44, 0.6, plain(st.title), { size: steps.length > 4 ? sz('body-dense') : sz('body'), bold: true, heading: true, color: strong ? c('text.on-brand-heading') : c('text.primary') }));
        if (st.text) out.push(text(x + 0.22, top + 1.2, bw - 0.44, bh - 1.35, st.text, { size: sz('small'), color: strong ? c('text.on-brand-body') : c('text.secondary') }));
        if (i < steps.length - 1) out.push(text(x + bw, top, arrow, bh, '→', { size: 20, color: c('text.muted'), align: 'center', valign: 'middle' }));
      });
      if (s.note) out.push(text(b.x, top + bh + 0.2, b.w, 0.4, s.note, { size: sz('small'), color: c('text.secondary'), italic: true }));
      return out;
    },

    quote(s) {
      const b = bodyBox(s);
      if (!s.quote) throw new BuildError('quote: "quote" is required.');
      const points = s.points ?? [];
      const w = points.length ? b.w * 0.46 : b.w;
      const out = [rect(b.x, b.y, w, b.h, c('surface.brand'), { radius: R })];
      out.push(text(b.x + 0.4, b.y + 0.2, 1, 0.9, '“', { size: 60, bold: true, color: c('text.on-brand-heading'), heading: true }));
      if (plain(s.quote).length > 160) warn('quote: keep the quote under 160 characters.');
      out.push(text(b.x + 0.4, b.y + 1.1, w - 0.8, b.h - 2.1, plain(s.quote), { size: plain(s.quote).length > 90 ? 22 : 26, bold: true, heading: true, color: c('text.on-brand-heading') }));
      if (s.attribution) out.push(text(b.x + 0.4, b.y + b.h - 0.9, w - 0.8, 0.6, s.attribution, { size: sz('small'), color: c('text.on-brand-body'), valign: 'bottom' }));
      if (points.length > 3) warn('quote: only 3 supporting points fit.');
      const px = b.x + w + 0.45;
      const ph = b.h / Math.max(points.length, 3);
      points.slice(0, 3).forEach((p, i) => {
        const y = b.y + i * ph;
        out.push(...badge(px, y + 0.05, 0.55, i + 1));
        out.push(text(px + 0.8, y, b.x + b.w - px - 0.8, 0.5, plain(p.title), { size: sz('body'), bold: true, heading: true, valign: 'middle' }));
        if (p.text) out.push(text(px + 0.8, y + 0.55, b.x + b.w - px - 0.8, ph - 0.65, p.text, { size: sz('body-dense'), color: c('text.secondary') }));
      });
      return out;
    },
  };

  // ---------- full-bleed slides ----------
  const lockup = (surface) => {
    if (!mode.lockup) return [];
    const p = palette(surface);
    const lw = mode.lockup.logoWidth;
    return [
      text(W - MX - 3.5, 5.72, 3.5, 0.25, mode.lockup.label.toUpperCase(), { size: sz('caption'), color: p.muted, align: 'right', valign: 'middle', bold: true }),
      image(logoFile('secondary', surface), { x: W - MX - lw, y: 6.05, w: lw, h: 0.85 }, 'right', 'top'),
    ];
  };

  const cover = () => {
    const def = mode.cover;
    const p = palette(def.surface);
    const safe = { top: 0.55, bottom: 0.45, ...(def.safeArea ?? {}) };
    const lw = num(T['slide.cover-logo-width']);
    const titleY = safe.top + 1.25;
    const titleBottom = Math.max(4.25, titleY + 1.6);
    if (meta.title.length > 70) warn(`Cover title is long (${meta.title.length} chars). Aim for two lines at most.`);
    const items = [
      image(logoFile('primary', def.surface), { x: MX, y: safe.top, w: lw, h: 1.0 }, 'left', 'top'),
      text(MX, titleY, 9.6, titleBottom - titleY, meta.title, { size: sz('cover-title'), bold: true, heading: true, color: p.title, valign: 'bottom' }),
    ];
    let y = titleBottom + 0.15;
    if (meta.subtitle) { items.push(text(MX, y, 9.6, 0.5, meta.subtitle, { size: sz('lead'), color: p.accent, valign: 'middle' })); y += 0.6; }
    items.push(text(MX, y, 9.6, 0.4, byline, { size: sz('body-dense'), color: p.body, valign: 'middle', bold: true }));
    items.push(text(MX, H - safe.bottom - 0.3, 6, 0.3, meta.classLabel, { size: sz('caption') + 1, color: p.muted, valign: 'middle' }));
    items.push(...lockup(def.surface));
    return { name: 'cover', master: 'COVER', bg: bgOf(def), items, footer: false };
  };

  const section = (s) => {
    const def = mode.section;
    const p = palette(def.surface);
    if (!s.title) throw new BuildError('section: "title" is required.');
    const items = [];
    if (s.number) items.push(text(MX, 2.0, 4, 0.5, String(s.number), { size: sz('lead'), bold: true, color: p.accent, valign: 'bottom' }));
    items.push(text(MX, 2.55, 10, 1.6, plain(s.title), { size: sz('section-title'), bold: true, heading: true, color: p.title, valign: 'bottom' }));
    if (s.subtitle) items.push(text(MX, 4.3, 10, 0.6, s.subtitle, { size: sz('lead'), color: p.body }));
    return { name: 'section', master: 'SECTION', bg: bgOf(def), items, footer: false };
  };

  const closing = (s) => {
    const def = mode.closing;
    const p = palette(def.surface);
    const fw = num(T['slide.cover-logo-width']);
    const items = [
      image(logoFile('primary', def.surface), { x: MX, y: 0.55, w: fw * 0.8, h: 0.85 }, 'left', 'top'),
      text(MX, 2.3, 10, 1.3, plain(s.title ?? L.thanks), { size: sz('cover-title'), bold: true, heading: true, color: p.title, valign: 'bottom' }),
    ];
    let y = 3.8;
    if (s.message) { items.push(text(MX, y, 9.6, 0.9, s.message, { size: sz('lead'), color: p.body })); y += 1.0; }
    if (s.contact) { items.push(text(MX, y, 9.6, 0.4, s.contact, { size: sz('body-dense'), color: p.accent, valign: 'middle' })); }
    items.push(text(MX, 6.75, 7.5, 0.3, [byline, meta.classLabel].join(' · '), { size: sz('caption') + 1, color: p.muted, valign: 'middle' }));
    items.push(...lockup(def.surface));
    return { name: 'closing', master: 'CLOSING', bg: bgOf(def), items, footer: false, notes: s.notes };
  };

  // ---------- assemble ----------
  const slides = [cover()];
  const list = spec.slides ?? [];
  if (!Array.isArray(list) || !list.length) throw new BuildError('"slides" must be a non-empty list.');
  list.forEach((s, i) => {
    const where = `slides[${i}] (${s.type ?? 'no type'})`;
    if (!KNOWN.includes(s.type)) throw new BuildError(`${where}: unknown slide type. Use one of: ${KNOWN.join(', ')}.`);
    try {
      if (s.type === 'section') slides.push({ ...section(s), notes: s.notes });
      else if (s.type === 'closing') slides.push(closing(s));
      else {
        const b = bodyBox(s);
        const bodyItems = types[s.type](s, b);
        slides.push({
          name: s.type, master: 'CONTENT', bg: { color: c('surface.page'), image: null }, footer: true, notes: s.notes,
          items: [title(s.type === 'agenda' ? s.title ?? L.agenda : s.title), ...bodyItems, ...callout(s, b), ...sourceLine(s)],
        });
      }
    } catch (e) {
      if (e instanceof BuildError) throw new BuildError(`${where}: ${e.message}`);
      throw e;
    }
  });
  if (list[list.length - 1].type !== 'closing') warn('The deck does not end with a "closing" slide.');
  if (list.length > 25) warn(`The deck has ${list.length} slides. Consider moving detail to an appendix or a report.`);

  return { slides, footer: footer(), pageBg: c('surface.page'), masters: { COVER: bgOf(mode.cover), SECTION: bgOf(mode.section), CLOSING: bgOf(mode.closing) } };
}
