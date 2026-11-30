// The presentation: 12 slides, 16:9 (1920x1080 px each). Printed to PDF by tools/pdf.mjs.
import QRCode from 'qrcode';
import { T, scenes } from './i18n.mjs';
import { site } from './site.mjs';
import { icons } from './page.mjs';

const B = site.base;
const shortUrl = site.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
const more = {
  camera: '<path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
  speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
};
const all = { ...icons, ...more };
const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${all[n]}</svg>`;
const modeIcon = { describe: 'eye', read: 'book', ask: 'chat', find: 'search', guard: 'walk', hear: 'ear', speak: 'voice' };

export async function deck(lang) {
  const t = T[lang];
  const N = 12;
  const pageUrl = site.url + (lang === 'uz' ? '' : lang + '/');
  const qr = await QRCode.toString(pageUrl, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#070b17', light: '#ffffff' } });
  const img = (n) => `${B}img/${n}`;
  const ph = (n, cls = '') => `<div class="phone ${cls}"><div class="phone-body"><div class="phone-screen"><img src="${B}img/app/${n}.webp" alt=""></div><i class="island"></i><i class="sb"><b>9:41</b><u></u></i><i class="homebar"></i></div></div>`;
  const app = (n) => `${n}-${lang}`;
  const strip = (s) => s.replace(/<\/?em>/g, '');
  const eye = '<span class="eye"><i></i></span>';
  const foot = (n) => `<a class="corner" href="${pageUrl}">${eye}${shortUrl}</a><span class="num">${String(n).padStart(2, '0')} / ${N}</span>`;
  const qrCard = (cls = '') => `<a class="qr ${cls}" href="${pageUrl}">${qr}<span><small>${t.d_scan}</small><b>${shortUrl}</b></span></a>`;
  const mode = (m) => `<div class="mcard m-${m}"><h3><i>${ic(modeIcon[m])}</i>${t['m_' + m]}</h3><p>${t['m_' + m + '_d']}</p></div>`;

  const slides = [
    // 1 cover
    `<section class="slide cover"><img class="cover-bg" src="${img('hero.jpg')}" alt=""><div class="shade-l"></div>
      <div class="cover-in"><p class="brand">${eye}AIVIS</p><p class="kicker">${t.hero_kicker}</p><h1>${t.hero_h1}</h1><p class="lead">${t.hero_sub}</p>
        <div class="cover-low">${qrCard()}</div></div><p class="chip top"><i></i>${t.status_chip}</p>${foot(1)}</section>`,
    // 2 problem -> idea
    `<section class="slide split"><div class="half paper"><p class="kicker">${t.who_kicker}</p><h2>${t.d_problem}</h2>
        <div class="bubbles"><p><i class="c-see">${ic('eye')}</i>${t.d_p1}</p><p><i class="c-hear">${ic('ear')}</i>${t.d_p2}</p><p><i class="c-speak">${ic('voice')}</i>${t.d_p3}</p></div></div>
      <div class="half night idea"><div class="parts"><span>${ic('camera')}</span><b>+</b><span>${ic('mic')}</span><b>+</b><span>${ic('speaker')}</span><b>+</b><span class="ai">${ic('spark')}</span></div>
        <div class="big-eye">${eye}</div><h2>${t.d_idea}</h2><p class="lead">${t.d_idea_text}</p></div>${foot(2)}</section>`,
    // 3 who it is for
    `<section class="slide night pad"><p class="kicker">${t.who_kicker}</p><h2>${t.who_title}</h2>
      <div class="who">${[['read', 'see', 'eye', 1], ['hear', 'hear', 'ear', 2], ['speak', 'speak', 'voice', 3]].map(([p, c, i, n]) => `<div class="wcard"><img src="${img(p + '.jpg')}" alt=""><div><h3 class="c-${c}"><i>${ic(i)}</i>${t['w' + n + '_t']}</h3><p>${t['w' + n + '_d']}</p></div></div>`).join('')}</div>${foot(3)}</section>`,
    // 4 seven modes
    `<section class="slide paper pad"><div class="head"><div><p class="kicker">${t.modes_kicker}</p><h2>${t.modes_title}</h2></div></div>
      <div class="modes">${['describe', 'read', 'ask', 'find', 'guard', 'hear', 'speak'].map(mode).join('')}<div class="mcard soon"><h3><i>✋</i>${t.no1}</h3></div></div>${foot(4)}</section>`,
    // 5 five modes for blind people
    `<section class="slide night pad"><div class="head"><div><p class="kicker">${t.nav_see}</p><h2>${t.d_see}</h2></div><p class="note">${t.modes_note}</p></div>
      <div class="five">${['describe', 'read', 'ask', 'find', 'guard'].map((m) => `<figure>${ph(app(m))}<figcaption class="m-${m}"><i>${ic(modeIcon[m])}</i>${t['m_' + m]}</figcaption></figure>`).join('')}</div>${foot(5)}</section>`,
    // 6 read and ask
    `<section class="slide paper pad"><div class="row2 read"><div class="col"><p class="kicker">${t.m_read} · ${t.m_ask}</p><h2>${t.d_read_title}</h2>
        <p class="lead">${t.m_read_d}</p><p class="lead sm">${t.m_ask_d}</p>
        <div class="quote"><small>${t.d_example}</small><p>${scenes.label[lang]}</p></div></div>
      <div class="duo"><figure class="photo"><img src="${img('scene/label.jpg')}" alt=""></figure>${ph(app('read'), 'over')}</div></div>${foot(6)}</section>`,
    // 7 walking companion
    `<section class="slide night walk pad"><img class="bg dim" src="${img('hero.jpg')}" alt=""><div class="shade-l"></div>
      <div class="row2"><div class="col"><p class="kicker">${t.walk_kicker}</p><h2>${t.walk_title}</h2><p class="lead">${t.walk_text}</p>
        <div class="every"><b>${t.walk_every}</b>${[0, 5, 8, 12, 20].map((n) => `<span${n === 0 ? ' class="on"' : ''}>${n === 0 ? t.walk_live : t.walk_sec.replace('{n}', n)}</span>`).join('')}</div>
        <ol class="flow"><li><b>1 · ${t.walk_s1}</b><span>${t.walk_s1_d}</span></li><li><b>2 · ${t.walk_s2}</b><span>${t.walk_s2_d}</span></li><li><b>3 · ${t.walk_s3}</b><span>${t.walk_s3_d}</span></li></ol></div>
      <div class="walk-art"><figure class="photo street"><img src="${img('scene/street.jpg')}" alt=""></figure>${ph(app('guard'), 'over')}</div></div>${foot(7)}</section>`,
    // 8 hear and speak
    `<section class="slide paper pad"><p class="kicker">${t.nav_hear} · ${t.nav_speak}</p><h2>${t.d_talk}</h2>
      <div class="talk"><div class="tcard hear">${ph(app('hear'))}<div><h3><i>${ic('ear')}</i>${t.m_hear}</h3><p>${t.m_hear_d}</p><p class="sub">${t.w2_d}</p></div></div>
        <div class="tcard speak">${ph(app('speak'))}<div><h3><i>${ic('voice')}</i>${t.m_speak}</h3><p>${t.m_speak_d}</p><div class="chips">${[1, 2, 3, 4].map((i) => `<span>${t['ph' + i]}</span>`).join('')}</div></div></div></div>${foot(8)}</section>`,
    // 9 accessible inside
    `<section class="slide night pad"><div class="row2"><div class="col"><p class="kicker">${t.a11y_kicker}</p><h2>${t.a11y_title}</h2>
        <ul class="checks">${[1, 2, 3, 4, 5, 6].map((i) => `<li>${t['a' + i]}</li>`).join('')}</ul></div>
      <div class="pair">${ph(app('describe'))}${ph(app('describe') + '-hc')}</div></div>${foot(9)}</section>`,
    // 10 how it works
    `<section class="slide paper pad"><div class="row2"><div class="col"><p class="kicker">${t.how_kicker}</p><h2>${t.how_title}</h2>
        <div class="how">${[['camera', 1], ['key', 2], ['speaker', 3]].map(([i, n]) => `<div><i>${ic(i)}</i><div><h3>${t['h' + n + '_t']}</h3><p>${t['h' + n + '_d']}</p></div></div>`).join('')}</div>
        <p class="privacy"><i>${ic('key')}</i>${t.d_privacy}</p></div>
      ${ph(app('settings'), 'side')}</div>${foot(10)}</section>`,
    // 11 honest status
    `<section class="slide night pad"><p class="kicker">${t.status_kicker}</p><h2>${t.status_title}</h2>
      <div class="facts"><div class="ok"><h3><i>✓</i>${t.st_ok}</h3><ul><li>${t.ok1}</li><li>${t.ok2}</li><li>${t.ok3}</li></ul></div>
        <div class="test"><h3><i>◐</i>${t.st_test}</h3><ul><li>${t.t1}</li><li>${t.t2}</li><li>${t.t3}</li></ul></div>
        <div class="no"><h3><i>○</i>${t.st_no}</h3><ul><li>${t.no1}</li><li>${t.no2}</li><li>${t.no3}</li></ul></div></div>
      <div class="numbers"><div><b>7</b><span>${t.n1}</span></div><div><b>3</b><span>${t.n2}</span></div><div><b>12</b><span>${t.n3}</span></div><div><b>3</b><span>${t.n4}</span></div><div><b>54</b><span>${t.n5}</span></div></div>${foot(11)}</section>`,
    // 12 closing
    `<section class="slide closing night"><div class="mosaic">${['read', 'hear', 'speak'].map((p) => `<img src="${img(p + '.jpg')}" alt="">`).join('')}</div>
      <div class="closing-in"><p class="brand">${eye}AIVIS</p><h1>${t.fin_title}</h1><p class="lead">${t.fin_text}</p>
        <div class="closing-cta">${qrCard('big')}<div><p class="kicker">${t.d_try}</p><a class="url" href="${pageUrl}">${shortUrl}</a><p class="chip"><i></i>${t.d_privacy}</p></div></div></div>${foot(12)}</section>`,
  ];

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${strip(t.title)}</title>
<meta name="robots" content="noindex"><meta name="viewport" content="width=1920">
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600;800&family=Golos+Text:wght@400;600;800&family=Unbounded:wght@600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${B}deck.css"></head><body>${slides.join('\n')}</body></html>`;
}
