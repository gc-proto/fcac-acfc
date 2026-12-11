/*!
 * Green and neutral columns, blue bottom-line card, two variants (Pros and cons) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-proscons.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC pros and cons',
    selector: '[data-fcac="proscons"]',
    cssId: 'fcac-proscons-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // Two columns with Font Awesome 5 icons (already on FCAC pages). Pros: pale green tint, black on FCAC green badge (8:1).
  // Cons stay neutral (pale grey-blue, dark slate badge), because drawbacks aren't dangers: no red, no orange.
  // The bottom line is a white card with a solid FCAC-blue header. Meaning never depends on colour.
  var CSS = [
    '.fcac-pc { margin: 1.5em 0; }',
    '.fcac-pc__cols { display: grid; grid-template-columns: 1fr; gap: 1em; }',
    '@media (min-width: 768px) { .fcac-pc__cols { grid-template-columns: 1fr 1fr; gap: 1.25em; } }',
    '.fcac-pc__col { padding: 1.1em 1.25em .5em; border-radius: .75em; border: 1px solid #a6d293; background: #f0f7ec; }',
    '.fcac-pc__col--con { border-color: #cbd5e1; background: #f5f7fa; }',
    '.fcac-pc__title { display: flex; align-items: center; gap: .55em; margin: 0 0 .8em; font-size: 1.25em; }',
    '.fcac-pc__badge { display: inline-flex; align-items: center; justify-content: center; width: 2em; height: 2em; border-radius: 50%; background: #63b247; color: #000; font-size: .85em; }',
    '.fcac-pc__col--con .fcac-pc__badge { background: #3e4b5b; color: #fff; }',
    '.fcac-pc__list { margin-left: 1.9em; }',
    '.fcac-pc__list li { margin-bottom: .65em; }',
    '.fcac-pc__list .fa-li { color: #2f7a1f; }',
    '.fcac-pc__col--con .fcac-pc__list .fa-li { color: #4a5868; }',
    '.fcac-pc__bottom { margin: 1.1em 0 0; overflow: hidden; background: #fff; border: 2px solid #2464af; border-radius: .75em; }',
    '.fcac-pc__bottom-head { display: flex; align-items: center; gap: .6em; max-width: none; margin: 0; padding: .55em 1.1em; background: #2464af; color: #fff; }',
    '.fcac-pc__bottom-text { max-width: none; margin: 0; padding: .9em 1.2em 1em; font-size: 1.05em; }',
    '.fcac-pc__scale { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 1.9em; height: 1.9em; border-radius: 50%; background: #fff; color: #2464af; font-size: .9em; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-pc.fcac-pre .fcac-pc__list li { opacity: 0; transform: translateY(.6em); }',
    '  .fcac-pc__list li { transition: opacity .4s ease, transform .4s ease; }',
    '  .fcac-pc.fcac-pre .fcac-pc__scale .fas { transform: rotate(-14deg); }',
    '  .fcac-pc__scale .fas { transition: transform .6s cubic-bezier(.3,1.6,.5,1) .9s; }',
    '}',
    '@media print { .fcac-pc__col, .fcac-pc__bottom { break-inside: avoid; } .fcac-pc__bottom-head { background: #fff; color: #000; border-bottom: 1px solid #2464af; } }'
  ].join('\n');

  function init(el) {
    if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    // Items appear one after the other, pros and cons in step, when the block scrolls into view.
    el.querySelectorAll('.fcac-pc__list').forEach(function (ul) {
      ul.querySelectorAll('li').forEach(function (li, i) { li.style.transitionDelay = (0.1 + i * 0.12) + 's'; });
    });
    el.classList.add('fcac-pre');
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      requestAnimationFrame(function () { el.classList.remove('fcac-pre'); });
    }, { threshold: 0.25 });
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
