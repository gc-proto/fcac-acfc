/*!
 * Full-width band with background illustration (Page title banner) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-hero.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC page title band',
    selector: '[data-fcac="hero"]',
    cssId: 'fcac-hero-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // A pale FCAC-blue band that runs the full width of the screen behind the H1 and lead.
  // The band is drawn with a box-shadow + clip-path, so the text stays aligned with the page column.
  // Text stays #333 on #eef3f9 (11.2:1). The Canada.ca H1 and its red bar are not restyled.
  var CSS = [
    '.fcac-hero { position: relative; margin: 0 0 1.75em; padding: .5em 0 1.75em; background: #eef3f9; box-shadow: 0 0 0 100vmax #eef3f9; clip-path: inset(0 -100vmax); }',
    '.fcac-hero__text { position: relative; z-index: 1; }',
    '.fcac-hero .lead { margin-bottom: 0; }',
    '.fcac-hero__art { display: none; }',
    '@media (min-width: 768px) {',
    '  .fcac-hero { min-height: 13em; padding-bottom: 2.25em; }',
    '  .fcac-hero__text { width: 58%; }',
    '  .fcac-hero__art { display: block; position: absolute; z-index: 0; right: -1em; bottom: 0; height: 100%; width: 50%; }',
    '}',
    '@media (min-width: 1200px) { .fcac-hero__text { width: 55%; } }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-hero__art .a-bar { transform-box: fill-box; transform-origin: 50% 100%; animation: fcac-hero-grow .7s cubic-bezier(.2,.8,.2,1) both; }',
    '  .fcac-hero__art .a-bar:nth-child(2) { animation-delay: .12s; }',
    '  .fcac-hero__art .a-bar:nth-child(3) { animation-delay: .24s; }',
    '  .fcac-hero__art .a-line { stroke-dasharray: 400; animation: fcac-hero-draw 1s .45s ease-out both; }',
    '  .fcac-hero__art .a-dot, .fcac-hero__art .a-coin, .fcac-hero__art .a-gem { transform-box: fill-box; transform-origin: 50% 50%; animation: fcac-hero-pop .5s 1.1s cubic-bezier(.3,1.6,.5,1) both; }',
    '  .fcac-hero__art .a-coin { animation-delay: .9s; }',
    '  .fcac-hero__art .a-gem { animation-delay: 1.25s; }',
    '}',
    '@keyframes fcac-hero-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }',
    '@keyframes fcac-hero-draw { from { stroke-dashoffset: 400; } to { stroke-dashoffset: 0; } }',
    '@keyframes fcac-hero-pop { from { transform: scale(0); } to { transform: scale(1); } }',
    '@media print { .fcac-hero { background: none; box-shadow: none; clip-path: none; padding: 0; min-height: 0; } .fcac-hero__art { display: none !important; } .fcac-hero__text { width: auto; } }'
  ].join('\n');

  // Decorative band illustration in FCAC colours (shared by the option 1 SVG file and the option 2 script).
  // viewBox 0 0 560 260: FCAC colour bar, dot grid, rising bars, a coin with a dollar sign and a rising trend line.
  function bandArt(cls) {
    var dots = '', x, y;
    for (y = 34; y <= 250; y += 24) {
      for (x = 150; x <= 330; x += 24) dots += '<circle cx="' + x + '" cy="' + y + '" r="2.4"/>';
    }
    return '' +
      '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 560 260" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
      '<circle class="a-disc" cx="520" cy="250" r="200" fill="#dbe6f4"/>' +
      '<g class="a-dots" fill="#2464af" opacity=".22">' + dots + '</g>' +
      '<g class="a-brand"><rect x="150" y="6" width="64" height="10" rx="5" fill="#2464af"/><rect x="220" y="6" width="18" height="10" rx="5" fill="#2464af"/><rect x="244" y="6" width="18" height="10" rx="5" fill="#63b247"/><rect x="268" y="6" width="18" height="10" rx="5" fill="#f37021"/></g>' +
      '<g class="a-bars"><rect class="a-bar" x="268" y="168" width="48" height="92" rx="9" fill="#a9c2e4"/>' +
      '<rect class="a-bar" x="328" y="122" width="48" height="138" rx="9" fill="#6c97d0"/>' +
      '<rect class="a-bar" x="388" y="70" width="48" height="190" rx="9" fill="#2464af"/></g>' +
      '<polyline class="a-line" points="210,196 276,148 326,160 400,92 448,58" fill="none" stroke="#333" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle class="a-dot" cx="448" cy="58" r="10" fill="#f37021" stroke="#fff" stroke-width="3"/>' +
      '<g class="a-coin"><circle cx="496" cy="132" r="42" fill="#63b247"/><circle cx="496" cy="132" r="31" fill="none" stroke="#fff" stroke-width="4"/>' +
      '<text x="496" y="147" text-anchor="middle" font-family="Lato, Arial, sans-serif" font-weight="700" font-size="42" fill="#000">$</text></g>' +
      '<rect class="a-gem" x="188" y="226" width="24" height="24" rx="4" fill="#f37021" transform="rotate(45 200 238)"/>' +
      '</svg>';
  }

  function init(el) {
    if (el.querySelector('.fcac-hero__art')) return;
    el.insertAdjacentHTML('beforeend', bandArt('fcac-hero__art'));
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
