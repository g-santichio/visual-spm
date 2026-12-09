#!/usr/bin/env node
// Build a branded deck from a JSON spec.
//   node build-deck.mjs <spec.json> [--mode <id>] [--out <dir>] [--name <basename>] [--format pptx,html] [--safe-fonts | --brand-fonts]
//   node build-deck.mjs --list-modes
import fs from 'node:fs';
import path from 'node:path';
import { BuildError, findRoot, readJson, loadMode, loadTokens, loadLocale, validateMeta, parseArgs, listModes, contrast, fontInstalled, SCRIPTS_DIR } from './lib/core.mjs';
import { layoutDeck } from './lib/deck-layout.mjs';
import { renderHtml } from './lib/deck-html.mjs';
import { renderPptx, loadPptxGen } from './lib/deck-pptx.mjs';

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = findRoot();
  if (args['list-modes']) {
    for (const id of listModes(root)) console.log(`${id}\t${loadMode(root, id).description}`);
    return 0;
  }
  const specFile = args._[0];
  if (!specFile) throw new BuildError('Usage: node build-deck.mjs <spec.json> [--mode <id>] [--out <dir>] [--name <basename>] [--format pptx,html] [--safe-fonts | --brand-fonts]');
  const spec = readJson(specFile);
  const modeId = args.mode ?? spec.mode;
  if (!modeId) throw new BuildError(`No mode given. Pass --mode or set "mode" in the spec. Available: ${listModes(root).join(', ')}.`);
  const mode = loadMode(root, modeId);
  const locale = loadLocale();
  const meta = validateMeta(spec, mode, locale);
  const T = loadTokens(root, mode.brand);
  const partnerColor = spec.partner?.primaryColor;
  if (partnerColor) {
    if (mode.logos.primary !== '$partner') throw new BuildError(`partner.primaryColor is only allowed in a partner mode, not in "${mode.id}". Brand colors are fixed.`);
    if (!/^#[0-9a-fA-F]{6}$/.test(partnerColor)) throw new BuildError('partner.primaryColor must be a hex color such as #0057B8.');
    for (const k of Object.keys(T)) if (T[k] === T['color.brand.primary'] && k !== 'color.brand.primary') T[k] = partnerColor;
    T['color.brand.primary'] = partnerColor;
    // Text on the partner color is black or white, whichever reads better.
    const onBrand = contrast(partnerColor, '#FFFFFF') >= contrast(partnerColor, '#000000') ? '#FFFFFF' : '#000000';
    for (const k of ['color.text.on-brand-heading', 'color.text.on-brand-body', 'color.table.highlight-text']) T[k] = onBrand;
  }

  const warnings = [];
  if (partnerColor && contrast(partnerColor, T['color.surface.page']) < 3) {
    warnings.push(`partner.primaryColor ${partnerColor} is too light to be used for text on white (contrast below 3:1). Labels and numbers will be hard to read.`);
  }
  let safeFonts = !!args['safe-fonts'] || !!mode.safeFonts;
  if (!safeFonts && !args['brand-fonts'] && T['font.office-requires-install'] && !fontInstalled(T['font.family.office'])) {
    safeFonts = true;
    warnings.push(`${T['font.family.office']} is not installed on this machine, so the PPTX uses ${T['font.family.office-safe']}. Install the brand font, or pass --brand-fonts if the file will be opened on a machine that has it.`);
  }
  const ctx = { spec, specDir: path.dirname(path.resolve(specFile)), root, mode, meta, T, L: locale, safeFonts, warn: (m) => { if (!warnings.includes(m)) warnings.push(m); } };
  const deck = layoutDeck(ctx);
  if (meta.placeholderAuthor) ctx.warn('"author" still has the template placeholder. Replace it with the real name before delivering.');
  // Debug aid: --only <n> keeps a single slide (used to preview one slide at a time).
  if (args.only) deck.slides = [deck.slides[Number(args.only) - 1]].filter(Boolean);

  const outDir = path.resolve(args.out ?? ctx.specDir);
  fs.mkdirSync(outDir, { recursive: true });
  const base = args.name ?? path.basename(specFile).replace(/\.json$/, '');
  const formats = String(args.format ?? 'pptx,html').split(',').map((f) => f.trim());
  const written = [];
  let code = 0;

  if (formats.includes('html')) {
    const file = path.join(outDir, `${base}.html`);
    fs.writeFileSync(file, renderHtml(deck, ctx));
    written.push(file);
  }
  if (formats.includes('pptx')) {
    if (await loadPptxGen()) {
      const file = path.join(outDir, `${base}.pptx`);
      await renderPptx(deck, ctx, file);
      written.push(file);
    } else {
      console.error(`PPTX skipped: the pptxgenjs package is missing. Run this once, then build again:\n  npm install --prefix "${SCRIPTS_DIR}"`);
      code = 2;
    }
  }

  console.log(`mode: ${mode.id} | slides: ${deck.slides.length} | author: ${meta.author} | date: ${meta.dateLabel}`);
  for (const f of written) console.log(`wrote ${f}`);
  for (const w of warnings) console.error(`warning: ${w}`);
  return code;
}

main().then((code) => process.exit(code)).catch((e) => {
  if (e instanceof BuildError) { console.error(`error: ${e.message}`); process.exit(1); }
  console.error(e); process.exit(1);
});
