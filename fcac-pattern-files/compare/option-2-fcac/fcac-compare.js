/*!
 * Comparison with option picker and cost meter (Comparison table) – Canada.ca AEM script (MASTER SOURCE)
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

  // Keeps the GCWeb bordered table and adds: option buttons to choose what to compare (at least 2 stay),
  // icon headers, a 4-step cost meter, a column highlight that follows the mouse or keyboard focus,
  // and a sticky first column on narrow screens. Icons: Font Awesome 5 (already on FCAC pages).
  var CSS = [
    '.fcac-cmp { margin: 1.5em 0; }',
    '.fcac-cmp__tools { margin-bottom: .9em; }',
    '.fcac-cmp__tools-label { margin: 0 0 .45em; font-weight: 700; }',
    '.fcac-cmp__buttons { display: flex; flex-wrap: wrap; gap: .5em; }',
    '.fcac-cmp__opt { display: inline-flex; align-items: center; gap: .55em; min-height: 2.4em; padding: .35em .85em .35em .45em; font: inherit; font-size: .9em; color: #333; background: #fff; border: 2px solid #7d828b; border-radius: .45em; cursor: pointer; }',
    '.fcac-cmp__opt:hover { border-color: #2464af; background: #f2f6fb; }',
    '.fcac-cmp__opt .fcac-cmp__tick { display: inline-flex; align-items: center; justify-content: center; width: 1.35em; height: 1.35em; border-radius: .25em; border: 2px solid #7d828b; background: #fff; color: transparent; font-size: .8em; }',
    '.fcac-cmp__opt[aria-pressed="true"] { border-color: #2464af; background: #eef3f9; color: #1d4f8a; font-weight: 700; }',
    '.fcac-cmp__opt[aria-pressed="true"] .fcac-cmp__tick { background: #2464af; border-color: #2464af; color: #fff; }',
    '.fcac-cmp__opt:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-cmp__table { margin-bottom: .5em; background: #fff; }',
    '.fcac-cmp__table th, .fcac-cmp__table td { min-width: 9.5em; vertical-align: top; }',
    '.fcac-cmp__table thead th { background: #eef3f9; color: #1d4f8a; vertical-align: bottom; }',
    '.fcac-cmp__table thead th .fas { display: flex; align-items: center; justify-content: center; width: 2em; height: 2em; margin-bottom: .35em; border-radius: 50%; background: #2464af; color: #fff; font-size: .95em; }',
    '.fcac-cmp__table tbody th { background: #f7f9fc; }',
    '.fcac-cmp__table th:first-child { position: sticky; left: 0; z-index: 1; min-width: 7.5em; }',
    '.fcac-cmp__table thead th:first-child { background: #eef3f9; }',
    '.fcac-cmp__table .is-col { background: #f2f6fb; }',
    '.fcac-cmp__table thead th.is-col { background: #dce7f4; }',
    '.fcac-cmp__table .fcac-off { display: none; }',
    '.fcac-cmp__meter { display: flex; gap: .2em; margin-top: .35em; }',
    '.fcac-cmp__meter i { display: block; width: 1.4em; height: .55em; border-radius: .3em; background: #dce7f4; }',
    '.fcac-cmp__meter i.on { background: #2464af; }',
    '.fcac-cmp__meter.lvl4 i.on { background: #f37021; box-shadow: 0 0 0 1px #333; }',
    '.fcac-cmp__warn .fas { color: #a24508; margin-right: .2em; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-cmp__table th, .fcac-cmp__table td { transition: background-color .15s ease; }',
    '  .fcac-cmp__table .fcac-in { animation: fcac-cmp-in .35s ease both; }',
    '  .fcac-cmp__meter i.on { animation: fcac-cmp-grow .4s cubic-bezier(.2,.8,.2,1) both; transform-origin: 0 50%; }',
    '}',
    '@keyframes fcac-cmp-in { from { opacity: 0; } to { opacity: 1; } }',
    '@keyframes fcac-cmp-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }',
    '@media print { .fcac-cmp__table .fcac-off { display: table-cell !important; } }'
  ].join('\n');

  var T = {
    en: { showing: function (list) { return 'Comparing: ' + list.join(', ') + '.'; }, keep: 'Keep at least 2 options to compare.' },
    fr: { showing: function (list) { return 'Comparaison : ' + list.join(', ') + '.'; }, keep: 'Gardez au moins 2 options à comparer.' }
  };

  function init(el, lib, lang) {
    var t = T[lang];
    var table = el.querySelector('table');
    var live = el.querySelector('[data-fcac-live]');
    var box = el.querySelector('.fcac-cmp__buttons');
    var heads = Array.prototype.slice.call(table.querySelectorAll('thead th')).slice(1);
    function cellsOf(col) {
      var out = [];
      Array.prototype.forEach.call(table.rows, function (r) { if (r.cells[col]) out.push(r.cells[col]); });
      return out;
    }

    // 1. Cost meters: 4 steps, the rating word stays as text.
    table.querySelectorAll('[data-fcac-rating]').forEach(function (td) {
      if (td.querySelector('.fcac-cmp__meter')) return;
      var n = Math.max(0, Math.min(4, +td.getAttribute('data-fcac-rating') || 0));
      var m = document.createElement('span');
      m.className = 'fcac-cmp__meter lvl' + n;
      m.setAttribute('aria-hidden', 'true');
      for (var i = 1; i <= 4; i++) m.insertAdjacentHTML('beforeend', '<i' + (i <= n ? ' class="on" style="animation-delay:' + (i * 0.08) + 's"' : '') + '></i>');
      td.appendChild(m);
    });

    // 2. Option buttons: choose which columns to compare.
    var on = heads.map(function () { return true; });
    heads.forEach(function (th, k) {
      var name = th.textContent.trim();
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'fcac-cmp__opt';
      b.setAttribute('aria-pressed', 'true');
      b.innerHTML = '<span class="fcac-cmp__tick" aria-hidden="true"><span class="fas fa-check"></span></span><span></span>';
      b.lastChild.textContent = name;
      b.addEventListener('click', function () {
        var count = on.filter(Boolean).length;
        if (on[k] && count <= 2) { live.textContent = t.keep; return; }
        on[k] = !on[k];
        b.setAttribute('aria-pressed', String(on[k]));
        cellsOf(k + 1).forEach(function (c) {
          c.classList.toggle('fcac-off', !on[k]);
          c.classList.remove('fcac-in');
          if (on[k]) { void c.offsetWidth; c.classList.add('fcac-in'); }
        });
        live.textContent = t.showing(heads.filter(function (h, i) { return on[i]; }).map(function (h) { return h.textContent.trim(); }));
      });
      b.addEventListener('mouseenter', function () { mark(k + 1); });
      b.addEventListener('mouseleave', function () { mark(-1); });
      box.appendChild(b);
    });

    // 3. Column highlight that follows the mouse (and keyboard focus inside the table).
    var cur = -1;
    function mark(col) {
      if (col === cur) return;
      if (cur > 0) cellsOf(cur).forEach(function (c) { c.classList.remove('is-col'); });
      cur = col;
      if (cur > 0) cellsOf(cur).forEach(function (c) { c.classList.add('is-col'); });
    }
    table.addEventListener('mouseover', function (e) {
      var c = e.target.closest('td, th');
      if (c && table.contains(c)) mark(c.cellIndex);
    });
    table.addEventListener('mouseleave', function () { mark(-1); });
    table.addEventListener('focusin', function (e) { var c = e.target.closest('td, th'); if (c) mark(c.cellIndex); });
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
