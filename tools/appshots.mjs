// Screens of the AIVIS app for the site, captured from the screenshot build of the app (example answers).
// Serve that build first:  node tools/serve.mjs <shots build folder> 8133 /
// Usage: node tools/appshots.mjs <outDir> <lang> [contrast 0|1] [only,names]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const [out = 'scratch/app', lang = 'uz', hc = '0', only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const B = 'http://localhost:8133/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const tag = `${lang}${hc === '1' ? '-hc' : ''}`;
async function shot(name, query, taps = []) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(B, { waitUntil: 'domcontentloaded' });
  await p.evaluate(([l, c]) => {
    localStorage.clear();
    localStorage.setItem('flutter.lang', JSON.stringify(l));
    localStorage.setItem('flutter.contrast', JSON.stringify(c === '1'));
    localStorage.setItem('flutter.apiKey', JSON.stringify('shots'));
    localStorage.setItem('flutter.autoSpeak', JSON.stringify(false));
  }, [lang, hc]);
  await p.goto(`${B}?lang=${lang}&${query}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(3500);
  for (const t of taps) {
    if (t.scroll) { await p.mouse.move(195, 500); for (let y = 0; y < t.scroll; y += 120) { await p.mouse.wheel(0, 120); await p.waitForTimeout(90); } } else await p.touchscreen.tap(t[0], t[1]);
    await p.waitForTimeout(1200);
  }
  await p.screenshot({ path: path.join(out, `${name}-${tag}.png`) });
  console.log(name, tag, errs.length ? 'ERR ' + errs.join(' | ').slice(0, 200) : 'ok');
  await ctx.close();
}
const jobs = {
  home: () => shot('home', ''),
  describe: () => shot('describe', 'screen=describe&auto=1', [{ scroll: 2000 }]),
  read: () => shot('read', 'screen=read&auto=1', [{ scroll: 2000 }]),
  ask: () => shot('ask', 'screen=ask&auto=1', [{ scroll: 2000 }]),
  find: () => shot('find', 'screen=find&auto=1', [{ scroll: 2000 }]),
  guard: () => shot('guard', 'screen=guard&auto=1', [{ scroll: 2000 }]),
  hear: () => shot('hear', 'screen=hear&auto=1'),
  speak: () => shot('speak', 'screen=speak&auto=1'),
  settings: () => shot('settings', '', [[351, 805]]),
};
for (const [k, f] of Object.entries(jobs)) if (!only || only.split(',').includes(k)) await f();
await browser.close();
