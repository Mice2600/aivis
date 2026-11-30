// Clicks through every interactive part of the page and says what works.
// The local server must run. Usage: node tools/check.mjs [baseUrl]
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://localhost:4174/aivis/';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
let bad = 0;
const ok = (name, cond, extra = '') => { console.log((cond ? 'OK   ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!cond) bad++; };

for (const lang of ['uz', 'ru', 'en']) {
  console.log('--', lang);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  const url = base + (lang === 'uz' ? '' : lang + '/');
  await p.goto(url, { waitUntil: 'networkidle' });
  const attr = (s, a) => p.$eval(s, (e, a) => e.getAttribute(a), a);

  // text size: 0 -> 1 -> 2 -> 0, kept after reload
  await p.click('#sizeBtn');
  ok('text size goes up', (await p.evaluate(() => document.documentElement.dataset.size)) === '1');
  const fs1 = await p.$eval('body', (b) => parseFloat(getComputedStyle(b).fontSize));
  await p.click('#sizeBtn');
  const fs2 = await p.$eval('body', (b) => parseFloat(getComputedStyle(b).fontSize));
  ok('text gets bigger', fs2 > fs1, `${fs1}px -> ${fs2}px`);
  await p.reload({ waitUntil: 'networkidle' });
  ok('text size kept after reload', (await p.evaluate(() => document.documentElement.dataset.size)) === '2');
  await p.click('#sizeBtn');
  ok('text size back to normal', (await p.evaluate(() => document.documentElement.dataset.size)) === '0');

  // high contrast
  await p.click('#hcBtn');
  ok('high contrast on', await p.evaluate(() => document.documentElement.classList.contains('hc')) && (await attr('#hcBtn', 'aria-pressed')) === 'true');
  const bg = await p.$eval('body', (b) => getComputedStyle(b).backgroundColor);
  ok('high contrast background is black', bg === 'rgb(0, 0, 0)', bg);
  await p.reload({ waitUntil: 'networkidle' });
  ok('high contrast kept after reload', await p.evaluate(() => document.documentElement.classList.contains('hc')));
  await p.click('#hcBtn');

  // close your eyes
  await p.click('[data-scene="label"]');
  ok('scene tab changes the picture', (await attr('#sceneImg', 'src')).endsWith('scene/label.jpg'));
  await p.click('#eyesBtn');
  ok('eyes close', await p.$eval('#eyesStage', (e) => e.classList.contains('closed')));
  const said = await p.textContent('#sceneText');
  ok('example answer shown', said.length > 40, said.slice(0, 50) + '…');
  await p.click('[data-scene="street"]');
  ok('answer follows the scene', (await p.textContent('#sceneText')) !== said);
  await p.click('#eyesBtn');
  ok('eyes open again', !(await p.$eval('#eyesStage', (e) => e.classList.contains('closed'))));
  // keyboard: arrow keys move along the scene tabs
  await p.focus('[data-scene="street"]');
  await p.keyboard.press('ArrowRight');
  ok('arrow key moves to the next tab', (await attr('[data-scene="bazaar"]', 'aria-selected')) === 'true');

  // seven modes
  await p.click('[data-mode="guard"]');
  ok('mode tab shows its phone', await p.$eval('#modePhone .phone.on', (e) => e.dataset.mode) === 'guard');
  ok('only one phone shown', (await p.$$('#modePhone .phone.on')).length === 1);

  // interval
  await p.click('[data-sec="5"]');
  const rate = await p.textContent('#walkRate');
  ok('interval 5 s = 12 pictures a minute', rate.includes('12'), rate);
  await p.click('[data-sec="8"]');
  ok('interval 8 s = 7.5 pictures a minute', /7[.,]5/.test(await p.textContent('#walkRate')), await p.textContent('#walkRate'));
  await p.click('#buzzBtn');
  ok('vibration button answers', await p.$eval('#pulse', (e) => e.classList.contains('go')));

  // speak: phrase, big text, Escape
  await p.click('[data-ph] >> nth=2');
  const typed = await p.inputValue('#speakText');
  ok('phrase goes into the box', typed.length > 3, typed);
  await p.click('#bigBtn');
  ok('large text opens', !(await p.$eval('#bigText', (e) => e.hidden)) && (await p.textContent('#bigText p')) === typed);
  await p.keyboard.press('Escape');
  ok('Escape closes large text', await p.$eval('#bigText', (e) => e.hidden));

  // hear (headless Chrome has no speech service; it must not break the page)
  await p.click('#hearBtn');
  await p.waitForTimeout(800);
  ok('hear button works without errors', errors.length === 0, errors.join(' | '));
  await p.click('#hearBtn').catch(() => {});

  // compare slider
  await p.$eval('#cmpRange', (e) => { e.value = 20; e.dispatchEvent(new Event('input', { bubbles: true })); });
  ok('contrast slider moves', (await p.$eval('#compare', (e) => e.style.getPropertyValue('--x'))) === '20%');

  // downloads exist
  for (const f of [`downloads/aivis-${lang}.pdf`, `downloads/aivis-${lang}-light.pdf`, `img/deck-${lang}.jpg`]) {
    const r = await p.request.get(base + f);
    ok('download ' + f, r.ok() && (await r.body()).length > 50000, (await r.body()).length / 1024 | 0 + ' KB');
  }
  // contact block hidden while empty
  ok('no contact block while contacts are empty', (await p.$$('.contact')).length === 0);

  // the real app in the phone
  await p.click('#appPlay');
  const frame = await (await p.waitForSelector('#appPhone iframe')).contentFrame();
  await frame.waitForSelector('flutter-view, flt-glass-pane', { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(4000);
  const booted = await frame.evaluate(() => !!document.querySelector('flutter-view, flt-glass-pane'));
  ok('live app starts inside the phone', booted);
  if (lang === 'uz') await p.$eval('#appPhone', (e) => e.scrollIntoView({ block: 'center' })), await p.waitForTimeout(1500), await p.screenshot({ path: 'scratch/live-app.png' });

  ok('no script errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
await browser.close();
console.log(bad ? `${bad} FAILED` : 'all checks passed');
process.exit(bad ? 1 : 0);
