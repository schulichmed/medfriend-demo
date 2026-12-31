
(function () {
  "use strict";

  var BLOCK = window.QUIZ_BLOCK;

  var WEEKS = [];
  var NOTES_DRAFT = "";    // the block-wide draft warning, when the block has one
  var WK = Object.create(null);   // lecture id -> week key
  var week = "all";
  var booted = false;

  var IDX = Object.create(null);  // lecture id -> its row in the index
  var AT = Object.create(null);   // lecture id -> its place in the stream
  var CURRENT = null;             // the note the index is pointing at
  var PENDING = null;             // a clicked note whose scroll is still running
  var SETTLE = null;              // the jump still re-checking where it landed

  var query = "";                 // the search box, lowercased and trimmed
  var WORDS = [];                 // the query split by the rule in portal.js
  // the painting rule, its floor and its budget, is portal.js's as well
  var HITS = [];                  // every <mark> on the page, in reading order
  var AT_HIT = -1;                // which one the reader is standing on
  var HAY = Object.create(null);  // lecture id -> everything in it, lowercased
  var TITLE = Object.create(null);  // lecture id -> its number and name, lowercased
  var MARKED = [];                // notes currently carrying highlights
  var QT = null;                  // the keystroke debounce
  var OBJ = Object.create(null);  // lecture id -> the guide objectives it teaches
  var OBJP = null;                // the objectives panel, once built
  var FOLD = Object.create(null); // a folded lecture's id -> the note it is part of

  function byId(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function html(tag, cls, markup) {
    var n = el(tag, cls);
    if (markup) n.innerHTML = markup;
    return n;
  }

  function lectures() {
    var out = [];
    WEEKS.forEach(function (w) {
      (w.lectures || []).forEach(function (l) { out.push(l); });
    });
    return out;
  }

  /* Two lectures in a roster can carry the same id - it happens - and a repeated element id makes the second note unreachable: the
     index, the filter and getElementById all find the first one. The roster is
     the thing to fix, but the page must not mis-navigate while it is wrong, so
     every lecture gets a key that is unique on this page and the rest of the
     file addresses notes by that. */
  function assignKeys() {
    var used = Object.create(null);
    lectures().forEach(function (lec) {
      var base = lec.id || "lec", k = base, n = 2;
      while (used[k]) { k = base + "--" + (n++); }
      used[k] = true;
      lec.key = k;
    });
  }

  /* The note renderer is portal.js's, shared with the bank's note dialog.
     Looked up when called rather than at load, because portal.js is the
     later script tag on the page. */
  function shared() { return window.PORTAL_NOTES; }
  function written(lec) { return shared().written(lec); }
  function displayName(lec) { return shared().displayName(lec); }
  function displayNum(lec) { return lec.merged ? lec.merged.num : lec.num; }
  /* the names a search can find a lecture by: a merged note answers to both
     of its lectures' own names as well as the one it shows */
  function nameText(lec) {
    var t = lec.num + " " + lec.name;
    if (!lec.merged) return t;
    return lec.merged.num + " " + lec.merged.name + " " + t + " " +
      (lec.covers || []).map(function (c) { return c.num + " " + c.name; }).join(" ");
  }
  /* a placeholder or a list row is an in-class session too, and says so the
     same way the note does */
  function addInClassTag(box, lec) { if (lec.inClass) box.appendChild(shared().inClassTag()); }

  /* The search rule and the highlighter are portal.js's too, shared with the
     bank so the two boxes mean the same thing by a query. Checked rather than
     assumed: a page without them keeps its stream and index, unnarrowed. */
  function search() { return window.PORTAL_SEARCH; }

  /* ---------- one note may carry several lectures ---------- */

  function buildCovered(lec) {
    var art = el("article", "note is-covered");
    art.id = "n-" + lec.key;
    art.dataset.id = lec.key;
    var head = el("div", "note-head");
    head.appendChild(el("span", "note-num", lec.num));
    addInClassTag(head, lec);
    head.appendChild(el("h4", null, displayName(lec)));
    art.appendChild(head);

    var p = el("p", "covernote");
    p.appendChild(document.createTextNode("Written up with "));
    var a = el("button", "coverlink", lec.coveredBy.num + " · " + lec.coveredBy.name);
    a.type = "button";
    a.addEventListener("click", function () { goTo(lec.coveredBy.key); });
    p.appendChild(a);
    art.appendChild(p);
    return art;
  }

  function buildGap(lec) {
    var art = el("article", "note is-gap");
    art.id = "n-" + lec.key;
    art.dataset.id = lec.key;
    var head = el("div", "note-head");
    head.appendChild(el("span", "note-num", lec.num));
    addInClassTag(head, lec);
    head.appendChild(el("h4", null, displayName(lec)));
    art.appendChild(head);
    art.appendChild(el("span", "gapnote", "no note yet"));
    return art;
  }

  /* ---------- the lecture index ---------- */

  function buildIndex() {
    var box = byId("note-index");
    /* a page cached from before the index shipped still has to work */
    if (!box) return;
    var frag = document.createDocumentFragment();

    WEEKS.forEach(function (w) {
      var k = weekKey(w);
      var g = el("p", "lecgroup", k === "off" ? "Unscheduled" : "Week " + k);
      g.dataset.k = k;
      frag.appendChild(g);

      (w.lectures || []).forEach(function (lec) {
        var row = el("button", "lecrow"
          + (lec.hasNote === true ? "" : lec.coveredBy ? " is-covered" : " is-gap"));
        row.type = "button";
        row.dataset.id = lec.key;
        row.dataset.k = k;
        row.setAttribute("aria-current", "false");
        row.appendChild(el("span", "ln", displayNum(lec)));
        addInClassTag(row, lec);
        row.appendChild(el("span", "lt", displayName(lec)));
        // the row clips, so the whole name has to be reachable some other way
        row.title = displayNum(lec) + " \u00b7 " + (lec.inClass ? "In-class \u00b7 " : "") + displayName(lec);
        row.addEventListener("click", function () { goTo(lec.key); });
        IDX[lec.key] = row;
        frag.appendChild(row);
      });
    });

    box.appendChild(frag);
  }

  /* the filter bar is pinned over the top of the notes, so a note brought to
     the top has to land below it rather than under it */
  function barH() {
    /* where the bar's bottom edge sits once pinned: below the course nav, which
       is pinned too on a wide screen */
    var f = byId("note-filter");
    if (!f) return 0;
    var sw = document.querySelector(".lo-row");
    return (parseFloat(window.getComputedStyle(f).top) || 0) + f.offsetHeight + (sw ? sw.offsetHeight : 0);
  }

  /* keep --nf-h at the bar's height, which wraps on a narrow window and grows a
     line when a search is counting hits; the sticky rail sits below it */
  function initFilterBar() {
    var f = byId("note-filter"), shell = byId("panel-notes");
    if (!f || !shell) return;
    function set() { shell.style.setProperty("--nf-h", f.offsetHeight + "px"); }
    set();
    if (window.ResizeObserver) new window.ResizeObserver(set).observe(f);
    else window.addEventListener("resize", set);
  }

  /* the same scroll the questions tab does, so a jump from the rail and a jump
     from the position bar put a note in the same place */
  /* spot, when given, is a word inside the note to land on instead of the
     note's top, held mid-screen so the sentence around it is in view */
  function goTo(id, spot) {
    id = FOLD[id] || id;
    var art = byId("n-" + id);
    if (!art) return;
    var at = spot || art;
    function gap() {
      return spot ? (window.innerHeight - spot.getBoundingClientRect().height) / 2 : 16 + barH();
    }
    PENDING = id;
    mark(id);
    var still = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function aim(smooth) {
      var top = Math.max(0, at.getBoundingClientRect().top + window.pageYOffset - gap());
      try { window.scrollTo({ top: top, behavior: smooth ? "smooth" : "auto" }); }
      catch (e) { window.scrollTo(0, top); }
    }
    aim(!still);

    var token = SETTLE = {}, tries = 0, lastY = -1, quiet = 0;
    function settle() {
      if (SETTLE !== token) return;
      var y = window.pageYOffset;
      if (y !== lastY) { lastY = y; quiet = 0; }
      else if (++quiet >= 6) {
        var off = at.getBoundingClientRect().top - gap();
        var atEnd = off > 0 &&
          y + window.innerHeight >= document.documentElement.scrollHeight - 1;
        if (Math.abs(off) < 2 || atEnd || ++tries > 8) { SETTLE = null; return; }
        aim(false);
        quiet = 0;
      }
      window.requestAnimationFrame(settle);
    }
    window.requestAnimationFrame(settle);
  }

  function mark(id) {
    if (CURRENT === id) return;
    if (CURRENT && IDX[CURRENT]) IDX[CURRENT].setAttribute("aria-current", "false");
    CURRENT = id;
    if (OBJP) OBJP.show(id);

    var row = IDX[id], box = byId("note-index");
    if (!row || !box) return;
    row.setAttribute("aria-current", "true");

    /* the index scrolls in its own right once it outgrows the rail, so the
       marked row has to be brought back into view - scrollIntoView would take
       the page with it, which is the one thing it must not do here */
    var top = row.offsetTop, bot = top + row.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = top - 4;
    else if (bot > box.scrollTop + box.clientHeight) {
      box.scrollTop = bot - box.clientHeight + 4;
    }
  }

  /* Position is read from an IntersectionObserver for the reasons the questions
     tab gives: asking every note where it is on each scroll event costs frames,
     and a hidden note never intersects, so the week filter falls out of it for
     free. The sight line is the top fifth of the viewport, or just below the pinned
     bars where those reach further down than that, since a jump lands there.

     A browser without IntersectionObserver keeps a working index - you can
     still jump from it, it just does not follow you. */
  function initSpy() {
    if (!window.IntersectionObserver) return;
    var inView = Object.create(null);
    var notes = [].slice.call(document.querySelectorAll("#note-stream .note"));

    AT = Object.create(null);
    notes.forEach(function (a, i) { AT[a.dataset.id] = i; });

    function seen(entries) {
      entries.forEach(function (e) {
        var id = e.target.dataset.id;
        if (e.isIntersecting) inView[id] = true;
        else delete inView[id];
      });

      /* At the top of the page the answer is always the first lecture listed,
         so it is not worth asking. Worth saying out loud, because the observer
         delivers its first batch before the web fonts and any diagrams have
         settled - at that moment the masthead has no height and half the block
         is briefly up at the sight line, which is enough to mark a lecture two
         weeks away and leave it there. */
      if (window.pageYOffset < 8) {
        var top = document.querySelector("#note-index .lecrow:not([hidden])");
        if (top) mark(top.dataset.id);
        return;
      }

      /* The questions tab takes the FIRST note crossing the line, because a
         question is a paragraph and the one above you is the one you are on.
         A note is pages long, so the same rule marks the lecture you have just
         left: if the next heading has reached the top of the screen, you have
         arrived at it. Hence the last one crossing, not the first. */
      var best = null, bestAt = -1;
      Object.keys(inView).forEach(function (id) {
        if (AT[id] !== undefined && AT[id] > bestAt) { bestAt = AT[id]; best = id; }
      });
      if (!best) return;

      /* A click owns the mark until its scroll actually arrives, or the index
         strobes through every note the page travels past on the way. Waiting
         for the arrival rather than running a timer matters here: the stream is
         90,000 pixels tall, and a smooth scroll across two weeks takes longer
         than any interval worth guessing at. */
      if (PENDING) {
        if (best !== PENDING) return;
        PENDING = null;
      }
      mark(best);
    }

    var obs = null, line = -1;
    function watch() {
      var H = window.innerHeight, to = Math.round(Math.max(H * 0.2, Math.min(barH() + 40, H * 0.6)));
      if (obs && H - to === line) return;
      line = H - to;
      if (obs) obs.disconnect();
      inView = Object.create(null);
      obs = new window.IntersectionObserver(seen, { rootMargin: "0px 0px -" + line + "px 0px" });
      notes.forEach(function (a) { obs.observe(a); });
    }
    watch();
    window.addEventListener("resize", watch);
    /* the bars have no height until the notes tab is showing */
    var bars = document.querySelector(".lo-row") || byId("note-filter");
    if (bars && window.ResizeObserver) new window.ResizeObserver(watch).observe(bars);

    /* ...unless the reader takes the wheel before it gets there, in which case
       they have changed their mind and the index should follow them, not the
       jump they walked away from. A mouse press counts, as on the questions
       tab: it is also how the guided tour's Next moves on to a spot further
       down the note. */
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) {
      window.addEventListener(ev, function () { PENDING = null; SETTLE = null; }, { passive: true });
    });
  }

  /* ---------- search ---------- */

  /* What gets searched is the note as it was rendered, read back off the page
     rather than re-derived from the JSON. A note is a title, a framing
     paragraph, tables, callouts and key points in whatever order they were
     written, and textContent already carries all of it. Re-walking the blocks
     here would be a second parser that could disagree with the first.

     A lecture with no note still has its number and name in the haystack, so
     searching for one finds the gap where it will go rather than nothing. */
  function indexText() {
    lectures().forEach(function (lec) {
      var art = byId("n-" + lec.key);
      TITLE[lec.key] = nameText(lec).toLowerCase();
      HAY[lec.key] = (nameText(lec) + " " +
                      (art ? art.textContent : "")).toLowerCase();
    });
  }

  /* ---------- best match first ---------- */

  /* A search across a block of 40 notes still leaves a dozen or more that hold
     every word, most of them in passing. So while there is a query the stream
     and the index both run best match first (the score is portal.js's), the
     week headings step aside since the order is no longer by week, and the
     roster order comes back the moment the box is cleared.

     The nodes are moved rather than restyled: hits are walked, and the index
     marks the note being read, in document order, and moving the nodes keeps
     both of those true without teaching either about a second order. */
  var ORIG_STREAM = [], ORIG_INDEX = [];
  var RANKED = false;

  function snapshotOrder() {
    var s = byId("note-stream"), x = byId("note-index");
    ORIG_STREAM = s ? [].slice.call(s.children) : [];
    ORIG_INDEX = x ? [].slice.call(x.children) : [];
  }

  function reorder(box, nodes) {
    if (!box) return;
    var frag = document.createDocumentFragment();
    nodes.forEach(function (n) { frag.appendChild(n); });
    box.appendChild(frag);
  }

  /* refreshes the spy's idea of which note comes after which */
  function reindexAt() {
    AT = Object.create(null);
    [].forEach.call(document.querySelectorAll("#note-stream .note"), function (a, i) {
      AT[a.dataset.id] = i;
    });
  }

  function applyOrder(shownKeys) {
    var stream = byId("note-stream"), index = byId("note-index");
    var s = search();
    if (!WORDS.length || !s || !s.score) {
      if (RANKED) {
        reorder(stream, ORIG_STREAM);
        reorder(index, ORIG_INDEX);
        RANKED = false;
        reindexAt();
      }
      return;
    }
    var pos = Object.create(null);
    shownKeys.forEach(function (k, i) { pos[k] = i; });
    var score = Object.create(null);
    shownKeys.forEach(function (k) { score[k] = s.score(HAY[k] || "", TITLE[k] || "", WORDS); });
    var ranked = shownKeys.slice().sort(function (a, b) {
      return (score[b] - score[a]) || (pos[a] - pos[b]);
    });

    /* the head stays on top and the empty line at the foot; everything the
       filter hid keeps its roster order below the ranked notes, out of sight */
    var head = [], tail = [];
    ORIG_STREAM.forEach(function (n) {
      if (n.classList.contains("note") || n.classList.contains("weekbar")) {
        if (!(n.dataset.id in pos)) tail.push(n);
      } else if (n.id === "note-empty") tail.push(n);
      else head.push(n);
    });
    reorder(stream, head.concat(ranked.map(function (k) { return byId("n-" + k); })
                                      .filter(Boolean), tail));

    var rows = ranked.map(function (k) { return IDX[k]; }).filter(Boolean);
    reorder(index, rows.concat(ORIG_INDEX.filter(function (n) { return rows.indexOf(n) === -1; })));
    RANKED = true;
    reindexAt();
  }

  /* every word of the query, in any order, somewhere in the note: the bank's
     rule, and now this tab's */
  function hit(id) {
    var s = search();
    return !WORDS.length || !!(s && s.hit(HAY[id] || "", WORDS));
  }

  function unmark() {
    if (search()) search().unmark(MARKED);
    MARKED = [];
  }

  /* .pathway is skipped because mermaid parses that element's own text, and a
     <mark> inside it is a syntax error rather than a highlight. */
  function markHits(art, words, budget) {
    var s = search();
    if (!s) return 0;
    var made = s.mark(art, words, budget, ".pathway, .mchart");
    if (made) MARKED.push(art);
    return made;
  }

  /* Filtering tells you WHICH notes hold the word; this walks you to the word
     itself, which is what Ctrl+F does and what the filter alone did not. The
     hits are collected in document order after a pass, so Next runs down the
     page rather than through the notes in roster order.

     The browser's own Ctrl+F is not a substitute: a note the filter has hidden
     is `hidden`, and find-in-page will not see inside it. */
  function collectHits() {
    HITS = [].slice.call(document.querySelectorAll("#note-stream mark.hit"));
    AT_HIT = -1;
    paintNav();
  }

  function paintNav() {
    var bar = byId("note-nav");
    if (!bar) return;
    bar.hidden = !query || !HITS.length;
    var pos = byId("note-nav-pos");
    if (pos) {
      var n = HITS.length + (capped() ? "+" : "");
      // before the first step there is no position to report, only a total
      pos.textContent = !HITS.length ? ""
        : AT_HIT < 0 ? n + (HITS.length === 1 ? " match" : " matches")
        : (AT_HIT + 1) + " of " + n;
    }
  }

  /* The budget stops painting part-way through a very common word, so the
     count has to say it is a floor rather than a total. */
  function capped() {
    var s = search();
    return !!s && HITS.length >= s.MARK_BUDGET;
  }

  function goHit(step) {
    if (!HITS.length) return;
    if (AT_HIT >= 0 && HITS[AT_HIT]) HITS[AT_HIT].classList.remove("on");
    AT_HIT = (AT_HIT + step + HITS.length) % HITS.length;
    var m = HITS[AT_HIT];
    m.classList.add("on");
    var folded = m.closest("details.more");
    if (folded) folded.open = true;

    /* Centred rather than put at the top: a hit is a word inside a paragraph
       and the sentence around it is the reason you are looking at it. */
    var box = m.getBoundingClientRect();
    var mid = box.top + window.pageYOffset - (window.innerHeight / 2) + (box.height / 2);
    var still = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { window.scrollTo({ top: Math.max(0, mid), behavior: still ? "auto" : "smooth" }); }
    catch (e) { window.scrollTo(0, Math.max(0, mid)); }

    // the rail should follow the reader to the note they have landed in
    var art = m.closest && m.closest(".note");
    if (art && art.dataset.id) {
      PENDING = art.dataset.id;
      mark(art.dataset.id);
    }
    paintNav();
  }

  function setQuery(v) {
    var next = (v || "").replace(/^\s+|\s+$/g, "").toLowerCase();
    if (next === query) return;
    query = next;
    WORDS = search() ? search().words(query) : [];
    var clear = byId("note-q-clear");
    if (clear) clear.hidden = !query;
    applyFilter();
  }

  /* ---------- filter ---------- */

  /* Week numbers run across the whole year, not from 1 inside each block, so the chip is labelled with the number the roster carries.
     The number, not w.label: those are long enough to be headings, not chips. */
  function weekKey(w) { return (w && w.n != null) ? String(w.n) : "off"; }

  function weekDefs() {
    var defs = [{ k: "all", label: "All", n: lectures().length }];
    WEEKS.forEach(function (w) {
      var k = weekKey(w);
      defs.push({
        k: k,
        label: k === "off" ? "Unscheduled" : "Week " + k,
        n: (w.lectures || []).length
      });
    });
    return defs;
  }

  function matches(lec) {
    return (week === "all" || WK[lec.key] === week) && hit(lec.key);
  }

  function applyFilter() {
    var shown = 0;
    /* every highlight from the last query comes off before this one goes on,
       and a note that is about to be hidden is left clean rather than carrying
       marks nobody can see */
    unmark();
    var s = search();
    var paint = s ? s.paintWords(WORDS) : [];
    var budget = paint.length ? s.MARK_BUDGET : 0;
    var shownKeys = [];
    lectures().forEach(function (lec) {
      var art = byId("n-" + lec.key);
      if (!art) return;
      var ok = matches(lec);
      art.hidden = !ok;
      if (ok) { shown++; shownKeys.push(lec.key); }
    });

    /* ordered before painting, so the mark budget is spent on the best notes
       rather than on whichever came first in the roster */
    applyOrder(shownKeys);
    [].forEach.call(document.querySelectorAll("#note-stream .note:not([hidden])"), function (art) {
      if (budget > 0) budget -= markHits(art, paint, budget);
    });

    // a week heading survives only while a lecture under it is still visible,
    // and not at all while the stream is ranked rather than in week order
    [].forEach.call(document.querySelectorAll("#note-stream .weekbar"), function (h) {
      if (RANKED) { h.hidden = true; return; }
      var any = false, n = h.nextElementSibling;
      while (n && !n.classList.contains("weekbar")) {
        if (n.classList.contains("note") && !n.hidden) { any = true; break; }
        n = n.nextElementSibling;
      }
      h.hidden = !any;
    });

    /* the index carries the same filter as the stream, read off the rows rather
       than from a lookup, so a roster that repeats an id cannot leave a row
       behind that never hides */
    [].forEach.call(document.querySelectorAll("#note-index .lecrow"), function (row) {
      row.hidden = !((week === "all" || row.dataset.k === week) &&
                     hit(row.dataset.id));
    });

    /* the week headings inside the index earn their line only on All, where the
       numbering restarts at 01 once per week and would otherwise be unreadable.
       A search thins the rows under them, so a heading left with nothing beneath
       it goes too - otherwise the rail reads as a list of empty weeks. */
    [].forEach.call(document.querySelectorAll("#note-index .lecgroup"), function (g) {
      if (week !== "all" || RANKED) { g.hidden = true; return; }
      var any = false, n = g.nextElementSibling;
      while (n && !n.classList.contains("lecgroup")) {
        if (n.classList.contains("lecrow") && !n.hidden) { any = true; break; }
        n = n.nextElementSibling;
      }
      g.hidden = !any;
    });

    /* Nothing is marked before the first scroll, because at the top of the page
       no note has reached the sight line yet - and the note the index was
       pointing at may have just been filtered away. Either way, fall back to the
       first lecture still listed; the observer corrects it to wherever the
       reader actually is as soon as one fires. */
    if (!CURRENT || (IDX[CURRENT] && IDX[CURRENT].hidden)) {
      if (CURRENT && IDX[CURRENT]) IDX[CURRENT].setAttribute("aria-current", "false");
      CURRENT = null;
      var first = document.querySelector("#note-index .lecrow:not([hidden])");
      if (first) mark(first.dataset.id);
    }

    byId("note-empty").hidden = shown > 0;
    collectHits();
    paintHits(shown);
    paintChips();
  }

  function paintHits(shown) {
    var line = byId("note-q-count");
    if (!line) return;
    // a query with no word past the floor narrows nothing, so it has no count
    line.hidden = !WORDS.length;
    line.textContent = shown === 1 ? "1 lecture matches"
                                   : shown + " lectures match, best first";
  }

  function counts() {
    var all = lectures();
    return { all: all.length, written: all.filter(written).length };
  }

  function paintChips() {
    [].forEach.call(document.querySelectorAll("#note-week-chips .chip"), function (b) {
      b.setAttribute("aria-pressed", week === b.dataset.k ? "true" : "false");
    });
  }

  function paintCoverage() {
    var c = counts();
    var tc = byId("tc-notes");
    if (tc) tc.textContent = c.written + "/" + c.all;
  }

  /* ---------- boot ---------- */

  function buildRail() {
    /* a page cached from before the week filter shipped still has to work */
    var box = byId("note-week-chips");
    if (box) {
      weekDefs().forEach(function (d) {
        var b = el("button", "chip");
        b.type = "button";
        b.dataset.k = d.k;
        b.setAttribute("aria-pressed", d.k === "all" ? "true" : "false");
        b.appendChild(document.createTextNode(d.label));
        b.appendChild(el("span", "n", String(d.n)));
        b.addEventListener("click", function () { week = d.k; applyFilter(); });
        box.appendChild(b);
      });
    }

    buildSearch();
    buildIndex();
  }

  function buildSearch() {
    /* a page cached from before the search shipped still has to work */
    var box = byId("note-q");
    if (!box) return;

    /* Debounced, because every keystroke re-filters the stream and re-walks
       the text nodes of whatever still matches. 150ms is below the gap between
       two typed characters and above the cost of one pass. */
    box.addEventListener("input", function () {
      if (QT) window.clearTimeout(QT);
      QT = window.setTimeout(function () { setQuery(box.value); }, 150);
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape" || e.keyCode === 27) {
        box.value = "";
        setQuery("");
        return;
      }
      if (e.key === "Enter" || e.keyCode === 13) {
        /* Enter would submit if this box were ever wrapped in a form, and the
           debounce may not have run yet on a fast typist's last keystroke. */
        e.preventDefault();
        if (QT) { window.clearTimeout(QT); QT = null; setQuery(box.value); }
        goHit(e.shiftKey ? -1 : 1);
      }
    });

    var clear = byId("note-q-clear");
    if (clear) {
      clear.addEventListener("click", function () {
        box.value = "";
        setQuery("");
        box.focus();
      });
    }

    var prev = byId("note-nav-prev"), next = byId("note-nav-next");
    if (prev) prev.addEventListener("click", function () { goHit(-1); });
    if (next) next.addEventListener("click", function () { goHit(1); });

    document.addEventListener("keydown", function (e) {
      /* "/" jumps to the box, as it does in the bank; portal.js holds the
         guards, among them that the notes tab is the one showing */
      var s = search();
      if (s && s.jumpKey(e, box, "panel-notes")) return;

      /* F3 and ctrl/cmd-G are the find-again keys every browser already uses,
         and here they should walk THIS search rather than open the browser's,
         which cannot see inside a filtered-out note. */
      if (!query || !HITS.length) return;
      var again = (e.key === "F3" || e.keyCode === 114) ||
                  ((e.ctrlKey || e.metaKey) && (e.key === "g" || e.key === "G"));
      if (!again) return;
      e.preventDefault();
      goHit(e.shiftKey ? -1 : 1);
    });
  }

  function buildStream() {
    var stream = byId("note-stream"), frag = document.createDocumentFragment();

    /* the same head the questions tab gives each source family, so the notes
       open by saying what they are rather than dropping straight into week 1 */
    var c = counts();
    var head = el("div", "fam-head");
    var title = el("div", "fam-title");
    title.appendChild(el("h2", null, "Lecture notes"));
    head.appendChild(title);
    /* the key to the objectives highlighter, on a block whose notes carry it */
    if (JSON.stringify(WEEKS).indexOf('class=\\"lo\\"') !== -1) {
      var key = el("p", "fam-key");
      key.appendChild(el("mark", "lo", "Highlighted"));
      key.appendChild(document.createTextNode(" text is what the lecture\u2019s learning " +
        "objectives ask for."));
      if (JSON.stringify(WEEKS).indexOf('class=\\"hy\\"') !== -1) {
        key.appendChild(document.createTextNode(" A "));
        key.appendChild(el("span", "hy", "\u2605"));
        key.appendChild(document.createTextNode(" marks what comes up in the practice questions."));
      }
      head.appendChild(key);
    }
    /* a block charted before its lectures were taught says so once, here,
       rather than repeating the same warning on top of every note */
    if (NOTES_DRAFT) {
      var dr = el("div", "callout k-warning");
      dr.appendChild(el("span", "ct", "Draft"));
      dr.appendChild(el("p", null, NOTES_DRAFT));
      head.appendChild(dr);
    }
    frag.appendChild(head);

    WEEKS.forEach(function (w) {
      var wb = el("div", "weekbar");
      wb.appendChild(el("h3", null, w.label || ("Week " + w.n)));
      frag.appendChild(wb);
      (w.lectures || []).forEach(function (lec) {
        frag.appendChild(lec.hasNote === true ? shared().build(lec, { block: BLOCK.name, slug: BLOCK.slug, lecq: BLOCK.lecq, imaging: BLOCK.imaging })
                         : lec.coveredBy ? buildCovered(lec) : buildGap(lec));
      });
    });

    var empty = el("div", "empty", "Nothing matches that filter.");
    empty.id = "note-empty";
    empty.hidden = true;
    frag.appendChild(empty);

    stream.innerHTML = "";
    stream.appendChild(frag);
  }

  /* the notes are long enough that scrolling back by hand is a chore, so the
     tab carries the same pill the questions tab does, with only the way to the
     top on it. It is inside the notes panel, so switching tabs takes it away. */
  function initTop() {
    var bar = byId("notebar");
    if (!bar) return;
    var queued = false;

    byId("nb-top").addEventListener("click", function () {
      var still = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try { window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); }
      catch (e) { window.scrollTo(0, 0); }
    });

    function paint() { bar.hidden = window.pageYOffset <= 400; }
    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () { queued = false; paint(); });
    }, { passive: true });
    paint();
  }

  /* The rail takes 250px of a page that is mostly notes, so it can be tucked
     away to give the notes the width, and brought back from a tab on the left
     edge. The choice is remembered on this device. Below 960px the rail sits
     above the notes instead of beside them, so there is nothing to tuck. */
  var TUCK_KEY = "nsq.railTucked";

  function initTuck() {
    var shell = byId("panel-notes");
    var rail = shell && shell.querySelector(".rail");
    if (!rail) return;

    var hide = document.createElement("button");
    hide.type = "button";
    hide.className = "rail-tuck";
    hide.textContent = "\u00ab Hide sidebar";
    hide.title = "Tuck the sidebar away to give the notes more room";
    rail.insertBefore(hide, rail.firstChild);

    var show = document.createElement("button");
    show.type = "button";
    show.className = "rail-show";
    show.textContent = "Sidebar \u00bb";
    show.title = "Bring back the lecture list";
    shell.appendChild(show);

    function set(tucked, remember) {
      shell.classList.toggle("is-tucked", tucked);
      hide.setAttribute("aria-expanded", tucked ? "false" : "true");
      show.setAttribute("aria-expanded", tucked ? "false" : "true");
      if (remember) {
        try { window.localStorage.setItem(TUCK_KEY, tucked ? "1" : "0"); } catch (e) {}
      }
    }
    hide.addEventListener("click", function () { set(true, true); show.focus(); });
    show.addEventListener("click", function () { set(false, true); hide.focus(); });

    var saved = null;
    try { saved = window.localStorage.getItem(TUCK_KEY); } catch (e) {}
    set(saved === "1", false);
  }

  /* ---------- a link straight to one note ---------- */

  /* b1.html#n-b1-w1-02 lands on that lecture, and b1.html#n-b1-w1-02&q=thyroid
     storm (the landing page's search) on the first place in it those words
     appear, highlighted. Read once the stream is built,
     again once the pathways have drawn because drawing swaps text for taller
     diagrams and moves everything below them, and again on every hashchange,
     because a same-document hash change never reloads the page and boot runs
     only once. A hash naming a note the roster lacks does nothing, which is
     better than a scroll to nowhere. */
  /* Lectures that changed week or block, old id to new, so a saved link still
     finds them. For example: { "heart-w2-01": "lungs-w3-02" } */
  var MOVED = {};
  function movedTo(id) {
    return Object.prototype.hasOwnProperty.call(MOVED, id) ? MOVED[id] : null;
  }

  function wantedNote() {
    var h = window.location.hash || "";
    var old = h.indexOf("#n-") === 0 ? movedTo(h.slice(3).split("&q=")[0]) : null;
    if (old) {
      var rest = h.slice(3).split("&q=")[1], to = "#n-" + old + (rest ? "&q=" + rest : "");
      if (old.split("-")[0] !== BLOCK.slug) {
        window.location.replace(old.split("-")[0] + ".html" + to);
        return null;
      }
      try { window.history.replaceState(null, "", to); } catch (e) {}
      h = to;
    }
    if (h.indexOf("#n-") !== 0) return null;
    var parts = h.slice(3).split("&q=");
    var q = "";
    try { q = parts[1] ? decodeURIComponent(parts[1]) : ""; } catch (e) {}
    /* a link to either half of a merged lecture lands on the one note */
    return { id: FOLD[parts[0]] || parts[0], q: q };
  }

  var LANDED = { hash: null, spot: null };   // the word a search link was marked on, once per link

  /* the search link's words painted inside the one note, and the first of them;
     the next search in the sidebar clears them like any other marks */
  function spotFor(art, q) {
    if (LANDED.hash === window.location.hash) return LANDED.spot;
    LANDED.hash = window.location.hash;
    LANDED.spot = null;
    var s = search();
    if (!q || !s) return null;
    unmark();
    markHits(art, s.words(q.toLowerCase()), s.MARK_BUDGET);
    HITS = [].slice.call(art.querySelectorAll("mark.hit"));
    /* the first place the words sit together (one sentence, list item or table
       row), else simply the first of them */
    var words = s.words(q.toLowerCase());
    AT_HIT = HITS.length ? 0 : -1;
    for (var i = 0; i < HITS.length; i++) {
      var near = HITS[i].closest("p, li, tr, h3, h4, figcaption") || HITS[i].parentNode;
      var text = (near.textContent || "").toLowerCase();
      if (words.every(function (w) { return text.indexOf(w) !== -1; })) { AT_HIT = i; break; }
    }
    if (AT_HIT >= 0) {
      HITS[AT_HIT].classList.add("on");
      LANDED.spot = HITS[AT_HIT];
    }
    return LANDED.spot;
  }

  function goToWanted() {
    var want = wantedNote();
    var art = want ? byId("n-" + want.id) : null;
    if (!art) return;
    var spot = spotFor(art, want.q);
    /* already where goTo aims means the earlier scroll landed, and scrolling
       again would only restart it */
    var at = spot || art;
    var gap = spot ? (window.innerHeight - spot.getBoundingClientRect().height) / 2 : 16 + barH();
    if (Math.abs(at.getBoundingClientRect().top - gap) < 2) return;
    goTo(want.id, spot);
  }

  var GSEC_SKIP = /(^|\s)(note-head|covers|note-pdfs|note-title|guide-row|note-imaging|note-qbank|lo-empty|callout|keypoints|framing|has-chart|gsec)(\s|$)/;

  function isDark() { return document.documentElement.getAttribute("data-theme") === "dark"; }

  // where a guide section goes: after the note's section (a heading and what
  // follows it) that shares the most words with the guide section's title
  // and aim, the heading counting three times over; else at the note's end
  function placeFor(art, g) {
    var want = terms({ short: g.title, text: g.aim || "", parts: [] });
    var blocks = [].filter.call(art.children, function (b) { return !GSEC_SKIP.test(b.className || ""); });
    var secs = [], cur = null;
    blocks.forEach(function (b) {
      if (isHeadBlock(b) || !cur) { cur = { blocks: [], head: isHeadBlock(b) ? b.textContent : "" }; secs.push(cur); }
      cur.blocks.push(b);
    });
    function count(text) {
      var have = Object.create(null), n = 0;
      ((text || "").toLowerCase().match(/[a-z][a-z0-9]+/g) || []).forEach(function (w) {
        var t = stem(w);
        if (want.indexOf(t) !== -1 && !have[t]) { have[t] = true; n++; }
      });
      return n;
    }
    var best = null, bestN = 1;
    if (g.at) {
      secs.forEach(function (sec) { if (!best && sec.head.indexOf(g.at) !== -1) best = sec; });
    }
    var own = art.querySelector('h5[data-g~="' + g.id + '"]');
    if (own) secs.forEach(function (sec) { if (sec.blocks[0].contains(own)) best = sec; });
    if (best) return best.blocks[best.blocks.length - 1];
    secs.forEach(function (sec) {
      var body = sec.blocks.map(function (b) { return b.textContent; }).join(" ");
      var n = count(sec.head) * 3 + count(body);
      if (n > bestN) { bestN = n; best = sec; }
    });
    return best ? best.blocks[best.blocks.length - 1] : null;
  }

  function fitFrame(f) {
    var d = f.contentDocument;
    if (!d || !d.body) return;
    var a = d.querySelector("article.sheet") || d.body;
    var h = Math.ceil(a.getBoundingClientRect().bottom + (f.contentWindow.pageYOffset || 0));
    if (h > 40 && Math.abs(h - f.offsetHeight) > 1) f.style.height = h + "px";
  }

  function themeFrame(f) {
    var d = f.contentDocument;
    if (!d || !d.documentElement) return;
    var dark = isDark(), root = d.documentElement;
    if (d.body && d.body.getAttribute("data-embed") !== "light") root.setAttribute("data-theme", dark ? "dark" : "light");
    // a page marked data-embed="light" always stays light
    else root.classList.remove("dark");
    // a frame whose light or dark differs from its page's is painted an opaque backdrop
    f.style.colorScheme = f.contentWindow.getComputedStyle(root).colorScheme;
  }

  function loadFrame(box) {
    if (box.querySelector("iframe")) return;
    var f = document.createElement("iframe");
    f.title = box.getAttribute("data-title") + " (animation)";
    f.setAttribute("scrolling", "no");
    var src = box.getAttribute("data-src");
    f.src = src + (src.indexOf("?") === -1 ? "?" : "&") + "theme=" + (isDark() ? "dark" : "light");
    f.addEventListener("load", function () {
      box.classList.add("is-on");
      themeFrame(f);
      fitFrame(f);
      try {
        var W = f.contentWindow, a = f.contentDocument.querySelector("article.sheet") || f.contentDocument.body;
        if (W.ResizeObserver) new W.ResizeObserver(function () { fitFrame(f); }).observe(a);
      } catch (e) {}
      // the guide's script settles its layout over the first moments
      [300, 1200, 3000].forEach(function (t) { window.setTimeout(function () { fitFrame(f); }, t); });
    });
    box.appendChild(f);
  }

  function addSection(art, g, slug) {
    /* folded to one line, so it stays an extra beside the note: the frame
       is made only when it is first opened */
    var sec = el("details", "gsec");
    sec.id = "g-" + art.getAttribute("data-id") + "-" + g.id;
    var head = el("summary", "gsec-head");
    head.appendChild(el("span", "gsec-lab", "\u25B6 Animation"));
    head.appendChild(el("span", "gsec-t", g.title));
    head.appendChild(el("span", "spacer"));
    var full = el("button", "gsec-full", "\u26F6 Full screen");   // animfull.js
    full.type = "button";
    full.setAttribute("aria-label", "Full screen: " + g.title);
    head.appendChild(full);
    sec.appendChild(head);
    var box = el("div", "gsec-frame");
    box.setAttribute("data-src", g.src || "guides/s/" + slug + "-" + g.id + ".html");
    box.setAttribute("data-title", g.title);
    sec.appendChild(box);
    sec.appendChild(el("p", "gsec-print", "An animation: open the notes online to use it."));
    sec.addEventListener("toggle", function () { if (sec.open) loadFrame(box); });
    return sec;
  }

  /* the list of animations is one line until it is opened; the choice holds
     for every note, and is remembered */
  var GUIDES = false;
  try { GUIDES = localStorage.getItem("nsq.guidesOpen") === "1"; } catch (e) { /* private window */ }
  function guidesOpen(on) {
    GUIDES = on;
    try { localStorage.setItem("nsq.guidesOpen", on ? "1" : "0"); } catch (e) { /* private window */ }
    [].forEach.call(document.querySelectorAll(".guide-row"), function (r) {
      r.classList.toggle("is-shut", !on);
      r.querySelector(".guide-fold").setAttribute("aria-expanded", on ? "true" : "false");
    });
  }

  function addGuides() {
    if (!window.fetch) return;
    if (!BLOCK.guv) return;
    fetch("data/guides.json" + (BLOCK.guv ? "?v=" + BLOCK.guv : ""))
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var lec = (d && d.lectures) || {};
        var objs = (d && d.objectives) || {}, per = (d && d.lecture_objectives) || {};
        Object.keys(per).forEach(function (k) {
          OBJ[k] = per[k].map(function (key) { return objs[key]; }).filter(Boolean);
        });
        /* a merged note carries both halves' animations and objectives, once each */
        Object.keys(FOLD).forEach(function (k) {
          var to = FOLD[k], a = lec[to] || [], o = OBJ[to] || [];
          lec[to] = a.concat((lec[k] || []).filter(function (g) {
            return !a.some(function (x) { return x.page === g.page && x.id === g.id; });
          }));
          OBJ[to] = o.concat((OBJ[k] || []).filter(function (x) { return o.indexOf(x) === -1; }));
        });
        if (OBJP) OBJP.refresh();

        [].forEach.call(document.querySelectorAll("#note-stream article.note[data-id]"), function (art) {
          // only the sections that have an animation to show
          var links = (lec[art.getAttribute("data-id")] || []).filter(function (g) { return g.anim; });
          if (!links.length || art.querySelector(".guide-row")) return;
          var row = el("div", "guide-row");
          var fold = el("button", "guide-fold", "Animations (" + links.length + ")");
          fold.type = "button";
          fold.addEventListener("click", function () { guidesOpen(!GUIDES); });
          row.appendChild(fold);
          var tail = art.querySelector(":scope > .note-qbank");
          links.forEach(function (g) {
            var slug = g.page.replace(/\.html$/, "").toLowerCase();
            var sec = addSection(art, g, slug);
            var after = placeFor(art, g);
            if (after) {
              // after the section's last block, and after any guide section
              // already placed there, so several keep the map's order
              var at = after.nextSibling;
              while (at && at.classList && at.classList.contains("gsec")) at = at.nextSibling;
              art.insertBefore(sec, at);
            } else {
              art.insertBefore(sec, tail);
            }
            var a = el("a", "guide-link", g.title);
            a.href = "#" + sec.id;
            a.title = "Jump to this animation further down the note";
            a.addEventListener("click", function (e) {
              e.preventDefault();
              sec.open = true;
              var y = sec.getBoundingClientRect().top + window.pageYOffset - barH() - 12;
              window.scrollTo({ top: y, behavior: "smooth" });
            });
            row.appendChild(a);
          });
          row.classList.toggle("is-shut", !GUIDES);
          fold.setAttribute("aria-expanded", GUIDES ? "true" : "false");
          // under the key points when there are some, so those stay the first thing read
          var head = art.querySelector(":scope > .keypoints") || art.querySelector(".note-head");
          if (head && head.nextSibling) art.insertBefore(row, head.nextSibling);
          else art.appendChild(row);
        });

        // the sections follow the notes' light or dark theme
        if (window.MutationObserver) {
          new window.MutationObserver(function () {
            [].forEach.call(document.querySelectorAll(".gsec-frame iframe"), themeFrame);
          }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        }
        window.addEventListener("resize", function () {
          [].forEach.call(document.querySelectorAll(".gsec-frame iframe"), fitFrame);
        });
      })
      .catch(function () { /* no guides for this block */ });
  }

  /* ---------- the lecture objectives: focus mode and the panel ---------- */

  /* Focus hides everything in a note that no learning objective asks for:
     whatever carries no yellow highlight (mark.lo). It works down the note
     the way a reader would cross things out. A block with no highlight goes;
     a list or table that has one keeps only the items or rows that do. But a
     highlight that labels what comes under it (a table's column heading, a
     bullet with sub-bullets, a line ending in a colon, a table's title) keeps
     all of that too, since the label alone teaches nothing. A heading stays
     while anything under it does; a figure or pathway stays with its section.
     A note with no highlights at all says so rather than going blank. The
     classes are worked out once per note, the first time
     focus is switched on, and focus itself is one class on the stream. */
  var FOCUS_KEY = "nsq.loFocus";
  var MIN_KEY = "nsq.objMin";
  var HY_KEY = "nsq.hyFocus";
  var FOLD_KEY = "nsq.foldMore";
  var KEEP = /(^|\s)(note-head|covers|note-pdfs|note-title|framing|keypoints|has-chart|guide-row|note-imaging|note-qbank|lo-empty|callout|gsec)(\s|$)/;
  /* what the switches keep: an objective's lines (highlighted, or tagged with
     its number), the lines a bank question tests (the star), or either */
  var LO = "mark.lo,[data-o]", HY = ".hy";
  var ON = { lo: false, hy: false };
  var SEL = LO;
  var HEAD = /^H[1-6]$/;
  var PRUNE = /^(UL|OL|LI|TABLE|THEAD|TBODY|TFOOT|TR|DIV|SECTION|BLOCKQUOTE|DETAILS|DL)$/;

  function hasLo(n) { return !!(n.querySelector && n.querySelector(SEL)); }

  /* a bullet whose own words, not just its sub-bullets', are highlighted */
  function ownLo(li) {
    return [].some.call(li.querySelectorAll(SEL), function (m) { return m.closest("li") === li; });
  }

  /* a highlighted line ending in a colon: what follows it is its content */
  function leadsIn(n) {
    return !!n && hasLo(n) && /:\s*$/.test(n.textContent);
  }

  /* a last line that is all highlight, right above a table: the table's title */
  function titles(n, table) {
    if (!n || !/(^|\s)tblock(\s|$)/.test(table.className) || !/(^|\s)(cnote|clist)(\s|$)/.test(n.className)) return false;
    var lines = n.querySelectorAll("p, li"), last = lines.length ? lines[lines.length - 1] : n;
    var said = [].reduce.call(last.querySelectorAll("mark.lo"), function (t, m) { return t + m.textContent.trim().length; }, 0);
    return said > 0 && said >= last.textContent.trim().length * 0.75;
  }

  function pruneInside(node) {
    if (node.tagName === "TABLE" && node.tHead && hasLo(node.tHead)) return;
    if (node.tagName === "LI" && ownLo(node)) return;
    [].forEach.call(node.children, function (c) {
      if (c.tagName === "MARK" || leadsIn(c.previousElementSibling)) return;
      if (hasLo(c)) {
        if (PRUNE.test(c.tagName)) pruneInside(c);
        return;
      }
      // a table keeps its header row; a heading inside a block is kept for
      // whatever follows it in the same block
      if (c.tagName === "THEAD" || HEAD.test(c.tagName)) return;
      if (c.tagName === "TR" && c.querySelector("th") && !c.querySelector("td")) return;
      if (/^(LI|TR|P|UL|OL|TABLE|TBODY|DIV|DL|DT|DD|BLOCKQUOTE|FIGURE|DETAILS|SECTION)$/.test(c.tagName)) {
        c.classList.add("lo-x");
      }
    });
  }

  function isHeadBlock(b) {
    var f = b.firstElementChild;
    return b.children.length === 1 && f && HEAD.test(f.tagName);
  }

  function isMain(b) { return /(^|\s)mainpt(\s|$)/.test(b.className); }

  function isPicture(b) { return /(^|\s)(pwblock|figblock)(\s|$)/.test(b.className) || !!b.querySelector("svg, canvas, iframe"); }

  function focusNote(art) {
    if (art.dataset.lo === SEL) return;
    art.dataset.lo = SEL;
    // another switch may have worked this note out already: start it clean
    [].forEach.call(art.querySelectorAll(".lo-x"), function (n) { n.classList.remove("lo-x"); });
    [].forEach.call(art.querySelectorAll(".lo-empty"), function (n) { n.remove(); });
    art.classList.remove("lo-none");
    if (!hasLo(art)) {
      if (!art.classList.contains("is-gap") && !art.classList.contains("is-covered")) {
        art.classList.add("lo-none");
        var p = el("p", "lo-empty", ON.hy && !ON.lo ? "Nothing in this note is starred from the practice questions yet. Switch In practice questions off to read it."
          : "No objective highlights in this note yet. Switch Objectives only off to read it.");
        var head = art.querySelector(".note-head");
        if (head && head.nextSibling) art.insertBefore(p, head.nextSibling);
        else art.appendChild(p);
      }
      return;
    }
    var blocks = [].filter.call(art.children, function (b) { return !KEEP.test(b.className || ""); });
    // sections: a heading block and what follows it, up to the next heading
    var sec = [], secs = [sec];
    blocks.forEach(function (b) {
      if (isHeadBlock(b)) { sec = [b]; secs.push(sec); }
      else sec.push(b);
    });
    secs.forEach(function (s) {
      var anyLo = s.some(hasLo);
      s.forEach(function (b, i) {
        if (i && !isHeadBlock(b) && (leadsIn(s[i - 1]) || titles(s[i - 1], b))) return;
        if (isHeadBlock(b) || isMain(b)) { if (!anyLo) b.classList.add("lo-x"); return; }
        if (isPicture(b) && !hasLo(b)) { if (!anyLo) b.classList.add("lo-x"); return; }
        if (!hasLo(b)) { b.classList.add("lo-x"); return; }
        pruneInside(b);
      });
    });
  }

  function setFocus(which, state, remember) {
    var stream = byId("note-stream");
    if (!stream) return;
    ON[which] = state;
    SEL = ON.lo && ON.hy ? LO + "," + HY : ON.hy ? HY : LO;
    var on = ON.lo || ON.hy;
    if (on) [].forEach.call(stream.querySelectorAll("article.note"), focusNote);
    stream.classList.toggle("lo-focus", on);
    if (remember) {
      try { window.localStorage.setItem(which === "hy" ? HY_KEY : FOCUS_KEY, state ? "1" : "0"); } catch (e) {}
    }
    if (OBJP) OBJP.paintFocus();
    // turning focus on or off moves the page under the reader, so keep the
    // note they were on where they can see it
    if (remember && CURRENT && byId("n-" + CURRENT)) {
      var art = byId("n-" + CURRENT);
      if (art.getBoundingClientRect().top < 0 || art.getBoundingClientRect().top > window.innerHeight) {
        PENDING = CURRENT;
        goTo(CURRENT);
      }
    }
  }

  var STOP = ("about after also and are as at be between both by can clinical describe " +
    "differentiate discuss distinguish each explain features for from how identify " +
    "including interpret into its key list management manage many most not of on or " +
    "other outline role such that the their these this those through to use using " +
    "versus vs what when which with").split(" ");

  function stem(w) { return w.replace(/ae/g, "e").replace(/oe/g, "e").slice(0, 5); }

  function terms(o) {
    var txt = [o.short, o.text].concat((o.parts || []).map(function (p) { return p[0]; })).join(" ");
    var seen = Object.create(null), out = [];
    (txt.toLowerCase().match(/[a-z][a-z0-9]+/g) || []).forEach(function (w) {
      if (w.length < 3 || STOP.indexOf(w) !== -1) return;
      var t = stem(w);
      if (!seen[t]) { seen[t] = true; out.push(t); }
    });
    return out;
  }

  /* A note whose lines carry their objective's number needs no guessing */
  function linesFor(art, o, evenHidden) {
    if (art.querySelector("[data-o]")) {
      var own = [];
      [].forEach.call(art.querySelectorAll('[data-o="' + o.code + '"]'), function (m) {
        var n = m.closest("li, tr, p") || m;
        if (own.indexOf(n) === -1 && (evenHidden || !(n.closest(".lo-focus") && n.closest(".lo-x")))) own.push(n);
      });
      return own;
    }
    var want = terms(o);
    if (!want.length) return [];
    var scored = [];
    [].forEach.call(art.querySelectorAll("li, p, tr, h5, h4, figcaption"), function (n) {
      if (n.closest(".note-head, .guide-row, .note-imaging, .note-qbank, .lo-empty, .covers, .gsec")) return;
      if (!evenHidden && n.closest(".lo-focus") && n.closest(".lo-x")) return;
      // a list item is scored on its own line, not on the items nested in it
      var t = n.cloneNode(true);
      [].forEach.call(t.querySelectorAll("ul, ol"), function (u) { u.remove(); });
      var words = (t.textContent || "").toLowerCase().match(/[a-z][a-z0-9]+/g) || [];
      var have = Object.create(null), n2 = 0;
      words.forEach(function (w) {
        var s = stem(w);
        if (want.indexOf(s) !== -1 && !have[s]) { have[s] = true; n2++; }
      });
      if (n2 >= 2) scored.push({ n: n, s: n2 + (hasLo(n) ? 0.5 : 0) });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    var top = scored.length ? scored[0].s : 0;
    return scored.filter(function (x) { return x.s >= Math.max(2, top - 1.5); })
      .slice(0, 8).map(function (x) { return x.n; })
      .sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
  }

  function initObjectives() {
    var stream = byId("note-stream");
    var shell = byId("panel-notes");
    var rail = shell && shell.querySelector(".rail");
    if (!stream || !rail) return;
    // the switch needs the yellow highlights to filter by; the panel needs
    // only the objectives (data/guides.json), so a block without highlights
    // (psych, for now) still gets its chips
    var anyLo = !!stream.querySelector("mark.lo");

    var box = el("section", "objpanel");
    box.setAttribute("aria-label", "Lecture objectives");
    var top = el("div", "op-top");
    /* "Objectives only": a switch at the top of the notes, under the line
       that explains the highlights, that hides what no objective asks for */
    function makeSwitch(label, title, star) {
      var b = el("button", "lo-switch");
      b.type = "button";
      b.setAttribute("role", "switch");
      b.setAttribute("aria-checked", "false");
      b.title = title;
      b.appendChild(el("span", "lo-knob"));
      var t = el("span", "lo-sw-t");
      if (star) t.appendChild(el("span", "hy", "\u2605 "));
      t.appendChild(document.createTextNode(label));
      b.appendChild(t);
      return b;
    }
    function flip(b, on) { b.setAttribute("aria-checked", on ? "true" : "false"); b.classList.toggle("on", on); }
    var anyHy = !!stream.querySelector(".note .hy"), folds = stream.querySelectorAll("details.more");
    var focus = makeSwitch("Objectives only", "Show only what the learning objectives ask for (the yellow highlights)");
    var tested = makeSwitch("In practice questions", "Show only the lines that come up in the practice questions (the stars)", true);
    var fold = makeSwitch("Hide fine detail", "Fold doses, trial numbers and long lists");
    /* Under the Lecture notes heading, below the line that explains the yellow
       and the star. Each shows only on a block it can do something for. */
    var swRow = el("div", "lo-row");
    swRow.setAttribute("role", "group");
    swRow.setAttribute("aria-label", "View options");
    /* On a phone the closed panel would float over the note's own buttons, so
       it is put away altogether and this button, in the pinned row, opens it */
    var opener = el("button", "lo-switch op-open", "Lecture objectives");
    opener.type = "button";
    opener.addEventListener("click", function () { setMin(!box.classList.contains("is-min"), true); });
    swRow.appendChild(opener);
    if (anyLo) swRow.appendChild(focus);
    if (anyHy) swRow.appendChild(tested);
    if (folds.length) swRow.appendChild(fold);
    // nothing in it but the phone's button: no row on a wide screen
    if (swRow.children.length === 1) swRow.classList.add("lo-solo");
    var headBox = stream.querySelector(".fam-head");
    // beside the heading rather than in it, so it can stay in view down the page
    if (headBox) headBox.parentNode.insertBefore(swRow, headBox.nextSibling);
    else stream.insertBefore(swRow, stream.firstChild);
    function setFold(on, remember) {
      [].forEach.call(folds, function (d) { d.open = !on; });
      flip(fold, on);
      if (remember) { try { window.localStorage.setItem(FOLD_KEY, on ? "1" : "0"); } catch (e) {} }
    }
    tested.addEventListener("click", function () { setFocus("hy", !ON.hy, true); });
    fold.addEventListener("click", function () { setFold(fold.getAttribute("aria-checked") !== "true", true); });
    var more = el("button", "op-btn op-icon", "\u2922");
    more.type = "button";
    more.title = "Show every objective for this lecture";
    more.setAttribute("aria-label", "Show every objective");
    var min = el("button", "op-btn op-icon", "\u2013");
    min.type = "button";
    min.title = "Minimise the objectives";
    min.setAttribute("aria-label", "Minimise the objectives");
    top.appendChild(el("span", "op-lab", "Objectives"));
    top.appendChild(el("span", "spacer"));
    top.appendChild(more);
    top.appendChild(min);
    box.appendChild(top);
    var chips = el("div", "op-chips");
    box.appendChild(chips);
    rail.appendChild(box);

    var card = el("div", "op-card");
    card.hidden = true;
    card.setAttribute("role", "dialog");
    document.body.appendChild(card);

    var lecId = null, all = false, pinned = null, lit = [], hideT = 0, hiddenHits = 0, holdUntil = 0;

    function unlight() {
      lit.forEach(function (n) { n.classList.remove("obj-hit"); });
      lit = [];
      [].forEach.call(chips.querySelectorAll(".op-chip.on"), function (c) {
        c.classList.remove("on");
        c.setAttribute("aria-pressed", "false");
      });
    }

    function list() { return (lecId && OBJ[lecId]) || []; }

    function place(chip) {
      var r = chip.getBoundingClientRect(), b = box.getBoundingClientRect();
      var w = card.offsetWidth || 320, h = card.offsetHeight || 140;
      // the visible area, which is what a fixed box is placed in
      var vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
      var x, y;
      if (b.right + w + 24 < vw) {
        x = b.right + 12;
        y = Math.max(12, Math.min(r.top + r.height / 2 - h / 2, vh - h - 12));
      } else {
        // no room beside the panel (a phone, the panel at the foot): above it
        x = Math.max(8, Math.min(r.left, vw - w - 8));
        y = Math.max(8, b.top - h - 10);
      }
      card.style.left = Math.round(x) + "px";
      card.style.top = Math.round(y) + "px";
    }

    function openCard(o, chip, details) {
      window.clearTimeout(hideT);
      card.innerHTML = "";
      var h = el("div", "opc-top");
      h.appendChild(el("span", "opc-unit", o.unit));
      h.appendChild(el("span", "opc-code", "Obj " + o.code));
      card.appendChild(h);
      card.appendChild(el("p", "opc-text", o.text));
      if (details && o.parts && o.parts.length) {
        var dl = el("dl", "opc-parts");
        o.parts.forEach(function (p) {
          dl.appendChild(el("dt", null, p[0]));
          dl.appendChild(el("dd", null, p[1]));
        });
        card.appendChild(dl);
      }
      var ft = el("div", "opc-ft");
      var on = chip.classList.contains("on");
      var hint = "Click chip to highlight on page";
      if (on && lit.length) hint = "Lit up on the page \u00b7 click the chip again to clear";
      else if (on && hiddenHits) hint = "The lines that answer it are hidden \u00b7 switch Objectives only off to see them";
      else if (on) hint = "No line in this note matches it closely";
      ft.appendChild(el("span", "opc-hint", hint));
      if (o.parts && o.parts.length) {
        var d = el("button", "opc-more", details ? "Less" : "Details \u2922");
        d.type = "button";
        d.addEventListener("click", function () {
          pinned = details ? null : o;
          openCard(o, chip, !details);
        });
        ft.appendChild(d);
      }
      card.appendChild(ft);
      card.hidden = false;
      place(chip);
    }

    function closeSoon() {
      window.clearTimeout(hideT);
      hideT = window.setTimeout(function () { if (!pinned) card.hidden = true; }, 160);
    }

    // the card redraws itself on Details, so the button clicked is gone from
    // the page by the time the click reaches the document's close-on-click
    card.addEventListener("click", function (e) { e.stopPropagation(); });
    card.addEventListener("mouseenter", function () { window.clearTimeout(hideT); });
    card.addEventListener("mouseleave", closeSoon);
    document.addEventListener("click", function (e) {
      if (!pinned || card.hidden) return;
      if (card.contains(e.target) || box.contains(e.target)) return;
      pinned = null;
      card.hidden = true;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !card.hidden) { pinned = null; card.hidden = true; }
    });
    window.addEventListener("scroll", function () { if (!pinned) card.hidden = true; }, { passive: true });

    function paint() {
      unlight();
      chips.innerHTML = "";
      var os = list();
      var art = lecId ? byId("n-" + lecId) : null;
      var name = art ? (art.querySelector(".note-head h4") || {}).textContent : "";
      shown();
      if (!os.length) {
        more.hidden = true;
        return;
      }
      more.hidden = os.length <= 4;
      more.setAttribute("aria-pressed", all ? "true" : "false");
      os.forEach(function (o, i) {
        if (!all && i >= 4) return;
        var c = el("button", "op-chip");
        c.type = "button";
        c.setAttribute("aria-pressed", "false");
        c.appendChild(el("span", "opc-n", o.code));
        c.appendChild(el("span", "opc-s", o.short));
        // only a note tagged by objective can say that one has no line
        if (art && art.querySelector("[data-o]") && !linesFor(art, o, true).length) {
          c.classList.add("is-gap");
          c.appendChild(el("span", "opc-gap", "not in text"));
        }
        c.addEventListener("mouseenter", function () { if (!pinned) openCard(o, c, false); });
        c.addEventListener("mouseleave", function () { if (!pinned) closeSoon(); });
        c.addEventListener("focus", function () { if (!pinned) openCard(o, c, false); });
        c.addEventListener("blur", function () { if (!pinned) closeSoon(); });
        c.addEventListener("click", function () {
          var was = c.classList.contains("on");
          unlight();
          if (!was && art) {
            c.classList.add("on");
            c.setAttribute("aria-pressed", "true");
            lit = linesFor(art, o);
            lit.forEach(function (n) { n.classList.add("obj-hit"); });
            hiddenHits = lit.length ? 0 : linesFor(art, o, true).length;
            if (lit.length) {
              var r = lit[0].getBoundingClientRect();
              if (r.top < 80 || r.bottom > window.innerHeight - 40) {
                PENDING = lecId;
                // near a note's top the scroll can briefly read as the note
                // before; hold the panel (and its outlines) till it settles
                holdUntil = Date.now() + 1600;
                window.scrollBy({ top: r.top - window.innerHeight / 3, behavior: "smooth" });
              }
            }
          }
          // a clicked chip keeps its card open while the page scrolls to the
          // lines it lit; clicking it again puts both away
          if (was) { pinned = null; card.hidden = true; return; }
          var deep = pinned === o && !!card.querySelector(".opc-parts");
          pinned = o;
          openCard(o, c, deep);
        });
        chips.appendChild(c);
      });
      if (!all && os.length > 4) {
        var rest = el("button", "op-rest", "+" + (os.length - 4) + " more");
        rest.type = "button";
        rest.addEventListener("click", function () { all = true; paint(); });
        chips.appendChild(rest);
      }
    }

    function setMin(on, remember) {
      box.classList.toggle("is-min", on);
      min.textContent = on ? "+" : "\u2013";
      min.title = on ? "Show the objectives" : "Minimise the objectives";
      min.setAttribute("aria-label", min.title);
      min.setAttribute("aria-expanded", on ? "false" : "true");
      opener.setAttribute("aria-expanded", on ? "false" : "true");
      opener.classList.toggle("on", !on);
      if (on) { pinned = null; card.hidden = true; }
      if (remember) {
        try { window.localStorage.setItem(MIN_KEY, on ? "1" : "0"); } catch (e) {}
      }
    }

    focus.addEventListener("click", function () {
      setFocus("lo", !ON.lo, true);
    });
    more.addEventListener("click", function () { all = !all; paint(); });
    min.addEventListener("click", function () { setMin(!box.classList.contains("is-min"), true); });

    OBJP = {
      show: function (id) {
        if (id === lecId || Date.now() < holdUntil) return;
        lecId = id;
        all = false;
        pinned = null;
        card.hidden = true;
        paint();
      },
      refresh: paint,
      paintFocus: function () {
        flip(focus, ON.lo);
        flip(tested, ON.hy);
        // a kept line inside a fold is a line asked for, so it is shown
        if (ON.lo || ON.hy) [].forEach.call(folds, function (d) { if (hasLo(d)) d.open = true; });
        else setFold(fold.getAttribute("aria-checked") === "true", false);
      }
    };

    /* "Hide sidebar" takes the rail off the page, and the panel with it, and
       on a phone the rail stops being sticky and scrolls away. Either way the
       panel moves out to the page itself (a fixed box inside the shell lands
       wherever the shell's layout puts it) and floats in the corner. */
    var narrow = window.matchMedia ? window.matchMedia("(max-width:960px)") : null;
    function shown() {
      box.hidden = !!shell.hidden || !list().length;
      opener.hidden = !list().length;
      if (box.hidden) { pinned = null; card.hidden = true; }
    }
    function follow() {
      var float = shell.classList.contains("is-tucked") || !!(narrow && narrow.matches);
      box.classList.toggle("is-float", float);
      shown();
      if (float && box.parentNode !== document.body) document.body.appendChild(box);
      else if (!float && box.parentNode !== rail) rail.appendChild(box);
    }
    follow();
    if (window.MutationObserver) {
      new window.MutationObserver(follow).observe(shell, { attributes: true, attributeFilter: ["class", "hidden"] });
    }
    if (narrow) {
      if (narrow.addEventListener) narrow.addEventListener("change", follow);
      else if (narrow.addListener) narrow.addListener(follow);
    }

    var saved = null, smin = null, shy = null, sfold = null;
    try {
      saved = window.localStorage.getItem(FOCUS_KEY);
      smin = window.localStorage.getItem(MIN_KEY);
      shy = window.localStorage.getItem(HY_KEY);
      sfold = window.localStorage.getItem(FOLD_KEY);
    } catch (e) {}
    // a phone starts minimised: there the panel sits over the note
    setMin(smin === "1" || (smin === null && !!(narrow && narrow.matches)), false);
    setFold(sfold === "1", false);
    if (saved === "1" && anyLo) setFocus("lo", true, false);
    if (shy === "1" && anyHy) setFocus("hy", true, false);
    lecId = CURRENT;
    paint();
  }

  function start(data) {
    WEEKS = (data && data.weeks) || [];
    NOTES_DRAFT = (data && typeof data.draft === "string") ? data.draft : "";
    assignKeys();
    /* the second half of a merged lecture has no row or card of its own: its
       material is in the first half's note, and its id leads there */
    WEEKS.forEach(function (w) {
      w.lectures = (w.lectures || []).filter(function (l) {
        if (l.folded && l.coveredBy) FOLD[l.key] = l.coveredBy.key;
        return !FOLD[l.key];
      });
    });
    WEEKS.forEach(function (w) {
      (w.lectures || []).forEach(function (l) { WK[l.key] = weekKey(w); });
    });
    buildRail();
    buildStream();
    addGuides();
    snapshotOrder();
    indexText();
    paintCoverage();
    applyFilter();
    initSpy();
    initTop();
    initTuck();
    initObjectives();
    initFilterBar();
    goToWanted();
    shared().drawPathways(byId("note-stream")).then(goToWanted);
    window.addEventListener("hashchange", goToWanted);
  }

  window.HUB_NOTES = {
    boot: function () {
      if (booted) return;
      booted = true;
      fetch("data/notes/" + BLOCK.slug + ".json" +
            /* build_pages.py stamps the file's content hash here. Without it this
               one fetch was the only thing on the page with no cache busting, so a
               browser could keep serving the previous deploy's bank however hard
               you refreshed. Older pages carry no hash and simply go without. */
            (BLOCK.nv ? "?v=" + BLOCK.nv : ""))
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(start)
        .catch(function () {
          var stream = byId("note-stream");
          stream.innerHTML = "";
          stream.appendChild(el("div", "empty",
            "The notes could not be loaded. If you are opening this file straight from disk, serve the folder over HTTP instead - browsers block local fetches."));
        });
    }
  };
})();
