#!/usr/bin/env node
// Checks every store listing file against the App Store / Google Play
// character limits. Exits non-zero when a limit is broken or a file is missing.
// Usage: node store/scripts/check-listing.mjs
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const meta = join(dirname(fileURLToPath(import.meta.url)), '..', 'fastlane', 'metadata');
const len = (s) => [...s].length; // count characters (code points), not bytes

const ios = { 'name.txt': 30, 'subtitle.txt': 30, 'promotional_text.txt': 170, 'description.txt': 4000,
  'keywords.txt': 100 };
const play = { 'title.txt': 30, 'short_description.txt': 80, 'full_description.txt': 4000, 'changelogs/1.txt': 500 };
const banned = /\b(unlock|elevate|game[- ]?changer|seamless|leverage|delve)\b/i;

let failed = false;
const rows = [];
function check(dir, limits) {
  for (const [file, max] of Object.entries(limits)) {
    const path = join(meta, dir, file);
    if (!existsSync(path)) { rows.push([`${dir}/${file}`, '-', max, 'MISSING']); failed = true; continue; }
    const text = readFileSync(path, 'utf8').replace(/\n+$/, '');
    let status = len(text) <= max ? 'ok' : 'TOO LONG';
    if (file === 'keywords.txt' && /,\s/.test(text)) status = 'SPACE AFTER COMMA';
    if (banned.test(text)) status = 'BANNED WORD';
    if (status !== 'ok') failed = true;
    rows.push([`${dir}/${file}`, len(text), max, status]);
  }
}
for (const locale of ['en-US', 'it']) check(locale, ios);
for (const locale of ['en-US', 'it-IT']) check(`android/${locale}`, play);
for (const r of rows) console.log(`${r[3].padEnd(18)} ${String(r[1]).padStart(5)} / ${String(r[2]).padEnd(5)} ${r[0]}`);
if (failed) { console.error('\nListing check failed.'); process.exit(1); }
console.log('\nAll listing fields are within limits.');
