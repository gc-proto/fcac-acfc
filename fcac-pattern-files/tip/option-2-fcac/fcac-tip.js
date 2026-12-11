/*!
 * FCAC pale blue card with an author check (Tip) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-tip.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC tip',
    selector: '[data-fcac="tip"]',
    cssId: 'fcac-tip-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // A compact card on FCAC pale blue (#eef3f9) with a full, light border (no one-sided border),
  // and the lightbulb in a solid FCAC-blue circle (white icon, 5.97:1). "Tip:" stays in the text: no heading.
  // The script also warns authors in the browser console when a page has more than 2 tips, or two in a row.
  var CSS = [
    '.fcac-tip { position: relative; margin: 1.5em 0; padding: .95em 1.25em .95em 4.1em; background: #eef3f9; border: 1px solid #c3d5ea; border-radius: .65em; }',
    '.fcac-tip p { max-width: none; margin: 0; }',
    '.fcac-tip p + p { margin-top: .6em; }',
    '.fcac-tip__icon { position: absolute; left: 1.05em; top: .85em; display: grid; place-items: center; width: 2.1em; height: 2.1em; border-radius: 50%; background: #2464af; color: #fff; font-size: 1em; line-height: 1; }',
    '.fcac-tip__label { color: #1d4f8a; }',
    '@media (max-width: 479px) { .fcac-tip { padding-left: 1.1em; padding-top: 3.4em; } .fcac-tip__icon { top: .8em; } }',
    '.fcac-tip.fcac-tip--pre { opacity: 0; transform: translateY(.5em); }',
    '.fcac-tip.fcac-tip--in { opacity: 1; transform: none; transition: opacity .5s ease-out, transform .5s ease-out; }',
    '.fcac-tip--in .fcac-tip__icon { animation: fcacTipPop .5s .2s cubic-bezier(.3,1.6,.5,1) both; }',
    '@keyframes fcacTipPop { from { transform: scale(.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }',
    '@media (prefers-reduced-motion: reduce) { .fcac-tip, .fcac-tip * { transition: none !important; animation: none !important; opacity: 1 !important; transform: none !important; } }',
    '@media print { .fcac-tip { opacity: 1 !important; transform: none !important; break-inside: avoid; } }'
  ].join('\n');

  var warned = false;
  // Author check: visible only in the browser console, never to readers.
  function authorCheck() {
    if (warned || !window.console) return;
    var all = document.querySelectorAll(CONFIG.selector);
    var row = Array.prototype.some.call(all, function (t) {
      var prev = t.previousElementSibling;
      return prev && prev.matches && prev.matches(CONFIG.selector);
    });
    if (all.length > 2 || row) {
      warned = true;
      console.warn('[' + CONFIG.name + '] This page has ' + all.length + ' tips' + (row ? ', including two in a row' : '') +
        '. FCAC guidance: at most 2 tips per page, never next to each other.');
    }
  }

  function init(el) {
    authorCheck();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    el.classList.add('fcac-tip--pre');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        el.classList.add('fcac-tip--in');
        el.classList.remove('fcac-tip--pre');
        io.disconnect();
      });
    }, { threshold: 0.3 });
    io.observe(el);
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
