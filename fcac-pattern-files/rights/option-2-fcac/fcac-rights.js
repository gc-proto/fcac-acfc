/*!
 * Quiet FCAC card, whole card clickable (Link to your rights and responsibilities) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-rights.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC rights and responsibilities link',
    selector: '[data-fcac="rights"]',
    cssId: 'fcac-rights-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // A quiet, compact card that points to the matching page in "Your financial rights and responsibilities".
  // White with a full thin FCAC-blue-tint border, so it reads as a reference, one step below the solid
  // blue calculator card. The title link's ::after covers the card, so the whole card is clickable
  // without JavaScript. Icon: Font Awesome 5 balance scale, the same signal on every rights link.
  var CSS = [
    '.fcac-rights { position: relative; display: grid; grid-template-columns: auto 1fr; gap: 0 1em; align-items: center; max-width: 42em; margin: 1.5em 0; padding: 1em 1.15em; background: #fff; border: 1px solid #c3d5ea; border-radius: .7em; }',
    '@media (min-width: 768px) { .fcac-rights { grid-template-columns: auto 1fr auto; padding: 1.05em 1.3em; } }',
    '.fcac-rights p { max-width: none; }',
    '.fcac-rights__icon { display: grid; place-items: center; width: 2.4em; height: 2.4em; border-radius: 50%; background: #eef3f9; color: #2464af; font-size: 1.1em; line-height: 1; align-self: start; }',
    '.fcac-rights__label { margin: 0 0 .15em; font-size: .8em; font-weight: 700; color: #1d4f8a; }',
    '.fcac-rights__title { margin: 0 0 .25em; font-family: Lato, sans-serif; font-size: 1.05em; font-weight: 700; line-height: 1.3; }',
    '.fcac-rights a.fcac-rights__link::after { content: ""; position: absolute; inset: 0; border-radius: .7em; }',
    '.fcac-rights a.fcac-rights__link:focus { outline: none; }',
    '.fcac-rights:focus-within { outline: 3px solid #0535d2; outline-offset: 3px; }',
    '.fcac-rights__desc { margin: 0; font-size: .9em; color: #444; }',
    '.fcac-rights__go { display: none; }',
    '@media (min-width: 768px) { .fcac-rights__go { display: block; padding-left: .4em; color: #2464af; font-size: .95em; } }',
    '.fcac-rights:hover { border-color: #2464af; background: #fbfcfe; }',
    '.fcac-rights:hover .fcac-rights__icon { background: #2464af; color: #fff; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-rights { transition: border-color .2s ease, background-color .2s ease, box-shadow .2s ease; }',
    '  .fcac-rights:hover { box-shadow: 0 .3em .9em rgba(29,79,138,.12); }',
    '  .fcac-rights__icon { transition: background-color .2s ease, color .2s ease; }',
    '  .fcac-rights__icon .fas { transition: transform .45s cubic-bezier(.3,1.6,.5,1); transform-origin: 50% 15%; }',
    '  .fcac-rights:hover .fcac-rights__icon .fas { transform: rotate(-10deg); }',
    '  .fcac-rights__go { transition: transform .2s ease; }',
    '  .fcac-rights:hover .fcac-rights__go { transform: translateX(.25em); }',
    '}',
    '@media print { .fcac-rights { border-color: #2464af; box-shadow: none; } .fcac-rights__go { display: none; } }'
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
