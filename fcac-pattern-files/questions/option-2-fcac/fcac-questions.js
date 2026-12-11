/*!
 * One question at a time, and myth or fact cards (Interactive questions) – Canada.ca AEM script (MASTER SOURCE)
 * Edit this file, then regenerate inject-snippet.html. Do not edit the snippet by hand.
 * Adds one <style> (id-guarded), then enhances every matching block already in the page.
 * Language comes from the nearest [lang]; sizes are in em (Canada.ca body text = 20px).
 * File: fcac-questions.js
 */
(function () {
  'use strict';

  var CONFIG = {
    name: 'FCAC interactive questions',
    selector: '[data-fcac="questions"], [data-fcac="mythfact"]',
    cssId: 'fcac-questions-css',
    libSrc: '', libGlobal: '', libIntegrity: '',
    waitMs: 15000
  };

  // Two blocks share this script:
  //  - [data-fcac="questions"]: a nested list of answers and links becomes one question at a time,
  //    with large answer buttons, a trail of what people chose and a result card.
  //  - [data-fcac="mythfact"]: each <details> becomes a card with Myth and Fact buttons and feedback.
  // Without the script, both stay a normal list of links and normal GCWeb expand/collapse.
  // Colours: FCAC blue #2464af (white text 5.97:1), green #63b247 and orange #f37021 with black icons only.
  var CSS = [
    '.fcac-q, .fcac-mf { margin: 1.5em 0 2em; }',
    '.fcac-q p, .fcac-mf p { max-width: none; }',
    '.fcac-q__panel { padding: 1.1em 1.1em 1.25em; background: #fff; border: 1px solid #cbd9ea; border-radius: .75em; box-shadow: 0 .2em .8em rgba(29,79,138,.08); }',
    '@media (min-width: 768px) { .fcac-q__panel { padding: 1.4em 1.6em 1.5em; } }',
    '.fcac-q__trail { list-style: none; margin: 0 0 1.1em; padding: .65em .9em .35em; background: #f7f9fc; border-radius: .5em; }',
    '.fcac-q__trail li { display: flex; flex-wrap: wrap; align-items: baseline; gap: .2em .6em; margin: 0 0 .35em; font-size: .85em; color: #555; }',
    '.fcac-q__trail .fas { color: #2464af; }',
    '.fcac-q__trail strong { color: #333; }',
    '.fcac-q__trail button { padding: 0; border: 0; background: none; color: #284162; text-decoration: underline; font-size: 1em; }',
    '.fcac-q__trail button:hover, .fcac-q__trail button:focus { color: #0535d2; }',
    '.fcac-q__step-label { display: flex; align-items: center; gap: .45em; margin: 0 0 .3em; font-size: .8em; font-weight: 700; color: #1d4f8a; }',
    '.fcac-q__ask { margin: 0 0 .9em; font-family: Lato, sans-serif; font-size: 1.2em; font-weight: 700; line-height: 1.35; color: #333; }',
    '.fcac-q__ask:focus { outline: none; }',
    '.fcac-q__opts { display: grid; grid-template-columns: 1fr; gap: .65em; }',
    '@media (min-width: 768px) { .fcac-q__opts { grid-template-columns: repeat(auto-fit, minmax(14em, 1fr)); } }',
    '.fcac-q__opt { display: flex; align-items: center; gap: .8em; width: 100%; min-height: 3.6em; padding: .7em .9em; text-align: left; background: #fff; color: #333; border: 2px solid #cbd9ea; border-radius: .6em; font-size: 1em; line-height: 1.3; cursor: pointer; transition: border-color .15s, background-color .15s, transform .15s; }',
    '.fcac-q__opt:hover { border-color: #2464af; background: #f7f9fc; }',
    '.fcac-q__opt:focus { outline: 3px solid #0535d2; outline-offset: 2px; border-color: #2464af; }',
    '.fcac-q__opt:active { transform: scale(.98); }',
    '.fcac-q__opt-icon { flex: none; display: flex; align-items: center; justify-content: center; width: 2.2em; height: 2.2em; border-radius: 50%; background: #eef3f9; color: #2464af; transition: background-color .15s, color .15s; }',
    '.fcac-q__opt:hover .fcac-q__opt-icon, .fcac-q__opt:focus .fcac-q__opt-icon { background: #2464af; color: #fff; }',
    '.fcac-q__opt-text { flex: 1 1 auto; font-weight: 700; }',
    '.fcac-q__opt-go { flex: none; color: #2464af; transition: transform .15s; }',
    '.fcac-q__opt:hover .fcac-q__opt-go { transform: translateX(.25em); }',
    '.fcac-q__step { animation: fcacQIn .35s ease-out both; }',
    '@keyframes fcacQIn { from { opacity: 0; transform: translateY(.6em); } to { opacity: 1; transform: none; } }',
    '.fcac-q__result { overflow: hidden; border: 2px solid #2464af; border-radius: .6em; animation: fcacQIn .4s ease-out both; }',
    '.fcac-q__result-head { display: flex; align-items: center; gap: .55em; margin: 0; padding: .55em 1em; background: #2464af; color: #fff; font-size: .85em; font-weight: 700; }',
    '.fcac-q__result-body { display: flex; gap: 1em; padding: 1em 1.1em .2em; }',
    '.fcac-q__result-icon { flex: none; display: flex; align-items: center; justify-content: center; width: 2.6em; height: 2.6em; border-radius: 50%; background: #63b247; color: #000; font-size: 1.05em; }',
    '@media (max-width: 479px) { .fcac-q__result-icon { display: none; } }',
    '.fcac-q__result-body h3 { margin-top: .1em; font-size: 1.15em; }',
    '.fcac-q__result-body h3:focus { outline: none; }',
    '.fcac-q__actions { display: flex; flex-wrap: wrap; align-items: center; gap: .5em 1.25em; margin-top: 1em; }',
    '.fcac-q__actions .btn-link { padding-left: 0; padding-right: 0; }',
    '.fcac-q__others { margin-top: 1.25em; }',
    '.fcac-q__others-title { font-size: 1em; font-weight: 700; color: #555; margin: 0 0 .5em; }',
    '.fcac-js .fcac-q__answer { margin-bottom: 1em; }',
    '.fcac-js .fcac-q__others .fcac-q__answer { padding: .8em 1em .1em; background: #f7f9fc; border: 1px solid #e1e8f0; border-radius: .5em; }',
    '.fcac-js .fcac-q__others .fcac-q__answer h3 { margin-top: 0; font-size: 1em; }',
    /* Myth or fact */
    '.fcac-mf__list { display: grid; gap: .9em; margin: 0; padding: 0; list-style: none; counter-reset: fcacmf; }',
    '.fcac-mf__card { padding: 1em 1.1em; background: #fff; border: 1px solid #cbd9ea; border-radius: .75em; transition: background-color .3s, border-color .3s; }',
    '@media (min-width: 768px) { .fcac-mf__card { padding: 1.15em 1.4em; } }',
    '.fcac-mf__top { display: flex; gap: .8em; align-items: flex-start; }',
    '.fcac-mf__num { flex: none; display: flex; align-items: center; justify-content: center; width: 1.9em; height: 1.9em; border-radius: 50%; background: #2464af; color: #fff; font-family: Lato, sans-serif; font-weight: 700; font-size: .9em; }',
    '.fcac-mf__stmt { margin: .1em 0 0; font-family: Lato, sans-serif; font-weight: 700; font-size: 1.05em; line-height: 1.4; }',
    '.fcac-mf__btns { display: flex; flex-wrap: wrap; gap: .6em; margin: .9em 0 0 2.5em; }',
    '@media (max-width: 479px) { .fcac-mf__btns { margin-left: 0; } }',
    '.fcac-mf__btn { display: inline-flex; align-items: center; gap: .5em; min-width: 7em; justify-content: center; padding: .5em 1.1em; background: #fff; color: #1d4f8a; border: 2px solid #2464af; border-radius: .5em; font-size: .95em; font-weight: 700; cursor: pointer; transition: background-color .15s, color .15s; }',
    '.fcac-mf__btn:hover { background: #2464af; color: #fff; }',
    '.fcac-mf__btn:focus { outline: 3px solid #0535d2; outline-offset: 2px; }',
    '.fcac-mf__fb { margin: .9em 0 0 2.5em; perspective: 40em; }',
    '@media (max-width: 479px) { .fcac-mf__fb { margin-left: 0; } }',
    '.fcac-mf__fb-in { animation: fcacMfFlip .5s cubic-bezier(.2,.8,.3,1.2) both; transform-origin: 50% 0; }',
    '@keyframes fcacMfFlip { from { opacity: 0; transform: rotateX(-75deg); } to { opacity: 1; transform: none; } }',
    '.fcac-mf__verdict { display: flex; align-items: center; gap: .65em; margin: 0 0 .5em; }',
    '.fcac-mf__badge { flex: none; display: flex; align-items: center; justify-content: center; width: 2.1em; height: 2.1em; border-radius: 50%; color: #000; font-size: 1em; animation: fcacMfPop .45s .25s cubic-bezier(.3,1.6,.5,1) both; }',
    '@keyframes fcacMfPop { from { transform: scale(0); } to { transform: scale(1); } }',
    '.fcac-mf__card.is-myth .fcac-mf__badge { background: #f37021; }',
    '.fcac-mf__card.is-fact .fcac-mf__badge { background: #63b247; }',
    '.fcac-mf__word { font-family: Lato, sans-serif; font-weight: 700; font-size: 1.25em; line-height: 1.2; }',
    '.fcac-mf__you { display: block; font-size: .8em; color: #555; font-weight: 400; font-family: inherit; }',
    '.fcac-mf__card.is-myth { background: #fef3ec; border-color: #f5c4a1; }',
    '.fcac-mf__card.is-fact { background: #f0f7ec; border-color: #a6d293; }',
    '.fcac-mf__why p:last-child { margin-bottom: 0; }',
    '.fcac-mf__score { display: flex; flex-wrap: wrap; align-items: center; gap: .6em 1em; margin-top: 1em; padding: .9em 1.1em; background: #eef3f9; border: 1px solid #cbd9ea; border-radius: .75em; animation: fcacQIn .4s ease-out both; }',
    '.fcac-mf__score-icon { flex: none; display: flex; align-items: center; justify-content: center; width: 2.3em; height: 2.3em; border-radius: 50%; background: #2464af; color: #fff; }',
    '.fcac-mf__score p { flex: 1 1 12em; margin: 0; font-weight: 700; }',
    '@media (prefers-reduced-motion: reduce) { .fcac-q *, .fcac-mf * { animation: none !important; transition: none !important; } }',
    '@media print { .fcac-q__panel, .fcac-mf__btns, .fcac-mf__score { display: none !important; } .fcac-js .fcac-q__answers, .fcac-mf__fb { display: block !important; } }'
  ].join('\n');

  var T = {
    en: {
      q: function (n) { return 'Question ' + n; },
      change: 'Change', you: 'You answered:',
      head: 'Here\u2019s where to start', again: 'Start over',
      others: 'See the other answers', hideOthers: 'Hide the other answers', othersTitle: 'Other answers',
      myth: 'Myth', fact: 'Fact', itsMyth: 'It\u2019s a myth.', itsFact: 'It\u2019s a fact.',
      right: 'You\u2019re right.', notQuite: 'Not quite: you answered ',
      score: function (n, t) { return 'You got ' + n + ' out of ' + t + ' right.' + (n === t ? ' Well done!' : ' Read the explanations to learn more.'); },
      retry: 'Try again', choose: 'Your answer'
    },
    fr: {
      q: function (n) { return 'Question ' + n; },
      change: 'Modifier', you: 'Votre r\u00e9ponse\u00a0:',
      head: 'Voici par o\u00f9 commencer', again: 'Recommencer',
      others: 'Voir les autres r\u00e9ponses', hideOthers: 'Masquer les autres r\u00e9ponses', othersTitle: 'Autres r\u00e9ponses',
      myth: 'Mythe', fact: 'Fait', itsMyth: 'C\u2019est un mythe.', itsFact: 'C\u2019est un fait.',
      right: 'C\u2019est exact.', notQuite: 'Pas tout \u00e0 fait\u00a0: vous avez r\u00e9pondu ',
      score: function (n, t) { return 'Vous avez ' + n + ' bonne' + (n > 1 ? 's' : '') + ' r\u00e9ponse' + (n > 1 ? 's' : '') + ' sur ' + t + '.' + (n === t ? ' Bravo!' : ' Lisez les explications pour en savoir plus.'); },
      retry: 'R\u00e9essayer', choose: 'Votre r\u00e9ponse'
    }
  };

  var uid = 0;
  function mk(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function icon(name, extra) { return '<span class="fas ' + esc(name) + (extra ? ' ' + extra : '') + '" aria-hidden="true"></span>'; }

  // ---------- Guided questions ----------
  // Reads the field flow nesting: <p>question</p><ul><li>answer <div data-fcac-sub>...</div></li> or <li data-fcac-result=".result-class">answer</li></ul>.
  function parse(box) {
    var ask = box.querySelector(':scope > p'), ul = box.querySelector(':scope > ul');
    return {
      q: ask ? ask.textContent.trim() : '',
      opts: Array.prototype.map.call(ul ? ul.children : [], function (li) {
        var a = li.querySelector(':scope > a'), sub = li.querySelector(':scope > [data-fcac-sub]');
        var label = a ? a.textContent : Array.prototype.filter.call(li.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join(' ');
        return { label: label.replace(/\s+/g, ' ').trim(), icon: li.getAttribute('data-fcac-icon') || 'fa-chevron-circle-right',
                 target: li.getAttribute('data-fcac-result') || (a ? a.getAttribute('href') : '') || '', sub: sub ? parse(sub) : null };
      })
    };
  }

  function initQuestions(el, t) {
    var flow = el.querySelector('[data-fcac-flow]'), answers = el.querySelector('[data-fcac-answers]');
    if (!flow || !answers) return;
    var tree = parse(flow), path = [];
    var panel = mk('div', 'fcac-q__panel');
    var othersWrap = mk('div', 'fcac-q__others');
    flow.hidden = true; answers.hidden = true;
    flow.parentNode.insertBefore(panel, flow);
    answers.parentNode.insertBefore(othersWrap, answers);
    othersWrap.appendChild(mk('h3', 'fcac-q__others-title', esc(t.othersTitle)));
    othersWrap.appendChild(answers);
    othersWrap.hidden = true;
    var all = Array.prototype.slice.call(answers.querySelectorAll('.fcac-q__answer'));

    // Put every answer back in the list, in the authored order.
    function restore() { all.forEach(function (s) { answers.appendChild(s); }); }

    function render(focus) {
      restore();
      othersWrap.hidden = true;
      panel.innerHTML = '';
      var node = tree;
      if (path.length) {
        var trail = mk('ol', 'fcac-q__trail');
        path.forEach(function (i, depth) {
          var o = node.opts[i];
          var li = mk('li', '', icon('fa-check-circle') + ' <span>' + esc(node.q) + '</span> <span><span class="wb-inv">' + esc(t.you) + ' </span><strong>' + esc(o.label) + '</strong></span> ');
          var b = mk('button', '', esc(t.change) + '<span class="wb-inv"> ' + esc(t.you) + ' ' + esc(o.label) + '</span>');
          b.type = 'button';
          b.addEventListener('click', function () { path = path.slice(0, depth); render(true); });
          li.appendChild(b); trail.appendChild(li);
          node = o.sub || o;
        });
        panel.appendChild(trail);
      }
      if (node.opts) {               // a question
        var step = mk('div', 'fcac-q__step'), id = 'fcac-q-ask-' + (++uid);
        step.appendChild(mk('p', 'fcac-q__step-label', icon('fa-question-circle') + ' ' + esc(t.q(path.length + 1))));
        var ask = mk('p', 'fcac-q__ask', esc(node.q)); ask.id = id; ask.tabIndex = -1;
        step.appendChild(ask);
        var grp = mk('div', 'fcac-q__opts'); grp.setAttribute('role', 'group'); grp.setAttribute('aria-labelledby', id);
        node.opts.forEach(function (o, i) {
          var b = mk('button', 'fcac-q__opt', '<span class="fcac-q__opt-icon">' + icon(o.icon) + '</span><span class="fcac-q__opt-text">' + esc(o.label) + '</span>' + icon('fa-chevron-right', 'fcac-q__opt-go'));
          b.type = 'button';
          b.addEventListener('click', function () { path.push(i); render(true); });
          grp.appendChild(b);
        });
        step.appendChild(grp); panel.appendChild(step);
        if (focus) ask.focus();
      } else {                       // a result
        var sec = null; try { sec = node.target ? el.querySelector(node.target) : null; } catch (e) {}
        var res = mk('div', 'fcac-q__result');
        res.appendChild(mk('p', 'fcac-q__result-head', icon('fa-map-signs') + ' ' + esc(t.head)));
        var body = mk('div', 'fcac-q__result-body');
        body.appendChild(mk('span', 'fcac-q__result-icon', icon((sec && sec.getAttribute('data-fcac-icon')) || 'fa-lightbulb')));
        var inner = mk('div', '');
        if (sec) inner.appendChild(sec);
        body.appendChild(inner); res.appendChild(body); panel.appendChild(res);
        var acts = mk('div', 'fcac-q__actions');
        var again = mk('button', 'btn btn-default', icon('fa-redo') + ' ' + esc(t.again)); again.type = 'button';
        again.addEventListener('click', function () { path = []; render(true); });
        var more = mk('button', 'btn btn-link', icon('fa-list-ul') + ' <span>' + esc(t.others) + '</span>'); more.type = 'button';
        more.setAttribute('aria-expanded', 'false');
        more.addEventListener('click', function () {
          var open = othersWrap.hidden;
          othersWrap.hidden = !open; answers.hidden = !open;
          more.setAttribute('aria-expanded', String(open));
          more.querySelector('span:last-child').textContent = open ? t.hideOthers : t.others;
        });
        acts.appendChild(again); acts.appendChild(more); inner.appendChild(acts);
        var h = sec && sec.querySelector('h2, h3, h4');
        if (focus && h) { h.tabIndex = -1; h.focus(); }
      }
    }
    render(false);
  }

  // ---------- Myth or fact ----------
  function initMythFact(el, t) {
    var items = Array.prototype.slice.call(el.querySelectorAll('details[data-fcac-answer]'));
    if (!items.length) return;
    var list = mk('ol', 'fcac-mf__list'); list.setAttribute('role', 'list');
    items[0].parentNode.insertBefore(list, items[0]);
    var live = mk('p', 'wb-inv'); live.setAttribute('aria-live', 'polite'); el.appendChild(live);
    var score = mk('div', 'fcac-mf__score'); score.hidden = true; el.appendChild(score);
    var cards = [];

    items.forEach(function (d, i) {
      var ans = d.getAttribute('data-fcac-answer') === 'fact' ? 'fact' : 'myth';
      var sum = d.querySelector('summary');
      var why = mk('div', 'fcac-mf__why');
      Array.prototype.slice.call(d.childNodes).forEach(function (n) { if (n !== sum) why.appendChild(n); });
      var v = why.querySelector('[data-fcac-verdict]'); if (v) v.parentNode.removeChild(v);
      var card = mk('li', 'fcac-mf__card');
      var top = mk('div', 'fcac-mf__top', '<span class="fcac-mf__num" aria-hidden="true">' + (i + 1) + '</span>');
      var stmt = mk('p', 'fcac-mf__stmt', sum.innerHTML); stmt.id = 'fcac-mf-' + (++uid);
      top.appendChild(stmt); card.appendChild(top);
      var btns = mk('div', 'fcac-mf__btns'); btns.setAttribute('role', 'group');
      btns.setAttribute('aria-label', t.choose + ' (' + (i + 1) + ')');
      var fb = mk('div', 'fcac-mf__fb'); fb.hidden = true; fb.tabIndex = -1;
      ['myth', 'fact'].forEach(function (k) {
        var b = mk('button', 'fcac-mf__btn', icon(k === 'myth' ? 'fa-times' : 'fa-check') + ' ' + esc(t[k]));
        b.type = 'button';
        b.setAttribute('aria-describedby', stmt.id);
        b.addEventListener('click', function () { answer(k); });
        btns.appendChild(b);
      });
      card.appendChild(btns); card.appendChild(fb);
      list.appendChild(card);
      d.parentNode.removeChild(d);
      var c = { card: card, btns: btns, fb: fb, why: why, ans: ans, got: null };
      cards.push(c);

      function answer(k) {
        c.got = k;
        var ok = k === ans;
        card.classList.add(ans === 'myth' ? 'is-myth' : 'is-fact');
        btns.hidden = true;
        var inner = mk('div', 'fcac-mf__fb-in');
        inner.appendChild(mk('p', 'fcac-mf__verdict',
          '<span class="fcac-mf__badge">' + icon(ans === 'myth' ? 'fa-times' : 'fa-check') + '</span>' +
          '<span class="fcac-mf__word">' + esc(ans === 'myth' ? t.itsMyth : t.itsFact) +
          '<span class="fcac-mf__you">' + esc(ok ? t.right : t.notQuite + t[k].toLowerCase() + '.') + '</span></span>'));
        inner.appendChild(why);
        fb.innerHTML = ''; fb.appendChild(inner); fb.hidden = false;
        fb.focus();
        checkDone();
      }
    });

    function checkDone() {
      var n = 0, all = true;
      cards.forEach(function (c) { if (!c.got) all = false; else if (c.got === c.ans) n++; });
      if (!all) return;
      score.innerHTML = '<span class="fcac-mf__score-icon">' + icon('fa-flag-checkered') + '</span><p>' + esc(t.score(n, cards.length)) + '</p>';
      var r = mk('button', 'btn btn-default', icon('fa-redo') + ' ' + esc(t.retry)); r.type = 'button';
      r.addEventListener('click', function () {
        cards.forEach(function (c) { c.got = null; c.card.classList.remove('is-myth', 'is-fact'); c.fb.hidden = true; c.btns.hidden = false; });
        score.hidden = true; live.textContent = '';
        cards[0].btns.querySelector('button').focus();
      });
      score.appendChild(r); score.hidden = false;
      setTimeout(function () { live.textContent = t.score(n, cards.length); }, 600);
    }
  }

  function init(el, lib, lang) {
    var t = T[lang];
    if (el.getAttribute('data-fcac') === 'mythfact') initMythFact(el, t);
    else initQuestions(el, t);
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
