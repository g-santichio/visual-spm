#!/usr/bin/env node
// Generate tokens.css (CSS custom properties) next to every brands/<brand>/tokens.json
// and print the contrast of the text/background pairs the layouts rely on.
import fs from 'node:fs';
import path from 'node:path';
import { findRoot, loadTokens, tokensToCss, contrast } from './lib/core.mjs';

const root = findRoot();
const PAIRS = [
  ['text.primary', 'surface.page', 4.5], ['text.secondary', 'surface.page', 4.5], ['text.muted', 'surface.page', 4.5],
  ['text.secondary', 'surface.card', 4.5], ['text.muted', 'surface.card', 4.5], ['text.accent', 'surface.page', 3],
  ['text.inverse', 'surface.inverse', 4.5], ['text.inverse-muted', 'surface.inverse', 4.5], ['text.inverse-accent', 'surface.inverse', 4.5],
  ['text.on-brand-heading', 'surface.brand', 3], ['text.on-brand-body', 'surface.brand', 4.5],
  ['table.header-text', 'table.header-bg', 4.5], ['table.highlight-text', 'table.highlight-bg', 4.5],
  ['callout.text', 'callout.bg', 4.5], ['callout.label', 'callout.bg', 4.5],
];
let failures = 0;
for (const brand of fs.readdirSync(path.join(root, 'brands'))) {
  const dir = path.join(root, 'brands', brand);
  if (!fs.existsSync(path.join(dir, 'tokens.json'))) continue;
  const T = loadTokens(root, brand);
  fs.writeFileSync(path.join(dir, 'tokens.css'), `/* Generated from tokens.json by scripts/build-tokens.mjs. Do not edit. */\n${tokensToCss(T)}`);
  console.log(`\n${brand}: wrote tokens.css (${Object.keys(T).length} tokens)`);
  for (const [fg, bg, min] of PAIRS) {
    const ratio = contrast(T[`color.${fg}`], T[`color.${bg}`]);
    const ok = ratio >= min;
    if (!ok) failures++;
    console.log(`  ${ok ? 'ok  ' : 'LOW '} ${ratio.toFixed(2).padStart(5)}:1 (min ${min})  ${fg} on ${bg}`);
  }
}
console.log(failures ? `\n${failures} pair(s) below the target. See the "Contrast" section of each design-system.md.` : '\nAll pairs meet their target.');
