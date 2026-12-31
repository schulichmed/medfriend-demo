/* The glossary. A term the course's glossary defines is underlined, once per
   note or explanation, and hovering, focusing or tapping it shows what it
   means and which lecture says so.

   The terms are data: <course>/data/glossary.json, built by tools/glossary.py
   from the notes' own definition tables. A course without the file simply has
   no glossary. Notes and explanations are built lazily and many are hidden
   until opened, so each one is underlined only when it first comes into view,
   which also keeps a 2,000-question bank from being walked all at once.

   ES5, like the rest of the portal. */
(function () {
  "use strict";

  var ROOTS = "article.note, .ans-body";
  var SKIP = /^(A|BUTTON|CODE|DFN|H[1-6]|SCRIPT|STYLE|SVG|TEXTAREA|INPUT|SELECT|LABEL)$/;
  var SKIP_CLASS = /\b(note-head|pathway|qhead|recall-key)\b/;

  var TERMS = [], BY_KEY = Object.create(null), RE = null, tip = null, current = null;

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function load() {
    var v = window.QUIZ_BLOCK && window.QUIZ_BLOCK.gv;
    if (!window.fetch || !v) return;                 // this course has no glossary
    fetch("data/glossary.json?v=" + v)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var names = [];
        (d.terms || []).forEach(function (t) {
          if (!t.term || !t.def) return;
          TERMS.push(t);
          [t.term].concat(t.aka || []).forEach(function (n) {
            BY_KEY[n.toLowerCase()] = t;
            names.push(n);
          });
        });
        if (!names.length) return;
        names.sort(function (a, b) { return b.length - a.length; });   // longest first
        RE = new RegExp("(^|[^A-Za-z0-9-])(" + names.map(esc).join("|") + ")(?![A-Za-z0-9-])", "i");
        watch();
      })
      .catch(function () { /* no glossary for this course */ });
  }

  /* an acronym is only that acronym: "NILM" defines NILM, not "nilm" in a word */
  function accept(hit) {
    var t = BY_KEY[hit.toLowerCase()];
    if (!t) return null;
    var acronym = /^[A-Z0-9]{2,6}$/;
    var named = [t.term].concat(t.aka || []).filter(function (n) {
      return n.toLowerCase() === hit.toLowerCase();
    })[0];
    if (named && acronym.test(named) && hit !== named) return null;
    return t;
  }

  function underline(root) {
    if (!RE || root.getAttribute("data-gl")) return;
    root.setAttribute("data-gl", "1");
    var done = Object.create(null);
    /* the note a term's definition comes from already defines it */
    var own = root.getAttribute("data-id");
    if (own) TERMS.forEach(function (t) { if (t.from && t.from.id === own) done[t.term] = true; });
    var walk = document.createTreeWalker(root, 4, {
      acceptNode: function (n) {
        for (var p = n.parentNode; p && p !== root; p = p.parentNode) {
          if (SKIP.test(p.nodeName.toUpperCase()) || SKIP_CLASS.test(p.className || "")) return 2;
        }
        return 1;
      }
    }, false);
    var nodes = [], n;
    while ((n = walk.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var text = node.nodeValue, m, guard = 0;
      while (text && (m = RE.exec(text)) && guard++ < 20) {
        var t = accept(m[2]);
        var at = m.index + m[1].length;
        if (!t || done[t.term]) {
          /* skip past this hit and look further along the same node */
          var rest = node.splitText(at + m[2].length);
          node = rest; text = rest.nodeValue;
          continue;
        }
        done[t.term] = true;
        var word = node.splitText(at);
        var after = word.splitText(m[2].length);
        var d = document.createElement("dfn");
        d.className = "gl";
        d.tabIndex = 0;
        d.setAttribute("role", "button");
        d.setAttribute("aria-label", m[2] + ": show definition");
        d.setAttribute("data-term", t.term);
        word.parentNode.replaceChild(d, word);
        d.appendChild(word);
        node = after; text = after.nodeValue;
      }
    });
  }

  function watch() {
    var seen = window.IntersectionObserver
      ? new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) { seen.unobserve(e.target); underline(e.target); }
          });
        }, { rootMargin: "300px" })
      : null;
    function add(root) {
      if (root.getAttribute("data-gl")) return;
      if (seen) seen.observe(root); else underline(root);
    }
    [].forEach.call(document.querySelectorAll(ROOTS), add);
    if (window.MutationObserver) {
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          [].forEach.call(m.addedNodes, function (x) {
            if (x.nodeType !== 1) return;
            if (x.matches && x.matches(ROOTS)) add(x);
            if (x.querySelectorAll) [].forEach.call(x.querySelectorAll(ROOTS), add);
          });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  /* ---------- the tip ---------- */

  function show(d) {
    var t = BY_KEY[(d.getAttribute("data-term") || "").toLowerCase()];
    if (!t) return;
    if (!tip) {
      tip = document.createElement("div");
      tip.className = "gl-tip";
      tip.id = "gl-tip";
      tip.setAttribute("role", "tooltip");
      document.body.appendChild(tip);
    }
    tip.innerHTML = "";
    var b = document.createElement("b");
    b.textContent = t.heading || t.term;
    tip.appendChild(b);
    tip.appendChild(document.createTextNode(" " + t.def));
    if (t.from && t.from.title) {
      var s = document.createElement("span");
      s.className = "gl-src";
      s.textContent = "From the note on " + t.from.title;
      tip.appendChild(s);
    }
    tip.hidden = false;
    current = d;
    d.setAttribute("aria-describedby", "gl-tip");
    var r = d.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 24);
    tip.style.width = w + "px";
    var left = Math.max(12, Math.min(r.left + window.scrollX, window.scrollX + window.innerWidth - w - 12));
    tip.style.left = left + "px";
    tip.style.top = (r.bottom + window.scrollY + 6) + "px";
  }

  function hide() {
    if (tip) tip.hidden = true;
    if (current) current.removeAttribute("aria-describedby");
    current = null;
  }

  function dfnOf(e) {
    var x = e.target;
    return x && x.closest ? x.closest("dfn.gl") : null;
  }

  document.addEventListener("mouseover", function (e) { var d = dfnOf(e); if (d) show(d); });
  document.addEventListener("mouseout", function (e) { if (dfnOf(e)) hide(); });
  document.addEventListener("focusin", function (e) { var d = dfnOf(e); if (d) show(d); });
  document.addEventListener("focusout", function (e) { if (dfnOf(e)) hide(); });
  /* a tap: toggle, and a tap anywhere else closes it */
  document.addEventListener("click", function (e) {
    var d = dfnOf(e);
    if (d) { e.preventDefault(); if (current === d && tip && !tip.hidden) hide(); else show(d); }
    else hide();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hide();
    var d = dfnOf(e);
    if (d && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); show(d); }
  });
  window.addEventListener("scroll", hide, { passive: true });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load);
  else load();
})();
