/* The ECG page's three sub-tabs, laid out as on the imaging page: Learn (the reading order and the
   animated rhythms), ECGs (the class ECGs, each with its answer) and Quiz (one at a time, marked by you).
   Routes: #/learn, #/learn/<rhythm>, #/ecgs, #/ecgs/<category>, #/ecgs/<category>/<id>, #/quiz/<category>,
   #/review/<category>. The category is kept when you change tab. In a quiz, Enter shows the answer, then
   G is got it and M is missed it.

   The class ECGs are from the PoM 1 cardio small groups. They are course material, kept to Western
   students: sync.js reads the gated set "ecg" only for a verified Western account, and anyone else sees
   the sign-in panel on ECGs and Quiz. Learn is open to all.
   Rows: {id, week, src, name, q, a, by, topics[], anim (a rhythm key of arrhythmias.js, optional),
   img (data:image/jpeg), w, h}. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var app = $("ecg-app"), learnBox = $("ecg-learn"), sub = $("ecg-sub");
  if (!app || !learnBox || !sub) return;
  var KEY = "ecg-prog", GATE = "ecg";
  /* in the order of the approach taught in class: rate, rhythm, axis; morphology; intervals; ischemia */
  var SHOWN = [
    { k: "basics", n: "Rate, rhythm, axis", t: ["rate", "rhythm", "axis"] },
    { k: "tachy", n: "Tachycardias", t: ["tachy"] },
    { k: "hypertrophy", n: "Hypertrophy", t: ["hypertrophy"] },
    { k: "bbb", n: "Bundle branch block", t: ["bbb"] },
    { k: "av-block", n: "Intervals and AV blocks", t: ["av-block", "intervals"] },
    { k: "ischemia", n: "Ischemia and infarction", t: ["ischemia"] },
    { k: "pericardial", n: "Pericardial", t: ["pericardial"] }];
  /* an ECG with more than one is filed under the first of these it has: the finding before the basics */
  var CATS = ["bbb", "tachy", "av-block", "hypertrophy", "ischemia", "pericardial", "basics"].map(function (k) {
    return SHOWN.filter(function (c) { return c.k === k; })[0]; });
  var BY = { notes: "Class notes", case: "From the case", mixed: "Class notes, rate and rhythm added",
    check: "Class notes; check the rate", read: "Not from the key yet: check it" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* progress stays for this visit */ } }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var rows = [], prog = load(), lockMsg = "Loading…", view = "learn", cat = null, one = null;
  var Q = { key: "", deck: [], at: 0, shown: false, got: 0, marked: 0 };

  function catOf(k) { return CATS.filter(function (c) { return c.k === k; })[0] || null; }
  function has(r, c) { return !c || c.t.some(function (t) { return (r.topics || []).indexOf(t) >= 0; }); }
  function home(r) { return CATS.filter(function (c) { return has(r, c); })[0] || CATS[6]; }
  function inCat(k) { var c = catOf(k); return rows.filter(function (r) { return has(r, c); }); }
  /* a few have no answer yet: they are on ECGs, but there is nothing to mark a quiz against */
  function answered(r) { return !/needs the key/i.test(r.a || ""); }
  function quizIn(k) { return inCat(k).filter(answered); }
  function missedIn(k) { return quizIn(k).filter(function (r) { return prog[r.id] === "miss"; }); }
  function nameOf(r) { return r.name || "Week " + r.week + " ECG"; }
  function pic(r) { return /^data:image\/(jpeg|png);base64,/.test(r.img || "") ? r.img : ""; }
  function to(v, k, id) { return "#/" + v + (k || id ? "/" + (k || "all") : "") + (id ? "/" + id : ""); }

  /* ---------- shared pieces ---------- */
  function cats() {
    var b = function (k, t, n) { return '<button type="button" data-go="' + to(view === "ecgs" ? "ecgs" : "quiz", k) + '"' + (cat === k ? ' aria-current="true"' : "") + ">" + esc(t) + (n ? ' <span class="n">' + n + "</span>" : "") + "</button>"; };
    return '<nav class="jumps cats" aria-label="Categories">' + b(null, view === "ecgs" ? "All" : "Everything", 0) +
      SHOWN.map(function (c) { var n = inCat(c.k).length; return n ? b(c.k, c.n, view === "ecgs" ? n : 0) : ""; }).join("") + "</nav>";
  }
  function image(r) {
    var p = pic(r);
    return p ? '<button type="button" class="ecg-img" data-zoom aria-label="Enlarge the ECG"><img src="' + p + '" alt="12-lead or rhythm strip, week ' + esc(r.week) + '" width="' + esc(r.w) + '" height="' + esc(r.h) + '"></button>' : "";
  }
  function answer(r) {
    var A = window.ecgArrhythmias, can = r.anim && A && A.RH[r.anim];
    return '<div class="ans"><p class="ecg-by ' + esc(r.by) + '">' + esc(BY[r.by] || "") + "</p><p>" + esc(r.a) + "</p></div>" +
      (can ? '<p class="ecg-watch"><button type="button" class="more" data-go="#/learn/' + esc(r.anim) + '">Watch it animated: ' + esc(A.RH[r.anim].name) + " →</button></p>" : "");
  }
  function meta(r) { return '<p class="n">Week ' + esc(r.week) + " · " + esc(r.src) + "</p>"; }

  /* ---------- ECGs ---------- */
  function tile(r) {
    var p = prog[r.id];
    return '<button type="button" class="tile" data-go="' + to("ecgs", cat, r.id) + '"><span class="pic" style="background-image:url(' + pic(r) + ')"></span>' +
      '<span class="bd"><strong>' + esc(nameOf(r)) + '</strong><span class="sub">Week ' + esc(r.week) +
      (!answered(r) ? " · no answer yet" : p === "ok" ? " · got it" : p === "miss" ? " · to review" : "") + "</span></span></button>";
  }
  function films() {
    var gs = cat ? [catOf(cat)] : SHOWN;
    app.innerHTML = cats() + gs.map(function (c) {
      var l = cat ? inCat(cat) : rows.filter(function (r) { return home(r) === c; });
      if (!l.length) return "";
      return '<section class="grp"><div class="apprh"><h2>' + esc(c.n) + '</h2><button type="button" class="more" data-go="' + to("quiz", c.k) + '">Quiz this group →</button></div>' +
        '<div class="tiles">' + l.map(tile).join("") + "</div></section>";
    }).join("");
  }
  function single(r) {
    var l = cat ? inCat(cat) : SHOWN.reduce(function (a, c) { return a.concat(rows.filter(function (x) { return home(x) === c; })); }, []),
        i = l.indexOf(r), step = function (x, t) { return x ? '<button type="button" class="more" data-go="' + to("ecgs", cat, x.id) + '">' + t + "</button>" : ""; };
    app.innerHTML = '<div class="rhead"><div class="apprh"><button type="button" class="more" data-go="' + to("ecgs", cat) + '">← ' + esc(cat ? catOf(cat).n : "All ECGs") + '</button><span class="row">' +
      step(l[i - 1], "‹ Previous") + step(l[i + 1], "Next ›") + "</span></div><h2>" + esc(nameOf(r)) + "</h2>" + meta(r) + "</div>" +
      image(r) + '<div class="box ecg-box"><p class="ecg-q">' + esc(r.q) + "</p>" + answer(r) + "</div>";
  }

  /* ---------- quiz ---------- */
  function deal(force) {
    var k = view + "/" + (cat || "all");
    if (!force && Q.key === k && Q.deck.length) return;
    Q = { key: k, deck: shuffle(view === "review" ? missedIn(cat) : quizIn(cat)), at: 0, shown: false, got: 0, marked: 0 };
  }
  function tally() {
    var l = quizIn(cat), ok = l.filter(function (r) { return prog[r.id] === "ok"; }).length, miss = missedIn(cat).length;
    return '<div class="tally" role="group" aria-label="Your tally"><span class="t ok"><b>' + ok + '</b> got</span><span class="t bad"><b>' + miss + "</b> missed</span>" +
      (view === "review" ? '<button type="button" class="btn ghost" data-go="' + to("quiz", cat) + '">← Back to the full quiz</button>'
        : '<button type="button" class="btn" data-go="' + to("review", cat) + '">Review what I missed (' + miss + ")</button>") + "</div>";
  }
  function quiz() {
    var r = Q.deck[Q.at], h = cats() + tally();
    if (!r) {
      h += '<div class="box ecg-box">' + (view === "review" && !Q.deck.length
        ? "<h3>Nothing to review</h3><p>ECGs you mark as missed land here. Each one leaves once you get it.</p>"
        : "<h3>You got " + Q.got + " of " + Q.marked + ".</h3><p>That is every ECG in this set.</p>") +
        (view === "review" ? '<button type="button" class="btn" data-go="' + to("quiz", cat) + '">Take a quiz →</button>' : '<button type="button" class="btn" data-again>Go again</button>') + "</div>";
      app.innerHTML = h; return;
    }
    h += '<div class="ecg-card"><p class="n">' + (Q.at + 1) + " of " + Q.deck.length + " · Week " + esc(r.week) + '</p><h2 class="ecg-q">' + esc(r.q) + "</h2>" + image(r) +
      '<div class="box ecg-box">' + (Q.shown
        ? '<h3>' + esc(nameOf(r)) + "</h3>" + answer(r) + '<div class="row"><button type="button" class="btn ok" data-mark="ok">Got it <span class="kbd">G</span></button><button type="button" class="btn ghost" data-mark="miss">Missed it <span class="kbd">M</span></button></div>'
        : '<p class="n">Be systematic: rate, rhythm, axis. Morphology. Intervals. Ischemia.</p><div class="row"><button type="button" class="btn" data-show>Show the answer <span class="kbd">Enter</span></button><button type="button" class="btn ghost" data-skip>Skip</button></div>') +
      "</div></div>";
    app.innerHTML = h;
  }
  function focusOn(sel) { var b = app.querySelector(sel); if (b) b.focus({ preventScroll: true }); }
  function reveal() { Q.shown = true; quiz(); focusOn("[data-mark=ok]"); }
  function next() {
    Q.at++; Q.shown = false; quiz(); focusOn("[data-show],[data-again],.ecg-box .btn");
    var c = app.querySelector(".ecg-card"); if (c && c.getBoundingClientRect().top < 0) toTop(c);
  }
  function mark(v) { var r = Q.deck[Q.at]; prog[r.id] = v; save(); Q.marked++; if (v === "ok") Q.got++; next(); }

  /* ---------- the sub-tabs and routing ---------- */
  function toTop(e) { var n = document.querySelector(".blocknav"); scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY - (n ? n.offsetHeight : 0) - 14)); }
  function nav() {
    var quizzing = view === "quiz" || view === "review";
    var chip = function (h, t, n, on) { return '<button type="button" class="chip" data-go="' + h + '" aria-pressed="' + on + '">' + t + (n ? '<span class="n">' + n + "</span>" : "") + "</button>"; };
    sub.innerHTML = chip("#/learn", "Learn", 0, view === "learn") + chip(to("ecgs", cat), "ECGs", rows.length, view === "ecgs") + chip(to("quiz", cat), "Quiz", 0, quizzing);
  }
  function draw() {
    nav();
    var learning = view === "learn";
    learnBox.hidden = !learning; app.hidden = learning;
    if (learning) return;
    if (!rows.length) { app.innerHTML = '<div class="box ecg-box"><h3>Kept to Western students</h3><p>' + esc(lockMsg) + '</p><button type="button" class="btn ghost" data-go="#/learn">Learn is open to everyone →</button></div>'; return; }
    if (view === "ecgs") { if (one) single(one); else films(); } else { deal(); quiz(); }
  }
  var last = null;
  function route() {
    var p = location.hash.replace(/^#\/?/, "").split("/"), A = window.ecgArrhythmias;
    view = /^(ecgs|quiz|review)$/.test(p[0]) ? p[0] : "learn";
    one = null;
    if (view !== "learn") {
      cat = catOf(p[1]) ? p[1] : null;
      if (view === "ecgs" && p[2]) one = rows.filter(function (r) { return r.id === p[2]; })[0] || null;
      if (view === "review") Q.key = "";      // a fresh list of what is missed each time it is opened
      if (A) A.play(false);
    }
    draw();
    if (view === "learn" && p[1] && A && A.RH[p[1]]) { A.choose(p[1]); toTop($("arr-title")); }
    else if (last !== null && last !== location.hash) { var n = $("ecg-nav"); if (n.getBoundingClientRect().top < 0) toTop(n); }
    last = location.hash;
  }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }

  document.querySelector(".ecg").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.go) { go(b.dataset.go); return; }
    if (b.hasAttribute("data-show")) { reveal(); return; }
    if (b.hasAttribute("data-skip")) { next(); return; }
    if (b.hasAttribute("data-again")) { deal(true); quiz(); return; }
    if (b.dataset.mark) { mark(b.dataset.mark); return; }
    if (b.hasAttribute("data-zoom")) {
      var d = $("ecg-zoom"); if (!d || !d.showModal) return;
      d.querySelector("img").src = b.querySelector("img").src; d.showModal();
    }
  });
  $("ecg-zoom").addEventListener("click", function (e) { if (e.target === this) this.close(); });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $("ecg-zoom").open || !rows.length) return;
    if (view !== "quiz" && view !== "review" || !Q.deck[Q.at]) return;
    if (e.target.closest && e.target.closest("input,textarea,select")) return;
    var k = e.key.toLowerCase();
    if (!Q.shown && k === "enter" && !e.target.closest("button,a")) { e.preventDefault(); reveal(); }
    else if (Q.shown && (k === "g" || k === "m")) { e.preventDefault(); mark(k === "g" ? "ok" : "miss"); }
  });
  addEventListener("hashchange", route);

  function show(set) {
    rows = (set || []).filter(function (r) { return r && r.id; })
      .sort(function (a, b) { return (a.week - b.week) || (a.id < b.id ? -1 : 1); });
    if (!rows.length) lockMsg = "The class ECGs are not loaded yet.";
    route();
  }
  window.ecgCases = { show: show };   // also how a local preview feeds in a set

  /* sync.js is deferred, so it is ready by DOMContentLoaded. The two flags tell
     it to reload the page when the account changes (sign in or out). */
  function start() {
    var S = window.PORTAL_SYNC;
    window.PORTAL_GATE_LOCKED = true;
    lockMsg = S && S.gated ? "Sign in with your Western account (the cloud button at the top of the page) to see the ECGs from class."
      : "Sign in with your Western account to see the ECGs from class.";
    route();
    if (!S || !S.gated) return;
    S.gated([GATE]).then(function (got) {
      if (got && got[GATE] && got[GATE].length) { window.PORTAL_GATE_LOCKED = false; window.PORTAL_GATE_SHOWN = true; show(got[GATE]); }
    }, function () { /* stays locked */ });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
