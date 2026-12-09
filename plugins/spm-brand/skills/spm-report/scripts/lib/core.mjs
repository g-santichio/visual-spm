// Shared helpers for the deck and report builders.
// Nothing here is brand-specific: brands live in <root>/brands and modes in <root>/modes.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SCRIPTS_DIR = path.resolve(HERE, '..');

/** Folder that holds `brands/` and `modes/`: the repo root, or `assets/` inside an installed skill. */
export function findRoot() {
  const candidates = [path.resolve(SCRIPTS_DIR, '..'), path.resolve(SCRIPTS_DIR, '..', 'assets')];
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'brands')) && fs.existsSync(path.join(c, 'modes'))) return c;
  }
  throw new BuildError(`Cannot find the brands/ and modes/ folders next to ${SCRIPTS_DIR}.`);
}

export class BuildError extends Error {}

export function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw new BuildError(`Cannot read ${file}: ${e.message}`);
  }
}

export function listModes(root) {
  return fs.readdirSync(path.join(root, 'modes')).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
}

/** Flatten a DTCG token tree into { 'color.brand.primary': '#F37021', ... } and resolve {references}. */
export function flattenTokens(tree) {
  const flat = {};
  const walk = (node, prefix) => {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$')) continue;
      const key = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && '$value' in v) flat[key] = v.$value;
      else if (v && typeof v === 'object') walk(v, key);
    }
  };
  walk(tree, '');
  const resolve = (val, seen = []) => {
    if (typeof val !== 'string') return val;
    const m = val.match(/^\{(.+)\}$/);
    if (!m) return val;
    if (seen.includes(m[1])) throw new BuildError(`Circular token reference: ${m[1]}`);
    if (!(m[1] in flat)) throw new BuildError(`Unknown token reference: ${m[1]}`);
    return resolve(flat[m[1]], [...seen, m[1]]);
  };
  for (const k of Object.keys(flat)) flat[k] = resolve(flat[k]);
  return flat;
}

export function loadTokens(root, brand) {
  return flattenTokens(readJson(path.join(root, 'brands', brand, 'tokens.json')));
}

export function tokensToCss(flat) {
  const lines = Object.entries(flat).map(([k, v]) => {
    const value = Array.isArray(v) ? v.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ') : v;
    return `  --${k.replace(/\./g, '-')}: ${value};`;
  });
  return `:root {\n${lines.join('\n')}\n}\n`;
}

export function loadMode(root, id) {
  const file = path.join(root, 'modes', `${id}.json`);
  if (!fs.existsSync(file)) {
    throw new BuildError(`Unknown mode "${id}". Available modes: ${listModes(root).join(', ')}.`);
  }
  return readJson(file);
}

export function loadLocale() {
  return readJson(path.join(SCRIPTS_DIR, 'locale', 'pt-BR.json'));
}

const get = (obj, dotted) => dotted.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

/** Replace {a.b} placeholders in a mode string with values from the spec. */
export function fill(template, spec) {
  if (typeof template !== 'string') return template;
  return template.replace(/\{([\w.]+)\}/g, (_, k) => get(spec, k) ?? '');
}

/**
 * Validate the fields every deliverable must carry. Author and date are mandatory by company rule.
 * Returns the normalized metadata.
 */
export function validateMeta(spec, mode, locale) {
  const errors = [];
  const need = (key, hint) => {
    const v = get(spec, key);
    if (typeof v !== 'string' || !v.trim()) errors.push(`"${key}" is required${hint ? ` (${hint})` : ''}.`);
  };
  need('title');
  need('author', 'full name of the person responsible for the content');
  need('date', 'ISO format, for example 2026-12-09');
  for (const r of mode.requires ?? []) need(r);
  let dateLabel = '';
  if (typeof spec.date === 'string' && spec.date.trim()) {
    const m = spec.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
    if (!d || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) {
      errors.push(`"date" must be a real date in ISO format YYYY-MM-DD (got "${spec.date}").`);
    } else {
      dateLabel = new Intl.DateTimeFormat(locale.lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
    }
  }
  const classification = spec.classification ?? 'internal';
  if (!(classification in locale.classification)) {
    errors.push(`"classification" must be one of: ${Object.keys(locale.classification).join(', ')}.`);
  }
  if (errors.length) throw new BuildError(`Invalid spec:\n  - ${errors.join('\n  - ')}`);
  let classLabel = locale.classification[classification];
  if (spec.audience) classLabel += ` · ${spec.audience}`;
  return {
    placeholderAuthor: /^nome completo do autor$/i.test(spec.author.trim()),
    title: spec.title.trim(),
    subtitle: spec.subtitle?.trim() ?? '',
    author: spec.author.trim(),
    team: spec.team?.trim() ?? '',
    dateLabel,
    classLabel,
    organization: fill(mode.organization, spec),
    footerOrg: fill(mode.footerOrg, spec),
  };
}

/** Split "plain **bold** plain" into runs. */
export function inline(text) {
  const out = [];
  String(text ?? '').split(/(\*\*[^*]+\*\*)/g).forEach((part) => {
    if (!part) return;
    if (part.startsWith('**') && part.endsWith('**')) out.push({ t: part.slice(2, -2), b: true });
    else out.push({ t: part });
  });
  return out;
}

export const plain = (text) => String(text ?? '').replace(/\*\*/g, '');

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function pngSize(file) {
  const b = fs.readFileSync(file);
  if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47) throw new BuildError(`${file} is not a PNG file. Logos and images must be PNG.`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

export function dataUri(file) {
  return `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`;
}

/** Fit an image inside a box, keeping its proportions. `align` is the horizontal anchor. */
export function fitImage(file, box, align = 'left', valign = 'middle') {
  const { w, h } = pngSize(file);
  const scale = Math.min(box.w / w, box.h / h);
  const iw = w * scale;
  const ih = h * scale;
  const x = align === 'right' ? box.x + box.w - iw : align === 'center' ? box.x + (box.w - iw) / 2 : box.x;
  const y = valign === 'top' ? box.y : valign === 'bottom' ? box.y + box.h - ih : box.y + (box.h - ih) / 2;
  return { x, y, w: iw, h: ih };
}

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) args[key] = true;
      else { args[key] = next; i++; }
    } else args._.push(a);
  }
  return args;
}

export const num = (dimension) => parseFloat(dimension);

/** WCAG relative-luminance contrast ratio between two hex colors. */
export function contrast(a, b) {
  const lum = (hex) => {
    const n = hex.replace('#', '');
    const [r, g, bl] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** True when a font file whose name matches `family` exists in the usual system font folders. */
export function fontInstalled(family) {
  const key = family.toLowerCase().replace(/[^a-z0-9]/g, '');
  const home = os.homedir();
  const dirs = [
    '/Library/Fonts', '/System/Library/Fonts', path.join(home, 'Library/Fonts'),
    'C:\\Windows\\Fonts', path.join(home, 'AppData/Local/Microsoft/Windows/Fonts'),
    '/usr/share/fonts', '/usr/local/share/fonts', path.join(home, '.fonts'), path.join(home, '.local/share/fonts'),
  ];
  const scan = (dir, depth) => {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return false; }
    for (const e of entries) {
      if (e.isDirectory()) { if (depth < 3 && scan(path.join(dir, e.name), depth + 1)) return true; }
      else if (e.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(key)) return true;
    }
    return false;
  };
  return dirs.some((d) => scan(d, 0));
}
