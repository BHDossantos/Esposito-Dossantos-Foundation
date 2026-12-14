#!/usr/bin/env node
// Copies the "store-screenshots" workflow artifact into the fastlane layout.
// Usage: node store/scripts/place-screenshots.mjs <unzipped-artifact-dir>
// Screens flagged -CHECK-EVENT-TEXT are skipped: they show the benefit date.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src || !existsSync(src)) { console.error('Usage: place-screenshots.mjs <artifact-dir>'); process.exit(1); }
const store = join(dirname(fileURLToPath(import.meta.url)), '..', 'fastlane');
const ios = { en: 'en-US', it: 'it' };
const play = { en: 'en-US', it: 'it-IT' };

const pngs = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png') && !f.includes('CHECK-EVENT')).sort() : []);
let count = 0;
for (const [locale, folder] of Object.entries(ios)) {
  const out = join(store, 'screenshots', folder);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const device of ['ios-6.9', 'ios-6.5', 'ipad-13']) {
    for (const f of pngs(join(src, device, locale))) { copyFileSync(join(src, device, locale, f), join(out, `${device}-${f}`)); count++; }
  }
}
for (const [locale, folder] of Object.entries(play)) {
  const images = join(store, 'metadata', 'android', folder, 'images');
  const phone = join(images, 'phoneScreenshots');
  rmSync(phone, { recursive: true, force: true });
  mkdirSync(phone, { recursive: true });
  for (const f of pngs(join(src, 'play-phone', locale))) { copyFileSync(join(src, 'play-phone', locale, f), join(phone, f)); count++; }
  if (existsSync(join(src, 'play-feature-graphic.png'))) copyFileSync(join(src, 'play-feature-graphic.png'), join(images, 'featureGraphic.png'));
}
console.log(`Placed ${count} screenshots under ${store}`);
