#!/usr/bin/env node
// Copy the single source of truth (brands/, modes/, scripts/, docs/, templates/) into each skill,
// so every skill is self-contained and can be installed or uploaded on its own.
// Run after any change to tokens, guides, builders or templates:  node scripts/sync-plugins.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DECK_SCRIPTS = ['build-deck.mjs', 'lib/core.mjs', 'lib/deck-layout.mjs', 'lib/deck-html.mjs', 'lib/deck-pptx.mjs', 'locale/pt-BR.json', 'package.json'];
const REPORT_SCRIPTS = ['build-report.mjs', 'lib/core.mjs', 'locale/pt-BR.json'];
const INTERNAL_BRANDS = { 'pague-menos': 'all', labspm: 'all' };
const INTERNAL_MODES = ['pague-menos', 'labspm', 'hybrid'];
const GUIDES = {
  'pague-menos-brand-guide.md': 'brands/pague-menos/brand-guide.md',
  'pague-menos-design-system.md': 'brands/pague-menos/design-system.md',
  'labspm-brand-guide.md': 'brands/labspm/brand-guide.md',
  'labspm-design-system.md': 'brands/labspm/design-system.md',
  'mode-selection.md': 'brands/mode-selection.md',
};

const SKILLS = [
  {
    dir: 'plugins/spm-brand/skills/spm-presentation',
    scripts: DECK_SCRIPTS, brands: INTERNAL_BRANDS, modes: INTERNAL_MODES,
    references: { ...GUIDES, 'deck-spec.md': 'docs/deck-spec.md' },
    templates: ['deck-template.json'],
  },
  {
    dir: 'plugins/spm-brand/skills/spm-report',
    scripts: REPORT_SCRIPTS, brands: INTERNAL_BRANDS, modes: INTERNAL_MODES,
    references: { ...GUIDES, 'report-spec.md': 'docs/report-spec.md' },
    templates: ['report-template.json'],
  },
  {
    dir: 'plugins/spm-brand/skills/spm-brand-review',
    references: GUIDES,
  },
  {
    // External plugin: Pague Menos logo files and the neutral token set only.
    dir: 'plugins/spm-partner-brand/skills/pague-menos-partner-branding',
    scripts: DECK_SCRIPTS, brands: { 'pague-menos': 'logo-only', 'partner-neutral': 'all' }, modes: ['partner'],
    references: { 'pague-menos-brand-guide.md': 'brands/pague-menos/brand-guide.md', 'deck-spec.md': 'docs/deck-spec.md' },
    templates: ['partner-deck-template.json'],
  },
];

const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.cpSync(from, to, { recursive: true }); };
const reset = (dir) => { fs.rmSync(dir, { recursive: true, force: true }); };
let files = 0;
const count = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).length;

for (const s of SKILLS) {
  const dir = path.join(ROOT, s.dir);
  // Only generated folders are reset. SKILL.md and hand-written references are left alone.
  reset(path.join(dir, 'scripts'));
  reset(path.join(dir, 'assets'));
  for (const f of s.scripts ?? []) copy(path.join(ROOT, 'scripts', f), path.join(dir, 'scripts', f));
  for (const [brand, what] of Object.entries(s.brands ?? {})) {
    const src = path.join(ROOT, 'brands', brand);
    const dst = path.join(dir, 'assets', 'brands', brand);
    if (what === 'logo-only') copy(path.join(src, 'assets', 'logo'), path.join(dst, 'assets', 'logo'));
    else {
      for (const f of ['tokens.json', 'tokens.css']) copy(path.join(src, f), path.join(dst, f));
      copy(path.join(src, 'assets'), path.join(dst, 'assets'));
    }
  }
  for (const m of s.modes ?? []) copy(path.join(ROOT, 'modes', `${m}.json`), path.join(dir, 'assets', 'modes', `${m}.json`));
  for (const t of s.templates ?? []) copy(path.join(ROOT, 'templates', t), path.join(dir, 'assets', 'templates', t));
  for (const [name, src] of Object.entries(s.references ?? {})) copy(path.join(ROOT, src), path.join(dir, 'references', name));
  const n = count(dir);
  files += n;
  console.log(`${s.dir}: ${n} files`);
}
console.log(`synced ${SKILLS.length} skills, ${files} files`);
