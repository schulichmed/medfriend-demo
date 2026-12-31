/* Daily Dx: name the diagnosis from as few clues as you can.

   The puzzles are courses/dailydx.json; tools/build.py writes them to cases.js with the
   course list, the start date and the time zone from hub.config.json. Everyone gets the same
   puzzle on the same day. A guess is free text checked against the answer and its accepted
   names, and the box suggests names once two letters are typed. A wrong guess, or "Next clue",
   opens the next clue: six clues, and a last guess after the sixth. Days, streak and solves
   stay in this browser (localStorage "dailydx.v1"). */
(function () {
  "use strict";
  var D = window.DAILYDX;
  var app = document.getElementById("dx-app");
  if (!D || !app) return;
  var P = D.puzzles, KEY = "dailydx.v1", LAUNCH = Date.parse(D.start + "T00:00:00Z");
  // Practice picks a course, then (optionally) one of its blocks
  var COURSES = [["all", "All courses"]].concat(D.courses.map(function (c) { return [c.slug, c.short]; })), BLOCKS = {};
  D.courses.forEach(function (c) { BLOCKS[c.slug] = c.blocks; });
  var BNAME = {};
  Object.keys(BLOCKS).forEach(function (c) { BLOCKS[c].forEach(function (b) { BNAME[b[0]] = b[1]; }); });
  // only offer what has puzzles
  Object.keys(BLOCKS).forEach(function (c) {
    BLOCKS[c] = BLOCKS[c].filter(function (b) { return P.some(function (p) { return p.block === b[0]; }); });
  });
  COURSES = COURSES.filter(function (c) { return c[0] === "all" || BLOCKS[c[0]].length; });

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var S = load(); S.days = S.days || {}; S.practice = S.practice || {};

  function today() {
    // the date where the class is, so the puzzle turns over at its midnight
    var p = {};
    try {
      new Intl.DateTimeFormat("en-CA", { timeZone: D.timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    } catch (e) { var d = new Date(); p = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; }
    var key = p.year + "-" + String(p.month).padStart(2, "0") + "-" + String(p.day).padStart(2, "0");
    var n = Math.round((Date.UTC(+p.year, +p.month - 1, +p.day) - LAUNCH) / 864e5);
    return { key: key, n: Math.max(0, n) };
  }
  var T = today();
  var daily = P[T.n % P.length];

  function norm(s) {
    // accents off first, so "guillain barre" matches Guillain-Barré
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['\u2019]s\b/g, "s").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function isRight(pz, g) {
    var n = norm(g); if (!n) return false;
    if (norm(pz.answer) === n) return true;
    return (pz.accept || []).some(function (a) { return norm(a) === n; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // every name the box may suggest: the answers and each block's other diagnoses
  var names = {};
  P.forEach(function (p) { names[p.answer] = 1; });
  (D.decoys || []).forEach(function (d) { names[d] = 1; });
  var NAMES = Object.keys(names).sort(function (a, b) { return a.localeCompare(b); });

  /* ---------- the board ---------- */
  var mode = "today", course = "all", block = "all", cur = null, st = null;

  function stateFor(pz, isDaily) {
    if (isDaily) {
      var d = S.days[T.key];
      if (!d || d.id !== pz.id) d = S.days[T.key] = { id: pz.id, shown: 1, guesses: [], done: 0 };
      return d;
    }
    return { id: pz.id, shown: 1, guesses: [], done: 0 };
  }

  function streak() {
    // days in a row, ending today or yesterday, solved
    var n = 0, d = new Date(Date.UTC(+T.key.slice(0, 4), +T.key.slice(5, 7) - 1, +T.key.slice(8, 10)));
    var first = true;
    for (;;) {
      var k = d.toISOString().slice(0, 10), r = S.days[k];
      if (r && r.done === 1) n++;
      else if (!(first && (!r || !r.done))) break;
      first = false;
      d.setUTCDate(d.getUTCDate() - 1);
      if (n > 3650) break;
    }
    return n;
  }
  function scores() {
    // solved counts each diagnosis once, whether it was the day's puzzle or practice
    var played = 0, solved = {};
    Object.keys(S.days).forEach(function (k) { var r = S.days[k]; if (r.done) { played++; if (r.done === 1) solved[r.id] = 1; } });
    Object.keys(S.practice).forEach(function (id) { if (S.practice[id] === 1) solved[id] = 1; });
    var won = P.filter(function (p) { return solved[p.id]; }).length;
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set("dx-played", played); set("dx-won", won); set("dx-streak", streak());
  }

  function render() {
    var pz = cur, s = st, over = !!s.done;
    var h = [];
    h.push('<div class="dx-card">');
    h.push('<div class="dx-top"><span class="dx-tag">' + (mode === "today"
      ? "Daily Dx #" + (T.n + 1) : "Practice &middot; " + esc(BNAME[pz.block] || "")) + '</span>');
    h.push('<span class="dx-pips" aria-label="' + s.shown + ' of 6 clues shown">');
    for (var i = 0; i < 6; i++) {
      var cls = i < s.shown ? (over && s.done === 1 && i === s.shown - 1 ? "hit" : "on") : "";
      h.push('<i class="' + cls + '"></i>');
    }
    h.push('</span></div>');
    h.push('<ol class="dx-clues">');
    pz.clues.forEach(function (c, i) {
      if (i >= s.shown && !over) return;
      var late = i >= s.shown;
      h.push('<li class="' + (late ? "late" : "") + '"><span class="k">' + esc(c.k) + '</span><span class="t">' + esc(c.t) + '</span></li>');
    });
    h.push('</ol>');
    if (s.guesses.length) {
      h.push('<ul class="dx-guesses" aria-label="Your guesses">');
      s.guesses.forEach(function (g) { h.push('<li class="' + (isRight(pz, g) ? "ok" : "no") + '">' + esc(g) + '</li>'); });
      h.push('</ul>');
    }
    if (!over) {
      h.push('<form class="dx-form" id="dx-form" autocomplete="off">' +
        '<label class="sr-only" for="dx-in">Your diagnosis</label>' +
        '<span class="dx-field"><input id="dx-in" placeholder="Name the diagnosis" spellcheck="false" autocomplete="off" ' +
        'role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="dx-sug">' +
        '<ul class="dx-sug" id="dx-sug" role="listbox" aria-label="Suggestions" hidden></ul></span>' +
        '<button class="dx-btn" type="submit">Guess</button>' +
        (s.shown < 6 ? '<button class="dx-btn ghost" type="button" id="dx-skip">Next clue</button>'
                     : '<button class="dx-btn ghost" type="button" id="dx-give">Show the answer</button>') +
        '</form>');
    } else {
      var won = s.done === 1;
      h.push('<div class="dx-result ' + (won ? "ok" : "no") + '" role="status">');
      h.push('<p class="dx-verdict">' + (won ? "Got it in " + s.shown + (s.shown === 1 ? " clue" : " clues") : "The answer was") + '</p>');
      h.push('<h2>' + esc(pz.answer) + '</h2>');
      if (pz.why) h.push('<p><strong>The clincher.</strong> ' + esc(pz.why) + '</p>');
      if (pz.next) h.push('<p><strong>Next step.</strong> ' + esc(pz.next) + '</p>');
      h.push('<p class="dx-links"><a href="../' + esc(pz.course) + '/' + esc(pz.block) + '.html#n-' + esc(pz.lecture) + '">Read the lecture note: ' + esc(pz.lectureName || pz.lecture) + '</a></p>');
      h.push('<div class="dx-after">');
      if (mode === "today") h.push('<button class="dx-btn" type="button" id="dx-share">Copy my result</button>');
      h.push('<button class="dx-btn ' + (mode === "today" ? "ghost" : "") + '" type="button" id="dx-more">' + (mode === "today" ? "Practise more" : "Another one") + '</button>');
      h.push('</div>');
      if (mode === "today") h.push('<p class="dx-come">A new diagnosis tomorrow.</p>');
      h.push('</div>');
    }
    h.push('</div>');
    document.getElementById("dx-board").innerHTML = h.join("");
    wire();
    scores();
  }

  function persist() {
    // in practice only a finished puzzle is recorded, and playing a solved one again never unsolves it
    if (mode !== "today" && st.done && S.practice[cur.id] !== 1) S.practice[cur.id] = st.done;
    save(S);
  }

  function guess(g) {
    g = String(g || "").trim(); if (!g) return;
    st.guesses.push(g);
    if (isRight(cur, g)) st.done = 1;
    else if (st.shown >= 6) st.done = 2;
    else st.shown++;
    persist(); render();
    var i = document.getElementById("dx-in"); if (i) i.focus();
  }

  /* Suggestions: nothing until two letters are typed, then at most six names in which every
     typed word starts a word ("lat scl" finds amyotrophic lateral sclerosis), names that start
     with what was typed first. The arrow keys move through them, Enter or a tap takes one,
     Escape closes them. Abbreviations ("dka") are still accepted as guesses but suggest nothing,
     so the list never names the answer from a short form. */
  var SUG_MIN = 2, SUG_MAX = 6;
  function matches(q) {
    var words = norm(q).split(" ").filter(Boolean);
    if (!words.length || norm(q).replace(/ /g, "").length < SUG_MIN) return [];
    var hits = NAMES.filter(function (n) {
      var nw = norm(n).split(" ");
      return words.every(function (w) { return nw.some(function (x) { return x.indexOf(w) === 0; }); });
    });
    var nq = norm(q);
    hits.sort(function (a, b) { return (norm(a).indexOf(nq) === 0 ? 0 : 1) - (norm(b).indexOf(nq) === 0 ? 0 : 1); });
    return hits.slice(0, SUG_MAX);
  }
  function suggest(inp, form) {
    var ul = document.getElementById("dx-sug"), at = -1, list = [];
    function close() { ul.hidden = true; ul.innerHTML = ""; at = -1; list = []; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); }
    function mark() {
      Array.prototype.forEach.call(ul.children, function (li, i) { li.setAttribute("aria-selected", i === at ? "true" : "false"); });
      if (at >= 0) inp.setAttribute("aria-activedescendant", "dx-sug-" + at); else inp.removeAttribute("aria-activedescendant");
    }
    function take(i) { inp.value = list[i]; close(); inp.focus(); }
    inp.addEventListener("input", function () {
      list = matches(inp.value); at = -1;
      if (!list.length) { close(); return; }
      ul.innerHTML = list.map(function (n, i) { return '<li role="option" id="dx-sug-' + i + '" aria-selected="false" data-i="' + i + '">' + esc(n) + '</li>'; }).join("");
      ul.hidden = false; inp.setAttribute("aria-expanded", "true");
    });
    inp.addEventListener("keydown", function (e) {
      if (ul.hidden) return;
      if (e.key === "ArrowDown") { e.preventDefault(); at = (at + 1) % list.length; mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); at = at <= 0 ? list.length - 1 : at - 1; mark(); }
      else if (e.key === "Enter" && at >= 0) { e.preventDefault(); take(at); }
      else if (e.key === "Escape") { close(); }
    });
    // pointerdown, not click, so the pick lands before the box loses focus
    ul.addEventListener("pointerdown", function (e) {
      var li = e.target.closest("[data-i]"); if (!li) return;
      e.preventDefault(); take(+li.getAttribute("data-i"));
    });
    inp.addEventListener("blur", function () { setTimeout(close, 120); });
    form.addEventListener("submit", close);
  }

  function wire() {
    var f = document.getElementById("dx-form");
    if (f) f.addEventListener("submit", function (e) { e.preventDefault(); guess(document.getElementById("dx-in").value); });
    if (f) suggest(document.getElementById("dx-in"), f);
    var k = document.getElementById("dx-skip");
    if (k) k.addEventListener("click", function () { st.shown = Math.min(6, st.shown + 1); persist(); render(); });
    var g = document.getElementById("dx-give");
    if (g) g.addEventListener("click", function () { st.done = 2; persist(); render(); });
    var m = document.getElementById("dx-more");
    if (m) m.addEventListener("click", function () { setMode("practice"); });
    var sh = document.getElementById("dx-share");
    if (sh) sh.addEventListener("click", function () {
      var sq = "";
      // a white square for each clue used, purple for the one that got it, black for the rest
      for (var i = 0; i < 6; i++) {
        if (st.done === 1 && i === st.shown - 1) sq += "\ud83d\udfea";
        else sq += i < st.shown ? "\u2b1c" : "\u2b1b";
      }
      var txt = "Daily Dx #" + (T.n + 1) + " " + (st.done === 1 ? st.shown + "/6" : "X/6") + "\n" + sq + "\n" + D.site;
      var done = function () { sh.textContent = "Copied"; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () {});
    });
  }

  function pickPractice() {
    var pool = P.filter(function (p) {
      return (course === "all" || p.course === course) && (block === "all" || p.block === block) &&
        p.id !== (cur && cur.id);
    });
    var fresh = pool.filter(function (p) { return !S.practice[p.id]; });
    var from = fresh.length ? fresh : pool;
    return from[Math.floor(Math.random() * from.length)] || P[0];
  }

  function setMode(m) {
    mode = m;
    Array.prototype.forEach.call(document.querySelectorAll("#dx-tabs [role=tab]"), function (t) {
      t.setAttribute("aria-selected", t.getAttribute("data-mode") === m ? "true" : "false");
    });
    document.getElementById("dx-sub").hidden = m !== "practice";
    if (m === "today") { cur = daily; st = stateFor(daily, true); }
    else { cur = pickPractice(); st = stateFor(cur, false); }
    render();
  }

  /* ---------- the frame ---------- */
  app.innerHTML = '<div class="tabs"><div class="tabset" role="tablist" aria-label="Which puzzle" id="dx-tabs">' +
    '<button type="button" role="tab" data-mode="today" aria-selected="true">Today</button>' +
    '<button type="button" role="tab" data-mode="practice" aria-selected="false">Practice</button></div></div>' +
    '<div id="dx-sub" hidden><div class="notefilter no-search"><div class="chips nf-weeks" role="group" aria-label="Course" id="dx-courses">' +
    COURSES.map(function (c) { return '<button type="button" class="chip" data-course="' + c[0] + '" aria-pressed="' + (c[0] === "all") + '">' + c[1] + '</button>'; }).join("") +
    '</div></div><div class="notefilter no-search dx-blocks" id="dx-blocks" hidden></div></div><div id="dx-board" aria-live="polite"></div>';

  function drawBlocks() {
    var el = document.getElementById("dx-blocks"), bs = BLOCKS[course] || [];
    el.hidden = course === "all";
    el.innerHTML = '<div class="chips nf-weeks" role="group" aria-label="Block">' +
      [["all", "All blocks"]].concat(bs).map(function (b) {
        return '<button type="button" class="chip" data-block="' + b[0] + '" aria-pressed="' + (b[0] === block) + '">' + esc(b[1]) + '</button>';
      }).join("") + '</div>';
  }
  drawBlocks();

  document.getElementById("dx-tabs").addEventListener("click", function (e) {
    var t = e.target.closest("[role=tab]"); if (t) setMode(t.getAttribute("data-mode"));
  });
  document.getElementById("dx-sub").addEventListener("click", function (e) {
    var c = e.target.closest("[data-course]"), b = e.target.closest("[data-block]");
    if (c) {
      course = c.getAttribute("data-course"); block = "all";
      Array.prototype.forEach.call(this.querySelectorAll("[data-course]"), function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      drawBlocks();
    } else if (b) {
      block = b.getAttribute("data-block");
      Array.prototype.forEach.call(this.querySelectorAll("[data-block]"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    } else return;
    cur = null; setMode("practice");
  });
  var reset = document.getElementById("dx-reset");
  if (reset) reset.addEventListener("click", function () {
    if (!confirm("Clear your Daily Dx days, streak and practice record in this browser?")) return;
    S = { days: {}, practice: {} }; save(S); setMode(mode);
  });

  setMode(location.hash === "#practice" ? "practice" : "today");
})();
