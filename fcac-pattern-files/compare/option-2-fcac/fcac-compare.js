/*!
 * Short table with cost meter and linked option cards (Comparison table) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-compare.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC comparison table',
    selector: '[data-fcac="compare"]',
    cssId: 'fcac-compare-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // A short table (option, interest cost, best for), sorted by cost, then one expandable card per option.
  // Adds: icon circles, a 4-step cost meter that fills when the table scrolls into view,
  // option names that open the matching card, and animated cards. Icons: Font Awesome 5 (already on FCAC pages).
  var CSS = [
    '.fcac-cmp { margin: 1.5em 0; }',
    '.fcac-cmp__frame { overflow-x: auto; background: #fff; border: 1px solid #cbd9ea; border-radius: .75em; }',
    '.fcac-cmp__table { width: 100%; margin: 0 !important; border-collapse: collapse; background: #fff; }',
    '.fcac-cmp__table caption { padding: .9em 1.1em .7em !important; color: #333; font-weight: 700; caption-side: top; }',
    '.fcac-cmp__table > thead > tr > th { padding: .6em 1.1em !important; background: #eef3f9; color: #1d4f8a; font-size: .9em; border: 0 !important; border-top: 1px solid #cbd9ea !important; border-bottom: 1px solid #cbd9ea !important; }',
    '.fcac-cmp__table > tbody > tr > th, .fcac-cmp__table > tbody > tr > td { padding: .85em 1.1em !important; vertical-align: middle !important; border: 0 !important; border-top: 1px solid #e3e9f1 !important; }',
    '.fcac-cmp__table > tbody > tr:first-child > * { border-top: 0 !important; }',
    '@media (min-width: 480px) { .fcac-cmp__table > tbody > tr > th { white-space: nowrap; } }',
    '.fcac-cmp__table > tbody > tr { transition: background-color .2s ease; }',
    '.fcac-cmp__table > tbody > tr:hover { background: #f7f9fc; }',
    '.fcac-cmp__table > tbody > tr.fcac-cmp__risk { background: #fdf3ec; }',
    '.fcac-cmp__opt, .fcac-cmp__row { display: flex; align-items: center; }',
    '.fcac-cmp__ico { flex: none; display: grid !important; place-items: center; width: 2.1em; height: 2.1em; margin: 0 .75em 0 0 !important; border-radius: 50%; background: #2464af; color: #fff; font-size: .9em; }',
    '.fcac-cmp__ico .fas { margin: 0 !important; }',
    '.fcac-cmp__risk .fcac-cmp__ico, .fcac-cmp__list details.fcac-cmp__risk .fcac-cmp__ico { background: #a24508; }',
    '.fcac-cmp__go { padding: 0; font: inherit; font-weight: 700; color: #284162; text-align: left; background: none; border: 0; text-decoration: underline; text-decoration-color: #9ab4d4; text-underline-offset: .2em; cursor: pointer; }',
    '.fcac-cmp__go:hover { color: #0535d2; text-decoration-color: currentColor; }',
    '.fcac-cmp__go:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-cmp__cost { display: flex; flex-wrap: wrap; align-items: center; gap: .3em .8em; }',
    '.fcac-cmp__meter { display: inline-flex; gap: .2em; }',
    '.fcac-cmp__meter i { display: block; width: 1.15em; height: .5em; border-radius: .25em; background: #e3e9f1; }',
    '.fcac-cmp__meter i.on { background: #2464af; }',
    '.fcac-cmp__risk .fcac-cmp__meter i.on { background: #a24508; }',
    '.fcac-cmp__warn-ico { color: #a24508; }',
    '.fcac-cmp__h { margin-top: 1.5em; }',
    '.fcac-cmp__list { display: grid; gap: .6em; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list details { margin: 0 !important; padding: 0 !important; background: #fff; border: 1px solid #cbd9ea !important; border-radius: .75em; transition: border-color .2s ease, box-shadow .2s ease; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list details[open] { border-color: #2464af !important; box-shadow: 0 .2em .8em rgba(36,100,175,.12); }',
    '.fcac-cmp.fcac-js .fcac-cmp__list details > summary { display: block !important; margin: 0 !important; padding: 0 !important; list-style: none; background: none !important; border: 0 !important; border-radius: .75em; color: #284162; font-weight: 700; text-decoration: none !important; cursor: pointer; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list details > summary::-webkit-details-marker { display: none; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list details > summary::marker { content: ""; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list details > summary::before, .fcac-cmp.fcac-js .fcac-cmp__list details > summary::after { display: none !important; content: none !important; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list details > summary:hover { background: #f7f9fc !important; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list details > summary:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list summary .fcac-cmp__row { padding: .75em 1.1em !important; }',
    '.fcac-cmp.fcac-js .fcac-cmp__list summary .fcac-cmp__name { flex: 1 1 auto; }',
    '.fcac-cmp__tag { margin: 0 .9em 0 0; color: #555; font-size: .85em; font-weight: 400; }',
    '.fcac-cmp__chev { flex: none; display: grid !important; place-items: center; width: 1.8em; height: 1.8em; border-radius: 50%; background: #eef3f9; color: #2464af; font-size: .85em; transition: transform .3s ease, background-color .2s ease, color .2s ease; }',
    '.fcac-cmp.fcac-js details[open] > summary .fcac-cmp__chev { transform: rotate(180deg); background: #2464af; color: #fff; }',
    '.fcac-cmp__body { padding: .1em 1.1em .4em 3.95em; }',
    '.fcac-cmp__dl { display: grid; grid-template-columns: 1fr; gap: .2em 1.2em; margin: 0 0 .8em; }',
    '@media (min-width: 768px) { .fcac-cmp__dl { grid-template-columns: 12em 1fr; gap: .7em 1.4em; } }',
    '.fcac-cmp__dl dt { color: #1d4f8a; }',
    '.fcac-cmp__dl dd { margin: 0 0 .5em; }',
    '@media (min-width: 768px) { .fcac-cmp__dl dd { margin: 0; } }',
    '.fcac-cmp__more { margin: 0 0 .6em; }',
    '@media (max-width: 479px) { .fcac-cmp__body { padding-left: 1.1em; } .fcac-cmp__table > tbody > tr > th, .fcac-cmp__table > tbody > tr > td, .fcac-cmp__table > thead > tr > th { padding-left: .7em !important; padding-right: .7em !important; } .fcac-cmp__table .fcac-cmp__ico { display: none !important; } .fcac-cmp__tag { display: none; } .fcac-cmp__table { min-width: 22em; } }',
    '@keyframes fcac-cmp-flash { 0% { box-shadow: 0 0 0 0 rgba(36,100,175,.45); } 100% { box-shadow: 0 0 0 .7em rgba(36,100,175,0); } }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-cmp__meter i { transition: background-color .35s ease; }',
    '  .fcac-cmp__meter i:nth-child(2) { transition-delay: .1s; } .fcac-cmp__meter i:nth-child(3) { transition-delay: .2s; } .fcac-cmp__meter i:nth-child(4) { transition-delay: .3s; }',
    '  .fcac-cmp.fcac-pre .fcac-cmp__meter i.on { background: #e3e9f1; }',
    '  .fcac-cmp__body { animation: fcac-cmp-open .35s ease; }',
    '  .fcac-cmp__list details.fcac-flash { animation: fcac-cmp-flash .9s ease-out 2; }',
    '}',
    '@keyframes fcac-cmp-open { from { opacity: 0; transform: translateY(-.4em); } to { opacity: 1; transform: none; } }',
    '@media print { .fcac-cmp__frame, .fcac-cmp__list details { break-inside: avoid; } .fcac-cmp__chev { display: none !important; } .fcac-cmp__go { text-decoration: none; } }'
  ].join('\n');

  var T = {
    en: { open: function (n) { return 'How a ' + n.toLowerCase() + ' works'; } },
    fr: { open: function (n) { return 'Fonctionnement : ' + n; } }
  };

  function init(el, lib, lang) {
    var t = T[lang] || T.en;
    el.classList.add('fcac-js');
    var cards = {};
    el.querySelectorAll('.fcac-cmp__list details[data-fcac-opt]').forEach(function (d) {
      var k = d.getAttribute('data-fcac-opt');
      cards[k] = d;
      var row = el.querySelector('tr[data-fcac-opt="' + k + '"]');
      if (row && row.classList.contains('fcac-cmp__risk')) d.classList.add('fcac-cmp__risk');
      var r = d.querySelector('.fcac-cmp__row');
      // Repeat the cost word in the card (from the table), then add the chevron.
      var cost = row && row.querySelector('[data-fcac-rating]');
      if (cost && !r.querySelector('.fcac-cmp__tag')) {
        var tag = document.createElement('span');
        tag.className = 'fcac-cmp__tag';
        tag.textContent = (lang === 'fr' ? 'Coût d’intérêt : ' : 'Interest cost: ') + cost.textContent.trim();
        r.appendChild(tag);
      }
      if (!r.querySelector('.fcac-cmp__chev')) r.insertAdjacentHTML('beforeend', '<span class="fcac-cmp__chev" aria-hidden="true"><span class="fas fa-chevron-down"></span></span>');
    });

    // 1. Cost meters: 4 steps; the rating word stays as text.
    el.querySelectorAll('[data-fcac-rating]').forEach(function (td) {
      if (td.querySelector('.fcac-cmp__meter')) return;
      var n = Math.max(0, Math.min(4, +td.getAttribute('data-fcac-rating') || 0));
      var wrap = document.createElement('span');
      wrap.className = 'fcac-cmp__cost';
      while (td.firstChild) wrap.appendChild(td.firstChild);
      var m = document.createElement('span');
      m.className = 'fcac-cmp__meter';
      m.setAttribute('aria-hidden', 'true');
      for (var i = 1; i <= 4; i++) m.insertAdjacentHTML('beforeend', '<i' + (i <= n ? ' class="on"' : '') + '></i>');
      wrap.appendChild(m);
      td.appendChild(wrap);
    });

    // 2. Option names open the matching card below and move focus to it.
    el.querySelectorAll('tr[data-fcac-opt]').forEach(function (row) {
      var k = row.getAttribute('data-fcac-opt');
      var d = cards[k];
      var name = row.querySelector('.fcac-cmp__name');
      if (!d || !name || name.querySelector('.fcac-cmp__go')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'fcac-cmp__go';
      b.textContent = name.textContent.trim();
      b.setAttribute('aria-label', t.open(b.textContent));
      name.textContent = '';
      name.appendChild(b);
      b.addEventListener('click', function () {
        d.open = true;
        var s = d.querySelector('summary');
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        d.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        if (s) s.focus({ preventScroll: true });
        d.classList.remove('fcac-flash'); void d.offsetWidth; d.classList.add('fcac-flash');
      });
    });

    // 3. Meters fill when the table scrolls into view.
    if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    el.classList.add('fcac-pre');
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('fcac-pre'); }); });
    }, { threshold: 0.3 });
    io.observe(el.querySelector('.fcac-cmp__frame') || el);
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
