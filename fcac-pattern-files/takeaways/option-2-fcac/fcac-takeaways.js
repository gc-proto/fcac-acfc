/*!
 * Floating takeaways card (Key takeaways) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-takeaways.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC key takeaways',
    selector: '[data-fcac="takeaways"]',
    cssId: 'fcac-takeaways-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  var CSS = [
    '.fcac-tkwy { margin: .5em 0 1.5em; padding: 1em 1.15em .9em; background: #fff; border: 1px solid #cbd9ea; border-radius: .5em; box-shadow: 0 .2em .8em rgba(36,100,175,.12); }',
    '@media (min-width: 992px) { .fcac-tkwy { float: right; width: 38%; margin: .6em 0 1.25em 1.75em; } }',
    '.fcac-tkwy__head { display: flex; align-items: center; gap: .6em; margin-bottom: .5em; }',
    '.fcac-tkwy__icon { flex: none; display: flex; align-items: center; justify-content: center; width: 2em; height: 2em; border-radius: .4em; background: #2464af; }',
    '.fcac-tkwy__icon .fas { color: #fff; font-size: .95em; }',
    '.fcac-tkwy__sig { display: flex; gap: .25em; margin-left: auto; }',
    '.fcac-tkwy__sig span { display: block; width: .5em; height: .5em; border-radius: 50%; }',
    '.fcac-tkwy__sig .fcac-c1 { background: #2464af; } .fcac-tkwy__sig .fcac-c2 { background: #63b247; } .fcac-tkwy__sig .fcac-c3 { background: #f37021; }',
    '.fcac-tkwy__list { list-style: none; counter-reset: fcactk; margin: 0; padding: 0; }',
    '.fcac-tkwy__list li { counter-increment: fcactk; position: relative; margin: 0; padding: .55em 0 .55em 2.2em; font-size: .9em; line-height: 1.45; border-top: 1px solid #e3e9f1; }',
    '.fcac-tkwy__list li:first-child { border-top: 0; }',
    '.fcac-tkwy__list li::before { content: counter(fcactk); position: absolute; left: 0; top: .55em; width: 1.55em; height: 1.55em; line-height: 1.55em; border-radius: 50%; background: #eaf1f9; border: 1px solid #2464af; color: #1d4f8a; font-weight: 700; font-size: .85em; text-align: center; }',
    '.fcac-tkwy__meta { display: flex; align-items: center; gap: .4em; margin: .5em 0 0; padding-top: .6em; border-top: 1px solid #e3e9f1; color: #555; }',
    '.fcac-tkwy__meta .far { flex: none; color: #555; }',
    '@media print { .fcac-tkwy { float: none; width: auto; box-shadow: none; } }'
  ].join('\n');


  var T = {
    en: { read: function (n) { return n === 1 ? 'About 1 minute to read this page' : 'About ' + n + ' minutes to read this page'; } },
    fr: { read: function (n) { return n === 1 ? 'Environ 1 minute de lecture' : 'Environ ' + n + ' minutes de lecture'; } }
  };

  function init(el, lib, lang) {
    var head = el.querySelector('.fcac-tkwy__head');
    if (head && !head.querySelector('.fcac-tkwy__sig')) {
      head.insertAdjacentHTML('beforeend', '<span class="fcac-tkwy__sig" aria-hidden="true"><span class="fcac-c1"></span><span class="fcac-c2"></span><span class="fcac-c3"></span></span>');
    }
    // Reading time: words in the page's <main> at about 200 words a minute.
    var rt = el.querySelector('[data-fcac-readtime]');
    if (rt) {
      var scope = el.closest('main') || document.body;
      var words = (scope.textContent || '').trim().split(/\s+/).length;
      var mins = Math.max(1, Math.round(words / 200));
      rt.innerHTML = '<span class="far fa-clock" aria-hidden="true"></span><span>' + T[lang].read(mins) + '</span>';
      rt.hidden = false;
    }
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
