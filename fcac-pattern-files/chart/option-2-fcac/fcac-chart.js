/*!
 * Animated D3 chart with play and scoreboard (Interactive graph) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-chart.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC interactive line chart',
    selector: '[data-fcac="chart"]',
    cssId: 'fcac-chart-css',
    // Pinned d3 version. Long term: host d3.min.js in the AEM DAM and point libSrc at it (CSP may block CDNs).
    libSrc: 'https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js',
    libGlobal: 'd3',
    libIntegrity: '',
    waitMs: 15000
  };

  // Lines: FCAC blue #2464af (solid) and FCAC orange darkened to #c2560f (dashed, 4.5:1), so colour is never the only cue.
  // The gap between the lines is shaded pale orange: the extra balance you carry by paying less.
  // Motion (draw-in, pop, axis rescale, play) is skipped for people who ask for reduced motion.
  var STYLES = [
    { color: '#c2560f', ink: '#a24508', dash: '10 6', tint: '#fef3ec', line: '#f5b48a' },
    { color: '#2464af', ink: '#1d4f8a', dash: null, tint: '#eef3f9', line: '#b9cde6' }
  ];

  var CSS = [
    '.fcac-chart__title { margin-bottom: .2em; }',
    '.fcac-chart__sub { margin: 0 0 .9em; color: #555; }',
    '.fcac-chart__board { display: grid; grid-template-columns: repeat(auto-fit, minmax(9em, 1fr)); gap: .6em; margin-bottom: .9em; }',
    '.fcac-chart__card { padding: .6em .9em .55em; border: 1px solid #cbd9ea; border-radius: .6em; background: #fff; }',
    '.fcac-chart__card-k { display: flex; align-items: center; gap: .45em; margin: 0; font-size: .8em; color: #333; }',
    '.fcac-chart__card-v { margin: .1em 0 0; font-family: Lato, sans-serif; font-weight: 700; font-size: 1.6em; line-height: 1.15; font-variant-numeric: tabular-nums; }',
    '.fcac-chart__card--gap { background: #fef3ec; border-color: #f5b48a; }',
    '.fcac-chart__card--gap .fcac-chart__card-v { color: #a24508; }',
    '.fcac-chart__card--month { background: #2464af; border-color: #2464af; color: #fff; }',
    '.fcac-chart__card--month .fcac-chart__card-k, .fcac-chart__card--month .fcac-chart__card-v { color: #fff; }',
    '.fcac-chart__controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6em 1em; margin-bottom: .7em; }',
    '.fcac-chart__toggles { display: flex; flex-wrap: wrap; gap: .5em; }',
    '.fcac-chart__toggle { display: inline-flex; align-items: center; gap: .5em; min-height: 2.3em; padding: .3em .8em; font: inherit; font-size: .85em; color: #333; background: #fff; border: 2px solid #7d828b; border-radius: .45em; cursor: pointer; }',
    '.fcac-chart__toggle svg { width: 2.2em; height: .9em; overflow: visible; }',
    '.fcac-chart__toggle[aria-pressed="true"] { border-color: #2464af; background: #eef3f9; font-weight: 700; }',
    '.fcac-chart__toggle[aria-pressed="false"] { color: #555; text-decoration: line-through; }',
    '.fcac-chart__toggle[aria-pressed="false"] svg { opacity: .35; }',
    '.fcac-chart__player { display: flex; align-items: center; gap: .8em; flex: 1 1 16em; max-width: 26em; }',
    '.fcac-chart__play { flex: none; display: inline-flex; align-items: center; gap: .5em; min-height: 2.3em; padding: .3em 1em; font: inherit; font-size: .85em; font-weight: 700; color: #fff; background: #2464af; border: 2px solid #2464af; border-radius: .45em; cursor: pointer; }',
    '.fcac-chart__play:hover { background: #1d4f8a; border-color: #1d4f8a; }',
    '.fcac-chart__scrub { flex: 1; width: 100%; height: 2em; accent-color: #2464af; cursor: pointer; }',
    '.fcac-chart__toggle:focus, .fcac-chart__play:focus, .fcac-chart__scrub:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-chart__plot { position: relative; padding: .6em .4em .2em; background: #fff; border: 1px solid #cbd9ea; border-radius: .75em; }',
    '.fcac-chart__plot svg { display: block; width: 100%; height: auto; overflow: visible; font-size: .8em; }',
    '.fcac-chart__plot svg:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-chart__tip { position: absolute; left: 0; top: 0; z-index: 5; min-width: 11em; padding: .5em .75em; background: #fff; border: 1px solid #333; border-radius: .4em; box-shadow: 0 .3em .9em rgba(0,0,0,.18); font-size: .8em; line-height: 1.45; pointer-events: none; }',
    '.fcac-chart__tip p { margin: 0; }',
    '.fcac-chart__help { margin: .5em 0 0; color: #555; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .fcac-chart__tip { transition: transform .12s ease-out; }',
    '  .fcac-chart__card-v { transition: color .2s ease; }',
    '}',
    '@media print { .fcac-chart__tip, .fcac-chart__help, .fcac-chart__controls { display: none !important; } }'
  ].join('\n');

  var T = {
    en: {
      months: 'Months', month: 'Month', gap: 'Extra still owing', paid: 'Debt-free', paidAt: function (m) { return 'Debt-free: month ' + m; },
      area: 'Extra balance from paying less',
      play: 'Play the months', pause: 'Pause', again: 'Play again',
      point: function (m, p) { return 'Month ' + m + ': ' + p.join('; ') + '.'; },
      shown: function (n) { return n + ' shown.'; }, hidden: function (n) { return n + ' hidden.'; }, keep: 'At least one line must stay visible.',
      label: 'Line chart of the remaining balance by month. Use the arrow keys to move month by month, Home and End to jump.'
    },
    fr: {
      months: 'Mois', month: 'Mois', gap: 'Solde de plus', paid: 'Sans dette', paidAt: function (m) { return 'Sans dette : mois ' + m; },
      area: 'Solde de plus en payant moins',
      play: 'Faire défiler les mois', pause: 'Pause', again: 'Recommencer',
      point: function (m, p) { return 'Mois ' + m + ' : ' + p.join(' ; ') + '.'; },
      shown: function (n) { return n + ' : affiché.'; }, hidden: function (n) { return n + ' : masqué.'; }, keep: 'Au moins une ligne doit rester affichée.',
      label: 'Graphique linéaire du solde restant par mois. Utilisez les flèches pour passer d\'un mois à l\'autre, Début et Fin pour aller aux extrémités.'
    }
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

  function reduced() { return !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // Small tween helper on requestAnimationFrame with a D3 easing function.
  function tween(d3, ms, step, done) {
    if (reduced() || ms <= 0) { step(1); if (done) done(); return { stop: function () {} }; }
    var t0 = null, raf = 0, stopped = false;
    function f(ts) {
      if (stopped) return;
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / ms);
      step(d3.easeCubicInOut(p));
      if (p < 1) raf = requestAnimationFrame(f); else if (done) done();
    }
    raf = requestAnimationFrame(f);
    return { stop: function () { stopped = true; cancelAnimationFrame(raf); } };
  }

  function swatch(st, w, h) {
    var s = S('svg', { viewBox: '0 0 44 18', 'aria-hidden': 'true', focusable: 'false', width: w || null, height: h || null });
    S('line', { x1: 1, y1: 9, x2: 43, y2: 9, stroke: st.color, 'stroke-width': 3.5, 'stroke-dasharray': st.dash }, s);
    S('circle', { cx: 22, cy: 9, r: 5, fill: '#fff', stroke: st.color, 'stroke-width': 3 }, s);
    return s;
  }

  function init(el, d3, lang) {
    var t = T[lang], money = fmtMoney(lang);
    var series = readData(el);
    var maxX = d3.max(series, function (s) { return s.payoff; });
    var app = el.querySelector('.fcac-chart__app');
    var plot = el.querySelector('.fcac-chart__plot');
    var board = el.querySelector('.fcac-chart__board');
    var live = el.querySelector('[data-fcac-live]');
    var playBtn = el.querySelector('.fcac-chart__play');
    var scrub = el.querySelector('.fcac-chart__scrub');
    app.hidden = false;
    scrub.max = maxX;
    scrub.setAttribute('aria-valuetext', t.month + ' 0');

    // State drawn by render(): reveal (0..1), pop (0..1), y maximum, line opacity, cursor month.
    var st = { reveal: 0, pop: 0, yMax: d3.max(series, function (s) { return s.values[0].y; }), cursor: 0, showCross: false };
    series.forEach(function (s) { s.op = 1; });

    // Scoreboard: month, one card per line, and the gap between the first two lines.
    board.innerHTML = '';
    function card(cls, key) {
      var c = document.createElement('div');
      c.className = 'fcac-chart__card ' + cls;
      c.innerHTML = '<p class="fcac-chart__card-k"></p><p class="fcac-chart__card-v"></p>';
      if (key instanceof Node) c.firstChild.appendChild(key);
      board.appendChild(c);
      return c;
    }
    var cMonth = card('fcac-chart__card--month');
    cMonth.firstChild.textContent = t.month;
    series.forEach(function (s) {
      var sty = STYLES[s.i % STYLES.length];
      s.card = card('', swatch(sty, 28, 12));
      s.card.firstChild.appendChild(document.createTextNode(s.short));
      s.card.lastChild.style.color = sty.ink;
    });
    var cGap = series.length > 1 ? card('fcac-chart__card--gap') : null;
    if (cGap) cGap.firstChild.textContent = t.gap;
    function updateBoard() {
      var m = st.cursor;
      cMonth.lastChild.textContent = m;
      series.forEach(function (s) {
        var v = at(s, m);
        s.card.lastChild.textContent = v <= 0 && m > 0 ? t.paid + ' ✓' : money.format(v);
        s.card.style.opacity = s.on ? 1 : 0.45;
      });
      if (cGap) cGap.lastChild.textContent = money.format(Math.abs(at(series[0], m) - at(series[1], m)));
    }

    // Toggle buttons double as the legend.
    var box = el.querySelector('.fcac-chart__toggles');
    box.innerHTML = '';
    series.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'fcac-chart__toggle';
      b.setAttribute('aria-pressed', 'true');
      b.appendChild(swatch(STYLES[s.i % STYLES.length]));
      b.appendChild(document.createTextNode(s.name));
      b.addEventListener('click', function () {
        if (s.on && series.filter(function (o) { return o.on; }).length === 1) { live.textContent = t.keep; return; }
        s.on = !s.on;
        b.setAttribute('aria-pressed', String(s.on));
        live.textContent = s.on ? t.shown(s.name) : t.hidden(s.name);
        // Smoothly fade the line and rescale the y axis.
        var from = st.yMax, to = d3.max(series.filter(function (o) { return o.on; }), function (o) { return o.values[0].y; });
        var op0 = s.op, op1 = s.on ? 1 : 0, yi = d3.interpolate(from, to);
        tween(d3, 650, function (p) { st.yMax = yi(p); s.op = op0 + (op1 - op0) * p; render(); }, function () { updateBoard(); });
        updateBoard();
      });
      box.appendChild(b);
    });

    // Persistent SVG (keeps keyboard focus); its content is redrawn from the state.
    var svg = S('svg', { role: 'group', tabindex: 0, 'aria-label': t.label }, null);
    plot.insertBefore(svg, plot.firstChild);
    var tip = document.createElement('div');
    tip.className = 'fcac-chart__tip';
    tip.hidden = true;
    tip.setAttribute('aria-hidden', 'true');
    plot.appendChild(tip);
    var geo = null, cid = 'fcac-clip-' + Math.random().toString(36).slice(2, 8);

    function render() {
      var em = parseFloat(getComputedStyle(svg).fontSize) || 16;
      var W = Math.max(300, plot.clientWidth - em), narrow = W < 560;
      var H = Math.round(Math.max(16 * em, Math.min(26 * em, W * 0.52)));
      var m = { top: em * 1.4, right: em * (narrow ? 1 : 1.6), bottom: em * 3.4, left: em * (narrow ? 4.4 : 5.2) };
      var iw = W - m.left - m.right, ih = H - m.top - m.bottom;
      var x = d3.scaleLinear().domain([0, maxX]).range([0, iw]);
      var y = d3.scaleLinear().domain([0, st.yMax]).nice().range([ih, 0]);
      geo = { W: W, m: m, x: x, y: y, iw: iw, ih: ih };
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var defs = S('defs', {}, svg);
      var cp = S('clipPath', { id: cid }, defs);
      S('rect', { x: -10, y: -em * 2, width: iw * st.reveal + 10, height: ih + em * 2 + 4 }, cp);
      var g = S('g', { transform: 'translate(' + m.left + ',' + m.top + ')' }, svg);
      axes(g, x, y, iw, ih, money, narrow ? 12 : 6, { grid: '#e3e9f1', axis: '#757575', ink: '#333', xTitle: t.months });

      var vis = series.filter(function (s) { return s.op > 0.01; });
      var clipped = S('g', { 'clip-path': 'url(#' + cid + ')', 'aria-hidden': 'true' }, g);
      // Shaded gap between the first two lines.
      if (series.length > 1 && series[0].on && series[1].on) {
        var months = d3.range(0, maxX + 1);
        var area = d3.area().x(function (mm) { return x(mm); }).y0(function (mm) { return y(at(series[1], mm)); }).y1(function (mm) { return y(at(series[0], mm)); });
        S('path', { d: area(months), fill: '#fde3d1', opacity: (0.9 * st.pop * Math.min(series[0].op, series[1].op)).toFixed(3) }, clipped);
        if (st.pop > 0.5 && !narrow) {
          var mx = Math.round(series[1].payoff + (maxX - series[1].payoff) * 0.35);
          var lbl = S('text', { x: x(mx), y: y(at(series[0], mx)) + (ih - y(at(series[0], mx))) * 0.62, 'text-anchor': 'middle', fill: '#a24508', 'font-weight': 700, opacity: ((st.pop - 0.5) * 2).toFixed(2) }, clipped);
          lbl.textContent = t.area;
        }
      }
      var line = d3.line().x(function (p) { return x(p.x); }).y(function (p) { return y(p.y); }).curve(d3.curveMonotoneX);
      vis.forEach(function (s) {
        var sty = STYLES[s.i % STYLES.length];
        S('path', { d: line(s.values), fill: 'none', stroke: sty.color, 'stroke-width': 3.5, 'stroke-dasharray': sty.dash, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: s.op.toFixed(3) }, clipped);
      });
      // Payoff badges pop in once the lines reach them.
      vis.forEach(function (s, k) {
        var sty = STYLES[s.i % STYLES.length];
        var px = x(s.payoff);
        if (iw * st.reveal < px - 2) return;
        var sc = Math.min(1, st.pop * 1.15);
        var bg = S('g', { transform: 'translate(' + px + ',' + ih + ') scale(' + sc.toFixed(3) + ')', opacity: s.op.toFixed(3), 'aria-hidden': 'true' }, g);
        S('circle', { r: 7, fill: sty.color, stroke: '#fff', 'stroke-width': 2.5 }, bg);
        var ly = -em * (2.2 + k * 2.1);
        S('line', { x1: 0, x2: 0, y1: -8, y2: ly + em * 0.7, stroke: sty.color, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, bg);
        var txt = t.paidAt(s.payoff);
        var tw = txt.length * em * 0.52 + em;
        var anchorRight = px + tw / 2 > iw;
        var rx = anchorRight ? -tw + em * 0.6 : -tw / 2;
        S('rect', { x: rx, y: ly - em * 0.85, width: tw, height: em * 1.55, rx: 4, fill: '#fff', stroke: sty.color, 'stroke-width': 2 }, bg);
        var tt = S('text', { x: rx + tw / 2, y: ly + em * 0.05, 'text-anchor': 'middle', fill: sty.ink, 'font-weight': 700 }, bg);
        tt.textContent = txt;
      });
      // Crosshair.
      if (st.showCross) {
        var cx = x(st.cursor);
        var cr = S('g', { 'aria-hidden': 'true' }, g);
        S('line', { x1: cx, x2: cx, y1: 0, y2: ih, stroke: '#333', 'stroke-width': 1.2 }, cr);
        series.filter(function (s) { return s.on; }).forEach(function (s) {
          var sty = STYLES[s.i % STYLES.length];
          S('circle', { cx: cx, cy: y(at(s, st.cursor)), r: 7, fill: '#fff', stroke: sty.color, 'stroke-width': 3.5 }, cr);
        });
        var ml = String(st.cursor), mw = ml.length * em * 0.62 + em * 0.9;
        S('rect', { x: cx - mw / 2, y: ih + 4, width: mw, height: em * 1.45, rx: 3, fill: '#333' }, cr);
        var mt = S('text', { x: cx, y: ih + 4 + em * 1.02, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700 }, cr);
        mt.textContent = ml;
      }
      placeTip();
    }

    function placeTip() {
      if (!st.showCross || !geo) { tip.hidden = true; return; }
      var on = series.filter(function (s) { return s.on; });
      tip.innerHTML = '<p><strong></strong></p>' + on.map(function () { return '<p><span></span> <strong></strong></p>'; }).join('');
      tip.firstChild.firstChild.textContent = t.month + ' ' + st.cursor;
      var ps = tip.querySelectorAll('p');
      on.forEach(function (s, k) {
        ps[k + 1].firstChild.textContent = s.short + ':';
        ps[k + 1].lastChild.textContent = money.format(at(s, st.cursor));
        ps[k + 1].lastChild.style.color = STYLES[s.i % STYLES.length].ink;
      });
      tip.hidden = false;
      var scale = svg.getBoundingClientRect().width / geo.W;
      var base = svg.offsetLeft + (geo.m.left + geo.x(st.cursor)) * scale;
      var left = base + 14;
      if (left + tip.offsetWidth > plot.clientWidth - 4) left = base - tip.offsetWidth - 14;
      tip.style.transform = 'translate(' + Math.max(4, left) + 'px,' + (svg.offsetTop + geo.m.top * scale) + 'px)';
    }

    function setCursor(mo, speak) {
      st.cursor = Math.max(0, Math.min(maxX, Math.round(mo)));
      st.showCross = true;
      scrub.value = st.cursor;
      scrub.setAttribute('aria-valuetext', t.month + ' ' + st.cursor);
      updateBoard();
      render();
      if (speak) live.textContent = t.point(st.cursor, series.filter(function (s) { return s.on; }).map(function (s) { return s.short + ', ' + money.format(at(s, st.cursor)); }));
    }

    svg.addEventListener('pointermove', function (e) {
      if (!geo || playing) return;
      var r = svg.getBoundingClientRect();
      var px = (e.clientX - r.left) * (geo.W / r.width) - geo.m.left;
      if (px < -10 || px > geo.iw + 10) return;
      setCursor(geo.x.invert(px), false);
    });
    svg.addEventListener('pointerleave', function () { if (!playing && document.activeElement !== svg) { st.showCross = false; render(); } });
    svg.addEventListener('keydown', function (e) {
      var k = e.key, n = st.cursor;
      if (k === 'ArrowRight' || k === 'ArrowUp') n++; else if (k === 'ArrowLeft' || k === 'ArrowDown') n--;
      else if (k === 'PageUp') n += 6; else if (k === 'PageDown') n -= 6;
      else if (k === 'Home') n = 0; else if (k === 'End') n = maxX;
      else if (k === 'Escape') { st.showCross = false; render(); return; } else return;
      e.preventDefault(); stopPlay(); setCursor(n, true);
    });
    svg.addEventListener('focus', function () { setCursor(st.cursor, true); });
    svg.addEventListener('blur', function () { if (!playing) { st.showCross = false; render(); } });
    scrub.addEventListener('input', function () { stopPlay(); setCursor(+scrub.value, false); });
    scrub.addEventListener('change', function () { setCursor(+scrub.value, true); });

    // Play: the cursor walks through the months; the scoreboard counts down with it.
    var playing = null;
    function label(icon, text) {
      playBtn.querySelector('.fas').className = 'fas ' + icon;
      playBtn.querySelector('.fcac-chart__play-txt').textContent = text;
    }
    function stopPlay(end) {
      if (!playing) return;
      playing.stop(); playing = null;
      playBtn.setAttribute('aria-pressed', 'false');
      label(end ? 'fa-redo' : 'fa-play', end ? t.again : t.play);
    }
    playBtn.addEventListener('click', function () {
      if (playing) { stopPlay(); setCursor(st.cursor, true); return; }
      var start = st.cursor >= maxX ? 0 : st.cursor;
      playBtn.setAttribute('aria-pressed', 'true');
      label('fa-pause', t.pause);
      var ms = (maxX - start) * 110;
      if (reduced()) { setCursor(maxX, true); playBtn.setAttribute('aria-pressed', 'false'); label('fa-redo', t.again); return; }
      var t0 = null, raf = 0;
      function f(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / ms);
        setCursor(start + (maxX - start) * p, false);
        if (p < 1) raf = requestAnimationFrame(f);
        else { playing = null; stopPlay(); playBtn.setAttribute('aria-pressed', 'false'); label('fa-redo', t.again); setCursor(maxX, true); }
      }
      playing = { stop: function () { cancelAnimationFrame(raf); } };
      raf = requestAnimationFrame(f);
    });

    // First draw: lines draw in from left to right when the chart scrolls into view, then the gap and badges pop.
    updateBoard();
    render();
    function intro() {
      tween(d3, 1800, function (p) { st.reveal = p; render(); }, function () {
        tween(d3, 600, function (p) { st.pop = p; render(); });
      });
    }
    if ('IntersectionObserver' in window && !reduced()) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); intro(); } }, { threshold: 0.3 });
      io.observe(plot);
    } else { st.reveal = 1; st.pop = 1; render(); }

    var lastW = plot.clientWidth;
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (plot.clientWidth !== lastW) { lastW = plot.clientWidth; render(); } }).observe(plot);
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
