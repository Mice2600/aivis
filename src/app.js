// AIVIS site: accessibility tools and the small live demos. No libraries.
(() => {
  const AV = window.AV, t = AV.t, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, store = window.localStorage;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- speech out (one voice for the whole page) ---------- */
  const synth = window.speechSynthesis;
  let token = 0;
  const pickVoice = () => {
    if (!synth) return null;
    const vs = synth.getVoices(), want = AV.speechLang.slice(0, 2);
    const by = (p) => vs.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(p));
    // Few systems have an Uzbek voice; Turkish reads Uzbek Latin letters much closer than English does.
    return by(want) || (want === 'uz' ? by('tr') : null);
  };
  function say(text, onEnd) {
    if (!synth || !text) { onEnd && onEnd(); return; }
    const my = ++token;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    u.lang = v ? v.lang : AV.speechLang;
    if (v) u.voice = v;
    u.rate = 0.95;
    u.onend = u.onerror = () => { if (my === token && onEnd) onEnd(); };
    synth.speak(u);
  }
  const hush = () => { token++; synth && synth.cancel(); stopReading(); };
  if (synth) synth.getVoices(), synth.addEventListener?.('voiceschanged', () => {});

  /* ---------- tool bar: text size, contrast, read aloud ---------- */
  const sizeBtn = $('#sizeBtn'), hcBtn = $('#hcBtn'), listenBtn = $('#listenBtn');
  hcBtn.setAttribute('aria-pressed', html.classList.contains('hc'));
  sizeBtn.addEventListener('click', () => {
    const n = (+(html.dataset.size || 0) + 1) % 3;
    html.dataset.size = n;
    try { store.setItem('av-size', n); } catch {}
  });
  hcBtn.addEventListener('click', () => {
    const on = html.classList.toggle('hc');
    hcBtn.setAttribute('aria-pressed', on);
    try { store.setItem('av-hc', on ? '1' : '0'); } catch {}
  });

  let reading = false;
  function stopReading() {
    reading = false;
    listenBtn.setAttribute('aria-pressed', 'false');
    listenBtn.setAttribute('aria-label', t.tb_listen); listenBtn.title = t.tb_listen;
    $$('.reading').forEach((e) => e.classList.remove('reading'));
  }
  if (!synth) listenBtn.hidden = true;
  listenBtn.addEventListener('click', () => {
    if (reading) { hush(); return; }
    hush();
    const skip = '.phone, .eyes-stage, .captions, .bigtext, button, .fine';
    const queue = [];
    for (const sec of $$('[data-read]')) {
      for (const el of $$('h1, h2, h3, p, li', sec)) {
        if (el.closest(skip) || el.parentElement.closest('li, p')) continue;
        const text = el.textContent.replace(/\s+/g, ' ').trim();
        if (text) queue.push([sec, text]);
      }
    }
    // start from the section on screen, not from the top
    const mid = innerHeight / 2;
    let i = queue.findIndex(([sec]) => sec.getBoundingClientRect().bottom > mid);
    if (i < 0) i = 0;
    reading = true;
    listenBtn.setAttribute('aria-pressed', 'true');
    listenBtn.setAttribute('aria-label', t.tb_stop); listenBtn.title = t.tb_stop;
    const next = () => {
      if (!reading) return;
      if (i >= queue.length) { stopReading(); return; }
      const [sec, text] = queue[i++];
      if (!sec.classList.contains('reading')) {
        $$('.reading').forEach((e) => e.classList.remove('reading'));
        sec.classList.add('reading');
        sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
      say(text, next);
    };
    next();
  });

  /* ---------- tabs: arrow keys move along a tab list ---------- */
  function tabs(list, onPick) {
    const items = $$('[role="tab"]', list);
    const pick = (b, focus) => {
      items.forEach((x) => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
      if (focus) b.focus();
      onPick(b);
    };
    items.forEach((b) => {
      b.tabIndex = b.getAttribute('aria-selected') === 'true' ? 0 : -1;
      b.addEventListener('click', () => pick(b, false));
      b.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!k) return;
        e.preventDefault();
        pick(items[(items.indexOf(b) + k + items.length) % items.length], true);
      });
    });
    return { items, pick };
  }

  /* ---------- close your eyes ---------- */
  const stage = $('#eyesStage'), sceneImg = $('#sceneImg'), sceneText = $('#sceneText'), eyesBtn = $('#eyesBtn');
  let scene = 'bazaar';
  const closed = () => stage.classList.contains('closed');
  const tell = () => {
    stage.classList.remove('quiet');
    sceneText.textContent = AV.scenes[scene];
    say(AV.scenes[scene], () => stage.classList.add('quiet'));
  };
  tabs($('.scene-tabs'), (b) => {
    scene = b.dataset.scene;
    sceneImg.src = `${AV.base}img/scene/${scene}.jpg`;
    if (closed()) tell();
  });
  eyesBtn.addEventListener('click', () => {
    const shut = !closed();
    stage.classList.toggle('closed', shut);
    eyesBtn.setAttribute('aria-pressed', shut);
    eyesBtn.textContent = shut ? t.eyes_open : t.eyes_btn;
    if (shut) tell(); else { hush(); sceneText.textContent = ''; }
  });

  /* ---------- seven modes: the phone follows the chosen tab; it turns by itself until touched ---------- */
  const phones = $$('#modePhone .phone');
  const modeTabs = tabs($('.mode-list'), (b) => {
    phones.forEach((p) => p.classList.toggle('on', p.dataset.mode === b.dataset.mode));
  });
  let auto = null, touched = false;
  const stopAuto = () => { touched = true; clearInterval(auto); auto = null; };
  modeTabs.items.forEach((b) => ['pointerdown', 'keydown'].forEach((ev) => b.addEventListener(ev, stopAuto)));
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (touched) return;
      if (e.isIntersecting && !auto) {
        auto = setInterval(() => {
          const i = modeTabs.items.findIndex((b) => b.getAttribute('aria-selected') === 'true');
          modeTabs.pick(modeTabs.items[(i + 1) % modeTabs.items.length], false);
        }, 3800);
      } else if (!e.isIntersecting && auto) { clearInterval(auto); auto = null; }
    }, { threshold: 0.5 }).observe($('#modePhone'));
  }

  /* ---------- walking companion: interval + vibration ---------- */
  const walkRate = $('#walkRate'), radios = $$('.interval [role="radio"]');
  const nf = new Intl.NumberFormat(AV.lang, { maximumFractionDigits: 1 });
  const setRate = (b) => {
    radios.forEach((x) => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
    const n = nf.format(60 / +b.dataset.sec);
    // 0 = live: a new picture as soon as the last answer is back
    walkRate.textContent = +b.dataset.sec === 0 ? t.walk_rate_live : t.walk_rate.replace('{n}', AV.lang === 'uz' ? n.replace('.', ',') : n); // Uzbek writes 7,5
  };
  radios.forEach((b) => {
    b.addEventListener('click', () => setRate(b));
    b.addEventListener('keydown', (e) => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!k) return;
      e.preventDefault();
      const n = radios[(radios.indexOf(b) + k + radios.length) % radios.length];
      setRate(n); n.focus();
    });
  });
  setRate(radios.find((b) => b.getAttribute('aria-checked') === 'true') || radios[0]);

  const buzzBtn = $('#buzzBtn'), pulse = $('#pulse'), buzzLabel = buzzBtn.textContent;
  buzzBtn.addEventListener('click', () => {
    pulse.classList.remove('go'); void pulse.offsetWidth; pulse.classList.add('go');
    // the app gives two strong buzzes 180 ms apart when it warns about danger
    const ok = navigator.vibrate && navigator.vibrate([120, 180, 120]);
    if (!ok) {
      buzzBtn.textContent = t.walk_feel_off;
      setTimeout(() => { buzzBtn.textContent = buzzLabel; }, 2600);
    }
  });

  /* ---------- hear: real speech-to-text in the browser ---------- */
  const captions = $('#captions'), hearBtn = $('#hearBtn');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, want = false, lines = [];
  const draw = (partial) => {
    captions.innerHTML = '';
    for (const l of lines.slice(-12)) { const p = document.createElement('p'); p.textContent = l; captions.append(p); }
    if (partial) { const p = document.createElement('p'); p.className = 'partial'; p.textContent = partial; captions.append(p); }
    captions.scrollTop = captions.scrollHeight;
  };
  const hearUi = (on) => {
    hearBtn.setAttribute('aria-pressed', on);
    hearBtn.textContent = on ? t.hear_stop : t.hear_start;
  };
  hearBtn.addEventListener('click', () => {
    if (!SR) { captions.innerHTML = `<p class="ph">${t.hear_nosupport}</p>`; return; }
    if (want) { want = false; rec && rec.stop(); hearUi(false); return; }
    hush();
    want = true; hearUi(true);
    if (!lines.length) draw('');
    rec = new SR();
    rec.lang = AV.speechLang; rec.continuous = true; rec.interimResults = true;
    rec.onresult = (e) => {
      let partial = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) lines.push(r[0].transcript.trim()); else partial += r[0].transcript;
      }
      draw(partial.trim());
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'language-not-supported') {
        want = false; hearUi(false);
        captions.innerHTML = `<p class="ph">${t.hear_nosupport}</p>`;
      }
    };
    // the browser stops after a silence; start again while the button is on
    rec.onend = () => { if (want) { try { rec.start(); } catch { want = false; hearUi(false); } } };
    try { rec.start(); } catch { want = false; hearUi(false); }
  });

  /* ---------- speak: type, then the phone says it (or shows it big) ---------- */
  const speakText = $('#speakText'), bigText = $('#bigText');
  const sayTyped = () => {
    const v = speakText.value.trim();
    if (!v) { speakText.focus(); return; }
    stopReading(); say(v);
  };
  $('#speakBtn').addEventListener('click', sayTyped);
  $$('[data-ph]').forEach((b) => b.addEventListener('click', () => { speakText.value = b.textContent; sayTyped(); }));
  let lastFocus = null;
  const closeBig = () => { bigText.hidden = true; lastFocus && lastFocus.focus(); };
  $('#bigBtn').addEventListener('click', (e) => {
    const v = speakText.value.trim();
    if (!v) { speakText.focus(); return; }
    lastFocus = e.currentTarget;
    $('p', bigText).textContent = v;
    bigText.hidden = false; bigText.focus();
  });
  bigText.addEventListener('click', closeBig);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!bigText.hidden) closeBig(); else if (reading) hush();
  });

  /* ---------- the real app, running in the page ---------- */
  const appPlay = $('#appPlay');
  appPlay.addEventListener('click', () => {
    const screen = appPlay.parentElement;
    const f = document.createElement('iframe');
    f.src = `${AV.base}app/?lang=${AV.lang}`;
    f.title = 'AIVIS';
    f.allow = 'camera; microphone; autoplay';
    $('img', screen)?.remove();
    appPlay.remove();
    // the app is drawn at a real phone width (390 px) and scaled to fit the frame, so nothing wraps
    const box = document.createElement('div');
    box.className = 'live-box';
    box.append(f);
    screen.append(box);
    const fit = () => {
      const k = box.clientWidth / 390;
      f.style.width = '390px';
      f.style.height = box.clientHeight / k + 'px';
      f.style.transform = `scale(${k})`;
    };
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(box);
    f.focus();
  });

  /* ---------- normal / high-contrast slider ---------- */
  const cmp = $('#compare');
  $('#cmpRange').addEventListener('input', (e) => cmp.style.setProperty('--x', e.target.value + '%'));
})();
