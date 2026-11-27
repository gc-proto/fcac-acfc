/*!
 * Persona example with scenario cards (Example box) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-example.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC example box',
    selector: '[data-fcac="example"]',
    cssId: 'fcac-example-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // "Example" is a small sentence-case label in dark FCAC orange (#a24508, 6.2:1) above the heading:
  // no capitals, no pill. Icons: Font Awesome 5 (already on FCAC pages), black on orange (7.2:1) and green (8:1).
  var CSS = [
    '.fcac-ex { margin: 1.5em 0; padding: 1.25em 1.25em 1.1em; background: #f7f9fc; border: 1px solid #cbd9ea; border-radius: .75em; }',
    '@media (min-width: 768px) { .fcac-ex { padding: 1.5em 1.75em 1.25em; } }',
    '.fcac-ex p { max-width: none; }',
    '.fcac-ex__head { display: flex; align-items: center; gap: .85em; margin-bottom: .9em; }',
    '.fcac-ex__icon { flex: none; display: flex; align-items: center; justify-content: center; width: 2.5em; height: 2.5em; border-radius: 50%; background: #f37021; color: #000; font-size: 1em; }',
    '.fcac-ex__label { display: block; margin-bottom: .15em; font-size: .68em; font-weight: 700; letter-spacing: .01em; color: #a24508; }',
    '.fcac-ex__scenarios { display: grid; grid-template-columns: 1fr; gap: .9em; margin: 1.1em 0; }',
    '@media (min-width: 768px) { .fcac-ex__scenarios { grid-template-columns: 1fr 1fr; } }',
    '.fcac-ex__card { padding: .9em 1.1em .8em; background: #fff; border: 1px solid #cbd9ea; border-radius: .55em; }',
    '.fcac-ex__card--best { border: 2px solid #2464af; padding: calc(.9em - 1px) calc(1.1em - 1px) calc(.8em - 1px); box-shadow: 0 .3em .9em rgba(36,100,175,.14); }',
    '.fcac-ex__card-title { display: flex; align-items: center; gap: .45em; margin: 0 0 .6em; font-size: 1em; }',
    '.fcac-ex__card-title .fas, .fcac-ex__card-title .far { color: #555; }',
    '.fcac-ex__card--best .fcac-ex__card-title .fas { color: #2464af; }',
    '.fcac-ex__facts { display: grid; grid-template-columns: 1fr 1fr; gap: .6em; margin: 0; }',
    '.fcac-ex__facts dt { font-weight: 400; font-size: .8em; color: #555; }',
    '.fcac-ex__facts dd { margin: .1em 0 0; font-family: Lato, sans-serif; font-weight: 700; font-size: 1.3em; line-height: 1.2; font-variant-numeric: tabular-nums; }',
    '.fcac-ex__card--best .fcac-ex__facts dd { color: #1d4f8a; }',
    '.fcac-ex__result { display: flex; align-items: flex-start; gap: .75em; margin: 0; padding: .85em 1em; background: #f0f7ec; border: 1px solid #a6d293; border-radius: .55em; }',
    '.fcac-ex__result-icon { flex: none; display: flex; align-items: center; justify-content: center; width: 1.9em; height: 1.9em; border-radius: 50%; background: #63b247; color: #000; font-size: .95em; }',
    '@media print { .fcac-ex { break-inside: avoid; } .fcac-ex__card--best { box-shadow: none; } }'
  ].join('\n');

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
