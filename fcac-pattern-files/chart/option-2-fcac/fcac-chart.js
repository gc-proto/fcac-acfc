/*!
 * Animated 3-step story chart (Interactive graph) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-chart.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC step-by-step chart',
    selector: '[data-fcac="chart"]',
    cssId: 'fcac-chart-css',
    // Pinned d3 version. Long term: host d3.min.js in the AEM DAM and point libSrc at it (CSP may block CDNs).
    libSrc: 'https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js',
    libGlobal: 'd3',
    libIntegrity: '',
    waitMs: 15000
  };

  // A 3-step story: a numbered stepper, a note card that changes with each step, and a chart where
  // lines draw themselves, markers pop in, the gap fills and a bracket grows; key numbers count up at step 3.
  // FCAC blue #2464af (solid) and dark orange #c2560f (dashed, 4.5:1). All motion is off with reduced motion.
  var CSS = [
    '.fcac-chart p { max-width: none; }',
    '.fcac-chart__title { margin-bottom: .3em; font-size: 1.1em; }',
    '.fcac-chart__sub { color: #555; margin-bottom: 1em; }',
    /* Stepper */
    '.fcac-chart__steps { display: grid; grid-template-columns: 1fr; gap: .5em; margin-bottom: .9em; counter-reset: none; }',
    '@media (min-width: 600px) { .fcac-chart__steps { grid-template-columns: repeat(3, 1fr); } }',
    '.fcac-chart__step { display: flex; align-items: center; gap: .65em; width: 100%; min-height: 3em; padding: .5em .85em; font: inherit; font-weight: 700; color: #284162; text-align: left; background: #fff; border: 2px solid #cbd9ea; border-radius: .7em; cursor: pointer; }',
    '.fcac-chart__step:hover { border-color: #2464af; background: #f7f9fc; }',
    '.fcac-chart__step:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-chart__num { flex: none; display: grid; place-items: center; width: 1.9em; height: 1.9em; border-radius: 50%; background: #eef3f9; color: #1d4f8a; line-height: 1; }',
    '.fcac-chart__step.is-done .fcac-chart__num { background: #dce7f4; }',
    '.fcac-chart__step[aria-pressed="true"] { background: #2464af; border-color: #2464af; color: #fff; }',
    '.fcac-chart__step[aria-pressed="true"] .fcac-chart__num { background: #fff; color: #2464af; }',
    /* Card with the note and the chart */
    '.fcac-chart__card { padding: 1.1em 1.1em .6em; background: #fff; border: 1px solid #cbd9ea; border-radius: .8em; box-shadow: 0 .3em 1em rgba(22,61,107,.07); }',
    '@media (min-width: 768px) { .fcac-chart__card { padding: 1.4em 1.6em .8em; } }',
    '.fcac-chart__note { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6em 1.2em; min-height: 3.2em; margin-bottom: .8em; }',
    '.fcac-chart__note > [data-fcac-note] { flex: 1 1 22em; }',
    '.fcac-chart__say { margin: 0; font-size: 1.15em; line-height: 1.45; }',
    '.fcac-chart__diff { display: flex; flex-wrap: wrap; align-items: center; gap: .6em 1.8em; }',
    '.fcac-chart__diff .fcac-chart__say { flex: 1 0 100%; }',
    '.fcac-chart__kf { display: flex; align-items: center; gap: .65em; margin: 0; }',
    '.fcac-chart__kf-ico { flex: none; display: grid; place-items: center; width: 2.4em; height: 2.4em; border-radius: 50%; background: #2464af; color: #fff; line-height: 1; }',
    '.fcac-chart__kf-num { display: block; font-family: Lato, sans-serif; font-size: 1.9em; line-height: 1.1; color: #1d4f8a; font-variant-numeric: tabular-nums; }',
    '.fcac-chart__kf-lbl { display: block; font-size: .95em; }',
    '.fcac-chart__next { flex: none; display: inline-flex; align-items: center; gap: .5em; min-height: 2.4em; padding: .35em 1em; font: inherit; font-weight: 700; color: #1d4f8a; background: #eef3f9; border: 2px solid #2464af; border-radius: 2em; cursor: pointer; }',
    '.fcac-chart__next:hover { background: #2464af; color: #fff; }',
    '.fcac-chart__next:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-chart__plot svg { display: block; overflow: visible; }',
    '.fcac-chart__plot svg:focus { outline: 3px solid #0535d2; outline-offset: 4px; border-radius: .3em; }',
    '.fcac-chart__help { margin: .5em 0 0; color: #555; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-chart__step, .fcac-chart__num, .fcac-chart__next { transition: background-color .2s ease, color .2s ease, border-color .2s ease; }',
    '  .fcac-chart__next .fas { transition: transform .2s ease; } .fcac-chart__next:hover .fas { transform: translateX(.25em); }',
    '  .fcac-chart__note > [data-fcac-note]:not([hidden]) { animation: fcac-chart-in .45s ease both; }',
    '  .fcac-chart__diff .fcac-chart__kf { animation: fcac-chart-in .5s ease both; } .fcac-chart__diff .fcac-chart__kf + .fcac-chart__kf { animation-delay: .15s; }',
    '}',
    '@keyframes fcac-chart-in { from { opacity: 0; transform: translateY(.4em); } to { opacity: 1; transform: none; } }',
    '@media print { .fcac-chart__card { box-shadow: none; } }'
  ].join('\n');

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

  // Key numbers count up when step 3 appears (the final text is already in the page).
  function countUp(el, lang) {
    var fmt = new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-CA');
    el.querySelectorAll('[data-fcac-count]').forEach(function (n) {
      var end = +n.getAttribute('data-fcac-count'), unit = n.getAttribute('data-fcac-unit') || '', final = n.textContent;
      function txt(v) { var s = fmt.format(Math.round(v)); return unit === '$' ? (lang === 'fr' ? s + ' $' : '$' + s) : s + ' ' + unit; }
      tween(900, function (k) { n.textContent = k >= 1 ? final : txt(end * k); }, function (k) { return 1 - Math.pow(1 - k, 3); });
    });
  }

  function init(el, d3, lang) {
    el.querySelector('[data-fcac-enhance]').hidden = false;
    story(el, d3, lang, {
      anim: true, drawMs: 1100,
      styles: [{ color: '#c2560f', dash: '8 5', ink: '#a24508' }, { color: '#2464af', dash: null, ink: '#1d4f8a', width: 3.5 }],
      grid: '#e3e9f1', axis: '#7d828b', ink: '#333', tipStroke: '#cbd9ea',
      gap: '#f37021', gapOpacity: 0.12, bracket: '#1d4f8a',
      mark: function (b, on, done) { b.classList.toggle('is-done', !!done); },
      onStep: function (root, n, last, animate) { if (n === last && animate) countUp(root, lang); }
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
