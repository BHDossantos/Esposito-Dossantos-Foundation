// Store screenshots of the live site, as the app shows it.
//
// The mobile app is a Capacitor shell that loads https://espositodossantosfoundation.org,
// so these are real screens of the app's content at each store size. Public pages
// only: no sign-in, no form is submitted, nothing is written to the site.
//
// Usage (in CI): npm ci && npx playwright install --with-deps chromium && node capture.mjs
// Env: BASE_URL (default production), OUT_DIR (default ./out)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = (process.env.BASE_URL || 'https://espositodossantosfoundation.org').replace(/\/$/, '');
const OUT_DIR = process.env.OUT_DIR || 'out';
if (!/^https:\/\/[^/@]+$/.test(BASE_URL)) throw new Error('BASE_URL must be an HTTPS origin without credentials or a path');

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const IPAD_UA =
  'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

// Output pixel size = viewport x deviceScaleFactor.
const DEVICES = [
  { id: 'ios-6.9', width: 440, height: 956, scale: 3, ua: IPHONE_UA, expect: [1320, 2868] },
  { id: 'ios-6.5', width: 428, height: 926, scale: 3, ua: IPHONE_UA, expect: [1284, 2778] },
  // The generated Capacitor iOS project targets iPhone and iPad (TARGETED_DEVICE_FAMILY "1,2").
  { id: 'ipad-13', width: 1032, height: 1376, scale: 2, ua: IPAD_UA, expect: [2064, 2752] },
  { id: 'play-phone', width: 360, height: 640, scale: 3, ua: ANDROID_UA, expect: [1080, 1920] }
];

const LOCALES = [
  { id: 'en', prefix: '', reject: 'Reject' },
  { id: 'it', prefix: '/it', reject: 'Rifiuta' }
];

// Event and donation screens are left out on purpose: the benefit date is being
// changed (PR 99) and in-app donations need an App Store decision first.
const SCREENS = [
  { name: '01-home', path: '/' },
  { name: '02-programs', path: '/programs' },
  { name: '03-scholarships', path: '/scholarships' },
  { name: '04-mission', path: '/mission' },
  { name: '05-transparency', path: '/transparency' },
  { name: '06-contact', path: '/contact' }
];

// Anything about the Rome benefit must not appear in a store screenshot until
// the corrected date is live.
const EVENT_TEXT = /(December 28|28 dicembre|January 1[35]|1[35] gennaio|benefit|Vatican|Vaticano)/i;

const report = { baseUrl: BASE_URL, generatedAt: new Date().toISOString(), shots: [], problems: [] };

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await page.waitForTimeout(1200);
}

async function dismissCookies(page, label) {
  // Most private choice: the banner's Reject button.
  const button = page.getByRole('button', { name: label, exact: true });
  if (await button.isVisible().catch(() => false)) {
    await button.click();
    await page.waitForTimeout(400);
    return 'rejected';
  }
  return 'no-banner';
}

async function visibleText(page) {
  return page.evaluate(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent.trim();
      if (!text || !node.parentElement) continue;
      const style = getComputedStyle(node.parentElement);
      if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight) out.push(text);
    }
    return out.join(' | ');
  });
}

async function capture(browser, device, locale) {
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    deviceScaleFactor: device.scale,
    isMobile: true,
    hasTouch: true,
    userAgent: device.ua,
    locale: locale.id === 'it' ? 'it-IT' : 'en-US',
    reducedMotion: 'reduce',
    colorScheme: 'light'
  });
  const page = await context.newPage();
  const dir = join(OUT_DIR, device.id, locale.id);
  mkdirSync(dir, { recursive: true });
  let cookie = 'not-checked';
  for (const screen of SCREENS) {
    const url = `${BASE_URL}${locale.prefix}${screen.path === '/' && locale.prefix ? '' : screen.path}`;
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const status = response ? response.status() : 0;
    await settle(page);
    if (cookie !== 'rejected') cookie = await dismissCookies(page, locale.reject);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    const bannerLeft = await page.getByRole('button', { name: locale.reject, exact: true }).isVisible().catch(() => false);
    const text = await visibleText(page);
    const eventHit = text.match(EVENT_TEXT);
    const file = join(dir, `${screen.name}${eventHit ? '-CHECK-EVENT-TEXT' : ''}.png`);
    await page.screenshot({ path: file });
    const shot = { device: device.id, locale: locale.id, screen: screen.name, url, status, finalUrl: page.url(), cookie, file };
    if (status >= 400 || status === 0) report.problems.push({ ...shot, problem: `HTTP ${status}`, fatal: true });
    if (bannerLeft) report.problems.push({ ...shot, problem: 'cookie banner still visible', fatal: true });
    if (eventHit) report.problems.push({ ...shot, problem: `event text visible: "${eventHit[0]}"` });
    report.shots.push({ ...shot, visibleText: text.slice(0, 600) });
    console.log(`${device.id}/${locale.id}/${screen.name}: HTTP ${status}, cookie banner ${bannerLeft ? 'STILL VISIBLE' : cookie}${eventHit ? ' (EVENT TEXT)' : ''}`);
  }
  await context.close();
}

// Play feature graphic: the live home hero at 1024x500.
async function featureGraphic(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(page);
  await dismissCookies(page, 'Reject');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(OUT_DIR, 'play-feature-graphic.png') });
  await context.close();
}

// Evidence only (not for the stores): what the live donate and events pages say.
async function evidence(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, userAgent: IPHONE_UA, reducedMotion: 'reduce' });
  const page = await context.newPage();
  mkdirSync(join(OUT_DIR, 'evidence'), { recursive: true });
  for (const [name, path] of [['donate', '/donate'], ['events', '/events']]) {
    const response = await page.goto(`${BASE_URL}${path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await settle(page);
    await dismissCookies(page, 'Reject');
    const body = await page.evaluate(() => document.body.innerText);
    writeFileSync(join(OUT_DIR, 'evidence', `${name}.txt`), `HTTP ${response?.status()}\n${page.url()}\n\n${body}`);
    // Short summary in the log: whether the page offers card checkout, and any dates it shows.
    const headings = await page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3')].map((h) => h.textContent.trim()).filter(Boolean).slice(0, 12).join(' / '));
    const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('main a[href^="http"]')].map((a) => new URL(a.href).hostname))].join(', '));
    console.log(`EVIDENCE ${name} headings: ${headings}`);
    console.log(`EVIDENCE ${name} external link hosts: ${links || 'none'}`);
    const dates = [...new Set(body.match(/\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}\b/g) ?? [])];
    console.log(`EVIDENCE ${name}: HTTP ${response?.status()}; dates shown: ${dates.join('; ') || 'none'}; card form: ${/Give €\d/.test(body) ? 'yes' : 'no'}; paused notice: ${/briefly paused/i.test(body) ? 'yes' : 'no'}; Stripe link block: ${/Give securely online/.test(body) ? 'yes' : 'no'}; PayPal button: ${/Give with PayPal/.test(body) ? 'yes' : 'no'}; bank details: ${/IBAN/.test(body) ? 'yes' : 'no'}`);
    await page.screenshot({ path: join(OUT_DIR, 'evidence', `${name}.png`), fullPage: true });
  }
  await context.close();
}

// Support / privacy / marketing URLs used in the listings.
async function urlCheck() {
  const paths = ['/', '/contact', '/privacy', '/terms', '/faq', '/it', '/it/contact', '/it/privacy', '/api/health'];
  const results = [];
  for (const p of paths) {
    try {
      const res = await fetch(`${BASE_URL}${p}`, { redirect: 'follow' });
      results.push({ url: `${BASE_URL}${p}`, status: res.status, finalUrl: res.url });
    } catch (error) {
      results.push({ url: `${BASE_URL}${p}`, status: 0, error: String(error) });
    }
  }
  report.urls = results;
  for (const r of results) console.log(`URL ${r.status} ${r.url}${r.finalUrl && r.finalUrl !== r.url ? ` -> ${r.finalUrl}` : ''}`);
}

mkdirSync(OUT_DIR, { recursive: true });
await urlCheck();
const browser = await chromium.launch();
try {
  for (const device of DEVICES) for (const locale of LOCALES) await capture(browser, device, locale);
  await featureGraphic(browser);
  await evidence(browser).catch((e) => report.problems.push({ problem: `evidence: ${e.message}` }));
} finally {
  await browser.close();
}
writeFileSync(join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.length} screenshots, ${report.problems.length} problems`);
for (const p of report.problems) console.log(`PROBLEM: ${p.device ?? ''}/${p.locale ?? ''}/${p.screen ?? ''} ${p.problem}`);
if (report.problems.some((p) => p.fatal)) process.exit(1);
