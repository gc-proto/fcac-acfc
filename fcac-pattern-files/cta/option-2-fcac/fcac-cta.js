/*!
 * Solid FCAC-blue tool card (Call to action for a calculator) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-cta.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC calculator call to action',
    selector: '[data-fcac="cta"]',
    cssId: 'fcac-cta-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // A bold, solid FCAC-blue tool card (white text 5.97:1) instead of the green call-to-action button,
  // which Canada.ca keeps for a page's main service. The tool name is the only link; its ::after covers
  // the card, so the whole card is clickable without JavaScript. Icons: Font Awesome 5.
  var CSS = [
    '.fcac-cta { position: relative; display: grid; grid-template-columns: auto 1fr; gap: .4em 1.1em; align-items: center; margin: 1.75em 0; padding: 1.15em 1.25em; background: #2464af; color: #fff; border-radius: .8em; box-shadow: 0 .4em 1.2em rgba(29,79,138,.22); }',
    '@media (min-width: 768px) { .fcac-cta { grid-template-columns: auto 1fr auto; padding: 1.3em 1.6em; gap: .4em 1.4em; } }',
    '.fcac-cta p { max-width: none; color: #fff; }',
    '.fcac-cta__icon { display: grid; place-items: center; width: 2.7em; height: 2.7em; border-radius: 50%; background: #fff; color: #2464af; font-size: 1.3em; line-height: 1; }',
    '.fcac-cta__title { margin: 0 0 .3em; font-family: Lato, sans-serif; font-size: 1.3em; font-weight: 700; line-height: 1.25; }',
    '.fcac-cta a.fcac-cta__link, .fcac-cta a.fcac-cta__link:visited, .fcac-cta a.fcac-cta__link:hover, .fcac-cta a.fcac-cta__link:focus { color: #fff; text-decoration: underline; text-decoration-thickness: .06em; text-underline-offset: .18em; }',
    '.fcac-cta a.fcac-cta__link::after { content: ""; position: absolute; inset: 0; border-radius: .8em; }',
    '.fcac-cta a.fcac-cta__link:focus { outline: none; }',
    '.fcac-cta:focus-within { outline: 3px solid #0535d2; outline-offset: 3px; }',
    '.fcac-cta__desc { margin: 0 0 .5em; }',
    '.fcac-cta__meta { margin: 0; }',
    '.fcac-cta__meta li { padding-left: 0; margin-right: 1.1em; color: #fff; }',
    '.fcac-cta__meta .fas, .fcac-cta__meta .far { margin-right: .25em; }',
    '.fcac-cta__go { display: none; }',
    '@media (min-width: 768px) { .fcac-cta__go { display: grid; place-items: center; width: 2.4em; height: 2.4em; border-radius: 50%; background: #fff; color: #2464af; font-size: 1.1em; line-height: 1; } }',
    '.fcac-cta:hover { background: #1d4f8a; }',
    '.fcac-cta:hover a.fcac-cta__link { text-decoration-thickness: .12em; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-cta { transition: background-color .2s ease, box-shadow .2s ease, transform .2s ease; }',
    '  .fcac-cta:hover { transform: translateY(-.12em); box-shadow: 0 .6em 1.5em rgba(29,79,138,.3); }',
    '  .fcac-cta__go, .fcac-cta__icon { transition: transform .3s cubic-bezier(.3,1.6,.5,1); }',
    '  .fcac-cta:hover .fcac-cta__go { transform: translateX(.3em); }',
    '  .fcac-cta:hover .fcac-cta__icon { transform: rotate(-8deg) scale(1.06); }',
    '}',
    '@media print { .fcac-cta { background: #fff; color: #000; border: 2px solid #2464af; box-shadow: none; } .fcac-cta p, .fcac-cta__meta li, .fcac-cta a.fcac-cta__link { color: #000; } .fcac-cta__go { display: none; } }'
  ].join('\n');

  // Nothing to do at run time: the card is clickable through the link itself.
  function init() {}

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
