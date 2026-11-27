/*!
 * Compact tool card (Call to action for a calculator) – Canada.ca AEM script (MASTER SOURCE)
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

  // A compact card: a solid FCAC blue icon tile, the question and the standard GCWeb call-to-action button.
  // The whole card is clickable for mouse users; the button stays the only link for keyboard and screen readers.
  // Frame #2464af on white: 5.97:1. Icon: Font Awesome 5 (already on FCAC pages).
  var CSS = [
    '.fcac-cta { position: relative; display: grid; grid-template-columns: auto 1fr; gap: .9em 1.1em; align-items: center; margin: 1.5em 0; padding: 1.1em 1.2em; background: #fff; border: 2px solid #2464af; border-radius: .7em; box-shadow: 0 .35em 1.1em rgba(36,100,175,.16); }',
    '.fcac-cta__icon { display: flex; align-items: center; justify-content: center; width: 2.6em; height: 2.6em; border-radius: .55em; background: #2464af; color: #fff; font-size: 1.35em; }',
    '.fcac-cta__body p { max-width: none; }',
    '.fcac-cta__meta { margin: 0; color: #555; }',
    '.fcac-cta__meta li { padding-left: 0; margin-right: 1em; }',
    '.fcac-cta__meta .fas, .fcac-cta__meta .far { color: #2464af; margin-right: .2em; }',
    '.fcac-cta__action { grid-column: 1 / -1; margin: 0; }',
    '@media (min-width: 992px) {',
    '  .fcac-cta { grid-template-columns: auto 1fr auto; padding: 1.1em 1.4em; }',
    '  .fcac-cta__action { grid-column: auto; }',
    '}',
    '.fcac-cta.fcac-js { cursor: pointer; }',
    '.fcac-cta.fcac-js:hover { border-color: #1d4f8a; box-shadow: 0 .5em 1.4em rgba(36,100,175,.24); }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-cta { transition: box-shadow .2s ease, border-color .2s ease; }',
    '  .fcac-cta__icon { transition: transform .3s cubic-bezier(.3,1.6,.5,1); }',
    '  .fcac-cta.fcac-js:hover .fcac-cta__icon { transform: rotate(-8deg) scale(1.08); }',
    '}',
    '@media print { .fcac-cta { box-shadow: none; } }'
  ].join('\n');

  function init(el) {
    var link = el.querySelector('.fcac-cta__action a');
    if (!link) return;
    // Card click = button click, unless the person is selecting text or used another link.
    el.addEventListener('click', function (e) {
      if (e.target.closest('a, button, input, select, textarea')) return;
      var sel = window.getSelection && String(window.getSelection());
      if (sel) return;
      link.click();
    });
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
