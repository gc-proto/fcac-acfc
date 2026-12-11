/*!
 * Campaign-style calculator (Micro-calculator) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-calculator.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC payoff calculator',
    selector: '[data-fcac="calc"]',
    cssId: 'fcac-calc-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // Same layout as the HWONK! campaign calculators: slider + number box for each input,
  // results with the total in a solid FCAC blue band, two bars (balance today vs total paid),
  // a "Try this" tip and a link out to the full FCAC calculator. Icons: Font Awesome 5.
  // Contrast: white on #2464af 5.97:1; #1d4f8a on white 8.3:1; orange bar has a dark outline.
  var CSS = [
    '.fcac-calc { margin: 1.5em 0; }',
    '.fcac-calc p { max-width: none; }',
    '.fcac-calc__tool { margin-bottom: 1em; padding: 1.25em; background: #fff; border: 1px solid #cbd9ea; border-radius: .75em; box-shadow: 0 .3em 1em rgba(22,61,107,.08); }',
    '@media (min-width: 768px) { .fcac-calc__tool { padding: 1.6em 1.75em; } }',
    '.fcac-calc__grid { display: grid; gap: 1.25em; }',
    '@media (min-width: 992px) { .fcac-calc__grid { grid-template-columns: 1.1fr 1fr; gap: 2.5em; } }',
    '.fcac-calc__field { margin-bottom: 1.1em; }',
    '.fcac-calc__field > label { display: block; margin-bottom: .2em; font-weight: 700; }',
    '.fcac-calc__range { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: .2em 1em; }',
    '.fcac-calc__amount { grid-row: 1; grid-column: 2; display: grid; grid-template-columns: 1em 5.6em 1.2em; align-items: center; gap: .25em; }',
    '.fcac-calc__amount input { grid-column: 2; grid-row: 1; width: 100%; min-height: 2.2em; padding: .25em .5em; border: 2px solid #7d828b; border-radius: .3em; background: #fff; color: #333; font: inherit; font-weight: 700; text-align: right; font-variant-numeric: tabular-nums; }',
    '.fcac-calc__amount input:focus { border-color: #2464af; }',
    '.fcac-calc__unit { grid-row: 1; color: #555; font-weight: 700; font-size: .9em; }',
    '.fcac-calc__unit--pre { grid-column: 1; text-align: right; } .fcac-calc__unit--post { grid-column: 3; }',
    '.fcac-calc__scale { grid-column: 1; display: flex; justify-content: space-between; font-size: .72em; color: #555; }',
    '.fcac-calc input[type="range"] { -webkit-appearance: none; appearance: none; grid-row: 1; grid-column: 1; width: 100%; height: 2.2em; margin: 0; background: transparent; cursor: pointer; }',
    '.fcac-calc input[type="range"]::-webkit-slider-runnable-track { height: .45em; border-radius: 1em; background: #c9d3df linear-gradient(#2464af, #2464af) no-repeat 0 0 / var(--fcac-fill, 50%) 100%; }',
    '.fcac-calc input[type="range"]::-moz-range-track { height: .45em; border-radius: 1em; background: #c9d3df; }',
    '.fcac-calc input[type="range"]::-moz-range-progress { height: .45em; border-radius: 1em; background: #2464af; }',
    '.fcac-calc input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 1.35em; height: 1.35em; margin-top: -.45em; border-radius: 50%; background: #fff; border: .18em solid #2464af; box-shadow: 0 .1em .3em rgba(0,0,0,.2); }',
    '.fcac-calc input[type="range"]::-moz-range-thumb { width: 1em; height: 1em; border-radius: 50%; background: #fff; border: .18em solid #2464af; }',
    '.fcac-calc input[type="range"]:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '@media (max-width: 599px) { .fcac-calc__range { grid-template-columns: 1fr; } .fcac-calc__amount { grid-column: 1; justify-self: start; } .fcac-calc input[type="range"] { grid-row: 2; } .fcac-calc__scale { grid-row: 3; } }',
    '.fcac-calc__outputs { display: flex; flex-direction: column; gap: .3em; }',
    '.fcac-calc__result { display: flex; justify-content: space-between; align-items: baseline; gap: 1em; margin: 0; padding: .5em 0; border-bottom: 1px solid #dce3ec; }',
    '.fcac-calc__rvalue { font-family: Lato, sans-serif; font-weight: 700; font-size: 1.25em; color: #1d4f8a; text-align: right; font-variant-numeric: tabular-nums; }',
    '.fcac-calc__hero { margin: 0 0 .4em; padding: .9em 1.1em 1em; background: #2464af; color: #fff; border-radius: .6em; }',
    '.fcac-calc__hero p { margin: 0; color: #fff; }',
    '.fcac-calc__hero-label { font-size: .95em; }',
    '.fcac-calc__hero-label .far { margin-right: .35em; }',
    '.fcac-calc__hero-value { margin-top: .15em !important; font-family: Lato, sans-serif; font-weight: 700; font-size: 1.75em; line-height: 1.15; }',
    '.fcac-calc__result:last-child { border-bottom: 0; }',
    '.fcac-calc__bars { margin-top: .7em; }',
    '.fcac-calc__bar { margin-bottom: .5em; }',
    '.fcac-calc__bar-label { display: flex; justify-content: space-between; margin: 0 0 .2em; font-size: .85em; }',
    '.fcac-calc__track { height: .75em; border-radius: 1em; background: #e3e9f1; overflow: hidden; }',
    '.fcac-calc__fill { height: 100%; width: 0; border-radius: 1em; background: #2464af; }',
    '.fcac-calc__fill--cost { background: #f37021; box-shadow: inset 0 0 0 1px #333; }',
    '.fcac-calc__msg { display: flex; gap: .8em; align-items: flex-start; margin: 1.2em 0 0; padding: .9em 1.1em; background: #eef3f9; border: 1px solid #c3d5ea; border-radius: .6em; }',
    '.fcac-calc__msg-icon { flex: none; display: grid; place-items: center; width: 2em; height: 2em; border-radius: 50%; background: #2464af; color: #fff; font-size: .9em; line-height: 1; }',
    '.fcac-calc__msg-fact { display: block; font-weight: 700; margin-bottom: .3em; }',
    '.fcac-calc__note { margin: .8em 0 0; font-size: .8em; color: #555; }',
    /* Link out to the full calculator: the same bold card as the call-to-action pattern */
    '.fcac-calc__upgrade { position: relative; display: grid; grid-template-columns: auto 1fr; gap: .4em 1.1em; align-items: center; margin-top: 1.25em; padding: 1.1em 1.25em; background: #2464af; color: #fff; border-radius: .8em; box-shadow: 0 .4em 1.2em rgba(29,79,138,.22); }',
    '@media (min-width: 768px) { .fcac-calc__upgrade { grid-template-columns: auto 1fr auto; } }',
    '.fcac-calc__upgrade p { margin: 0; color: #fff; }',
    '.fcac-calc__upgrade-icon { display: grid; place-items: center; width: 2.6em; height: 2.6em; border-radius: 50%; background: #fff; color: #2464af; font-size: 1.25em; line-height: 1; }',
    '.fcac-calc__upgrade-eyebrow { font-size: .85em; }',
    '.fcac-calc__upgrade-name { margin: .1em 0 .25em !important; font-family: Lato, sans-serif; font-weight: 700; font-size: 1.25em; line-height: 1.25; }',
    '.fcac-calc a.fcac-calc__upgrade-link, .fcac-calc a.fcac-calc__upgrade-link:visited, .fcac-calc a.fcac-calc__upgrade-link:hover, .fcac-calc a.fcac-calc__upgrade-link:focus { color: #fff; text-decoration: underline; text-decoration-thickness: .06em; text-underline-offset: .18em; }',
    '.fcac-calc a.fcac-calc__upgrade-link::after { content: ""; position: absolute; inset: 0; border-radius: .8em; }',
    '.fcac-calc a.fcac-calc__upgrade-link:focus { outline: none; }',
    '.fcac-calc__upgrade:focus-within { outline: 3px solid #0535d2; outline-offset: 3px; }',
    '.fcac-calc__upgrade:hover { background: #1d4f8a; }',
    '.fcac-calc__upgrade:hover a.fcac-calc__upgrade-link { text-decoration-thickness: .12em; }',
    '.fcac-calc__upgrade-go { display: none; }',
    '@media (min-width: 768px) { .fcac-calc__upgrade-go { display: grid; place-items: center; width: 2.4em; height: 2.4em; border-radius: 50%; background: #fff; color: #2464af; font-size: 1.1em; line-height: 1; } }',
    '@media print { .fcac-calc__upgrade { background: #fff; color: #000; border: 2px solid #2464af; box-shadow: none; } .fcac-calc__upgrade p, .fcac-calc a.fcac-calc__upgrade-link { color: #000; } .fcac-calc__upgrade-go { display: none; } .fcac-calc__hero { border: 2px solid #2464af; } }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-calc__fill { transition: width .35s ease; }',
    '  .fcac-calc__upgrade { transition: background-color .2s ease, box-shadow .2s ease, transform .2s ease; }',
    '  .fcac-calc__upgrade:hover { transform: translateY(-.12em); box-shadow: 0 .6em 1.5em rgba(29,79,138,.3); }',
    '  .fcac-calc__upgrade-go, .fcac-calc__upgrade-icon { transition: transform .3s cubic-bezier(.3,1.6,.5,1); }',
    '  .fcac-calc__upgrade:hover .fcac-calc__upgrade-go { transform: translateX(.3em); }',
    '  .fcac-calc__upgrade:hover .fcac-calc__upgrade-icon { transform: rotate(-8deg) scale(1.06); }',
    '  .fcac-calc__hero-value.fcac-bump { animation: fcac-calc-bump .35s ease; }',
    '}',
    '@keyframes fcac-calc-bump { 0% { transform: scale(1); } 40% { transform: scale(1.06); } 100% { transform: scale(1); } }',
    '.fcac-calc__hero-value { transform-origin: left center; }'
  ].join('\n');

  // ---------- Shared calculator logic (same in options 1 and 2) ----------
  // Payoff: month by month, interest (annual rate / 12) is added, then the payment is taken off;
  // the last payment can be smaller. Returns null if the payment never clears the balance.
  // Check: $5,000 at 19.99% and $250 a month -> 25 months, $1,132.29 interest (matches the table).
  var EXTRA = 50; // "Try this" tip: what paying this much more each month would change

  var T = {
    en: {
      tryThis: 'Try this:',
      never: 'Never at this payment',
      msgNever: 'Your payment is less than the interest charged each month, so your balance never goes down.',
      tryNever: 'Pay {p} a month and you’d be debt-free in {t}, with {i} in interest.',
      tryMore: 'Pay {x} more a month ({p} instead of {c}) and you’d be debt-free {m} sooner and save {s} in interest.',
      tryZero: 'At 0% interest, every dollar you pay goes to your balance.',
      live: 'Time to pay it off: {t}. Interest you’d pay: {i}.',
      liveNever: 'Your payment doesn’t cover the interest: the balance never goes down.',
      dur: function (n) {
        var y = Math.floor(n / 12), m = n % 12;
        var ys = y === 1 ? '1 year' : y + ' years', ms = m === 1 ? '1 month' : m + ' months';
        return y === 0 ? ms : (m === 0 ? ys : ys + ' and ' + ms);
      }
    },
    fr: {
      tryThis: 'Essayez ceci :',
      never: 'Jamais avec ce paiement',
      msgNever: 'Votre paiement est inférieur aux intérêts facturés chaque mois : votre solde ne baisse jamais.',
      tryNever: 'Payez {p} par mois et vous n’aurez plus de dette dans {t}, avec {i} d’intérêts.',
      tryMore: 'Payez {x} de plus par mois ({p} au lieu de {c}) : vous n’aurez plus de dette {m} plus tôt et économiserez {s} d’intérêts.',
      tryZero: 'À 0 % d’intérêt, chaque dollar payé réduit votre solde.',
      live: 'Temps pour rembourser : {t}. Intérêts payés : {i}.',
      liveNever: 'Votre paiement ne couvre pas les intérêts : le solde ne baisse jamais.',
      dur: function (n) {
        var y = Math.floor(n / 12), m = n % 12;
        var ys = y === 1 ? '1 an' : y + ' ans', ms = m + ' mois';
        return y === 0 ? ms : (m === 0 ? ys : ys + ' et ' + ms);
      }
    }
  };

  function sim(bal, rate, pay) {
    var g = rate / 100 / 12, m = 0, paid = 0;
    if (bal * g >= pay) return null;
    while (bal > 0.005 && m < 1200) { bal += bal * g; var x = Math.min(pay, bal); bal -= x; paid += x; m++; }
    if (bal > 0.005) return null;
    return { months: m, paid: paid };
  }

  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

  // Works out results and the "Try this" tip. Returns texts only, so each option can lay them out its own way.
  function compute(v, lang) {
    var t = T[lang], locale = lang === 'fr' ? 'fr-CA' : 'en-CA';
    var money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'CAD', maximumFractionDigits: 0, currencyDisplay: 'narrowSymbol' });
    var $m = function (x) { return money.format(Math.round(x)); };
    var a = sim(v.balance, v.rate, v.payment);
    if (!a) {
      var g = v.rate / 100 / 12, fix = Math.ceil((v.balance * g + v.balance * 0.03) / 10) * 10, c = sim(v.balance, v.rate, fix);
      return { never: true, time: t.never, interest: '–', total: '–', balance: $m(v.balance), paid: '–', ratio: 1,
        fact: t.msgNever, tip: c ? fill(t.tryNever, { p: $m(fix), t: t.dur(c.months), i: $m(c.paid - v.balance) }) : '', live: t.liveNever };
    }
    var interest = a.paid - v.balance, tip;
    if (v.rate === 0) tip = t.tryZero;
    else {
      var b = sim(v.balance, v.rate, v.payment + EXTRA);
      tip = fill(t.tryMore, { x: $m(EXTRA), p: $m(v.payment + EXTRA), c: $m(v.payment), m: t.dur(Math.max(a.months - b.months, 0)) || '0', s: $m(interest - (b.paid - v.balance)) });
    }
    return { never: false, time: t.dur(a.months), interest: $m(interest), total: $m(a.paid), balance: $m(v.balance), paid: $m(a.paid),
      ratio: v.balance / a.paid, fact: '', tip: tip, live: fill(t.live, { t: t.dur(a.months), i: $m(interest) }) };
  }

  // Reads a typed amount the way people write it: "5,000", "5 000", "$5,000", "19,99" (fr) or "19.99".
  function num(val, lang) {
    var s = String(val).replace(/[\s\u00a0\u202f$%]/g, '');
    if (s.indexOf(',') > -1 && s.indexOf('.') > -1) s = lang === 'fr' ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (lang !== 'fr' && /^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    return parseFloat(s);
  }

  // Links each slider to its text box, keeps values in range and calls update(values, speak).
  function wire(root, lang, update, paintHook) {
    var boxes = Array.prototype.slice.call(root.querySelectorAll('[data-fcac-in]'));
    var plain = new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { maximumFractionDigits: 2 });
    function slider(box) { return root.querySelector('[data-fcac-slider="' + box.getAttribute('data-fcac-in') + '"]'); }
    function clamp(box, x) { return Math.min(Math.max(x, +box.getAttribute('data-min')), +box.getAttribute('data-max')); }
    function paint(s, box) {
      var p = (s.value - s.min) / (s.max - s.min) * 100;
      if (paintHook) paintHook(s, p);
      var k = box.getAttribute('data-fcac-in');
      var txt = plain.format(+s.value);
      s.setAttribute('aria-valuetext', k === 'rate' ? txt + ' %' : (lang === 'fr' ? txt + ' $' : '$' + txt));
    }
    function read() {
      var v = {}, ok = true;
      boxes.forEach(function (box) {
        var x = num(box.value, lang);
        if (isNaN(x)) { ok = false; return; }
        v[box.getAttribute('data-fcac-in')] = clamp(box, x);
      });
      return ok ? v : null;
    }
    function go(speak) { var v = read(); if (v) update(v, speak); }
    boxes.forEach(function (box) {
      var s = slider(box);
      s.addEventListener('input', function () { box.value = s.value; paint(s, box); go(true); });
      box.addEventListener('input', function () {
        var x = num(box.value, lang);
        if (!isNaN(x)) { s.value = clamp(box, x); paint(s, box); }
        go(true);
      });
      box.addEventListener('change', function () {
        var x = num(box.value, lang);
        box.value = isNaN(x) ? s.value : clamp(box, x);
        go(true);
      });
      paint(s, box);
    });
    go(false);
  }

  // Announces results to screen readers once people pause.
  function announcer(el) {
    var t;
    return function (msg) {
      if (!el) return;
      clearTimeout(t);
      t = setTimeout(function () { el.textContent = msg; }, 900);
    };
  }

  function init(el, lib, lang) {
    var say = announcer(el.querySelector('[data-fcac-live]'));
    function out(k, text) { el.querySelectorAll('[data-fcac-out="' + k + '"]').forEach(function (n) { n.textContent = text; }); }
    function bar(k, ratio) { var b = el.querySelector('[data-fcac-bar="' + k + '"]'); if (b) b.style.width = (Math.max(0, Math.min(1, ratio)) * 100).toFixed(1) + '%'; }
    var msg = el.querySelector('[data-fcac-out="msg"]');
    wire(el, lang, function (v, speak) {
      var r = compute(v, lang);
      var hv = el.querySelector('.fcac-calc__hero-value'), before = hv ? hv.textContent : '';
      out('time', r.time); out('interest', r.interest); out('total', r.total);
      // A small bump when the time to pay it off changes (skipped if people prefer less motion: CSS only runs it then).
      if (hv && before !== '–' && before !== r.time) { hv.classList.remove('fcac-bump'); void hv.offsetWidth; hv.classList.add('fcac-bump'); }
      out('balance-v', r.balance); out('paid-v', r.paid);
      bar('balance', r.never ? 1 : r.ratio); bar('paid', 1);
      msg.innerHTML = '<span class="fcac-calc__msg-icon" aria-hidden="true"><span class="fas fa-lightbulb"></span></span><span class="fcac-calc__msg-txt"></span>';
      var txt = msg.lastChild;
      if (r.fact) txt.insertAdjacentHTML('beforeend', '<span class="fcac-calc__msg-fact"></span>');
      if (r.fact) txt.firstChild.textContent = r.fact;
      if (r.tip) {
        txt.insertAdjacentHTML('beforeend', '<strong></strong> <span></span>');
        txt.querySelector('strong:last-of-type').textContent = T[lang].tryThis;
        txt.lastChild.textContent = r.tip;
      }
      if (speak) say(r.live);
    }, function (s, p) { s.style.setProperty('--fcac-fill', p + '%'); });
    var det = el.querySelector('details[data-fcac-textversion]');
    if (det) det.open = false;
  }

  // ---------- Shared loader (same in every FCAC pattern script) ----------
  function injectCSS() {
    if (!CSS || document.getElementById(CONFIG.cssId)) return;
    var st = document.createElement('style');
    st.id = CONFIG.cssId;
    // Keep the [hidden] attribute stronger than the component's display rules.
    st.textContent = '[data-fcac] [hidden] { display: none !important; }\n' + CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function loadLibrary() {
    if (!CONFIG.libSrc) return Promise.resolve(null);
    if (window[CONFIG.libGlobal]) return Promise.resolve(window[CONFIG.libGlobal]);
    var cache = window.__gcLibPromises = window.__gcLibPromises || {};
    if (cache[CONFIG.libSrc]) return cache[CONFIG.libSrc];
    cache[CONFIG.libSrc] = new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = CONFIG.libSrc;
      sc.async = true;
      if (CONFIG.libIntegrity) { sc.integrity = CONFIG.libIntegrity; sc.crossOrigin = 'anonymous'; }
      sc.onload = function () {
        if (window[CONFIG.libGlobal]) resolve(window[CONFIG.libGlobal]);
        else reject(new Error(CONFIG.libGlobal + ' missing'));
      };
      sc.onerror = function () { delete cache[CONFIG.libSrc]; reject(new Error('library failed to load')); };
      document.head.appendChild(sc);
    });
    return cache[CONFIG.libSrc];
  }

  function pageLang(el) {
    var n = el.closest('[lang]');
    var l = (n && n.getAttribute('lang')) || document.documentElement.lang || 'en';
    return l.toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';
  }

  // Without the script (or if it fails) the HTML already in the page is complete.
  function fallback(el) {
    el.querySelectorAll('details[data-fcac-textversion]').forEach(function (d) { d.open = true; });
    el.querySelectorAll('[data-fcac-enhance]').forEach(function (n) { n.hidden = true; });
  }

  function enhance(el) {
    if (el.getAttribute('data-fcac-init')) return;      // guard against double injection
    el.setAttribute('data-fcac-init', '1');
    loadLibrary().then(function (lib) {
      init(el, lib, pageLang(el));
      el.querySelectorAll('[data-fcac-enhance]').forEach(function (n) { n.hidden = false; });
      el.classList.add('fcac-js');
    }).catch(function (e) {
      fallback(el);
      if (window.console) console.warn('[' + CONFIG.name + ']', e && e.message);
    });
  }

  function scan() { document.querySelectorAll(CONFIG.selector).forEach(enhance); }

  // DOM ready (the AEM wrapper) + a MutationObserver for components AEM renders late.
  function start() {
    injectCSS();
    scan();
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(scan);
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, CONFIG.waitMs);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
