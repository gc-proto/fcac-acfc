/*!
 * D3 chart with GCWeb buttons, no custom CSS (Interactive graph) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-chart-gcweb.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC line chart (GCWeb only)',
    selector: '[data-fcac="chart-basic"]',
    cssId: 'fcac-chart-basic-css',
    // Pinned d3 version. Long term: host d3.min.js in the AEM DAM and point libSrc at it (CSP may block CDNs).
    libSrc: 'https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js',
    libGlobal: 'd3',
    libIntegrity: '',
    waitMs: 15000
  };

  // No custom CSS: the SVG uses presentation attributes only, the buttons are GCWeb buttons
  // and the readout is a normal paragraph. Canada.ca colours: navy #26374a (solid) and red #af3c43 (dashed).
  var CSS = '';
  var STYLES = [
    { color: '#af3c43', dash: '9 6' },
    { color: '#26374a', dash: null }
  ];
  var T = {
    en: { months: 'Months', paid: function (m) { return 'Paid off: month ' + m; }, point: function (m, p) { return 'Month ' + m + ': ' + p.join('; ') + '.'; },
      shown: function (n) { return n + ' shown.'; }, hidden: function (n) { return n + ' hidden.'; }, keep: 'At least one line must stay visible.',
      label: 'Line chart of the remaining balance by month. Use the left and right arrow keys to move month by month.' },
    fr: { months: 'Mois', paid: function (m) { return 'Remboursé : mois ' + m; }, point: function (m, p) { return 'Mois ' + m + ' : ' + p.join(' ; ') + '.'; },
      shown: function (n) { return n + ' : affiché.'; }, hidden: function (n) { return n + ' : masqué.'; }, keep: 'Au moins une ligne doit rester affichée.',
      label: 'Graphique linéaire du solde restant par mois. Utilisez les flèches gauche et droite pour passer d\'un mois à l\'autre.' }
  };

  // ---------- Shared chart helpers (options 1 and 2) ----------
  // Uses D3 for scales, line and area shapes, easing and interpolation; the DOM is built with plain SVG calls.
  var NS = 'http://www.w3.org/2000/svg';
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  // Data. The table in the page is the text version. If the figure carries the loan details
  // (data-fcac-balance, data-fcac-rate and data-fcac-payment on each column header), the balance is
  // worked out for every month (same maths as the table). Otherwise the chart uses the table rows.
  function readData(el) {
    var heads = Array.prototype.slice.call(el.querySelectorAll('thead th')).slice(1);
    var rows = Array.prototype.slice.call(el.querySelectorAll('tbody tr'));
    var bal0 = parseFloat(el.getAttribute('data-fcac-balance'));
    var rate = parseFloat(el.getAttribute('data-fcac-rate'));
    var series = heads.map(function (th, i) {
      var pay = parseFloat(th.getAttribute('data-fcac-payment'));
      var pts = [];
      if (!isNaN(bal0) && !isNaN(rate) && pay > 0) {
        var b = bal0, g = rate / 100 / 12, m = 0;
        pts.push({ x: 0, y: b });
        while (b > 0.005 && m < 600) { b = b * (1 + g); b -= Math.min(pay, b); m++; pts.push({ x: m, y: Math.max(0, b) }); }
      } else {
        rows.forEach(function (tr) {
          var x = +tr.querySelector('th').getAttribute('data-value');
          var y = +tr.querySelectorAll('td')[i].getAttribute('data-value');
          if (!pts.length || pts[pts.length - 1].y > 0) pts.push({ x: x, y: y });
        });
      }
      return { name: th.textContent.trim(), short: th.getAttribute('data-fcac-short') || th.textContent.trim(), payoff: pts[pts.length - 1].x, values: pts, on: true, i: i };
    });
    return series;
  }

  // Balance for a series at month m (0 after payoff; straight line between table rows).
  function at(s, m) {
    var v = s.values;
    if (m >= v[v.length - 1].x) return 0;
    for (var k = 1; k < v.length; k++) {
      if (v[k].x >= m) { var a = v[k - 1], b = v[k]; return a.y + (b.y - a.y) * ((m - a.x) / (b.x - a.x || 1)); }
    }
    return v[0].y;
  }

  function fmtMoney(lang) {
    return new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0, currencyDisplay: 'narrowSymbol' });
  }

  // Axes drawn with plain SVG (labels, ticks and gridlines).
  function axes(g, x, y, iw, ih, money, xStep, o) {
    var ax = S('g', { 'aria-hidden': 'true' }, g);
    y.ticks(5).forEach(function (v) {
      S('line', { x1: 0, x2: iw, y1: y(v), y2: y(v), stroke: o.grid, 'stroke-width': 1 }, ax);
      var t = S('text', { x: -10, y: y(v), dy: '0.32em', 'text-anchor': 'end', fill: o.ink }, ax);
      t.textContent = money.format(v);
    });
    S('line', { x1: 0, x2: iw, y1: ih, y2: ih, stroke: o.axis, 'stroke-width': 1.5 }, ax);
    var max = x.domain()[1];
    for (var m = 0; m <= max; m += xStep) {
      S('line', { x1: x(m), x2: x(m), y1: ih, y2: ih + 6, stroke: o.axis }, ax);
      var tx = S('text', { x: x(m), y: ih + 22, 'text-anchor': 'middle', fill: o.ink }, ax);
      tx.textContent = m;
    }
    var lab = S('text', { x: iw / 2, y: ih + 46, 'text-anchor': 'middle', fill: o.ink, 'font-weight': 700 }, ax);
    lab.textContent = o.xTitle;
    return ax;
  }

  function init(el, d3, lang) {
    var t = T[lang], money = fmtMoney(lang);
    var series = readData(el);
    var plot = el.querySelector('[data-fcac-plot]');
    var readout = el.querySelector('[data-fcac-readout]');
    var live = el.querySelector('[data-fcac-live]');
    var maxX = d3.max(series, function (s) { return s.payoff; });
    var cur = -1;
    el.querySelector('[data-fcac-enhance]').hidden = false;

    // Toggle buttons double as the legend (GCWeb buttons, line sample drawn in SVG).
    var box = el.querySelector('[data-fcac-toggles]');
    series.forEach(function (s) {
      var st = STYLES[s.i % STYLES.length];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-default btn-sm mrgn-rght-sm mrgn-bttm-sm';
      b.setAttribute('aria-pressed', 'true');
      var sw = S('svg', { width: 34, height: 12, 'aria-hidden': 'true', focusable: 'false' }, b);
      S('line', { x1: 1, x2: 33, y1: 6, y2: 6, stroke: st.color, 'stroke-width': 3, 'stroke-dasharray': st.dash }, sw);
      b.appendChild(document.createTextNode(' ' + s.name));
      b.addEventListener('click', function () {
        if (s.on && series.filter(function (o) { return o.on; }).length === 1) { live.textContent = t.keep; return; }
        s.on = !s.on;
        b.setAttribute('aria-pressed', String(s.on));
        live.textContent = s.on ? t.shown(s.name) : t.hidden(s.name);
        draw();
      });
      box.appendChild(b);
    });

    function draw() {
      plot.innerHTML = '';
      var W = Math.max(300, plot.clientWidth), narrow = W < 560;
      var H = Math.round(Math.max(260, Math.min(420, W * 0.55)));
      var m = { top: 16, right: narrow ? 14 : 24, bottom: 60, left: narrow ? 66 : 76 };
      var iw = W - m.left - m.right, ih = H - m.top - m.bottom;
      var vis = series.filter(function (s) { return s.on; });
      var x = d3.scaleLinear().domain([0, maxX]).range([0, iw]);
      var y = d3.scaleLinear().domain([0, d3.max(vis, function (s) { return s.values[0].y; })]).nice().range([ih, 0]);
      var svg = S('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'group', tabindex: 0, 'aria-label': t.label, 'font-size': narrow ? 13 : 15 }, plot);
      var g = S('g', { transform: 'translate(' + m.left + ',' + m.top + ')' }, svg);
      axes(g, x, y, iw, ih, money, narrow ? 12 : 6, { grid: '#e1e4e7', axis: '#555', ink: '#333', xTitle: t.months });
      var line = d3.line().x(function (p) { return x(p.x); }).y(function (p) { return y(p.y); });
      vis.forEach(function (s) {
        var st = STYLES[s.i % STYLES.length];
        S('path', { d: line(s.values), fill: 'none', stroke: st.color, 'stroke-width': 3, 'stroke-dasharray': st.dash, 'stroke-linejoin': 'round' }, g);
        var px = x(s.payoff);
        S('circle', { cx: px, cy: ih, r: 6, fill: '#fff', stroke: st.color, 'stroke-width': 3 }, g);
        var lt = S('text', { x: px, y: ih - 14 - s.i * 20, 'text-anchor': px > iw * 0.75 ? 'end' : 'middle', fill: '#333', 'font-weight': 700 }, g);
        lt.textContent = t.paid(s.payoff);
      });
      var cross = S('g', { visibility: 'hidden' }, g);
      var vline = S('line', { y1: 0, y2: ih, stroke: '#333', 'stroke-width': 1 }, cross);
      var dots = vis.map(function (s) { return S('circle', { r: 6, fill: '#fff', stroke: STYLES[s.i % STYLES.length].color, 'stroke-width': 3 }, cross); });
      function show(mo, speak) {
        cur = Math.max(0, Math.min(maxX, Math.round(mo)));
        cross.setAttribute('visibility', 'visible');
        vline.setAttribute('x1', x(cur)); vline.setAttribute('x2', x(cur));
        var parts = vis.map(function (s, k) {
          var v = at(s, cur);
          dots[k].setAttribute('cx', x(cur)); dots[k].setAttribute('cy', y(v));
          return s.name + ', ' + money.format(v);
        });
        readout.textContent = t.point(cur, parts);
        if (speak) live.textContent = readout.textContent;
      }
      var hit = S('rect', { width: iw, height: ih, fill: 'transparent' }, g);
      hit.addEventListener('pointermove', function (e) {
        var r = svg.getBoundingClientRect();
        show(x.invert((e.clientX - r.left) * (W / r.width) - m.left), false);
      });
      svg.addEventListener('keydown', function (e) {
        var k = e.key, n = cur < 0 ? 0 : cur;
        if (k === 'ArrowRight' || k === 'ArrowUp') n++; else if (k === 'ArrowLeft' || k === 'ArrowDown') n--;
        else if (k === 'Home') n = 0; else if (k === 'End') n = maxX; else if (k === 'PageUp') n += 6; else if (k === 'PageDown') n -= 6; else return;
        e.preventDefault(); show(n, true);
      });
      svg.addEventListener('focus', function () { show(cur < 0 ? 0 : cur, true); });
      if (cur >= 0) show(cur, false);
    }
    draw();
    var lastW = plot.clientWidth;
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (plot.clientWidth !== lastW) { lastW = plot.clientWidth; draw(); } }).observe(plot);
    var det = el.querySelector('details[data-fcac-textversion]');
    if (det) det.open = false;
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
