/*!
 * Full-width background banner, two variants (Page title banner) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-hero.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC page title banner',
    selector: '[data-fcac="hero"]',
    cssId: 'fcac-hero-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // Builds on the GCWeb background image banner (bg-cover + data-bgimg-srcset, as on the Canada.ca home page).
  // GCWeb loads the right image size; this CSS only adds the FCAC touch. Nothing moves, nothing is clickable.
  //  --box:  the band runs the full screen width, taller; the title box is solid FCAC blue (white text 5.97:1),
  //          not see-through, with rounded corners and a soft shadow.
  //  --fade: a white fade over the left half of any photo, so the H1 and lead sit on white (#333, 12.6:1).
  // The band breaks out of the page column; the text stays aligned with the GCWeb column (.fcac-hero__in).
  // Under 768 px GCWeb shows no image, so the banner becomes a plain box or a plain title.
  var CSS = [
    '.fcac-hero { position: relative; width: calc(100vw - var(--fcac-sbw, 0px)); margin: 0 0 1.75em calc(50% - 50vw + var(--fcac-sbw, 0px) / 2); background-position: center; background-size: cover; }',
    '.fcac-hero__in { position: relative; z-index: 1; margin: 0 auto; padding: 0 15px; }',
    '.fcac-hero .lead { margin-bottom: 0; }',
    '.fcac-hero--box .fcac-hero__text.well { margin: 0; padding: 1.1em 1.3em 1.4em; background: #2464af; opacity: 1; border-radius: 0; box-shadow: none; }',
    '.fcac-hero--box .fcac-hero__text h1 { margin-top: .2em; color: #fff; }',
    '.fcac-hero--box .fcac-hero__text p { color: #fff; }',
    '.fcac-hero--fade .fcac-hero__text h1 { margin-top: .4em; }',
    '@media (min-width: 768px) {',
    '  .fcac-hero__in { width: 750px; }',
    '  .fcac-hero--box { display: flex; align-items: center; min-height: 19em; padding: 2.5em 0; }',
    '  .fcac-hero--box .fcac-hero__text.well { max-width: 33em; padding: 1.2em 1.7em 1.6em; border-radius: .5em; box-shadow: 0 .4em 1.4em rgba(0,0,0,.2); }',
    '  .fcac-hero--fade { display: flex; align-items: center; min-height: 17em; padding: 2em 0; }',
    '  .fcac-hero--fade::before { content: ""; position: absolute; inset: 0; background: linear-gradient(to right, #fff 0, #fff 48%, rgba(255,255,255,0) 70%); }',
    '  .fcac-hero--fade .fcac-hero__text { width: 46%; }',
    '}',
    '@media (min-width: 992px) { .fcac-hero__in { width: 970px; } .fcac-hero--box { min-height: 21em; } .fcac-hero--fade { min-height: 19em; } }',
    '@media (min-width: 1200px) { .fcac-hero__in { width: 1170px; } }',
    '@media print { .fcac-hero { width: auto; margin-left: 0; min-height: 0; padding: 0; display: block; background: none !important; } .fcac-hero::before { display: none; } .fcac-hero--box .fcac-hero__text.well { background: #fff; box-shadow: none; } .fcac-hero--box .fcac-hero__text h1, .fcac-hero--box .fcac-hero__text p { color: #000; } .fcac-hero__text { width: auto !important; } }'
  ].join('\n');

  // Only job: measure the scrollbar so the band is exactly as wide as the screen (no sideways scroll).
  function setScrollbar() {
    var w = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--fcac-sbw', (w > 0 ? w : 0) + 'px');
  }
  var bound = false;
  function init(el) {
    setScrollbar();
    if (!bound) { bound = true; window.addEventListener('resize', setScrollbar); }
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
