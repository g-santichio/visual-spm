#!/usr/bin/env node
// Rebuild everything that is generated: tokens.css, templates, examples, and the copies inside the plugins.
//   node scripts/build-all.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
// Committed decks carry the brand font even when this machine does not have it installed.
const run = (script, ...rest) => {
  const args = script === 'build-deck.mjs' ? [...rest, '--brand-fonts'] : rest;
  console.log(`\n> ${script} ${args.join(' ')}`);
  execFileSync(process.execPath, [path.join(HERE, script), ...args], { stdio: 'inherit', cwd: ROOT });
};

run('build-tokens.mjs');

for (const mode of ['pague-menos', 'labspm', 'hybrid']) {
  run('build-deck.mjs', 'templates/deck-template.json', '--mode', mode, '--out', `templates/${mode}`);
  run('build-report.mjs', 'templates/report-template.json', '--mode', mode, '--out', `templates/${mode}`);
}
run('build-deck.mjs', 'templates/partner-deck-template.json', '--mode', 'partner', '--out', 'templates/partner');

for (const dir of fs.readdirSync(path.join(ROOT, 'examples'))) {
  const base = path.join('examples', dir);
  if (fs.existsSync(path.join(ROOT, base, 'deck.json'))) run('build-deck.mjs', `${base}/deck.json`);
  if (fs.existsSync(path.join(ROOT, base, 'report.json'))) run('build-report.mjs', `${base}/report.json`);
}

run('sync-plugins.mjs');
