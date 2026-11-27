/*!
 * Solid blue feature with savings bar (Key fact or number) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-keynumber.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC key number',
    selector: '[data-fcac="keynumber"]',
    cssId: 'fcac-keynumber-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // Featured: a solid FCAC blue panel (white text 5.97:1) with a white comparison card.
  // Group: tinted cards framed in FCAC blue, green or orange, with Font Awesome icons in solid circles.
  // Icons come from Font Awesome 5 (already on FCAC pages). Black is used on green (8:1) and orange (7.2:1).
  var CSS = [
    '.fcac-kn p { max-width: none; }',
    '.fcac-kn__value { margin: 0; font-family: Lato, sans-serif; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; letter-spacing: -.01em; }',
    '.fcac-kn__label { margin: .45em 0 0; }',
    /* Featured */
    '.fcac-kn--feature { position: relative; overflow: hidden; display: grid; grid-template-columns: 1fr; gap: 1.25em; margin: 1.25em 0 1.75em; padding: 1.4em 1.25em; background: #2464af; color: #fff; border-radius: .75em; box-shadow: 0 .5em 1.5em rgba(22,61,107,.25); }',
    '.fcac-kn--feature:before, .fcac-kn--feature:after { content: ""; position: absolute; border-radius: 50%; pointer-events: none; }',
    '.fcac-kn--feature:before { width: 18em; height: 18em; left: -6em; bottom: -11em; background: #2a6dbb; }',
    '.fcac-kn--feature:after { width: 7em; height: 7em; left: 14em; top: -3.5em; background: #1f5ca3; }',
    '.fcac-kn__main, .fcac-kn__side { position: relative; z-index: 1; }',
    '.fcac-kn__kicker { display: flex; align-items: center; gap: .55em; margin: 0 0 .5em; font-family: Lato, sans-serif; font-weight: 700; font-size: 1.05em; }',
    '.fcac-kn__badge { display: inline-flex; align-items: center; justify-content: center; width: 2em; height: 2em; border-radius: 50%; background: #f37021; color: #000; font-size: .95em; }',
    '.fcac-kn--feature .fcac-kn__value { font-size: 3.4em; color: #fff; }',
    '.fcac-kn--feature .fcac-kn__label { font-size: 1.1em; line-height: 1.45; color: #fff; }',
    '.fcac-kn__side { align-self: center; padding: 1em 1.1em .9em; background: #fff; color: #333; border-radius: .6em; }',
    '@media (min-width: 768px) {',
    '  .fcac-kn--feature { grid-template-columns: 1.05fr 1fr; gap: 2em; padding: 1.75em 1.75em 1.75em 2em; }',
    '  .fcac-kn--feature .fcac-kn__value { font-size: 4.2em; }',
    '}',
    '.fcac-kn__compare { margin: 0; }',
    '.fcac-kn__row { margin: 0 0 .85em; }',
    '.fcac-kn__row dt { display: inline; font-weight: 400; font-size: .85em; }',
    '.fcac-kn__row dd { display: inline; float: right; margin: 0; font-weight: 700; font-size: .9em; font-variant-numeric: tabular-nums; }',
    '.fcac-kn__track { clear: both; display: flex; width: 100%; height: 1.15em; margin-top: .3em; background: #eef3f9; border: 1px solid #333; border-radius: .25em; overflow: hidden; }',
    '.fcac-kn__seg { display: block; height: 100%; width: 0; }',
    '.fcac-kn__seg--b { background: #2464af; }',
    '.fcac-kn__seg--o { background: #f37021; border-left: 2px solid #fff; }',
    '.fcac-kn__legend { display: flex; align-items: center; gap: .5em; margin: 0 0 .5em; font-weight: 700; color: #a24508; }',
    '.fcac-kn__sw { display: inline-block; width: 1em; height: 1em; background: #f37021; border: 1px solid #333; border-radius: .15em; }',
    '.fcac-kn__note { margin: .4em 0 0; color: #555; }',
    /* Group */
    '.fcac-kn-group { list-style: none; display: grid; grid-template-columns: 1fr; gap: 1.25em; margin: 1.5em 0 1.75em; padding: 0; }',
    '@media (min-width: 768px) { .fcac-kn-group { grid-template-columns: repeat(3, 1fr); } }',
    '.fcac-kn--card { position: relative; margin: 1.1em 0 0; padding: 2em 1.2em 1.2em; border: 2px solid #2464af; border-radius: .75em; background: #eef3f9; text-align: center; }',
    '.fcac-kn--green { border-color: #63b247; background: #f0f7ec; }',
    '.fcac-kn--orange { border-color: #f37021; background: #fef3ec; }',
    '.fcac-kn__icon { position: absolute; top: -1.15em; left: 50%; display: flex; align-items: center; justify-content: center; width: 2.3em; height: 2.3em; margin-left: -1.15em; border-radius: 50%; border: .15em solid #fff; font-size: 1em; background: #2464af; color: #fff; }',
    '.fcac-kn--green .fcac-kn__icon { background: #63b247; color: #000; }',
    '.fcac-kn--orange .fcac-kn__icon { background: #f37021; color: #000; }',
    '.fcac-kn--card .fcac-kn__value { font-size: 2.8em; color: #1d4f8a; }',
    '.fcac-kn__unit { font-size: .42em; font-weight: 700; color: #333; letter-spacing: 0; }',
    '.fcac-kn--card .fcac-kn__label { font-size: 1em; color: #333; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-kn__seg { transition: width .9s cubic-bezier(.2,.8,.2,1); }',
    '  .fcac-kn__seg--o { transition-delay: .6s; }',
    '  .fcac-kn.fcac-pre .fcac-kn__badge, .fcac-kn.fcac-pre .fcac-kn__icon { transform: scale(0); }',
    '  .fcac-kn__badge, .fcac-kn__icon { transition: transform .45s cubic-bezier(.3,1.6,.5,1) .2s; }',
    '  .fcac-kn--card { transition: transform .2s ease, box-shadow .2s ease; }',
    '  .fcac-kn--card:hover { transform: translateY(-.2em); box-shadow: 0 .5em 1.2em rgba(22,61,107,.15); }',
    '}',
    '@media print { .fcac-kn { break-inside: avoid; } .fcac-kn--feature { background: #fff; color: #000; border: 2px solid #2464af; box-shadow: none; } .fcac-kn--feature .fcac-kn__value, .fcac-kn--feature .fcac-kn__label { color: #000; } .fcac-kn--feature:before, .fcac-kn--feature:after { display: none; } }'
  ].join('\n');

  function reducedMotion() {
    return !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Runs fn once when el scrolls into view (at once if IntersectionObserver is missing).
  function onView(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      fn();
    }, { threshold: 0.35 });
    io.observe(el);
  }

  // The real value stays in the page for screen readers (wb-inv); an aria-hidden copy counts up.
  function countUp(span, locale) {
    var target = parseFloat(span.getAttribute('data-fcac-count'));
    if (isNaN(target) || reducedMotion() || !('IntersectionObserver' in window)) return;
    var text = span.textContent;
    var isMoney = text.indexOf('$') !== -1;
    var dec = (span.getAttribute('data-fcac-count').split('.')[1] || '').length;
    var fmt = new Intl.NumberFormat(locale, isMoney ?
      { style: 'currency', currency: 'CAD', minimumFractionDigits: dec, maximumFractionDigits: dec, currencyDisplay: 'narrowSymbol' } :
      { minimumFractionDigits: dec, maximumFractionDigits: dec });
    var vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    vis.textContent = fmt.format(0);
    span.classList.add('wb-inv');
    span.parentNode.insertBefore(vis, span);
    onView(vis, function () {
      var t0 = null, dur = 1400;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 4);
        vis.textContent = p < 1 ? fmt.format(target * eased) : text;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function init(el, lib, lang) {
    var locale = lang === 'fr' ? 'fr-CA' : 'en-CA';
    var animate = !reducedMotion();
    // Comparison bars, sized from the values already written in the page.
    // data-fcac-base splits a bar: the base part in blue, the rest (the extra cost) in orange.
    var dds = el.querySelectorAll('dd[data-fcac-bar]');
    var max = 0, segs = [];
    dds.forEach(function (dd) { max = Math.max(max, parseFloat(dd.getAttribute('data-fcac-bar')) || 0); });
    dds.forEach(function (dd) {
      if (dd.parentNode.querySelector('.fcac-kn__track')) return;
      var v = parseFloat(dd.getAttribute('data-fcac-bar')) || 0;
      var base = parseFloat(dd.getAttribute('data-fcac-base'));
      if (isNaN(base)) base = v;
      var track = document.createElement('span');
      track.className = 'fcac-kn__track';
      track.setAttribute('aria-hidden', 'true');
      track.innerHTML = '<span class="fcac-kn__seg fcac-kn__seg--b"></span>' + (base < v ? '<span class="fcac-kn__seg fcac-kn__seg--o"></span>' : '');
      dd.parentNode.appendChild(track);
      segs.push([track.children[0], max ? base / max * 100 : 0]);
      if (track.children[1]) segs.push([track.children[1], max ? (v - base) / max * 100 : 0]);
    });
    function grow() { segs.forEach(function (s) { s[0].style.width = s[1].toFixed(2) + '%'; }); el.classList.remove('fcac-pre'); }
    var cards = el.matches('.fcac-kn') ? [el] : Array.prototype.slice.call(el.querySelectorAll('.fcac-kn'));
    if (animate) {
      cards.forEach(function (c) { c.classList.add('fcac-pre'); });
      onView(el, function () {
        requestAnimationFrame(function () {
          grow();
          cards.forEach(function (c, i) { setTimeout(function () { c.classList.remove('fcac-pre'); }, i * 150); });
        });
      });
    } else grow();
    el.querySelectorAll('[data-fcac-count]').forEach(function (s) { countUp(s, locale); });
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
