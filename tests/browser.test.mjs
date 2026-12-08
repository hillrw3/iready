// Drives the app in headless Chrome and checks the mute button end to end.
// Needs Google Chrome installed. Run with: npm install, then node tests/browser.test.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

// Swap in a fake voice so the test can see every line the app tries to say.
const fakeVoice = () => {
  window.__spoken = [];
  window.__cancels = 0;
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      speak: (u) => window.__spoken.push(u.text),
      cancel: () => { window.__cancels++; },
      getVoices: () => [],
      addEventListener: () => {},
    },
  });
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
let failed = false;

async function newPage(viewport) {
  const ctx = await browser.newContext({ viewport, hasTouch: true });
  await ctx.addInitScript(fakeVoice);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  return page;
}

const spoken = (page) => page.evaluate(() => window.__spoken.slice());
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pipmath.v1') || '{}').settings || {});
const pressed = (page) => page.getAttribute('#mute', 'aria-pressed');

async function check(name, fn) {
  try {
    await fn();
    console.log(`  ok - ${name}`);
  } catch (e) {
    failed = true;
    console.log(`  FAIL - ${name}\n    ${e.message.split('\n').join('\n    ')}`);
  }
}

console.log('Mute button');
const page = await newPage({ width: 1180, height: 820 });
await page.goto(BASE);

await check('the voice is on to start', async () => {
  assert.equal(await pressed(page), 'false');
  await page.click('#go-test');
  assert.equal((await spoken(page)).length, 1, 'the test intro should be read aloud');
  await page.click('#back');
});

await check('muting on the home screen saves the setting', async () => {
  const cancelsBefore = await page.evaluate(() => window.__cancels);
  await page.click('#mute');
  assert.equal(await pressed(page), 'true');
  assert.ok(await page.$eval('#mute', (b) => b.classList.contains('on')));
  assert.equal((await saved(page)).muted, true);
  assert.ok((await page.evaluate(() => window.__cancels)) > cancelsBefore, 'muting should stop the voice');
});

await check('nothing is read aloud while muted', async () => {
  const count = (await spoken(page)).length;
  await page.click('#go-test');
  await page.click('#start');
  await page.waitForSelector('.qcard');
  await page.click('#prompt');
  assert.equal((await spoken(page)).length, count);
});

await check('the question screen shows mute pressed and hides the speaker', async () => {
  assert.equal(await pressed(page), 'true');
  assert.equal(await page.isVisible('#say'), false);
});

await check('unmuting on the question screen reads the question', async () => {
  await page.click('#mute');
  assert.equal(await pressed(page), 'false');
  assert.equal(await page.isVisible('#say'), true);
  const q = await page.evaluate(() => window.__pip.session.current.speak);
  assert.equal((await spoken(page)).at(-1), q);
  assert.equal((await saved(page)).muted, false);
});

await check('muting mid-question keeps the next question quiet', async () => {
  await page.click('#mute');
  const count = (await spoken(page)).length;
  const q = await page.evaluate(() => {
    const c = window.__pip.session.current;
    return { type: c.input.type, answer: c.answer, values: c.input.options?.map((o) => o.value) };
  });
  if (q.type === 'number') {
    for (const ch of String(q.answer)) await page.click(`.key[data-k="${ch}"]`);
  } else {
    await page.click(`.choice[data-i="${q.values.findIndex((v) => v === q.answer)}"]`);
  }
  await page.click('#next');
  await page.waitForFunction(() => window.__pip.session.index === 1);
  assert.equal((await spoken(page)).length, count);
  assert.equal(await pressed(page), 'true');
});

await check('mute is remembered after closing and reopening the app', async () => {
  await page.reload();
  assert.equal(await pressed(page), 'true');
});

await check('the grown-ups checkbox matches the button and can unmute', async () => {
  await page.click('#grownups');
  assert.equal(await page.isChecked('#s-mute'), true);
  const count = (await spoken(page)).length;
  await page.click('#s-voice');
  assert.equal((await spoken(page)).length, count, 'the voice test should stay quiet while muted');
  await page.uncheck('#s-mute');
  assert.equal((await saved(page)).muted, false);
  await page.click('#s-voice');
  assert.equal((await spoken(page)).length, count + 1);
  await page.click('#back');
  assert.equal(await pressed(page), 'false');
});

await check('the buttons fit on a small phone', async () => {
  const phone = await newPage({ width: 360, height: 740 });
  await phone.goto(BASE);
  const fits = () => phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  assert.ok(await fits(), 'home screen is wider than the phone');
  await phone.click('#go-test');
  await phone.click('#start');
  await phone.waitForSelector('.qcard');
  assert.ok(await fits(), 'question screen is wider than the phone');
  const box = await phone.$eval('.progress', (el) => el.getBoundingClientRect().width);
  assert.ok(box > 120, `progress bar is squeezed to ${box}px`);
});

await check('no errors in the page', async () => {
  assert.deepEqual(errors, []);
});

await browser.close();
server.close();
if (failed) process.exit(1);
console.log('Browser checks passed.');
