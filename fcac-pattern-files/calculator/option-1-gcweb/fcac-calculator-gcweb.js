/*!
 * GCWeb form with sliders and live results (Micro-calculator) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-calculator-gcweb.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC payoff calculator (GCWeb only)',
    selector: '[data-fcac="calc-basic"]',
    cssId: 'fcac-calc-basic-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // No custom CSS: GCWeb form, grid, well and description list only. The script does the maths.
  var CSS = '';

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
    wire(el, lang, function (v, speak) {
      var r = compute(v, lang);
      out('time', r.time); out('interest', r.interest); out('total', r.total);
      var msg = el.querySelector('[data-fcac-out="msg"]');
      msg.innerHTML = '';
      if (r.fact) { var f = document.createElement('strong'); f.textContent = r.fact + ' '; msg.appendChild(f); }
      if (r.tip) {
        msg.insertAdjacentHTML('beforeend', '<span class="fas fa-lightbulb text-primary" aria-hidden="true"></span> <strong></strong> <span></span>');
        msg.querySelectorAll('strong')[r.fact ? 1 : 0].textContent = T[lang].tryThis;
        msg.lastChild.textContent = r.tip;
      }
      if (speak) say(r.live);
    });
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
