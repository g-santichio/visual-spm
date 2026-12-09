#!/usr/bin/env node
// Build a branded A4 report (self-contained HTML, prints to PDF) from a JSON spec.
//   node build-report.mjs <spec.json> [--mode <id>] [--out <dir>] [--name <basename>]
import fs from 'node:fs';
import path from 'node:path';
import { BuildError, findRoot, readJson, loadMode, loadTokens, loadLocale, validateMeta, parseArgs, listModes, tokensToCss, inline, plain, esc, dataUri } from './lib/core.mjs';

const KNOWN = ['p', 'subheading', 'bullets', 'numbered', 'table', 'callout', 'stats', 'note'];

function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = findRoot();
  const specFile = args._[0];
  if (!specFile) throw new BuildError('Usage: node build-report.mjs <spec.json> [--mode <id>] [--out <dir>] [--name <basename>]');
  const spec = readJson(specFile);
  const modeId = args.mode ?? spec.mode;
  if (!modeId) throw new BuildError(`No mode given. Pass --mode or set "mode" in the spec. Available: ${listModes(root).join(', ')}.`);
  const mode = loadMode(root, modeId);
  if (mode.logos.primary === '$partner') throw new BuildError(`Mode "${mode.id}" is for decks only.`);
  const L = loadLocale();
  const meta = validateMeta(spec, mode, L);
  const T = loadTokens(root, mode.brand);
  const c = (k) => T[`color.${k}`];
  const d = (k) => T[`font.size.document.${k}`];
  const stack = (fam) => (Array.isArray(fam) ? fam : [fam]).map((f) => (/\s/.test(f) ? `'${f}'` : f)).join(', ');
  const warnings = [];
  if (meta.placeholderAuthor) warnings.push('"author" still has the template placeholder. Replace it with the real name before delivering.');

  const rich = (t) => inline(t).map((r) => (r.b ? `<strong>${esc(r.t)}</strong>` : esc(r.t))).join('');
  const logo = (which, surface) => {
    const def = mode.logos[which];
    if (!def) return null;
    return dataUri(path.join(root, 'brands', def[surface === 'page' ? 'onLight' : surface === 'inverse' ? 'onDark' : 'onBrand']));
  };

  const block = (b, where) => {
    if (!KNOWN.includes(b.type)) throw new BuildError(`${where}: unknown block type "${b.type}". Use one of: ${KNOWN.join(', ')}.`);
    switch (b.type) {
      case 'p': return `<p>${rich(b.text)}</p>`;
      case 'note': return `<p class="note">${rich(b.text)}</p>`;
      case 'subheading': return `<h3>${esc(plain(b.text))}</h3>`;
      case 'bullets': return `<ul>${(b.items ?? []).map((i) => `<li>${rich(i)}</li>`).join('')}</ul>`;
      case 'numbered': return `<ol>${(b.items ?? []).map((i) => `<li>${rich(i)}</li>`).join('')}</ol>`;
      case 'callout': return `<div class="callout">${b.label ? `<span class="label">${esc(plain(b.label))}:</span> ` : ''}${rich(b.text)}</div>`;
      case 'stats': {
        const items = b.items ?? [];
        if (items.length < 1 || items.length > 4) throw new BuildError(`${where}: stats takes 1 to 4 items.`);
        return `<div class="stats">${items.map((s) => `<div class="stat"><div class="value">${esc(plain(s.value))}</div><div class="label">${rich(s.label)}</div></div>`).join('')}</div>`;
      }
      case 'table': {
        const cols = b.columns ?? [];
        const rows = b.rows ?? [];
        if (!cols.length || !rows.length) throw new BuildError(`${where}: table needs "columns" and "rows".`);
        rows.forEach((r, i) => { if (r.length !== cols.length) throw new BuildError(`${where}: row ${i + 1} has ${r.length} cells but there are ${cols.length} columns.`); });
        const head = cols.map((t, i) => `<th${i === b.highlightColumn ? ' class="hi"' : ''}>${esc(plain(t))}</th>`).join('');
        const body = rows.map((r) => `<tr>${r.map((cell) => `<td>${rich(cell)}</td>`).join('')}</tr>`).join('');
        return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>${b.caption ? `<p class="caption">${rich(b.caption)}</p>` : ''}`;
      }
      default: return '';
    }
  };

  const sections = spec.sections ?? [];
  if (!Array.isArray(sections) || !sections.length) throw new BuildError('"sections" must be a non-empty list.');
  const body = sections.map((s, si) => {
    if (!s.heading) throw new BuildError(`sections[${si}]: "heading" is required.`);
    const blocks = (s.blocks ?? []).map((b, bi) => block(b, `sections[${si}].blocks[${bi}]`)).join('\n');
    return `<section><h2><span class="n">${si + 1}.</span> ${esc(plain(s.heading))}</h2>\n${blocks}</section>`;
  }).join('\n');
  if (!spec.summary) warnings.push('No "summary" given. A report should open with the decision or the main conclusion.');

  const surface = mode.cover.surface;
  const cover = {
    inverse: { bg: c('surface.inverse'), title: c('text.inverse'), accent: c('text.inverse-accent'), body: c('text.inverse'), muted: c('text.inverse-muted'), boxBg: c('surface.brand'), boxText: c('text.on-brand-body') },
    brand: { bg: c('surface.brand'), title: c('text.on-brand-heading'), accent: c('text.on-brand-body'), body: c('text.on-brand-body'), muted: c('text.on-brand-body'), boxBg: c('surface.inverse'), boxText: c('text.inverse') },
    page: { bg: c('surface.page'), title: c('text.primary'), accent: c('text.accent'), body: c('text.secondary'), muted: c('text.muted'), boxBg: c('surface.inverse'), boxText: c('text.inverse') },
  }[surface];
  const byline = [meta.author, meta.team, meta.dateLabel].filter(Boolean).join(' · ');
  const footerText = [meta.classLabel, meta.footerOrg, meta.author, meta.dateLabel].filter(Boolean).join(' · ');
  const lockup = mode.lockup ? `<div class="lockup"><span>${esc(mode.lockup.label)}</span><img alt="" src="${logo('secondary', surface)}"></div>` : '';
  const radius = T['radius.card'];

  const html = `<!DOCTYPE html>
<html lang="${L.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="author" content="${esc(meta.author)}">
<meta name="date" content="${esc(spec.date)}">
<meta name="generator" content="visual-spm report builder (mode: ${esc(mode.id)})">
<title>${esc(meta.title)}</title>
<style>
${tokensToCss(T)}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { background: #2a2a2a; }
body { font-family: ${stack(T['font.family.body'])}; font-size: ${d('body')}; line-height: 1.55; color: ${c('text.primary')}; }
.sheet { width: 210mm; margin: 24px auto; background: ${c('surface.page')}; box-shadow: 0 2px 16px rgba(0,0,0,.45); }
.cover { height: 297mm; padding: 22mm 20mm 18mm; background: ${cover.bg}; color: ${cover.body}; display: flex; flex-direction: column; break-after: page; page: cover; }
.cover .logo { width: 62mm; }
.cover .mid { margin-top: auto; }
.cover .kicker { font-family: ${stack(T['font.family.heading'])}; font-weight: 700; font-size: 10.5pt; letter-spacing: .06em; text-transform: uppercase; color: ${cover.accent}; margin-bottom: 5mm; }
.cover h1 { font-family: ${stack(T['font.family.heading'])}; font-size: ${d('cover-title')}; line-height: 1.12; color: ${cover.title}; }
.cover .subtitle { font-size: 13pt; color: ${cover.accent}; margin-top: 6mm; }
.cover .byline { font-weight: 700; margin-top: 4mm; color: ${cover.body}; }
.cover .summary { margin-top: 10mm; padding: 5mm 6mm; border-radius: ${radius}; background: ${cover.boxBg}; color: ${cover.boxText}; font-size: 10.5pt; }
.cover .summary .label { font-weight: 700; }
.cover .bottom { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; font-size: ${d('small')}; color: ${cover.muted}; }
.lockup { text-align: right; }
.lockup span { display: block; font-size: 7pt; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; margin-bottom: 2mm; }
.lockup img { width: 38mm; }
.content { padding: 18mm 20mm 14mm; }
h2 { font-family: ${stack(T['font.family.heading'])}; font-size: ${d('h1')}; line-height: 1.2; margin: 9mm 0 3mm; break-after: avoid; }
section:first-child h2 { margin-top: 0; }
h2 .n { color: ${c('text.accent')}; }
h3 { font-family: ${stack(T['font.family.heading'])}; font-size: ${d('h2')}; margin: 6mm 0 2mm; break-after: avoid; }
p { margin: 0 0 3mm; color: ${c('text.primary')}; }
p.note, p.caption { font-size: ${d('small')}; color: ${c('text.muted')}; }
ul, ol { margin: 0 0 3mm 5mm; }
li { margin-bottom: 1.5mm; padding-left: 1mm; }
li::marker { color: ${c('text.accent')}; font-weight: 700; }
.callout { background: ${c('callout.bg')}; color: ${c('callout.text')}; border-radius: ${radius}; padding: 4mm 5mm; margin: 4mm 0; break-inside: avoid; }
.callout .label { color: ${c('callout.label')}; font-weight: 700; }
table { width: 100%; border-collapse: collapse; margin: 3mm 0 4mm; font-size: ${d('small')}; line-height: 1.4; }
th { background: ${c('table.header-bg')}; color: ${c('table.header-text')}; font-family: ${stack(T['font.family.heading'])}; text-align: left; padding: 2.2mm 2.5mm; }
th.hi { background: ${c('table.highlight-bg')}; color: ${c('table.highlight-text')}; }
td { padding: 2.2mm 2.5mm; border-bottom: 1px solid ${c('border.default')}; vertical-align: top; color: ${c('text.secondary')}; }
td:first-child { font-weight: 700; color: ${c('text.primary')}; }
tbody tr:nth-child(even) td { background: ${c('table.row-alt')}; }
tr { break-inside: avoid; }
.stats { display: flex; gap: 3mm; margin: 4mm 0; break-inside: avoid; }
.stat { flex: 1; background: ${c('surface.card')}; border-radius: ${radius}; padding: 4mm; ${c('surface.card') === c('surface.page') ? `border: 1px solid ${c('border.default')};` : ''} }
.stat:first-child { background: ${c('surface.brand')}; }
.stat .value { font-family: ${stack(T['font.family.heading'])}; font-weight: 700; font-size: 20pt; line-height: 1.1; color: ${c('text.accent')}; }
.stat:first-child .value { color: ${c('text.on-brand-heading')}; }
.stat .label { font-size: ${d('small')}; color: ${c('text.secondary')}; margin-top: 1.5mm; }
.stat:first-child .label { color: ${c('text.on-brand-body')}; }
.runfoot { display: flex; justify-content: space-between; align-items: center; padding: 0 20mm 10mm; font-size: ${d('caption')}; color: ${c('text.muted')}; }
.runfoot img { width: 30mm; }
@page { size: A4; margin: 18mm 20mm 22mm; @bottom-left { content: counter(page) "   ${footerText.replace(/"/g, '\\"')}"; font-family: ${stack(T['font.family.body'])}; font-size: ${d('caption')}; color: ${c('text.muted')}; } @bottom-right { content: ""; width: 30mm; background: url(${logo('primary', 'page')}) no-repeat right center / contain; } }
@page cover { margin: 0; @bottom-left { content: none; } @bottom-right { content: none; background: none; } }
@media print {
  html { background: none; }
  .sheet { width: auto; margin: 0; box-shadow: none; background: none; }
  .content { padding: 0; }
  .runfoot { display: none; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
</style>
</head>
<body>
<div class="sheet">
<header class="cover">
  <img class="logo" alt="${esc(meta.organization)}" src="${logo('primary', surface)}">
  <div class="mid">
    ${spec.kicker ? `<div class="kicker">${esc(spec.kicker)}</div>` : ''}
    <h1>${esc(meta.title)}</h1>
    ${meta.subtitle ? `<div class="subtitle">${esc(meta.subtitle)}</div>` : ''}
    <div class="byline">${esc(byline)}</div>
    ${spec.summary ? `<div class="summary">${spec.summary.label ? `<span class="label">${esc(plain(spec.summary.label))}:</span> ` : ''}${rich(spec.summary.text)}</div>` : ''}
  </div>
  <div class="bottom"><span>${esc(meta.classLabel)}</span>${lockup}</div>
</header>
<main class="content">
${body}
</main>
<footer class="runfoot"><span>${esc(footerText)}</span><img alt="" src="${logo('primary', 'page')}"></footer>
</div>
</body>
</html>
`;

  const outDir = path.resolve(args.out ?? path.dirname(path.resolve(specFile)));
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `${args.name ?? path.basename(specFile).replace(/\.json$/, '')}.html`);
  fs.writeFileSync(file, html);
  console.log(`mode: ${mode.id} | sections: ${sections.length} | author: ${meta.author} | date: ${meta.dateLabel}`);
  console.log(`wrote ${file}`);
  console.log('To get a PDF: open the file in Chrome or Edge and print to PDF (A4, default margins, background graphics on).');
  for (const w of warnings) console.error(`warning: ${w}`);
}

try { main(); } catch (e) {
  if (e instanceof BuildError) { console.error(`error: ${e.message}`); process.exit(1); }
  throw e;
}
