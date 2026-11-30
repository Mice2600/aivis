// The one-page site. page(lang) returns the full HTML for one language.
import { T, langs, langNames, scenes } from './i18n.mjs';
import { site } from './site.mjs';

const B = site.base;
export const langUrl = (l) => (l === 'uz' ? B : `${B}${l}/`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const phoneExtras = '<i class="island"></i><i class="sb"><b>9:41</b><u></u></i><i class="homebar"></i>';
const phone = (src, cls = '', alt = '') =>
  `<div class="phone ${cls}"><div class="phone-body"><div class="phone-screen"><img src="${src}" alt="${esc(alt)}" loading="lazy" width="780" height="1824"></div>${phoneExtras}</div></div>`;
const shot = (name, lang) => `${B}img/app/${name}-${lang}.webp`;

const modes = [
  ['describe', 'eye'], ['read', 'book'], ['ask', 'chat'], ['find', 'search'], ['guard', 'walk'], ['hear', 'ear'], ['speak', 'voice'],
];
export const icons = {
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  book: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.2L4 21l1.8-5.4A8 8 0 1 1 21 12z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="m9 21 2-6 3 3v3M7 12l2-4 4 1 2 3 3 1M10 15l1-7"/>',
  ear: '<path d="M6 8.5a6 6 0 1 1 12 0c0 6-6 6-6 10a3 3 0 0 1-6 0M9 9a3 3 0 0 1 6 0c0 2-3 2.5-3 4.5"/>',
  voice: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM19 11a7 7 0 0 1-14 0M12 18v3"/>',
};
export const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`;

export function page(lang) {
  const t = T[lang];
  const c = site.contact, hasContact = c.email || c.phone || c.telegram;
  const client = {
    lang, base: B,
    t: Object.fromEntries(['eyes_btn', 'eyes_open', 'hear_start', 'hear_stop', 'hear_nosupport', 'walk_rate', 'walk_rate_live', 'walk_feel_off', 'tb_listen', 'tb_stop'].map((k) => [k, t[k]])),
    scenes: Object.fromEntries(Object.entries(scenes).map(([k, v]) => [k, v[lang]])),
    speechLang: { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' }[lang],
  };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${site.url}${lang === 'uz' ? '' : lang + '/'}">
${langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${site.url}${l === 'uz' ? '' : l + '/'}">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${site.url}img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070B17">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='%23070B17'/><path d='M14 50s14-24 36-24 36 24 36 24-14 24-36 24S14 50 14 50z' fill='none' stroke='%2338BDF8' stroke-width='7'/><circle cx='50' cy='50' r='11' fill='%23FFE600'/></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600;800&family=Golos+Text:wght@400;600;800&family=Unbounded:wght@600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${B}style.css">
<script>try{var s=localStorage,h=document.documentElement;h.dataset.size=s.getItem('av-size')||0;if(s.getItem('av-hc')==='1')h.classList.add('hc')}catch(e){}</script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="nav" id="nav">
  <a class="logo" href="#top" aria-label="AIVIS"><span class="logo-eye" aria-hidden="true"><i></i></span>AIVIS</a>
  <nav class="nav-links" aria-label="AIVIS">
    <a href="#modes">${t.nav_see}</a><a href="#try">${t.nav_try}</a><a href="#status">${t.nav_status}</a><a href="#downloads">${t.nav_pdf}</a>
  </nav>
  <div class="tools" role="group" aria-label="${esc(t.tb_size)}">
    <button class="tool" id="sizeBtn" aria-label="${esc(t.tb_size)}" title="${esc(t.tb_size)}"><span aria-hidden="true">A<sup>+</sup></span></button>
    <button class="tool" id="hcBtn" aria-pressed="false" aria-label="${esc(t.tb_contrast)}" title="${esc(t.tb_contrast)}"><span aria-hidden="true" class="hc-dot"></span></button>
    <button class="tool" id="listenBtn" aria-pressed="false" aria-label="${esc(t.tb_listen)}" title="${esc(t.tb_listen)}">${icon('voice')}</button>
    <span class="langs">${langs.map((l) => `<a href="${langUrl(l)}" ${l === lang ? 'class="on" aria-current="page"' : ''} lang="${l}" title="${langNames[l]}">${l.toUpperCase()}</a>`).join('')}</span>
  </div>
</header>

<main id="main">
<section class="hero" id="top" data-read>
  <picture class="hero-bg"><source media="(max-width: 760px)" srcset="${B}img/hero-m.jpg"><img src="${B}img/hero.jpg" alt="" fetchpriority="high"></picture>
  <div class="hero-shade"></div>
  <div class="hero-in">
    <p class="kicker">${t.hero_kicker}</p>
    <h1>${t.hero_h1}</h1>
    <p class="lead">${t.hero_sub}</p>
    <div class="cta-row">
      <a class="btn btn-main" href="#try">${t.cta_try}</a>
      <a class="btn btn-line" href="${B}downloads/aivis-${lang}.pdf" download>${t.cta_pdf}</a>
    </div>
    <p class="chip"><i aria-hidden="true"></i>${t.status_chip}</p>
  </div>
</section>

<section class="eyes" id="eyes" data-read>
  <div class="wrap two">
    <div>
      <p class="kicker">${t.eyes_kicker}</p>
      <h2>${t.eyes_title}</h2>
      <p class="lead">${t.eyes_text}</p>
      <div class="scene-tabs" role="tablist" aria-label="${esc(t.eyes_title)}">
        ${['bazaar', 'label', 'table', 'street'].map((s, i) => `<button role="tab" aria-selected="${i === 0}" data-scene="${s}">${t['sc_' + s]}</button>`).join('')}
      </div>
      <button class="btn btn-main" id="eyesBtn" aria-pressed="false">${t.eyes_btn}</button>
      <p class="fine">${t.eyes_note}</p>
    </div>
    <div class="eyes-stage" id="eyesStage">
      <img id="sceneImg" src="${B}img/scene/bazaar.jpg" alt="">
      <div class="eyes-dark" aria-hidden="true"></div>
      <div class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <p class="eyes-answer" id="sceneText" aria-live="polite"></p>
    </div>
  </div>
</section>

<section class="who" id="who" data-read>
  <div class="wrap">
    <p class="kicker">${t.who_kicker}</p>
    <h2>${t.who_title}</h2>
    <div class="who-grid">
      <article class="who-card"><img src="${B}img/read.jpg" alt="" loading="lazy"><div><span class="tag see">${icon('eye')}${t.nav_see}</span><h3>${t.w1_t}</h3><p>${t.w1_d}</p></div></article>
      <article class="who-card"><img src="${B}img/hear.jpg" alt="" loading="lazy"><div><span class="tag hear">${icon('ear')}${t.nav_hear}</span><h3>${t.w2_t}</h3><p>${t.w2_d}</p></div></article>
      <article class="who-card"><img src="${B}img/speak.jpg" alt="" loading="lazy"><div><span class="tag speak">${icon('voice')}${t.nav_speak}</span><h3>${t.w3_t}</h3><p>${t.w3_d}</p></div></article>
    </div>
  </div>
</section>

<section class="modes" id="modes" data-read>
  <div class="wrap two">
    <div>
      <p class="kicker">${t.modes_kicker}</p>
      <h2>${t.modes_title}</h2>
      <div class="mode-list" role="tablist" aria-label="${esc(t.modes_kicker)}">
        ${modes.map(([m, ic], i) => `<button role="tab" class="mode m-${m}" aria-selected="${i === 0}" data-mode="${m}"><span class="mi">${icon(ic)}</span><span><b>${t['m_' + m]}</b><small>${t['m_' + m + '_d']}</small></span></button>`).join('\n        ')}
      </div>
      <p class="fine">${t.modes_note}</p>
    </div>
    <div class="mode-phone" id="modePhone">
      ${modes.map(([m], i) => phone(shot(m, lang), 'mp' + (i === 0 ? ' on' : ''), t['m_' + m]).replace('class="phone mp', `data-mode="${m}" class="phone mp`)).join('')}
    </div>
  </div>
</section>

<section class="walk" id="walk" data-read>
  <img class="walk-bg" src="${B}img/hero.jpg" alt="" loading="lazy">
  <div class="walk-shade"></div>
  <div class="wrap two">
    <div>
      <p class="kicker">${t.walk_kicker}</p>
      <h2>${t.walk_title}</h2>
      <p class="lead">${t.walk_text}</p>
      <div class="interval" role="radiogroup" aria-label="${esc(t.walk_every)}">
        <span>${t.walk_every}</span>
        ${[0, 5, 8, 12, 20].map((n) => `<button role="radio" aria-checked="${n === 0}" data-sec="${n}">${n === 0 ? t.walk_live : t.walk_sec.replace('{n}', n)}</button>`).join('')}
      </div>
      <p class="rate" id="walkRate" aria-live="polite"></p>
      <ol class="flow">
        <li><b>1 · ${t.walk_s1}</b><span>${t.walk_s1_d}</span></li>
        <li><b>2 · ${t.walk_s2}</b><span>${t.walk_s2_d}</span></li>
        <li><b>3 · ${t.walk_s3}</b><span>${t.walk_s3_d}</span></li>
      </ol>
      <button class="btn btn-line sm" id="buzzBtn">${t.walk_feel}</button>
    </div>
    <div class="walk-phone">${phone(shot('guard', lang), 'big', t.m_guard)}<div class="pulse" id="pulse" aria-hidden="true"></div></div>
  </div>
</section>

<section class="try" id="try" data-read>
  <div class="wrap">
    <p class="kicker">${t.try_kicker}</p>
    <h2>${t.try_title}</h2>
    <p class="lead">${t.try_text}</p>
    <div class="try-grid">
      <div class="panel">
        <h3><span class="mi hear">${icon('ear')}</span>${t.hear_try}</h3>
        <div class="captions" id="captions" aria-live="polite"><p class="ph">${t.hear_hint}</p></div>
        <button class="btn btn-main hearbtn" id="hearBtn" aria-pressed="false">${t.hear_start}</button>
      </div>
      <div class="panel">
        <h3><span class="mi speak">${icon('voice')}</span>${t.speak_try}</h3>
        <label class="sr" for="speakText">${t.speak_try}</label>
        <textarea id="speakText" rows="3" placeholder="${esc(t.speak_ph)}"></textarea>
        <div class="phrases">${[1, 2, 3, 4].map((i) => `<button data-ph>${t['ph' + i]}</button>`).join('')}</div>
        <div class="row2">
          <button class="btn btn-main speakbtn" id="speakBtn">${t.speak_btn}</button>
          <button class="btn btn-line" id="bigBtn">${t.speak_big}</button>
        </div>
        <p class="fine">${t.speak_voice}</p>
      </div>
    </div>
    <div class="app-row">
      <div>
        <h3>${t.app_title}</h3>
        <p>${t.app_text}</p>
        <a class="btn btn-line sm" href="${B}app/?lang=${lang}" target="_blank" rel="noopener">${t.app_open} ↗</a>
        <p class="fine">📱 ${t.app_ios}</p>
      </div>
      <div class="phone live" id="appPhone"><div class="phone-body"><div class="phone-screen">
        <img src="${shot('home', lang)}" alt="" loading="lazy">
        <button class="app-play" id="appPlay"><span aria-hidden="true">▶</span>${t.app_play}</button>
      </div>${phoneExtras}</div></div>
    </div>
  </div>
</section>

<section class="a11y" id="a11y" data-read>
  <div class="wrap two">
    <div>
      <p class="kicker">${t.a11y_kicker}</p>
      <h2>${t.a11y_title}</h2>
      <ul class="checks">${[1, 2, 3, 4, 5, 6].map((i) => `<li>${t['a' + i]}</li>`).join('')}</ul>
    </div>
    <div class="compare-wrap">
      <div class="compare" id="compare" style="--x:50%">
        ${phone(shot('describe', lang), 'cmp-a', '')}
        <div class="cmp-b">${phone(shot('describe', lang + '-hc'), '', '')}</div>
        <div class="cmp-line" aria-hidden="true"><span>⇆</span></div>
        <input type="range" min="0" max="100" value="50" id="cmpRange" aria-label="${esc(t.a11y_drag)}">
      </div>
      <p class="fine center">${t.a11y_drag}</p>
    </div>
  </div>
</section>

<section class="how" id="how" data-read>
  <div class="wrap">
    <p class="kicker">${t.how_kicker}</p>
    <h2>${t.how_title}</h2>
    <div class="how-grid">
      <div class="card"><span class="num">01</span><h3>${t.h1_t}</h3><p>${t.h1_d}</p></div>
      <div class="card"><span class="num">02</span><h3>${t.h2_t}</h3><p>${t.h2_d}</p></div>
      <div class="card"><span class="num">03</span><h3>${t.h3_t}</h3><p>${t.h3_d}</p></div>
    </div>
  </div>
</section>

<section class="status" id="status" data-read>
  <div class="wrap">
    <p class="kicker">${t.status_kicker}</p>
    <h2>${t.status_title}</h2>
    <p class="lead">${t.status_text}</p>
    <div class="st-grid">
      <div class="st ok"><h3><i aria-hidden="true">✓</i>${t.st_ok}</h3><ul><li>${t.ok1}</li><li>${t.ok2}</li><li>${t.ok3}</li></ul></div>
      <div class="st test"><h3><i aria-hidden="true">◐</i>${t.st_test}</h3><ul><li>${t.t1}</li><li>${t.t2}</li><li>${t.t3}</li></ul></div>
      <div class="st no"><h3><i aria-hidden="true">○</i>${t.st_no}</h3><ul><li>${t.no1}</li><li>${t.no2}</li><li>${t.no3}</li></ul></div>
    </div>
    <div class="numbers">
      <div><b>7</b><span>${t.n1}</span></div><div><b>3</b><span>${t.n2}</span></div><div><b>12</b><span>${t.n3}</span></div><div><b>3</b><span>${t.n4}</span></div><div><b>54</b><span>${t.n5}</span></div>
    </div>
  </div>
</section>

<section class="downloads" id="downloads" data-read>
  <div class="wrap two">
    <div>
      <p class="kicker">${t.dl_kicker}</p>
      <h2>${t.dl_title}</h2>
      <p class="lead">${t.dl_text}</p>
      <div class="dl-list">
        ${[lang, ...langs.filter((l) => l !== lang)].map((l) => `<div class="dl${l === lang ? ' main' : ''}"><b>${langNames[l]}</b>
          <a class="btn ${l === lang ? 'btn-main' : 'btn-line'} sm" href="${B}downloads/aivis-${l}.pdf" download>⬇ ${t.dl_full}</a>
          <a class="btn btn-line sm" href="${B}downloads/aivis-${l}-light.pdf" download>⬇ ${t.dl_light}</a></div>`).join('\n        ')}
      </div>
      ${site.apkUrl ? `<a class="btn btn-main" href="${site.apkUrl}">${t.dl_apk}</a>` : ''}
    </div>
    <a class="deck-thumb" href="${B}downloads/aivis-${lang}.pdf" target="_blank" rel="noopener"><img src="${B}img/deck-${lang}.jpg" alt="${esc(t.dl_title)}" loading="lazy"></a>
  </div>
</section>

<section class="final" id="final" data-read>
  <div class="final-in">
    <span class="logo-eye big" aria-hidden="true"><i></i></span>
    <h2>${t.fin_title}</h2>
    <p class="lead">${t.fin_text}</p>
    <a class="btn btn-main" href="#try">${t.cta_try}</a>
    ${hasContact ? `<div class="contact"><h3>${t.contact}</h3>
      ${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}${c.phone ? `<a href="tel:${esc(c.phone.replace(/\s/g, ''))}">${esc(c.phone)}</a>` : ''}${c.telegram ? `<a href="https://t.me/${esc(c.telegram.replace(/^@/, ''))}">Telegram: @${esc(c.telegram.replace(/^@/, ''))}</a>` : ''}</div>` : ''}
  </div>
</section>
</main>

<footer class="foot"><span>AIVIS · ${new Date().getFullYear()}</span><span>${t.foot_ai}</span></footer>
<div class="bigtext" id="bigText" hidden tabindex="-1"><p></p></div>
<script>window.AV=${JSON.stringify(client)};</script>
<script src="${B}app.js" defer></script>
</body>
</html>`;
}
