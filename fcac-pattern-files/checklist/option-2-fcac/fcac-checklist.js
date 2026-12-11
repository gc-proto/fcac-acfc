/*!
 * Tracked checklist with progress ring (Checklist) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-checklist.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC checklist',
    selector: '[data-fcac="checklist"]',
    cssId: 'fcac-checklist-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // The checkboxes themselves are the GCWeb large checkboxes (fieldset.gc-chckbxrdio): not restyled here.
  // This adds the card, a progress ring, saving in the browser, print and reset, and a "done" message.
  // Ring: FCAC blue on a pale track, FCAC green when every step is done. Icons: Font Awesome 5.
  var CSS = [
    '.fcac-chk { margin: 1.5em 0; padding: 1.25em 1.25em .75em; background: #fff; border: 1px solid #cbd9ea; border-radius: .75em; box-shadow: 0 .3em 1em rgba(22,61,107,.08); }',
    '@media (min-width: 768px) { .fcac-chk { padding: 1.5em 1.75em 1em; } }',
    '.fcac-chk__head { display: flex; flex-wrap: wrap; align-items: center; gap: .6em .9em; margin-bottom: .6em; }',
    '.fcac-chk__head h2 { flex: 1 1 12em; }',
    '.fcac-chk__icon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 2.2em; height: 2.2em; border-radius: .5em; background: #2464af; color: #fff; font-size: .95em; }',
    '.fcac-chk__status { display: flex; align-items: center; gap: .6em; }',
    '.fcac-chk__ring { display: block; width: 3em; height: 3em; }',
    '.fcac-chk__ring svg { display: block; width: 100%; height: 100%; transform: rotate(-90deg); }',
    '.fcac-chk__ring .trk { stroke: #dce7f4; }',
    '.fcac-chk__ring .arc { stroke: #2464af; }',
    '.fcac-chk.is-complete .fcac-chk__ring .arc { stroke: #63b247; }',
    '.fcac-chk__count { margin: 0; font-size: .85em; font-weight: 700; color: #333; white-space: nowrap; }',
    '.fcac-chk__hint { font-size: .9em; color: #555; margin: 0 0 .6em; max-width: none; }',
    '.fcac-chk .gc-chckbxrdio li.is-done label strong { color: #1d4f8a; }',
    '.fcac-chk__done { display: flex; align-items: center; gap: .7em; max-width: none; margin: .5em 0 1em; padding: .8em 1em; background: #f0f7ec; border: 1px solid #a6d293; border-radius: .55em; font-weight: 700; }',
    '.fcac-chk__done-icon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 1.9em; height: 1.9em; border-radius: 50%; background: #63b247; color: #000; }',
    '.fcac-chk__actions { display: flex; flex-wrap: wrap; gap: .5em; margin: .5em 0 .75em; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-chk__ring .arc { transition: stroke-dashoffset .5s cubic-bezier(.2,.8,.2,1), stroke .3s ease; }',
    '  .fcac-chk__done:not([hidden]) { animation: fcac-chk-in .45s cubic-bezier(.3,1.4,.5,1); }',
    '  .fcac-chk__done-icon { animation: fcac-chk-pop .5s .15s cubic-bezier(.3,1.8,.5,1) both; }',
    '}',
    '@keyframes fcac-chk-in { from { opacity: 0; transform: translateY(.5em); } to { opacity: 1; transform: none; } }',
    '@keyframes fcac-chk-pop { from { transform: scale(0); } to { transform: scale(1); } }',
    '@media print { .fcac-chk { box-shadow: none; border: 0; padding: 0; } }'
  ].join('\n');

  var T = {
    en: { count: function (d, n) { return d + ' of ' + n + ' steps done'; } },
    fr: { count: function (d, n) { return d + ' étape' + (d > 1 ? 's' : '') + ' sur ' + n + ' terminée' + (d > 1 ? 's' : ''); } }
  };

  function store() {
    try { var k = '__fcac'; localStorage.setItem(k, k); localStorage.removeItem(k); return localStorage; } catch (e) { return null; }
  }

  function init(el, lib, lang) {
    // With the script, ticks are saved: hide the 'not saved' note.
    el.querySelectorAll('[data-fcac-nojs]').forEach(function (n) { n.hidden = true; });
    var boxes = Array.prototype.slice.call(el.querySelectorAll('fieldset input[type="checkbox"]'));
    var count = el.querySelector('.fcac-chk__count');
    var ringBox = el.querySelector('.fcac-chk__ring');
    var done = el.querySelector('[data-fcac-done]');
    var R = 15, C = 2 * Math.PI * R;
    ringBox.innerHTML = '<svg viewBox="0 0 36 36" focusable="false"><circle class="trk" cx="18" cy="18" r="' + R + '" fill="none" stroke-width="5"/>' +
      '<circle class="arc" cx="18" cy="18" r="' + R + '" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/></svg>';
    var arc = ringBox.querySelector('.arc');
    var ls = store();
    var key = 'fcac-checklist-' + (el.getAttribute('data-fcac-key') || el.id || 'default');
    var saved = [];
    if (ls) { try { saved = JSON.parse(ls.getItem(key) || '[]'); } catch (e) { saved = []; } }

    function update(save) {
      var n = 0, state = [];
      boxes.forEach(function (b) {
        var li = b.closest('li');
        if (li) li.classList.toggle('is-done', b.checked);
        if (b.checked) n++;
        state.push(b.checked ? 1 : 0);
      });
      var all = boxes.length && n === boxes.length;
      count.textContent = T[lang].count(n, boxes.length);
      // A complete ring has no gap; an empty one shows nothing.
      arc.setAttribute('stroke-dashoffset', (C * (1 - (boxes.length ? n / boxes.length : 0))).toFixed(2));
      arc.setAttribute('stroke-opacity', n ? 1 : 0);
      el.classList.toggle('is-complete', !!all);
      done.hidden = !all;
      if (save && ls) ls.setItem(key, JSON.stringify(state));
    }

    boxes.forEach(function (b, i) {
      if (saved[i]) b.checked = true;
      b.addEventListener('change', function () { update(true); });
    });
    el.querySelector('[data-fcac-action="reset"]').addEventListener('click', function () {
      boxes.forEach(function (b) { b.checked = false; });
      update(true);
      if (boxes[0]) boxes[0].focus();
    });
    el.querySelector('[data-fcac-action="print"]').addEventListener('click', function () { window.print(); });
    update(false);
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
