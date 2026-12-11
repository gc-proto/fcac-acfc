/*!
 * 3-step chart with GCWeb buttons (Interactive graph) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-chart-gcweb.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC step-by-step chart (GCWeb only)',
    selector: '[data-fcac="chart-basic"]',
    cssId: 'fcac-chart-basic-css',
    // Pinned d3 version. Long term: host d3.min.js in the AEM DAM and point libSrc at it (CSP may block CDNs).
    libSrc: 'https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js',
    libGlobal: 'd3',
    libIntegrity: '',
    waitMs: 15000
  };

  // No custom CSS: GCWeb buttons (btn-primary marks the current step), GCWeb text classes for the notes,
  // and an SVG drawn with presentation attributes only (tooltip included). No animation.
  // Canada.ca colours: red #af3c43 (dashed, smaller payment) and navy #26374a (solid, larger payment).
  var CSS = '';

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
  // ---------- Shared 3-step story chart (options 1 and 2) ----------
  // Step buttons reveal the lines one at a time, then the difference between them.
  // People can also explore month by month (mouse, or arrow keys on the focused chart).
  // O holds the look: colours, dashes, fills, and whether new elements animate.
  var STORY_T = {
    en: { months: 'Months', month: function (m) { return 'Month ' + m; },
      paid: function (m) { return 'Debt-free: month ' + m; }, sooner: function (n) { return n + ' months sooner'; },
      point: function (m, p) { return 'Month ' + m + ': ' + p.join('; ') + '.'; },
      label: 'Line chart of the remaining balance by month. Use the left and right arrow keys to move month by month.' },
    fr: { months: 'Mois', month: function (m) { return 'Mois ' + m; },
      paid: function (m) { return 'Sans dette : mois ' + m; }, sooner: function (n) { return n + ' mois plus tôt'; },
      point: function (m, p) { return 'Mois ' + m + ' : ' + p.join(' ; ') + '.'; },
      label: 'Graphique linéaire du solde restant par mois. Utilisez les flèches gauche et droite pour passer d\'un mois à l\'autre.' }
  };
  var clipN = 0;

  function tween(ms, fn, ease) {
    var t0 = null;
    function f(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / ms);
      fn(ease ? ease(k) : k);
      if (k < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  function story(el, d3, lang, O) {
    var t = STORY_T[lang] || STORY_T.en, money = fmtMoney(lang);
    var series = readData(el);                       // series[0]: smaller payment (longer), series[1]: larger payment
    var plot = el.querySelector('[data-fcac-plot]');
    var live = el.querySelector('[data-fcac-live]');
    var btns = Array.prototype.slice.call(el.querySelectorAll('[data-fcac-step]'));
    var notes = Array.prototype.slice.call(el.querySelectorAll('[data-fcac-note]'));
    var next = el.querySelector('[data-fcac-next]');
    var last = btns.length;                           // the last step shows the difference
    var maxX = d3.max(series, function (s) { return s.payoff; });
    var maxY = d3.max(series, function (s) { return s.values[0].y; });
    var step = 0, prev = 0, cur = -1;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var anim = O.anim && !reduce;
    var byPayoff = series.slice().sort(function (a, b) { return b.payoff - a.payoff; });

    function visCount(s) { return Math.min(s, series.length); }

    function setStep(n, opts) {
      opts = opts || {};
      prev = step; step = Math.max(1, Math.min(last, n));
      btns.forEach(function (b, i) {
        var on = i + 1 === step;
        b.setAttribute('aria-pressed', String(on));
        O.mark(b, on, i + 1 < step);
      });
      notes.forEach(function (p) { p.hidden = +p.getAttribute('data-fcac-note') !== step; });
      // The GCWeb 'hidden' class too, because button styles can override the hidden attribute.
      if (next) { next.hidden = step === last; next.classList.toggle('hidden', step === last); next.style.display = step === last ? 'none' : ''; }
      draw(opts.instant ? false : anim);
      if (O.onStep) O.onStep(el, step, last, opts.instant ? false : anim);
      if (opts.speak) {
        var note = el.querySelector('[data-fcac-note="' + step + '"]');
        if (note && live) live.textContent = (note.innerText || note.textContent).replace(/\s+/g, ' ').trim();
      }
    }

    function draw(animate) {
      plot.innerHTML = '';
      var W = Math.max(260, plot.clientWidth), narrow = W < 560, tiny = W < 420;
      var H = Math.round(Math.max(tiny ? 240 : 270, Math.min(420, W * 0.55)));
      var m = { top: 18, right: narrow ? 16 : 28, bottom: 60, left: tiny ? 52 : (narrow ? 62 : 76) };
      var iw = W - m.left - m.right, ih = H - m.top - m.bottom;
      var x = d3.scaleLinear().domain([0, maxX]).range([0, iw]);
      var y = d3.scaleLinear().domain([0, maxY]).nice().range([ih, 0]);
      var svg = S('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'group', tabindex: 0, 'aria-label': t.label, 'font-size': tiny ? 11 : (narrow ? 12 : 14), focusable: 'true' }, plot);
      var g = S('g', { transform: 'translate(' + m.left + ',' + m.top + ')' }, svg);
      axes(g, x, y, iw, ih, money, narrow ? 12 : 6, { grid: O.grid, axis: O.axis, ink: O.ink, xTitle: t.months });
      var nVis = visCount(step), nPrev = visCount(prev), diff = step === last && series.length > 1;
      var line = d3.line().x(function (p) { return x(p.x); }).y(function (p) { return y(p.y); });

      // 1. The gap between the two lines (last step).
      if (diff) {
        var a = byPayoff[0], b = byPayoff[1];
        var pts = d3.range(0, a.payoff + 1).map(function (mo) { return { x: mo, hi: at(a, mo), lo: at(b, mo) }; });
        var area = d3.area().x(function (p) { return x(p.x); }).y0(function (p) { return y(p.lo); }).y1(function (p) { return y(p.hi); });
        var gap = S('path', { d: area(pts), fill: O.gap, 'fill-opacity': O.gapOpacity, stroke: 'none' }, g);
        if (animate && prev !== last) { gap.setAttribute('fill-opacity', 0); tween(700, function (k) { gap.setAttribute('fill-opacity', O.gapOpacity * k); }); }
      }

      // 2. Lines, payoff markers and labels.
      var lab = [];
      for (var i = 0; i < nVis; i++) (function (s) {
        var st = O.styles[s.i % O.styles.length];
        var dim = step === 2 && last > 2 && s.i === 0 && nVis > 1;   // step 2: the first line steps back
        var grp = S('g', { opacity: dim ? 0.35 : 1 }, g);
        var path = S('path', { d: line(s.values), fill: 'none', stroke: st.color, 'stroke-width': st.width || 3, 'stroke-dasharray': st.dash, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
        var isNew = s.i >= nPrev;
        if (animate && isNew) {
          var id = 'fcac-clip-' + (++clipN);
          var cp = S('clipPath', { id: id }, S('defs', {}, svg));
          var r = S('rect', { x: -10, y: -20, width: 0, height: ih + 40 }, cp);
          path.setAttribute('clip-path', 'url(#' + id + ')');
          tween(O.drawMs || 1100, function (k) { r.setAttribute('width', (x(s.payoff) + 20) * k); }, d3.easeCubicInOut);
        }
        // Marker, a dotted leader and a label beside it. The longest line's label sits high on the left;
        // the others sit low on the right, so labels never cross a line.
        var px = x(s.payoff), first = s === byPayoff[0];
        var ly = first ? y(maxY * 0.5) : y(maxY * 0.2);
        var mk = S('g', {}, grp);
        S('line', { x1: px, x2: px, y1: ih, y2: ly - 4, stroke: st.color, 'stroke-width': 1.5, 'stroke-dasharray': '2 3' }, mk);
        S('circle', { cx: px, cy: ih, r: 6, fill: O.markerFill || '#fff', stroke: st.color, 'stroke-width': 3 }, mk);
        var tx = S('text', { x: first ? px - 8 : px + 8, y: ly, 'text-anchor': first ? 'end' : 'start', fill: st.ink || O.ink, 'font-weight': 700, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, mk);
        tx.textContent = tiny ? t.month(s.payoff) : t.paid(s.payoff);
        if (animate && isNew) {
          mk.setAttribute('opacity', 0);
          setTimeout(function () { tween(400, function (k) { mk.setAttribute('opacity', k); }); }, (O.drawMs || 1100) * 0.85);
        }
        lab.push(s);
      })(series[i]);

      // 3. A bracket along the axis: how much sooner (last step).
      if (diff) {
        var x1 = x(byPayoff[1].payoff) + 10, x2 = x(byPayoff[0].payoff) - 12, by = ih - 12;
        var br = S('g', {}, g);
        var bl = S('line', { x1: x1, x2: x2, y1: by, y2: by, stroke: O.bracket, 'stroke-width': 2 }, br);
        S('path', { d: 'M' + x1 + ' ' + by + 'l7 -5v10z', fill: O.bracket }, br);
        var head = S('path', { d: 'M' + x2 + ' ' + by + 'l-7 -5v10z', fill: O.bracket }, br);
        var bt = S('text', { x: (x1 + x2) / 2, y: by - 9, 'text-anchor': 'middle', fill: O.bracket, 'font-weight': 700, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, br);
        bt.textContent = t.sooner(byPayoff[0].payoff - byPayoff[1].payoff);
        if (tiny) bt.setAttribute('visibility', 'hidden');   // too tight on small phones: the note above says it
        if (animate && prev !== last) {
          bt.setAttribute('opacity', 0); head.setAttribute('opacity', 0);
          tween(800, function (k) {
            var xx = x1 + (x2 - x1) * k;
            bl.setAttribute('x2', xx);
            head.setAttribute('transform', 'translate(' + (xx - x2) + ',0)');
            head.setAttribute('opacity', k > 0.05 ? 1 : 0);
            bt.setAttribute('opacity', Math.max(0, (k - 0.5) * 2));
          }, d3.easeCubicOut);
        }
      }

      // 4. Crosshair and a tooltip drawn in the SVG (no CSS needed).
      var vis = series.slice(0, nVis);
      var cross = S('g', { visibility: 'hidden', 'pointer-events': 'none' }, g);
      var vline = S('line', { y1: 0, y2: ih, stroke: O.ink, 'stroke-width': 1 }, cross);
      var dots = vis.map(function (s) { var st = O.styles[s.i % O.styles.length]; return S('circle', { r: 5, fill: '#fff', stroke: st.color, 'stroke-width': 3 }, cross); });
      var tip = S('g', {}, cross);
      var tw = tiny ? 140 : (narrow ? 155 : 175), th = 26 + vis.length * 20;
      S('rect', { width: tw, height: th, rx: 6, fill: '#fff', stroke: O.tipStroke || '#333', 'stroke-width': 1 }, tip);
      var tt = S('text', { x: 10, y: 19, fill: O.ink, 'font-weight': 700 }, tip);
      var rows = vis.map(function (s, k) {
        var st = O.styles[s.i % O.styles.length];
        S('line', { x1: 10, x2: 28, y1: 37 + k * 20, y2: 37 + k * 20, stroke: st.color, 'stroke-width': 3, 'stroke-dasharray': st.dash ? '4 3' : null }, tip);
        return S('text', { x: 34, y: 41 + k * 20, fill: O.ink }, tip);
      });
      function show(mo, speak) {
        cur = Math.max(0, Math.min(maxX, Math.round(mo)));
        cross.setAttribute('visibility', 'visible');
        vline.setAttribute('x1', x(cur)); vline.setAttribute('x2', x(cur));
        tt.textContent = t.month(cur);
        var parts = vis.map(function (s, k) {
          var v = at(s, cur);
          dots[k].setAttribute('cx', x(cur)); dots[k].setAttribute('cy', y(v));
          rows[k].textContent = s.short + ': ' + money.format(v);
          return s.name + ', ' + money.format(v);
        });
        var tx0 = x(cur) + 12 + tw > iw ? x(cur) - 12 - tw : x(cur) + 12;
        tip.setAttribute('transform', 'translate(' + tx0 + ',4)');
        if (speak && live) live.textContent = t.point(cur, parts);
      }
      var hit = S('rect', { width: iw, height: ih, fill: 'transparent' }, g);
      hit.addEventListener('pointermove', function (e) {
        var rr = svg.getBoundingClientRect();
        show(x.invert((e.clientX - rr.left) * (W / rr.width) - m.left), false);
      });
      hit.addEventListener('pointerleave', function () { if (document.activeElement !== svg) cross.setAttribute('visibility', 'hidden'); });
      svg.addEventListener('keydown', function (e) {
        var k = e.key, n = cur < 0 ? 0 : cur;
        if (k === 'ArrowRight' || k === 'ArrowUp') n++; else if (k === 'ArrowLeft' || k === 'ArrowDown') n--;
        else if (k === 'Home') n = 0; else if (k === 'End') n = maxX; else if (k === 'PageUp') n += 6; else if (k === 'PageDown') n -= 6;
        else if (k === 'Escape') { cross.setAttribute('visibility', 'hidden'); return; } else return;
        e.preventDefault(); show(n, true);
      });
      svg.addEventListener('focus', function () { show(cur < 0 ? 0 : cur, true); });
      svg.addEventListener('blur', function () { cross.setAttribute('visibility', 'hidden'); });
    }

    btns.forEach(function (b, i) { b.addEventListener('click', function () { setStep(i + 1, { speak: true }); }); });
    if (next) next.addEventListener('click', function () { setStep(step + 1, { speak: true }); });

    // Start at step 1. With animation on, wait until the chart scrolls into view.
    if (anim && 'IntersectionObserver' in window) {
      setStep(1, { instant: true });
      plot.querySelector('svg').setAttribute('opacity', 0);
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        io.disconnect(); step = 0; setStep(1);
      }, { threshold: 0.3 });
      io.observe(plot);
    } else setStep(1, { instant: true });

    var lastW = plot.clientWidth;
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (plot.clientWidth !== lastW) { lastW = plot.clientWidth; prev = step; draw(false); } }).observe(plot);
    var det = el.querySelector('details[data-fcac-textversion]');
    if (det) det.open = false;
  }

  function init(el, d3, lang) {
    el.querySelector('[data-fcac-enhance]').hidden = false;
    story(el, d3, lang, {
      anim: false,
      styles: [{ color: '#af3c43', dash: '9 6' }, { color: '#26374a', dash: null }],
      grid: '#e1e4e7', axis: '#555', ink: '#333', tipStroke: '#555',
      gap: '#af3c43', gapOpacity: 0.1, bracket: '#333',
      mark: function (b, on) { b.classList.toggle('btn-primary', on); b.classList.toggle('btn-default', !on); }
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
