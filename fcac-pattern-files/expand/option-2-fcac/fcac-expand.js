/*!
 * Framed cards with smooth motion and a filter (Expand and collapse) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-expand.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC expand and collapse',
    selector: '[data-fcac="expand"]',
    cssId: 'fcac-expand-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // Native <details> stay the source: without the script they work as normal GCWeb expand/collapse.
  // The script adds framed cards with a turning Font Awesome chevron, a smooth open and close,
  // an "Expand all" toggle with a count, an optional filter (data-fcac-filter="true"),
  // one-at-a-time mode (data-fcac-mode="single") and opening from a link (#id in the address).
  var CSS = [
    '.fcac-ec { margin: 1.5em 0 2em; }',
    '.fcac-ec p { max-width: none; }',
    '.fcac-ec__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75em 1.25em; margin: 0 0 1em; }',
    '.fcac-ec__search { position: relative; flex: 1 1 16em; max-width: 26em; }',
    '.fcac-ec__search .fas { position: absolute; left: .8em; top: 50%; transform: translateY(-50%); color: #2464af; pointer-events: none; }',
    '.fcac-ec__search input { width: 100%; height: auto; padding: .45em .8em .45em 2.4em; border: 1px solid #6f8bab; border-radius: .5em; font-size: .9em; }',
    '.fcac-ec__search input:focus { outline: 3px solid #0535d2; outline-offset: 1px; border-color: #2464af; }',
    '.fcac-ec__tools { display: flex; align-items: center; gap: .9em; margin-left: auto; }',
    '.fcac-ec__count { font-size: .8em; color: #555; white-space: nowrap; }',
    '.fcac-ec__all { display: inline-flex; align-items: center; gap: .45em; padding: .4em .9em; background: #fff; color: #1d4f8a; border: 2px solid #2464af; border-radius: .5em; font-size: .85em; font-weight: 700; cursor: pointer; transition: background-color .15s, color .15s; }',
    '.fcac-ec__all:hover { background: #2464af; color: #fff; }',
    '.fcac-ec__all:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-ec__none { padding: .8em 1em; background: #f7f9fc; border: 1px solid #e1e8f0; border-radius: .6em; }',
    /* Cards */
    '.fcac-ec.fcac-js details { margin: 0 0 .6em !important; padding: 0 !important; background: #fff; border: 1px solid #cbd9ea; border-radius: .65em; transition: border-color .2s, box-shadow .2s; }',
    '.fcac-ec.fcac-js details[open] { border-color: #2464af; box-shadow: 0 .3em 1em rgba(36,100,175,.13); }',
    '.fcac-ec.fcac-js details > summary { display: block !important; margin: 0 !important; padding: 0 !important; list-style: none; background: none !important; border: 0 !important; border-radius: .65em; color: #284162; font-weight: 700; line-height: 1.35; text-decoration: none !important; cursor: pointer; }',
    // The layout sits on an inner span, so GCWeb's own summary styles can't break it.
    '.fcac-ec__row { display: grid !important; grid-template-columns: auto 1fr auto; align-items: center; column-gap: .85em; padding: .8em 1.4em !important; margin: 0 !important; }',
    '.fcac-ec__row--plain { grid-template-columns: 1fr auto; }',
    '.fcac-ec.fcac-js details > summary::-webkit-details-marker { display: none; }',
    '.fcac-ec.fcac-js details > summary::marker { content: ""; }',
    '.fcac-ec.fcac-js details > summary::before, .fcac-ec.fcac-js details > summary::after { display: none; content: none; }',
    '.fcac-ec.fcac-js details > summary:hover { background: #f7f9fc !important; color: #0535d2; }',
    '.fcac-ec.fcac-js details > summary:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-ec__txt { display: block !important; min-width: 0; margin: 0 !important; padding: 0 !important; }',
    '.fcac-ec__chev { display: block !important; box-sizing: border-box; width: 1.9em; height: 1.9em; margin: 0 !important; padding: 0 !important; border-radius: 50%; background: #eef3f9; color: #2464af; font-size: .85em; line-height: 1.9em !important; text-align: center !important; transition: transform .3s cubic-bezier(.3,1.4,.5,1), background-color .2s, color .2s; }',
    // Centre the icon with a grid and reset anything page styles may add to icons inside a summary.
    '.fcac-ec .fcac-ec__chev, .fcac-ec .fcac-ec__num { display: grid !important; place-items: center !important; }',
    '.fcac-ec .fcac-ec__chev > .fas { display: block !important; float: none !important; position: static !important; width: auto !important; height: auto !important; margin: 0 !important; padding: 0 !important; line-height: 1 !important; text-align: center !important; text-indent: 0 !important; transform: none; }',
    '.fcac-ec .fcac-ec__chev > .fas::before { margin: 0 !important; padding: 0 !important; }',
    // Strong selectors and explicit margins (no gap), so page styles on spans in a summary can't move the badges.
    '.fcac-ec.fcac-js details > summary .fcac-ec__row { column-gap: 0 !important; }',
    '.fcac-ec.fcac-js details > summary .fcac-ec__num { display: grid !important; place-items: center !important; width: 1.9em !important; height: 1.9em !important; margin: 0 !important; padding: 0 !important; text-indent: 0 !important; letter-spacing: 0 !important; line-height: 1 !important; }',
    '.fcac-ec.fcac-js details > summary .fcac-ec__num::before { content: attr(data-fcac-n); display: block; margin: 0; padding: 0; line-height: 1; text-align: center; }',
    '.fcac-ec.fcac-js details > summary .fcac-ec__num + .fcac-ec__txt { padding-left: .85em !important; }',
    '.fcac-ec.fcac-js.fcac-ec--steps details > summary .fcac-ec__row { padding-left: 1em !important; }',
    '.fcac-ec.fcac-js details > summary .fcac-ec__chev { display: grid !important; place-items: center !important; margin: 0 0 0 .85em !important; padding: 0 !important; }',
    '.fcac-ec.fcac-js details > summary .fcac-ec__txt { display: block !important; margin: 0 !important; padding: 0 !important; }',
    '.fcac-ec.fcac-js details[open] > summary .fcac-ec__chev { transform: rotate(180deg); background: #2464af; color: #fff; }',
    '.fcac-ec__body { padding: 0 1.4em .4em 1.4em !important; overflow: hidden; }',
    /* Steps (numbered, one at a time) */
        '.fcac-ec__num { display: block !important; box-sizing: border-box; width: 1.9em; height: 1.9em; margin: 0 !important; padding: 0 !important; border-radius: 50%; background: #fff; color: #1d4f8a; border: 2px solid #2464af; font-family: Lato, sans-serif; font-size: .95em; line-height: calc(1.9em - 4px) !important; text-align: center !important; transition: background-color .2s, color .2s; }',
    '.fcac-ec.fcac-js details[open] .fcac-ec__num { background: #2464af; color: #fff; }',
    '.fcac-ec--steps .fcac-ec__body { padding-left: 3.65em !important; }',
    '@media (max-width: 479px) { .fcac-ec--steps .fcac-ec__body { padding-left: 1em !important; } }',
    '@media (prefers-reduced-motion: reduce) { .fcac-ec * { transition: none !important; } }',
    '@media print { .fcac-ec__bar { display: none !important; } .fcac-ec.fcac-js details { box-shadow: none; break-inside: avoid; } }'
  ].join('\n');

  var T = {
    en: {
      expand: 'Expand all', collapse: 'Collapse all',
      count: function (o, n) { return o + ' of ' + n + ' open'; },
      filter: 'Filter the questions', none: 'No questions match. Try another word.',
      found: function (n) { return n === 1 ? '1 question matches.' : n + ' questions match.'; }
    },
    fr: {
      expand: 'Tout d\u00e9velopper', collapse: 'Tout r\u00e9duire',
      count: function (o, n) { return o + ' sur ' + n + ' ouvert' + (o > 1 ? 's' : ''); },
      filter: 'Filtrer les questions', none: 'Aucune question ne correspond. Essayez un autre mot.',
      found: function (n) { return n === 1 ? '1 question correspond.' : n + ' questions correspondent.'; }
    }
  };

  var uid = 0;
  function reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  function init(el, lib, lang) {
    var t = T[lang];
    var items = Array.prototype.slice.call(el.querySelectorAll('details'));
    var single = el.getAttribute('data-fcac-mode') === 'single';

    // Wrap each item: chevron in the summary, content in a body we can animate.
    items.forEach(function (d) {
      var s = d.querySelector('summary');
      var row = document.createElement('span'); row.className = 'fcac-ec__row';
      var txt = document.createElement('span'); txt.className = 'fcac-ec__txt';
      // The step number becomes a plain badge; "Step 1:" stays in the text for screen readers.
      var num = s.querySelector('.fcac-ec__num');
      if (num) {
        var badge = document.createElement('span'); badge.className = 'fcac-ec__num'; badge.setAttribute('aria-hidden', 'true');
        badge.setAttribute('data-fcac-n', (num.textContent.match(/\d+/) || [''])[0]);
        var sr = document.createElement('span'); sr.className = 'wb-inv'; sr.textContent = num.textContent.replace(/\s+/g, ' ').trim() + ' ';
        num.parentNode.replaceChild(sr, num);
        row.appendChild(badge);
      } else row.classList.add('fcac-ec__row--plain');
      Array.prototype.slice.call(s.childNodes).forEach(function (n) { txt.appendChild(n); });
      row.appendChild(txt);
      s.appendChild(row);
      var chev = document.createElement('span'); chev.className = 'fcac-ec__chev';
      chev.innerHTML = '<span class="fas fa-chevron-down" aria-hidden="true"></span>';
      row.appendChild(chev);
      var body = document.createElement('div'); body.className = 'fcac-ec__body';
      Array.prototype.slice.call(d.childNodes).forEach(function (n) { if (n !== s) body.appendChild(n); });
      d.appendChild(body);
      d._body = body;
      s.addEventListener('click', function (e) { e.preventDefault(); set(d, !d.open, true); });
    });

    // Smooth open and close: animate the body height, then set [open].
    function set(d, open, user, delay) {
      if (d.open === open && !d._anim) return;
      d._want = open;
      if (d._anim) { d._anim.cancel(); d._anim = null; }
      if (single && open && user) items.forEach(function (o) { if (o !== d && o.open) set(o, false); });
      var b = d._body;
      if (reduced() || !b.animate) { d.open = open; update(); return; }
      if (open) {
        d.open = true;
        var h = b.offsetHeight;
        d._anim = b.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 280, delay: delay || 0, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
      } else {
        d._anim = b.animate([{ height: b.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 220, delay: delay || 0, easing: 'ease-in' });
      }
      var a = d._anim;
      a.onfinish = function () { d._anim = null; if (!open) d.open = false; update(); };
      update();
    }

    // Toolbar (only for multi-open lists).
    var bar = el.querySelector('.fcac-ec__bar'), allBtn, count, input, none, live;
    if (bar && !single) {
      var fid = 'fcac-ec-f' + (++uid);
      if (el.getAttribute('data-fcac-filter') === 'true') {
        var sw = document.createElement('div'); sw.className = 'fcac-ec__search';
        sw.innerHTML = '<label for="' + fid + '" class="wb-inv">' + t.filter + '</label><span class="fas fa-search" aria-hidden="true"></span>' +
          '<input type="search" id="' + fid + '" class="form-control" autocomplete="off" placeholder="' + t.filter + '">';
        bar.appendChild(sw);
        input = sw.querySelector('input');
      }
      var tools = document.createElement('div'); tools.className = 'fcac-ec__tools';
      tools.innerHTML = '<span class="fcac-ec__count" aria-hidden="true"></span><button type="button" class="fcac-ec__all"></button>';
      bar.appendChild(tools);
      count = tools.querySelector('.fcac-ec__count');
      allBtn = tools.querySelector('button');
      allBtn.addEventListener('click', function () {
        var vis = items.filter(function (d) { return !d.hidden; });
        var open = !vis.every(isOpen);
        vis.forEach(function (d, i) { set(d, open, false, open ? i * 45 : 0); });
      });
      none = document.createElement('p'); none.className = 'fcac-ec__none'; none.hidden = true; none.textContent = t.none;
      items[items.length - 1].parentNode.insertBefore(none, items[items.length - 1].nextSibling);
      live = document.createElement('p'); live.className = 'wb-inv'; live.setAttribute('aria-live', 'polite');
      el.appendChild(live);
      if (input) {
        var timer;
        input.addEventListener('input', function () {
          var q = input.value.trim().toLowerCase(), n = 0;
          items.forEach(function (d) {
            var hit = !q || d.textContent.toLowerCase().indexOf(q) > -1;
            d.hidden = !hit; if (hit) n++;
          });
          none.hidden = n > 0;
          update();
          clearTimeout(timer);
          timer = setTimeout(function () { live.textContent = q ? (n ? t.found(n) : t.none) : ''; }, 700);
        });
      }
    }

    // While an item animates, count it by where it's going.
    function isOpen(d) { return d._anim ? d._want : d.open; }
    function update() {
      if (!allBtn) return;
      var vis = items.filter(function (d) { return !d.hidden; });
      var o = vis.filter(isOpen).length;
      var allOpen = vis.length && o === vis.length;
      count.textContent = t.count(o, vis.length);
      allBtn.innerHTML = '<span class="fas ' + (allOpen ? 'fa-compress-alt' : 'fa-expand-alt') + '" aria-hidden="true"></span> ' + (allOpen ? t.collapse : t.expand);
      allBtn.disabled = !vis.length;
    }

    // Open the item a link points to (#id), now and when the address changes.
    function fromHash() {
      var id = decodeURIComponent((location.hash || '').slice(1));
      var target = id && document.getElementById(id);
      var d = target && (target.tagName === 'DETAILS' ? target : target.closest('details'));
      if (d && items.indexOf(d) > -1) {
        if (single) items.forEach(function (o) { if (o !== d) o.open = false; });
        d.open = true; update();
      }
    }
    window.addEventListener('hashchange', fromHash);
    if (single && items.filter(function (d) { return d.open; }).length > 1) items.forEach(function (d, i) { if (i) d.open = false; });
    fromHash();
    update();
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
