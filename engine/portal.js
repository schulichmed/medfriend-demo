/* Tab strip for a course block page, and the boot for the question bank.

   Notes and Anki are two views of the same week and share a page. Questions
   are not: they live on the course's one qbank.html, where a block is a filter
   value rather than a page, so the third tab is a link out rather than a panel.
   It carries the block in its hash, so arriving there lands pre-filtered.

   The tab lives in the hash, so a link can point straight at the notes and the
   back button steps between them. An old #questions link still works: it is
   redirected to the qbank, filtered to this block. */

(function () {
  "use strict";

  var BLOCK = window.QUIZ_BLOCK;

  var TABS = {
    notes: {
      tab: "tab-notes",
      panel: "panel-notes",
      boot: function () { if (window.HUB_NOTES) window.HUB_NOTES.boot(); }
    },
    anki: {
      tab: "tab-anki",
      panel: "panel-anki",
      boot: function () {}
    }
  };

  /* Where this block's questions went. One place builds it, so the link in the
     tab strip and the redirect below cannot drift apart. */
  function qbankUrl(slug) {
    return "qbank.html#block=" + (slug || BLOCK.slug);
  }

  /* A bookmark or an old link pointing at this block's questions still means
     something; it just means somewhere else now. Replace rather than assign,
     so Back goes where the reader came from instead of bouncing off a redirect.

     Checked on load AND on hashchange, because #questions arriving from a link
     on the page is a same-document navigation: nothing reloads, init never
     runs again, and a load-time check alone would sit there doing nothing. */
  function leftForQbank() {
    if ((window.location.hash || "") !== "#questions") return false;
    window.location.replace(qbankUrl());
    return true;
  }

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

  /* ---------- one note, rendered the same everywhere ---------- */

  /* A lecture's note is shown in two places: the block page's notes tab and
     the bank's note dialog, opened from a question's review line. They have
     to look the same, so the renderer lives here, in the file both pages load,
     and each caller hands in what differs: the block's name, for the tabs a
     figure or pathway opens into. */

  var MERMAID_SRC = "https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.9.1/mermaid.min.js";
  var HEAD_WRAP = 24;             // a table heading longer than this wraps
  var MERMAID = null;             // the one load of the diagram library
  var THEMED = null;              // the theme mermaid was last configured for


  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function buildTable(spec) {
    var wrap = el("div", "ct-wrap");
    var t = el("table", "ct");
    if (spec.cols && spec.cols.length) {
      var thead = el("thead"), tr = el("tr");
      /* Headings are set on one line, which is right for "Mechanism of Action"
         and wrong for anything the extractor mistook for one: a sentence in a
         th sets the column's width by itself, and the first column is sticky,
         so it then covers the table while the content scrolls off to the
         right. Past a short measure the heading wraps instead. */
      spec.cols.forEach(function (c) {
        var th = html("th", null, c);
        if ((th.textContent || "").trim().length > HEAD_WRAP) th.className = "wide";
        tr.appendChild(th);
      });
      thead.appendChild(tr);
      t.appendChild(thead);
    }
    var tb = el("tbody");
    /* a blank first cell means the row belongs to the group named above it, so
       that label spans down the group instead of repeating. First column only:
       anywhere else a blank cell is just a blank cell. */
    var label = null;
    (spec.rows || []).forEach(function (row) {
      var r = el("tr");
      row.forEach(function (cell, i) {
        if (i !== 0) { r.appendChild(html("td", null, cell)); return; }
        if (label && !cell.trim()) { label.rowSpan += 1; return; }
        label = html("td", "rowlab", cell);
        r.appendChild(label);
      });
      tb.appendChild(r);
    });
    t.appendChild(tb);
    wrap.appendChild(t);
    return wrap;
  }

  /* ---------- the medchart, one diagnosis at a time ---------- */

  /* A drawn chart shrunk to the note's column has text too small to read. When
     the chart's content is available (charts/<id>/, the same spec the picture
     is drawn from), the note shows it at reading size instead: the branches on
     top, the picked diagnosis below, and the whole chart one click away. The
     picture stays in the note for print, for a chart whose content is in
     another shape, and for when the content cannot be fetched. */
  var MC = { teal: "#1f6f8b", purple: "#6a4aa8", orange: "#b5600f", blue: "#1f5f9e", magenta: "#a3336b", brown: "#8a5a2b", olive: "#4f6d1f", slate: "#46607a" };

  function chartSpec(src) {
    var at = /\bD\s*=\s*(?=\{)/.exec(src);
    if (!at) return null;
    var i = at.index + at[0].length, from = i, depth = 0, str = false;
    for (; i < src.length; i++) {
      var ch = src.charAt(i);
      if (str) { if (ch === "\\") i++; else if (ch === '"') str = false; }
      else if (ch === '"') str = true;
      else if (ch === "{") depth++;
      else if (ch === "}" && !--depth) break;
    }
    try { var s = JSON.parse(src.slice(from, i + 1)).spec; return s && s.columns && s.sections ? s : null; }
    catch (e) { return null; }
  }

  function mcRich(n, t) {
    String(t).split("**").forEach(function (s, i) { if (s) n.appendChild(i % 2 ? el("strong", null, s) : document.createTextNode(s)); });
    return n;
  }

  // short rows: a label and its answer, or one plain line
  function mcKv(host, rows, ans) {
    rows.forEach(function (r) {
      var kv = Array.isArray(r), line = el("div", kv ? "f-kv" : "f-li");
      if (kv) { line.appendChild(el("b", null, r[0])); if (Array.isArray(r[1])) { var sp = el("span"); r[1].forEach(function (x) { sp.appendChild(mcRich(el("span", "f-bit"), x)); }); line.appendChild(sp); } else line.appendChild(mcRich(el("span"), r[1])); }
      else mcRich(line, r);
      host.appendChild(line);
    });
    if (ans) host.appendChild(el("p", "f-ans", "→ " + ans));
  }

  // a scan from charts/figures.json; click to enlarge
  function mcFig(f) {
    var n = el("figure", "mc-fig"), x = el("button"), im = el("img");
    x.type = "button"; x.title = "Enlarge";
    im.src = f.src; im.alt = f.caption;
    x.appendChild(im); n.appendChild(x);
    n.appendChild(el("figcaption", null, f.caption));
    x.addEventListener("click", function () {
      var d = el("dialog", "mc-zoom"), big = el("img"), shut = el("button", "mc-btn", "Close");
      big.src = f.src; big.alt = f.caption; shut.type = "button";
      d.appendChild(big);
      d.appendChild(el("p", null, f.caption));
      d.appendChild(el("p", "mc-credit", f.author + ", " + f.licence));
      d.appendChild(shut);
      d.addEventListener("click", function (e) { if (e.target === d || e.target === shut) d.close(); });
      d.addEventListener("close", function () { d.remove(); });
      document.body.appendChild(d);
      d.showModal();
    });
    return n;
  }

  function mcCredits(figs) {
    var by = {}, n = el("p", "mc-credit", "Images: ");
    Object.keys(figs).forEach(function (k) { var f = figs[k], w = f.author + " (" + f.licence + ")"; (by[w] = by[w] || []).push(f); });
    Object.keys(by).forEach(function (w, i) {
      n.appendChild(document.createTextNode((i ? " · " : "") + w));
      by[w].forEach(function (f, j) {
        var a = el("a", null, by[w].length > 1 ? "source " + (j + 1) : "source");
        a.href = f.source_page_url; a.target = "_blank"; a.rel = "noopener"; a.title = f.caption;
        n.appendChild(document.createTextNode(" "));
        n.appendChild(a);
      });
    });
    return n;
  }

  function mcLines(host, ls) {
    if (ls && ls.rows) { mcKv(host, ls.rows, ls.ans); return; }
    var ul = null;
    (ls || []).forEach(function (l) {
      l = l.replace(/^~\s*/, "");
      if (l.indexOf("\u2022 ") === 0) {
        if (!ul) { ul = el("ul"); host.appendChild(ul); }
        ul.appendChild(mcRich(el("li"), l.slice(2)));
      } else { ul = null; host.appendChild(mcRich(el("p", /^case\b/i.test(l) ? "mc-case" : null), l)); }
    });
  }

  function mcRows(host, rows, plain) {
    (rows || []).forEach(function (stage, i) {
      var st = el("div", "mc-stage" + (plain ? " is-list" : ""));
      stage.forEach(function (b) {
        var c = el("div", "mc-cell k-" + b[0]);
        if (b[1]) c.appendChild(mcRich(el("p", "mc-ct"), b[1]));
        mcLines(c, b[2]);
        st.appendChild(c);
      });
      host.appendChild(st);
    });
  }

  function mcBox(o, cls, base) {
    var n = el("div", cls);
    n.appendChild(mcRich(el("p", "mc-ct"), o.title || ""));
    mcLines(n, o.lines);
    if (o.img && o.img.src) { var im = el("img"); im.src = base + o.img.src; im.alt = o.img.alt || ""; im.loading = "lazy"; n.appendChild(im); }
    return n;
  }

  /* The arrows, measured from where the boxes sit, so they hold at any width.
     Boxes side by side share one line that splits; boxes that have wrapped onto
     several rows hang off a rail down the left instead of being crossed. */
  function mcLinks(host) {
    var NS = "http://www.w3.org/2000/svg", at = host.getBoundingClientRect(), old = host.querySelector(":scope > .mc-links");
    if (old) old.remove();
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "mc-links");
    svg.setAttribute("aria-hidden", "true");
    host.insertBefore(svg, host.firstChild);
    function box(n) {
      var r = n.getBoundingClientRect();
      return { l: r.left - at.left - host.clientLeft, r: r.right - at.left - host.clientLeft, t: r.top - at.top - host.clientTop, b: r.bottom - at.top - host.clientTop, x: (r.left + r.right) / 2 - at.left - host.clientLeft };
    }
    function path(d, cls, colour) {
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("class", cls);
      if (colour) p.style.setProperty("--l", colour);
      svg.appendChild(p);
    }
    function head(x, y, side, colour) {
      path(side ? "M" + (x - 7) + " " + (y - 5) + "L" + x + " " + y + "L" + (x - 7) + " " + (y + 5) + "Z"
                : "M" + (x - 5) + " " + (y - 7) + "L" + x + " " + y + "L" + (x + 5) + " " + (y - 7) + "Z", "mc-tip", colour);
    }
    function oneRow(ns) { return ns.every(function (n) { return n.offsetTop < ns[0].offsetTop + ns[0].offsetHeight; }); }
    return {
      oneRow: oneRow,
      down: function (from, to, colour) {
        from = from.map(box); to = to.map(box);
        if (!from.length || !to.length) return;
        var low = Math.max.apply(null, from.map(function (f) { return f.b; }));
        from = from.filter(function (f) { return f.b > low - 40 || from.length === 1; });
        var top = Math.min.apply(null, to.map(function (t) { return t.t; }));
        to = to.filter(function (t) { return t.t < top + 20; });
        // straight down when it can be, else through a line shared by both rows
        if (from.length === 1 && to.length === 1 && to[0].x > from[0].l + 8 && to[0].x < from[0].r - 8) {
          path("M" + to[0].x + " " + from[0].b + "V" + (to[0].t - 5), "mc-line", colour);
          head(to[0].x, to[0].t - 1, false, colour);
          return;
        }
        var bus = low + 9, xs = from.concat(to).map(function (o) { return o.x; });
        from.forEach(function (f) { path("M" + f.x + " " + f.b + "V" + bus, "mc-line", colour); });
        path("M" + Math.min.apply(null, xs) + " " + bus + "H" + Math.max.apply(null, xs), "mc-line", colour);
        to.forEach(function (t) { path("M" + t.x + " " + bus + "V" + (t.t - 5), "mc-line", colour); head(t.x, t.t - 1, false, colour); });
      },
      drop: function (from, y, colour) {
        var f = box(from), e = box(y);
        path("M" + f.x + " " + f.b + "V" + (e.t - 5), "mc-line", colour);
        head(f.x, e.t - 1, false, colour);
      },
      drop2: function (from, to) {
        var f = box(from), t = box(to);
        path("M" + t.x + " " + f.b + "V" + (t.t - 5), "mc-line");
        head(t.x, t.t - 1);
      },
      rejoin: function (from, to) {
        var f = box(from), t = box(to), x = f.r + 12, y = (f.t + f.b) / 2;
        path("M" + f.r + " " + y + "H" + x + "V" + (t.t - 5), "mc-line");
        head(x, t.t - 1);
      },
      side: function (from, to) {
        var f = box(from), ts = to.map(box), y = (f.t + f.b) / 2, bus = f.r + 14;
        path("M" + f.r + " " + y + "H" + bus, "mc-line");
        ts.forEach(function (t) {
          var ty = ts.length === 1 && t.t < y && t.b > y ? y : (t.t + t.b) / 2;
          path("M" + bus + " " + y + "V" + ty + "H" + (t.l - 5), "mc-line");
          head(t.l - 1, ty, true);
        });
      },
      // the drug-class template: a plain line down the left, a card at each branch
      hang: function (from, to, x) {
        var f = box(from), last = f.b;
        to.map(box).forEach(function (t) { var y = t.t + Math.min(20, (t.b - t.t) / 2); path("M" + x + " " + y + "H" + t.l, "mc-line is-hang"); last = Math.max(last, y); });
        path("M" + x + " " + f.b + "V" + last, "mc-line is-hang");
      },
      rail: function (from, to, x, colour) {
        var f = box(from), last = 0;
        to.map(box).forEach(function (t) {
          var y = t.t + Math.min(18, (t.b - t.t) / 2);
          path("M" + x + " " + y + "H" + (t.l - 5), "mc-line", colour);
          head(t.l - 1, y, true, colour);
          last = Math.max(last, y);
        });
        path("M" + (f.l + 10) + " " + f.b + "V" + (f.b + 6) + "H" + x + "V" + last, "mc-line", colour);
      }
    };
  }

  /* A pathway drawn for one topic (osteoporosis, PMOS, delirium), shown as it
     was drawn but live: it follows the theme, reads at full size, and can be
     walked or tested. A box that used to sit loose under the drawing is left
     out (P.drop) and opens from the box it belongs to instead (P.more). */
  var pathNo = 0;
  function buildPath(src, P) {
    P = P || {};
    var host = el("div", "mc-path"), stage = el("div", "mc-pstage"), no = ++pathNo;
    var svg = document.importNode(new DOMParser().parseFromString(src, "image/svg+xml").documentElement, true);
    var W = svg.viewBox.baseVal.width, nodes = [], lines = [], marks = [], num = parseFloat;
    var NS = svg.namespaceURI, cuts = [], k = 1, pop = null, step = null, strip = null;
    function at(n, a) { return num(n.getAttribute(a)); }
    function mk(tag, to, attrs) { var n = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (a) { n.setAttribute(a, attrs[a]); }); to.appendChild(n); return n; }
    [].forEach.call(svg.querySelectorAll("rect"), function (r) {
      if (/%/.test(r.getAttribute("width"))) { r.remove(); return; }
      nodes.push({ r: r, x: at(r, "x"), y: at(r, "y"), w: at(r, "width"), h: at(r, "height"), txt: [] });
    });
    var tags = [];
    if (P.cols) nodes = nodes.filter(function (n) {
      if (!nodes.some(function (o) { return o !== n && o.h > 27 && o.x >= n.x && o.y >= n.y && o.x + o.w <= n.x + n.w && o.y + o.h <= n.y + n.h; })) return true;
      n.r.setAttribute("class", "p-band"); n.r.style.setProperty("--c", n.r.getAttribute("stroke"));
      return false;
    });
    nodes = nodes.filter(function (n) {
      var home = nodes.filter(function (o) { return o !== n && n.x >= o.x && n.y >= o.y && n.x + n.w <= o.x + o.w && n.y + n.h <= o.y + o.h; })[0];
      if (!home && n.h > 27) return true;
      n.home = home; tags.push(n);
      return false;
    });
    [].forEach.call(svg.querySelectorAll("text"), function (t) {
      var x = at(t, "x"), y = at(t, "y"), n = nodes.filter(function (o) { return x >= o.x && x <= o.x + o.w && y > o.y && y < o.y + o.h; })[0], f = (t.getAttribute("fill") || "").toLowerCase();
      [t].concat([].slice.call(t.querySelectorAll("[fill]"))).forEach(function (z) {
        var q = (z.getAttribute("fill") || "").toLowerCase();
        if (q === "#18212e") z.setAttribute("class", "p-ink");
        else if (q === "#5a6577") z.setAttribute("class", "p-soft");
        else if (q && q !== "#ffffff") { z.setAttribute("class", "p-hue"); z.style.setProperty("--c", q); }
      });
      tags.forEach(function (g) {
        if (x >= g.x && x <= g.x + g.w && y > g.y && y < g.y + g.h) { g.r.setAttribute("class", "p-tag"); g.r.style.setProperty("--c", f); }
      });
      if (n) n.txt.push({ t: t, dy: y - n.y });
      else marks.push({ t: t, y: y });
    });
    nodes = nodes.filter(function (n) {
      n.name = n.txt.length ? n.txt[0].t.textContent : "";
      if ((P.drop || []).indexOf(n.name) < 0) return true;
      n.r.remove(); n.txt.forEach(function (t) { t.t.remove(); });
      return false;
    });
    nodes.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    function parts(d) {
      var out = [], tok = d.match(/[A-Za-z]|-?[\d.]+/g) || [], i = 0, c = "M", take = { M: 2, L: 2, H: 1, V: 1, C: 6 };
      while (i < tok.length) {
        if (/[A-Za-z]/.test(tok[i])) c = tok[i++];
        if (!take[c]) return null;
        out.push([c].concat(tok.slice(i, i += take[c]).map(num)));
      }
      return out;
    }
    // a picture inside a box (the tubes of joint fluid) stays in that box
    if (P.cols) [].forEach.call(svg.querySelectorAll("path,line"), function (p) {
      if (p.closest("defs") || (p.tagName === "path" && !/a/.test(p.getAttribute("d")))) return;
      var c = p.tagName === "line" ? [at(p, "x1"), at(p, "y1")] : p.getAttribute("d").match(/[\d.]+/g).map(num);
      var n = nodes.filter(function (o) { return c[0] >= o.x && c[0] <= o.x + o.w && c[1] > o.y && c[1] < o.y + o.h; })[0];
      if (!n) return;
      if (p.getAttribute("stroke") === "#18212e") p.setAttribute("class", "p-print");
      (n.art = n.art || []).push(p);
    });
    [].forEach.call(svg.querySelectorAll("path"), function (p) {
      if (p.closest("defs")) return;
      var d = parts(p.getAttribute("d"));
      if (d) line(p, d);
    });
    function line(p, d) {
      p.setAttribute("class", "p-line");
      if (p.getAttribute("marker-end")) p.setAttribute("marker-end", "url(#p-tip" + no + ")");
      var l = { p: p, d: d }, x = 0, y = 0;
      l.pts = d.map(function (c) {
        if (c[0] === "H") x = c[1]; else if (c[0] === "V") y = c[1]; else { x = c[c.length - 2]; y = c[c.length - 1]; }
        return [x, y];
      });
      lines.push(l);
      return l;
    }
    var defs = svg.querySelector("defs") || svg.insertBefore(document.createElementNS(NS, "defs"), svg.firstChild);
    defs.innerHTML = "";
    mk("path", mk("marker", defs, { id: "p-tip" + no, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }), { d: "M0 0L10 5L0 10z", "class": "p-tip" });
    // the criteria across the top all lead into the path, not just the middle one
    if (P.join) {
      var tops = nodes.filter(function (n) { return n.y < nodes[0].y + 5; }), rest = nodes.filter(function (n) { return tops.indexOf(n) < 0; }), to = rest[0];
      var low = Math.max.apply(null, tops.map(function (n) { return n.y + n.h; })), mid = low + (to.y - low) / 2, cx = to.x + to.w / 2;
      lines = lines.filter(function (l) { if (l.pts[0][1] > low + 3) return true; l.p.remove(); return false; });
      var first = lines[0].p;
      var add = function (d, tip) { var p = mk("path", svg, { d: d, fill: "none", "stroke-width": 2 }); svg.insertBefore(p, first); if (tip) p.setAttribute("marker-end", "x"); line(p, parts(d)); };
      tops.forEach(function (n) { add("M" + (n.x + n.w / 2) + " " + (n.y + n.h) + "V" + mid); });
      add("M" + (tops[0].x + tops[0].w / 2) + " " + mid + "H" + (tops[tops.length - 1].x + tops[tops.length - 1].w / 2));
      add("M" + cx + " " + mid + "V" + (to.y - 2), true);
    }
    shorten();
    // a box says its name and one short line; the rest opens from its "+". The
    // boxes then need less room, so the drawing closes up around them.
    function shorten() {
      var pen = document.createElement("canvas").getContext("2d"), hit = false, font = window.getComputedStyle(document.body).fontFamily;
      function put(n, text, like, size, bold, y) {
        var words = text.split(" "), rows = [""];
        pen.font = (bold ? "700 " : "400 ") + size + "px " + font;
        words.forEach(function (w) {
          var r = rows[rows.length - 1], t = r ? r + " " + w : w;
          if (r && pen.measureText(t).width * 1.05 > n.w - 22) rows.push(w); else rows[rows.length - 1] = t;
        });
        rows.forEach(function (r) {
          var t = like.cloneNode(false);
          t.textContent = r;
          t.setAttribute("x", n.x + n.w / 2); t.setAttribute("text-anchor", "middle");
          t.setAttribute("font-size", size); t.setAttribute("font-weight", bold ? 700 : 400); t.setAttribute("font-style", "normal");
          y += size * 1.32;
          n.txt.push({ t: t, dy: y });
        });
        return y;
      }
      Object.keys(P.short || {}).forEach(function (name) {
        var nth = name.split("#"), n = nodes.filter(function (o) { return o.name === nth[0]; })[(nth[1] || 1) - 1];
        if (!n) return;
        var old = n.txt, like = old[0].t, sub = (old.filter(function (t) { return t.t.getAttribute("class") === "p-soft"; })[0] || old[old.length - 1]).t;
        old.forEach(function (t) { t.t.remove(); });
        n.txt = [];
        var size = Math.max(13, num(like.getAttribute("font-size")) || 14);
        var y = put(n, P.short[name][0], like, size, true, 5);
        n.need = put(n, P.short[name][1], sub, Math.min(13, size), false, y + 2) + 12;
        // its "+" bar has its own room, so opening the row does not stretch its neighbours
        n.bay = (P.more || {})[name] ? 27 : 0;
        hit = true;
      });
      if (!hit) return;
      // each edge moves up as far as the boxes and the gaps between them allow
      nodes.forEach(function (n) { n.b = n.y + n.h; n.need = n.need ? n.need + n.bay : n.h; });
      var ys = [];
      nodes.forEach(function (n) { [n.y, n.b].forEach(function (y) { if (ys.indexOf(y) < 0) ys.push(y); }); });
      ys.sort(function (a, b) { return a - b; });
      var to = {};
      ys.forEach(function (y, i) {
        var v = i ? to[ys[i - 1]] + Math.min(1, y - ys[i - 1]) : y;
        nodes.forEach(function (n) {
          if (n.b === y) v = Math.max(v, to[n.y] + n.need);
          if (n.y === y) nodes.forEach(function (o) { if (o.b <= y) v = Math.max(v, to[o.b] + Math.min(y - o.b, tight(o.b, y) ? 48 : 38)); });
        });
        to[y] = v;
      });
      function tight(a, b) { return marks.some(function (m) { return m.y > a && m.y < b; }); }
      function map(y) {
        var i = 0;
        if (y <= ys[0]) return y;
        while (i < ys.length - 1 && ys[i + 1] < y) i++;
        if (i === ys.length - 1) return to[ys[i]] + y - ys[i];
        return to[ys[i]] + (y - ys[i]) * (to[ys[i + 1]] - to[ys[i]]) / (ys[i + 1] - ys[i]);
      }
      nodes.forEach(function (n) {
        var y = map(n.y), h = map(n.b) - y, pad = (h - n.need) / 2;
        n.txt.forEach(function (t) { t.dy += pad; });
        n.y = y; n.h = h;
      });
      marks.forEach(function (m) {
        var x = at(m.t, "x"), was = m.y, up = null, dn = null;
        m.y = map(was);
        nodes.forEach(function (n) {
          if (x < n.x - 4 || x > n.x + n.w + 4) return;
          if (n.b <= was) up = Math.max(up || 0, n.y + n.h); else dn = Math.min(dn || 1e9, n.y);
        });
        if (up !== null && dn !== null && dn - up < 60) m.y = Math.min(Math.max(m.y, up + 18), dn - 14);
      });
      lines.forEach(function (l) {
        l.d = l.d.map(function (c) { return [c[0]].concat(c.slice(1).map(function (v, i) { return (c[0] === "V" || (c[0] !== "H" && i % 2)) ? map(v) : v; })); });
        l.pts = l.pts.map(function (p) { return [p[0], map(p[1])]; });
      });
    }
    // each box and its words, as one thing to press
    nodes.forEach(function (n) {
      var f = (n.r.getAttribute("fill") || "").toLowerCase(), g = n.g = mk("g", svg, { "class": "p-node" });
      n.r.setAttribute("class", f === "#18212e" ? "p-box is-top" : f === (n.r.getAttribute("stroke") || "").toLowerCase() ? "p-box is-solid" : f === "#ffffff" ? "p-box is-plain" + (n.r.getAttribute("stroke") === "#18212e" ? " is-key" : "") : "p-box");
      n.r.style.setProperty("--c", n.r.getAttribute("stroke"));
      g.appendChild(n.r);
      n.tags = tags.filter(function (t) { return t.home === n; });
      n.tags.forEach(function (t) { t.dy = t.y - n.y; g.appendChild(t.r); });
      (n.art || []).forEach(function (t) { g.appendChild(t); });
      n.txt.forEach(function (t) { g.appendChild(t.t); });
      var go = (P.hot || []).filter(function (h) { return Math.abs(h[0] - n.x) < 2 && Math.abs(h[1] - n.y) < 2; })[0];
      if (go) { g.classList.add("is-tog"); press(g, go[5], function () { if (!g.classList.contains("is-hid")) location.hash = "#n-" + go[4]; }); }
      n.end = n.y + n.h;
    });
    marks.forEach(function (m) { svg.appendChild(m.t); });
    var H = Math.max.apply(null, nodes.map(function (n) { return n.end; })) + 16;
    // everything below a cut moves down by its size; a box or line across it stretches
    function moved(y, from) { return cuts.reduce(function (a, c) { return y > c.y - (c.grow ? .6 : -.6) + (from ? .7 : 0) ? a + c.by : a; }, y); }
    function lay() {
      nodes.forEach(function (n) {
        var y = moved(n.y), b = moved(n.end);
        n.top = y; n.low = b;
        n.r.setAttribute("y", y); n.r.setAttribute("height", b - y);
        n.txt.forEach(function (t) { t.t.setAttribute("y", y + t.dy); });
        n.tags.forEach(function (t) { t.r.setAttribute("y", y + t.dy); });
        if (n.bar) { n.bar[0].setAttribute("y", b - 25); n.bar[1].setAttribute("y", b - 8); }
      });
      marks.forEach(function (m) { m.t.setAttribute("y", moved(m.y)); });
      lines.forEach(function (l) {
        l.p.setAttribute("d", l.d.map(function (c) {
          return c[0] + c.slice(1).map(function (v, i) { return (c[0] === "V" || (c[0] !== "H" && i % 2)) ? moved(v) : v; }).join(" ");
        }).join(""));
      });
      var h = moved(H);
      svg.setAttribute("viewBox", "0 0 " + W + " " + h);
      svg.setAttribute("width", W * k); svg.setAttribute("height", h * k);
      stage.style.width = W * k + "px";
    }
    Object.keys(P.more || {}).forEach(function (name) {
      var nth = name.split("#"), n = nodes.filter(function (o) { return o.name === nth[0]; })[(nth[1] || 1) - 1];
      if (!n) return;
      var secs = P.more[name], label = secs[0][0] + (secs.length > 1 ? " (+ " + (secs.length - 1) + " more)" : "");
      if (!n.bay && !cuts.some(function (c) { return c.y === n.end; })) cuts.push({ y: n.end, by: 28, grow: true });
      n.secs = secs;
      n.bar = [mk("rect", n.g, { "class": "p-bar", x: n.x + 1, width: n.w - 2, height: 24, rx: 8 }), mk("text", n.g, { "class": "p-open", x: n.x + n.w / 2, "text-anchor": "middle" })];
      var room = Math.floor((n.w - 16) / 6.9);
      if (label.length + 3 > room) label = secs[0][0];
      if (label.length + 3 > room) label = "Details";
      n.say = function (on) { n.bar[1].textContent = (on ? "\u2212  " : "+  ") + label; n.g.setAttribute("aria-expanded", on ? "true" : "false"); };
      n.g.classList.add("is-tog");
      n.say(false);
      press(n.g, name.split("#")[0] + ": " + label, function () { if (!n.g.classList.contains("is-hid")) open(pop && pop.n === n ? null : n); });
    });
    function press(g, label, go) {
      g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", label);
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    }
    function open(n) {
      if (pop) { pop.box.remove(); pop.n.say(false); cuts.splice(cuts.indexOf(pop.cut), 1); pop = null; }
      if (n) {
        var y = n.end, over = true, box = el("div", "f-more p-more");
        while (over) { over = false; nodes.forEach(function (o) { if (o.y < y - .1 && o.end > y + .1) { y = o.end; over = true; } }); }
        n.secs.forEach(function (sec) { var c = el("div", "f-sec"); c.appendChild(el("p", "f-h", sec[0])); mcKv(c, sec[1]); box.appendChild(c); });
        stage.appendChild(box);
        pop = { n: n, box: box, cut: { y: y, by: 0 } };
        cuts.push(pop.cut);
        n.say(true);
      }
      place();
    }
    function place() {
      if (pop) {
        var w = Math.min(W * k, host.clientWidth) - 20;
        pop.box.style.width = w + "px";
        pop.box.style.left = Math.max(10, Math.min(host.scrollLeft + 10, W * k - w - 10)) + "px";
        pop.cut.by = 0; lay();
        var top = Math.max.apply(null, nodes.filter(function (o) { return o.end <= pop.cut.y + .1; }).map(function (o) { return o.low; }));
        pop.cut.by = pop.box.offsetHeight / k + 20;
        pop.box.style.top = (top + 10) * k + "px";
      }
      lay();
    }
    function fit() {
      if (!host.clientWidth) return;
      var was = k;
      k = Math.max(P.cols && host.closest(".mc-full") ? .62 : .84, Math.min(1.12, host.clientWidth / W));
      place();
      if (was !== k || !fit.done) { fit.done = true; host.scrollLeft = P.tree ? 0 : (W * k - host.clientWidth) / 2; }
    }
    // rows of the path, top to bottom, for Walk and Test
    var rows = [];
    // a drug-class tree is read down one class, then the next
    var heads = P.tree ? nodes.filter(function (n) { return n !== nodes[0] && n.y < nodes[1].y + 5; }) : [];
    if (P.tree) {
      rows = [[nodes[0]], heads];
      heads.forEach(function (h) { nodes.forEach(function (n) { if (n !== nodes[0] && heads.indexOf(n) < 0 && n.x + n.w / 2 > h.x && n.x + n.w / 2 < h.x + h.w) rows.push([n]); }); });
    }
    else nodes.forEach(function (n) { var r = rows[rows.length - 1]; if (r && n.y < r[0].y + 34) r.push(n); else rows.push([n]); });
    // a chart in columns: the title, the branches, then one diagnosis after another
    if (P.cols) {
      var hr = rows.filter(function (r) { return r.length > 1 && r.every(function (n) { return n.r.getAttribute("fill") === n.r.getAttribute("stroke"); }); })[0], cut = rows.indexOf(hr);
      if (hr) rows = rows.slice(0, cut).concat(hr.map(function (h) { return nodes.filter(function (n) { return n.y >= h.y && Math.abs(n.x - h.x) < 4; }); }));
      rows.named = cut;
    }
    function plain() {
      step = null; clear(); open(null);
      nodes.forEach(function (n) { n.g.classList.remove("is-hid", "is-off"); if (n.tap) { n.tap.remove(); n.tap = null; } });
      lines.forEach(function (l) { l.p.style.display = ""; });
      marks.forEach(function (m) { m.t.style.display = ""; });
    }
    function clear() { if (strip) { strip.remove(); strip = null; } }
    function test() {
      plain();
      nodes.forEach(function (n) {
        if (rows[0].indexOf(n) >= 0 || heads.indexOf(n) >= 0) return;
        n.g.classList.add("is-hid");
        n.tap = mk("g", svg, { "class": "p-tap" });
        mk("rect", n.tap, { x: n.x, y: n.top, width: n.w, height: n.low - n.top, rx: 10 });
        mk("text", n.tap, { x: n.x + n.w / 2, y: (n.top + n.low) / 2 + 5, "text-anchor": "middle" }).textContent = "Tap to reveal";
        press(n.tap, "Tap to reveal", function () { n.g.classList.remove("is-hid"); if (n.tap) { n.tap.remove(); n.tap = null; } });
      });
      strip = mcAsk("Say what comes next, then tap the box to check it.", [["Hide all again", test]]);
      host.parentNode.insertBefore(strip, host);
    }
    function walk(to) {
      if (typeof to !== "number") { plain(); to = 0; }
      step = to; open(null); clear();
      var seen = [];
      rows.forEach(function (r, i) { r.forEach(function (n) { n.g.classList.toggle("is-off", i > to); if (i <= to) seen.push(n); }); });
      var low = Math.max.apply(null, seen.map(function (n) { return n.end; })), next = rows[to + 1];
      function on(p, list) { return list.some(function (n) { return p[0] > n.x - 7 && p[0] < n.x + n.w + 7 && p[1] > n.y - 7 && p[1] < n.end + 7; }); }
      lines.forEach(function (l) {
        var z = l.pts[l.pts.length - 1], a = l.pts[0], ok = l.pts.every(function (p) { return p[1] <= low + 1; }) && (!on(z, nodes) || on(z, seen)) && (!on(a, nodes) || on(a, seen));
        l.p.style.display = ok ? "" : "none";
      });
      marks.forEach(function (m) { m.t.style.display = m.y <= low ? "" : "none"; });
      var opts = [];
      if (next) opts.push([P.cols && to + 1 >= rows.named ? "Next: " + next[0].name : next.length > 1 ? "Show the next " + next.length + " boxes" : "Show the next box", function () { walk(to + 1); reach(); }, true]);
      if (to) { opts.push(["Back", function () { walk(to - 1); reach(); }]); opts.push(["Start again", function () { walk(0); reach(); }]); }
      strip = mcAsk(next ? "What comes next?" : "End of this pathway.", opts);
      strip.classList.add("is-under");
      host.parentNode.insertBefore(strip, host.nextSibling);
      var h = moved(low + 16);
      svg.setAttribute("viewBox", "0 0 " + W + " " + h); svg.setAttribute("height", h * k);
    }
    function reach() {
      var b0 = strip && strip.querySelector("button"), s = strip;
      if (b0) b0.focus({ preventScroll: true });
      setTimeout(function () { if (s && s.isConnected) s.scrollIntoView({ block: "nearest" }); }, 60);
    }
    stage.appendChild(svg);
    host.appendChild(stage);
    host.tabIndex = 0;
    host.setAttribute("role", "region");
    host.setAttribute("aria-label", "Pathway");
    lay();
    host.api = { plain: plain, walk: walk, test: test, fit: function () { fit(); if (step !== null) walk(step); } };
    return host;
  }

  // the strip that asks a question and holds its answers
  function mcAsk(text, opts) {
    var n = el("div", "f-ctl"), row = el("div", "f-opts");
    n.appendChild(el("p", "f-q", text));
    n.appendChild(row);
    opts.forEach(function (o) {
      var x = el("button", o[2] ? "f-opt" : "mc-btn", o[0]);
      x.type = "button";
      x.addEventListener("click", o[1]);
      row.appendChild(x);
    });
    return n;
  }

  /* The simple flowchart (b.flow, written by hand for the note): yes or no
     questions down the left, what to do on the right, a few words in each.
     A box opens the full chart's own boxes for that step, so nothing is lost. */
  function buildFlow(S, F, base) {
    var host = el("div", "flow"), spine = [], pairs = [], joiner = null, band = null, tail = null, taps = [], items = [], ctl = null, path = [];
    function bold(to, line) {
      line.split("**").forEach(function (t, k) { if (t) to.appendChild(k % 2 ? el("b", null, t) : document.createTextNode(t)); });
      return to;
    }
    if (F.take) { var tk = el("p", "f-take"); tk.appendChild(el("b", null, "Takeaway: ")); tk.appendChild(document.createTextNode(F.take)); host.appendChild(tk); }
    var hint = el("p", "f-hint", "Boxes with a + bar open for more.");
    host.appendChild(hint);
    function slot(n) { var w = el("div", "f-slot"); w.appendChild(n); return w; }
    // two or more boxes answer one question: each says what picks it, unless its title already does
    F.rows.forEach(function (r) {
      if (r.k !== "ask" || (r.yes || []).length < 2) return;
      var cond = function (c) { return /^[A-Z][a-z]/.test(c) ? c.charAt(0).toLowerCase() + c.slice(1) : c; };
      r.yes.forEach(function (y) {
        var c = String(y.w || "").replace(/^yes\b[,:]?\s*/i, ""), t = (y.t + " " + (y.p || []).join(" ")).toLowerCase().replace(/[\u00ad*]/g, "");
        var ws = c.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
        if (c && !ws.every(function (x) { return /^(the|and|for|not|with|one)$/.test(x) || t.indexOf(x) >= 0; })) y.c = cond(c);
      });
      /* one box of a split saying what picks it means they all do */
      if (r.yes.some(function (y) { return y.c; })) r.yes.forEach(function (y) {
        var c = String(y.w || "").replace(/^yes\b[,:]?\s*/i, "");
        if (c && !y.c && !/^every(one|thing)$/i.test(c)) y.c = cond(c);
      });
    });
    function node(o, row, right) {
      var n = el(o.d ? "button" : "div", "f-node f-" + o.k);
      n.appendChild(el("span", "f-t", o.t));
      if (o.c) { var iff = el("span", "f-if"); iff.appendChild(el("b", null, "If ")); iff.appendChild(document.createTextNode(o.c.replace(/^(and|but) /, "").replace(/^An? /, function (m) { return m.toLowerCase(); }))); n.appendChild(iff); }
      if (o.s) n.appendChild(el("span", "f-s", o.s));
      if (o.p) {
        var ul = el("span", "f-pts");
        o.p.forEach(function (line) {
          var li = el("span", /^\*\*[^*]+:\*\*$/.test(line) ? "f-lead" : "f-pt");
          line.split("**").forEach(function (t, k) { if (t) li.appendChild(k % 2 ? el("b", null, t) : document.createTextNode(t)); });
          ul.appendChild(li);
        });
        var pic = o.g && (S.figs || {})[o.g];
        if (pic) {
          var wrap = el("span", "f-pic"), th = el("img");
          th.src = pic.src; th.alt = pic.caption;
          var tw = el("span", "f-th");
          tw.appendChild(th);
          if (o.gl) tw.appendChild(el("span", "f-cap", o.gl));
          wrap.appendChild(tw); wrap.appendChild(ul); n.appendChild(wrap);
        } else n.appendChild(ul);
        n.classList.add("has-pts");
      }
      if (!o.d) return n;
      n.type = "button";
      n.setAttribute("aria-expanded", "false");
      n.title = "Tap for the detail";
      // the bar along the bottom says the box opens, and what is inside
      n.classList.add("is-tog");
      var names = o.m.map(function (s) { return s[0] === "case" ? "Case" : s[0]; });
      n.appendChild(el("span", "f-open", names[0] + (names.length > 1 ? " (+ " + (names.length - 1) + " more)" : "")));
      var box = null;
      n.show = function (on) {
        if (on === !!box) return;
        if (box) { box.remove(); box = null; }
        else {
          box = el("div", "f-more");
          if (o.g && (S.figs || {})[o.g]) box.appendChild(mcFig(S.figs[o.g]));
          o.m.forEach(function (sec) {
            var c = el("div", sec[0] === "case" ? "f-sec f-case" : "f-sec");
            c.appendChild(el("p", "f-h", sec[0] === "case" ? "Case" : sec[0]));
            mcKv(c, sec[1], sec[2]);
            box.appendChild(c);
          });
          row.parentNode.insertBefore(box, row.nextSibling);
          if (right) box.classList.add("is-right");
        }
        n.setAttribute("aria-expanded", box ? "true" : "false");
      };
      taps.push(n);
      n.addEventListener("click", function () {
        var on = n.getAttribute("aria-expanded") !== "true";
        taps.forEach(function (t) { if (t !== n) t.show(false); });
        n.show(on);
        host.link();
      });
      return n;
    }
    F.rows.forEach(function (r, i) {
      if (r.k === "band") {
        band = el("button", "f-band");
        band.type = "button";
        band.setAttribute("aria-expanded", "false");
        tail = el("div", "f-tail");
        tail.hidden = true;
        band.addEventListener("click", function () {
          tail.hidden = !tail.hidden;
          band.setAttribute("aria-expanded", tail.hidden ? "false" : "true");
          host.link();
        });
        var peg = el("span", "f-peg");
        band.appendChild(peg);
        band.appendChild(el("b", null, r.t));
        band.appendChild(el("span", null, r.s));
        band.appendChild(el("span", "f-tog"));
        items.push({ r: r, band: true });
        host.appendChild(band);
        host.appendChild(tail);
        tail.appendChild(el("div", "f-gap"));
        spine.push(peg);
        return;
      }
      var row = el("div", "f-row"), main = node(r, row), it = { r: r, row: row, main: main, acts: [] };
      items.push(it);
      row.appendChild(slot(main));
      spine.push(main);
      if (r.yes) {
        row.appendChild(el("span", "f-lab f-yes" + (r.lab === "" ? " is-blank" : ""), r.lab === "" ? "" : "Yes"));
        var acts = el("div", "f-acts"), ns = r.yes.map(function (y) { var a = node(y, row, true); if (y.join) joiner = a; acts.appendChild(slot(a)); return a; });
        it.acts = ns;
        it.lab = row.querySelector(".f-yes");
        row.appendChild(acts);
        pairs.push([main, ns]);
      }
      if (r.fig && (S.figs || {})[r.fig]) { row.appendChild(el("span")); row.appendChild(mcFig(S.figs[r.fig])); }
      (tail || host).appendChild(row);
      if (i < F.rows.length - 1) {
        var gap = el("div", "f-gap");
        if (r.no) gap.appendChild(el("span", "f-lab", r.no));
        (tail || host).appendChild(gap);
        it.gap = gap;
      }
    });
    function seen(n) { return n && n.getClientRects().length > 0; }
    host.link = function () {
      if (!host.offsetWidth) return;
      [].forEach.call(host.querySelectorAll(".f-cover.is-part"), function (c) { c.style.top = (c.previousSibling.querySelector(".f-t").offsetHeight + 4) + "px"; });
      var L = mcLinks(host), run = spine.filter(seen), jump = joiner && seen(joiner) && band && seen(band);
      for (var i = 1; i < run.length; i++) {
        // walking a path that left by the right-hand box: only that line leads on
        if (path.length && jump && run[i] === band.firstChild) continue;
        L.down([run[i - 1]], [run[i]]);
      }
      pairs.forEach(function (p) { var to = p[1].filter(seen); if (seen(p[0]) && to.length) L.side(p[0], to); });
      if (jump) L.rejoin(joiner, band);
    };

    function openTail(on, lock) {
      if (!band) return;
      tail.hidden = !on;
      band.setAttribute("aria-expanded", on ? "true" : "false");
      band.disabled = !!lock;
    }
    // back to the whole flowchart
    host.plain = function () {
      if (ctl) { ctl.remove(); ctl = null; }
      path = [];
      host.classList.remove("is-walk", "is-test");
      taps.forEach(function (t) { t.show(false); });
      [].forEach.call(host.querySelectorAll(".f-cover"), function (c) { c.remove(); });
      [].forEach.call(host.querySelectorAll(".is-hid"), function (n) { n.classList.remove("is-hid"); });
      [].forEach.call(host.querySelectorAll(".is-off"), function (n) { n.classList.remove("is-off"); });
      items.forEach(function (it) { if (it.gap && it.gap.firstChild) it.gap.firstChild.textContent = it.r.no; });
      openTail(false, false);
      hint.textContent = "Boxes with a + bar open for more.";
    };

    // Walk: one question at a time; the answer picks what is drawn next
    host.walk = function (picks) {
      host.plain();
      host.classList.add("is-walk");
      hint.textContent = "Answer each question to build the pathway.";
      picks = picks || [];
      items.forEach(function (it) { [it.row, it.gap].concat(it.acts || []).forEach(function (n) { if (n) n.classList.add("is-off"); }); if (it.lab) it.lab.classList.add("is-off"); });
      if (band) band.classList.add("is-off");
      var i = 0, p = 0, last = null, ask = null;
      while (i < items.length) {
        var it = items[i];
        path.push(i);
        if (last && last.gap) last.gap.classList.remove("is-off");
        if (it.band) { band.classList.remove("is-off"); openTail(true, true); last = null; i++; continue; }
        it.row.classList.remove("is-off");
        last = it;
        if (!it.acts.length) { i++; continue; }
        if (p >= picks.length) { ask = it; break; }
        var pick = picks[p++], lab = it.gap && it.gap.firstChild;
        if (pick < 0) { if (lab) lab.textContent = /^No/.test(it.r.no) ? it.r.no : "No"; i++; continue; }
        it.acts[pick].classList.remove("is-off");
        it.lab.classList.remove("is-off");
        if (lab) lab.textContent = "";
        if (it.r.yes[pick].join && band) { last = null; while (!items[i].band) i++; continue; }
        if (/^No/.test(it.r.no || "")) break;
        i++;
      }
      var opts = [], end = !ask;
      if (ask) {
        ask.r.yes.forEach(function (y, k) { opts.push([y.w || (ask.r.lab === "" ? y.t.split(":")[0] : "Yes"), function () { host.walk(picks.concat(k)); }, true]); });
        if (ask.r.lab !== "") opts.push(["No", function () { host.walk(picks.concat(-1)); }, true]);
      }
      if (picks.length) { opts.push(["Back", function () { host.walk(picks.slice(0, -1)); }]); opts.push(["Start again", function () { host.walk([]); }]); }
      ctl = mcAsk(ask ? ask.r.t : "End of this path.", opts);
      var under = (ask || last || { row: null }).row;
      if (under) under.parentNode.insertBefore(ctl, under.nextSibling); else host.appendChild(ctl);
      host.link();
      if (picks.length || host.walked) { var b0 = ctl.querySelector("button"); if (b0) b0.focus({ preventScroll: true }); var c0 = ctl;
        // once the new boxes have settled, so the answers are always in reach
        setTimeout(function () { if (c0.isConnected) c0.scrollIntoView({ block: "nearest", behavior: "auto" }); }, 60); }
      host.walked = true;
    };

    // Test: the same flowchart with its answers covered
    host.test = function () {
      host.plain();
      host.classList.add("is-test");
      openTail(true, true);
      hint.textContent = "Say the answer, then tap the box to check it.";
      var all = [], open = 0;
      function cover(n, q, part) {
        var c = el("button", "f-cover" + (part ? " is-part" : ""), q);
        c.type = "button";
        c.addEventListener("click", function () { c.remove(); n.classList.remove("is-hid"); open++; tell(); if (n.tagName === "BUTTON") n.focus({ preventScroll: true }); host.link(); });
        n.classList.add("is-hid");
        n.parentNode.appendChild(c);
        all.push(c);
      }
      items.forEach(function (it) {
        if (it.band) return;
        if (it.r.p) cover(it.main, it.r.q || "What are the key facts?", true);
        it.acts.forEach(function (n, k) { cover(n, it.r.yes[k].q || "What do you do?", false); });
      });
      var n0 = all.length;
      ctl = mcAsk("", [["Reveal all", function () { all.forEach(function (c) { if (c.isConnected) c.click(); }); }], ["Hide all again", function () { host.test(); }]]);
      function tell() { ctl.firstChild.textContent = open + " of " + n0 + " revealed"; }
      tell();
      host.insertBefore(ctl, hint.nextSibling);
      host.link();
    };
    return host;
  }

  /* Minimize a medchart to its title bar. Each chart remembers its own state;
     printing always gets the whole chart. */
  function mcMin(fbox, b) {
    var KEY = "nsq.chartMin." + (b.interactive || b.src).replace(/\/$/, "").split("/").pop(), btns = [], on = false;
    try { on = localStorage.getItem(KEY) === "1"; } catch (e) { /* private window */ }
    function show() {
      fbox.classList.toggle("is-min", on);
      btns.forEach(function (x) { x.lastChild.textContent = on ? "Show" : "Minimize"; x.setAttribute("aria-expanded", on ? "false" : "true"); });
    }
    return function (bar) {
      // the title is the control, on the left, away from the links on the right
      var x = el("button", "mc-min"), old = bar.querySelector(".mc-title");
      x.type = "button";
      x.appendChild(el("span", "mc-title", "Medchart"));
      x.appendChild(el("span", "mc-minlab"));
      x.addEventListener("click", function () {
        on = !on;
        try { if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch (e) { /* private window */ }
        show();
      });
      btns.push(x);
      bar.replaceChild(x, old);
      show();
    };
  }

  // a chart kept only as a drawing: its flowchart's boxes, one column each, give it
  // the One diagnosis and All diagnoses views. The drawing stays, under a fold.
  function flowSpec(f) {
    var hues = ["teal", "purple", "orange", "blue", "magenta", "brown", "olive", "slate"], cols = [], open = f.rows[0];
    function details(m) {
      return (m || []).map(function (x) {
        return [x[0] === "case" ? ["case", "Case", { rows: x[1], ans: x[2] }] : ["t", x[0], { rows: x[1] }]];
      });
    }
    function add(n, when) {
      var c = { id: n.g || "f" + cols.length, colour: hues[cols.length % hues.length], head: [[["h", n.t, []]]] };
      if (when) c.when = [[["plain", "", [when]]]];
      if ((n.p || []).length) c.know = [[[n.k === "stop" ? "bad" : n.k === "go" ? "ok" : "t", "", n.p]]];
      if (n.m) c.more = details(n.m);
      cols.push(c);
    }
    f.rows.forEach(function (r, i) {
      if (r.k === "ask") (r.yes || []).forEach(function (y) { add(y, r.t + " " + (y.w || (r.lab === "" ? "" : "Yes"))); });
      else if (r.k !== "band" && (i || r.m)) add(r, i ? "" : "Start here");
    });
    return { drawing: true, root: { title: open.t, lines: open.p || [] }, sections: ["head", "when", "know", "more"],
      row_names: { when: "WHEN", know: "KEY POINTS", more: "DETAIL" }, columns: cols };
  }

  /* charts/<id>/brief.json: { cols: { id: { head, <step>: [kind, row, row] } },
     spans: [[kind, row]], tiers: [...], pres: [...] }. The short rows are what
     shows; each step opens to the chart's own full boxes, so nothing is lost. A
     step nobody shortened shows its boxes' titles. */
  function shorten(S) {
    var B = S.short, out = Object.assign({}, S);
    function cell(x) { return [[[x[0], "", { rows: x.slice(1) }]]]; }
    function titles(rows) {
      var t = [];
      rows.forEach(function (st) { st.forEach(function (c) { t.push("**" + String(c[1] || (c[2] || [])[0] || "").replace(/\*\*/g, "") + "**"); }); });
      return ["t"].concat(t.slice(0, 4));
    }
    // a line that only says the name again says nothing
    function words(t) { return String(t).toLowerCase().match(/[a-z0-9]+/g) || []; }
    function fresh(line, name) { var have = words(name); return words(line).some(function (w) { return w.length > 2 && have.indexOf(w) < 0; }); }
    out.brief = S.columns.map(function (c) {
      var m = B.cols[c.id] || {}, o = { id: c.id, colour: c.colour, head: [[["h", c.head[0][0][1], m.head && fresh(m.head, c.head[0][0][1]) ? [m.head] : []]]] };
      S.sections.forEach(function (k) { if (k !== "head" && (c[k] || []).length) o[k] = cell(m[k] || titles(c[k])); });
      return o;
    });
    out.spans = (S.spans || []).map(function (sp, i) { return Object.assign({}, sp, { short: cell((B.spans || [])[i] || titles(sp.rows)) }); });
    ["tiers", "pres"].forEach(function (k) {
      out[k] = (S[k] || []).map(function (t, i) { return Object.assign({}, t, { short: (B[k] || [])[i] ? cell(B[k][i]) : [[["t", "", t.lines]]] }); });
    });
    return out;
  }

  /* A long line of the full chart, laid out to be scanned: what it is about on
     the left, its facts one under the other on the right. */
  function mcTidy(ls) {
    if (!ls || ls.rows) return ls;
    var rows = [];
    ls.forEach(function (l) {
      l = String(l).replace(/^~\s*/, "").replace(/^\u2022\s*/, "");
      var bits = [], deep = 0, from = 0, i;
      for (i = 0; i < l.length; i++) {
        if (l[i] === "(") deep++; else if (l[i] === ")") deep--;
        else if (deep < 1 && l.substr(i, 3) === " \u00b7 ") { bits.push(l.slice(from, i)); from = i + 3; i += 2; }
      }
      bits.push(l.slice(from));
      var on = null;
      bits.forEach(function (x) {
        var m = /^([^:(]{2,34}):\s+(.+)$/.exec(x);
        if (m) rows.push(on = [m[1].replace(/\*\*/g, ""), m[2]]);
        // the facts after a label belong to it
        else if (on) on[1] = [].concat(on[1], x);
        else rows.push(x);
      });
    });
    return { rows: rows };
  }
  /* A title or branch box: its name and at most one short line. Anything longer
     waits behind a + that says what is in there, laid out in labelled rows. */
  function mcTop(n, o, isOpen, flip) {
    n.appendChild(mcRich(el("p", "mc-ct"), o.title || ""));
    var ls = o.lines || [], size = ls.join("").length, first = String(ls[0] || "");
    if (!isOpen || (ls.length < 3 && size <= 76)) { mcLines(n, ls); return n; }
    var lead = !o.tube && first.length <= 58 && !/:\s|^\u2022/.test(first) ? 1 : 0, rows = mcTidy(ls.slice(lead)).rows;
    mcLines(n, ls.slice(0, lead));
    var names = rows.filter(function (r) { return Array.isArray(r); }).map(function (r) { return r[0]; }), said = "", k = 0;
    while (k < names.length && (said + names[k]).length < 40) { said += (said ? ", " : "") + names[k]; k++; }
    if (names.length < rows.length / 2 || !k) { said = o.tube ? "What the fluid shows" : "More detail"; k = names.length; }
    said = said.charAt(0).toUpperCase() + said.slice(1) + (k < names.length ? " (+ " + (names.length - k) + " more)" : "");
    var bar = el("button", "mc-more"), pane = el("div", "mc-pane");
    bar.type = "button";
    mcKv(pane, rows.map(function (r) { return Array.isArray(r) ? [r[0].charAt(0).toUpperCase() + r[0].slice(1), r[1]] : r; }));
    function say() { var on = isOpen(); bar.textContent = (on ? "\u2212  " : "+  ") + said; bar.setAttribute("aria-expanded", on ? "true" : "false"); pane.hidden = !on; }
    bar.addEventListener("click", function () { flip(); say(); });
    say();
    n.appendChild(bar);
    n.appendChild(pane);
    return n;
  }
  function mcTidyRows(rows) { return (rows || []).map(function (st) { return st.map(function (c) { return [c[0], c[1], mcTidy(c[2])]; }); }); }

  function buildChart(S, b, drawn) {
    if (b.flow && b.flow.spec) { b.flow.spec.figs = S.figs; S = b.flow.spec; }
    // no loose boxes: each side panel goes into the diagnosis and step the note names
    if (b.flow && b.flow.place && S.panels) {
      S = Object.assign({}, S, { columns: S.columns.map(function (c) { return Object.assign({}, c); }) });
      S.panels = S.panels.filter(function (p) {
        var to = b.flow.place[p.title], c = to && S.columns.filter(function (x) { return x.id === to[0]; })[0];
        if (!c) return true;
        c[to[1]] = (c[to[1]] || []).concat([[["info", p.title, p.items]]]);
        return false;
      });
    }
    if (S.short && !S.brief) S = shorten(S);
    var drugs = !!(S.short && S.short.style === "tree");
    var box = el("div", "mchart" + (drugs ? " is-tree" : "")), cols = S.columns, names = S.row_names || {};
    var rows = S.sections.filter(function (k) { return k !== "head"; });
    var groups = S.groups && S.groups.length ? S.groups : [{ id: "", cols: [0, cols.length - 1], title: "", lines: [] }];
    var topOpen = {};
    function topBox(n, o, key) {
      if (o.img) return mcBox(o, n.className, b.interactive);
      return mcTop(n, o, S.brief ? function () { return !!topOpen[key]; } : null, function () { topOpen[key] = !topOpen[key]; setTimeout(link, 0); });
    }
    var at = 0, whole = false, mode = "one", act = null, stepAt = 0, branch = null, shown = {}, flow = null, strip = null;
    function within(o, i) { return !o.cols || (o.cols[0] <= i && i <= o.cols[1]); }
    function nice(t) { t = String(t); return t === t.toUpperCase() && t.length > 3 ? t.charAt(0) + t.slice(1).toLowerCase() : t; }

    var bar = el("div", "mc-bar");
    bar.appendChild(el("p", "mc-title", "Medchart"));
    box.appendChild(bar);
    if (S.root) box.appendChild(topBox(el("div", "mc-root"), S.root, "root"));
    var arms = el("div", "mc-arms"), tabs = [];
    groups.forEach(function (g) {
      var n = g.cols[1] - g.cols[0] + 1, arm = el("div", "mc-arm");
      arm.style.flexGrow = n;
      arm.style.flexBasis = (n * 104) + "px";
      arm.dataset.from = g.cols[0];
      if (g.title) arm.appendChild(topBox(el("div", "mc-gh"), g, "g" + g.cols[0]));
      var leaf = el("div", "mc-leaf");
      cols.slice(g.cols[0], g.cols[1] + 1).forEach(function (c, k) {
        var i = g.cols[0] + k, t = el("button", "mc-tab", String(c.head[0][0][1]).replace(/\*\*/g, ""));
        t.type = "button";
        t.style.setProperty("--c", MC[c.colour] || MC.slate);
        t.addEventListener("click", function () {
          at = i;
          if (act && mode === "one") { stepAt = 0; if (act === "walk") walkTo(groups.indexOf(g), i, true); else draw(); return; }
          if (whole) { var to = view.querySelectorAll(".mc-col")[i]; if (to) view.scrollLeft = to.offsetLeft - view.offsetLeft; }
          else draw();
        });
        tabs[i] = t;
        leaf.appendChild(t);
      });
      arm.appendChild(leaf);
      arms.appendChild(arm);
    });
    box.appendChild(arms);

    function button(label, title, go) { var x = el("button", "mc-btn", label); x.type = "button"; x.title = title; x.addEventListener("click", go); bar.appendChild(x); return x; }
    var one = button("One diagnosis", "Read one pathway at a time", function () { setMode("one", act); });
    var all = button("All diagnoses", "Every diagnosis side by side", function () { setMode("all", act); });
    var walkB = button("Walk", "Go through this view one step at a time. Click again to stop.", function () { setMode(mode, act === "walk" ? null : "walk"); });
    var testB = button("Test", "Cover the answers in this view and quiz yourself. Click again to stop.", function () { setMode(mode, act === "test" ? null : "test"); });
    var readB = button("Read", "Just the chart, nothing covered or hidden", function () { setMode(mode, null); });
    function choice(label, list) {
      var set = el("div", "mc-set"), seg = el("div", "mc-seg");
      seg.setAttribute("role", "group");
      seg.setAttribute("aria-label", label);
      set.appendChild(el("span", "mc-lab", label));
      list.forEach(function (x) { seg.appendChild(x); });
      set.appendChild(seg);
      bar.appendChild(set);
      return set;
    }
    if (drugs) {
      one.textContent = "One at a time"; one.title = "Read one class or treatment at a time";
      all.textContent = "Side by side"; all.title = "Every class or treatment side by side";
    }
    if (S.path) { one.textContent = S.tree ? "Full chart" : "Pathway"; one.title = S.tree ? "Every class and drug, side by side" : "The whole pathway, drawn out"; }
    choice("View", S.path ? [one] : [one, all]);
    if (S.path) all.remove();
    choice("Mode", [readB, walkB, testB]).classList.add("is-mode");
    bar.appendChild(el("span", "spacer"));
    var full = button("Full screen", S.path ? "The whole pathway, using the whole screen" : "Every diagnosis with its pathway, using the whole screen", function () { fullScreen(); });
    full.classList.add("mc-nofs");
    var shut = button("Back to the lecture note", "Close full screen and return to your place in the note", function () { if (screen_) screen_.leave(); });
    shut.classList.add("mc-fs", "mc-back");
    bar.insertBefore(shut, bar.firstChild);
    button("PDF", "The whole chart laid out for paper, to print or save as a PDF", function () { mcPreview(box.mcSheet(), noteName()); });
    function noteName() { var h = (at_ || box).closest(".note"); h = h && h.querySelector(".note-head h4"); return h ? h.textContent.trim() : ""; }
    var at_ = null;
    var view = el("div", "mc-view");
    view.tabIndex = 0;
    view.setAttribute("role", "region");
    view.setAttribute("aria-label", "Chart pathway");
    box.appendChild(view);
    var road = S.path ? buildPath(S.path, S.tree ? { tree: true } : b.flow.path) : S.drawn ? buildPath(S.drawn, { cols: true, hot: b.hot }) : null;
    function drawnNow() { return !!road && mode !== "easy" && (!!S.path || whole); }
    if (road) { box.appendChild(road); box.classList.toggle("has-path", !!S.path); }

    function section(host, c, k, plain) {
      if (!(c[k] || []).length) return;
      host.appendChild(el("p", "mc-row", nice(names[k] || k)));
      mcRows(host, c[k], plain);
      if (!S.brief && host.dataset.paper !== "1") [].forEach.call(host.lastChild.parentNode.querySelectorAll(".mc-cell"), foldCell);
    }
    // a question with a long answer list shows the question; the list waits behind a +
    function foldCell(c) {
      var name = c.querySelector(":scope > .mc-ct"), rest = [].slice.call(c.children).filter(function (x) { return x !== name; });
      if (!name || c.querySelector(".mc-more") || c.textContent.length < 140) return;
      var pane = el("div"), bar = el("button", "mc-more"), key = "c" + name.textContent;
      rest.forEach(function (x) { pane.appendChild(x); });
      bar.type = "button";
      function say() { var on = !!topOpen[key]; pane.hidden = !on; bar.textContent = on ? "\u2212  Hide" : "+  Show the answer" + (rest.length > 1 ? "s" : ""); bar.setAttribute("aria-expanded", on ? "true" : "false"); }
      bar.addEventListener("click", function () { topOpen[key] = !topOpen[key]; say(); link(); });
      c.appendChild(bar); c.appendChild(pane);
      say();
    }
    function shared_(host, sp) {
      host.appendChild(el("p", "mc-row", sp.name || nice(names[sp.section] || sp.section)));
      mcRows(host, sp.rows, false);
    }
    function column(i, full) {
      var paper = full === "paper"; if (paper) full = false;
      var c = full || paper || !S.brief ? cols[i] : S.brief[i], n = el("div", "mc-col"), h = c.head[0][0];
      if (paper) n.dataset.paper = "1";
      n.style.setProperty("--c", MC[c.colour] || MC.slate);
      var hd = el("div", "mc-head"), lead = full && S.brief ? S.brief[i].head[0][0][2] : h[2];
      hd.appendChild(mcRich(el("p", "mc-ct"), h[1]));
      mcLines(hd, lead);
      n.appendChild(hd);
      if ((S.figs || {})[c.id]) n.appendChild(mcFig(S.figs[c.id]));
      if (full && !S.short) (S.pres || []).filter(function (p) { return groups.some(function (g) { return g.id === p.group && within(g, i); }); })
        .concat((S.tiers || []).filter(function (t) { return within(t, i); }))
        .forEach(function (o) { n.appendChild(mcBox(o, "mc-cell", b.interactive)); });
      // a column of look-alikes with nothing else to it is a list, not a sequence
      // (its boxes hang off a rail, so they read as alternatives)
      var plain = rows.filter(function (k) { return (c[k] || []).length; }).length === 1;
      if (full && S.brief) { folded(n, i); return n; }
      rows.forEach(function (k) {
        var own = (c[k] || []).length || !paper || !S.brief || (S.spans || []).some(function (sp) { return sp.section === k && within(sp, i); });
        section(n, own ? c : S.brief[i], k, plain);
        if (full) (S.spans || []).forEach(function (sp) { if (sp.section === k && within(sp, i)) shared_(n, sp); });
      });
      return n;
    }
    // one diagnosis: the short version of each step, opening to the full rows
    var opened = {};
    function folded(n, i) {
      var c = cols[i], sh = S.brief[i];
      function step(key, label, full, brief) {
        var more = full && full.length, on = !!opened[key], pill = el(more ? "button" : "p", "mc-row", label);
        if (more) {
          pill.type = "button";
          pill.classList.add("is-tog");
          pill.dataset.key = key;
          pill.setAttribute("aria-expanded", on ? "true" : "false");
          pill.title = on ? "Show less" : "Show the detail";
          pill.addEventListener("click", function () {
            opened[key] = !on; draw();
            var again = view.querySelectorAll(".mc-row.is-tog"), me = [].filter.call(again, function (x) { return x.dataset.key === key; })[0];
            if (me) me.focus({ preventScroll: true });
          });
        }
        n.appendChild(pill);
        mcRows(n, on && more ? (S.short ? mcTidyRows(full) : full) : brief, false);
        if (!(on && more)) n.lastChild.classList.add("is-line");
      }
      if (S.short) {
        var hl = c.head[0][0][2] || [];
        if (hl.length && JSON.stringify(hl) !== JSON.stringify(sh.head[0][0][2])) {
          step(c.id + "head", "About", [[["t", "", hl]]], [[["t", "", []]]]);
          if (!opened[c.id + "head"]) n.lastChild.remove();
        }
        (S.pres || []).filter(function (p) { return groups.some(function (g) { return g.id === p.group && within(g, i); }) && within(p, i); })
          .concat((S.tiers || []).filter(function (t) { return within(t, i); }))
          .forEach(function (o) { step((o.id || o.title) + c.id, o.title, [[["t", "", o.lines]]], o.short); });
      }
      rows.forEach(function (k) {
        if (S.short) {
          if (sh[k]) step(c.id + k, nice(names[k] || k), c[k], sh[k]);
          (S.spans || []).forEach(function (x, j) { if (x.section === k && within(x, i)) step(c.id + "sp" + j, x.name || nice(names[k] || k), x.rows, x.short); });
          return;
        }
        var sp = (S.spans || []).filter(function (x) { return x.section === k && within(x, i); })[0];
        if (sh[k] && !(sp && !c[k])) step(c.id + k, nice(names[k] || k), c[k], sh[k]);
        if (sp) step(c.id + "sp", sp.name, sp.rows, [[["ok", "", { rows: sp.brief }]]]);
      });
    }
    function draw() {
      var side = view.scrollLeft, down = screen_ && screen_.scrollTop;
      view.innerHTML = "";
      view.classList.toggle("is-whole", whole);
      if (!whole) view.appendChild(column(at, true));
      else {
        var g = el("div", "mc-grid");
        g.style.gridTemplateColumns = S.brief ? "repeat(" + cols.length + "," + (screen_ ? "minmax(190px,1fr)" : "minmax(150px,1fr)") + ")" : "repeat(" + cols.length + "," + "minmax(220px,1fr)" + ")";
        if (S.brief) g.classList.add("is-brief");
        // the chart's top, its branches and its diagnoses share one grid, so every
        // arrow lands on its own diagnosis however wide the chart is
        var put = function (n, c, row) {
          n.style.gridColumn = (c[0] + 1) + " / " + (c[1] + 2);
          n.style.gridRow = row;
          g.appendChild(n);
          return n;
        }, every = [0, cols.length - 1], low = cols.map(function () { return 3; });
        // text that stays in sight while a wide chart scrolls sideways
        var hug = function (n) {
          var t = el("div", "mc-hug");
          while (n.firstChild) t.appendChild(n.firstChild);
          n.appendChild(t);
          return n;
        };
        if (S.root) put(hug(topBox(el("div", "mc-root"), S.root, "root")), every, 1);
        groups.forEach(function (x) {
          if (!x.title) return;
          put(hug(topBox(el("div", "mc-gh"), x, "g" + x.cols[0])), x.cols, 2);
        });
        cols.forEach(function (c, i) { put(column(i, !!(S.brief && screen_)), [i, i], 3); });
        (S.brief && !S.short ? [] : S.spans || []).forEach(function (sp) {
          var n = el("div", "mc-col is-span"), c = sp.cols || every, row = 1 + Math.max.apply(null, low.slice(c[0], c[1] + 1));
          n.style.setProperty("--c", MC.slate);
          shared_(n, S.short ? Object.assign({}, sp, { rows: sp.short }) : sp);
          for (var i = c[0]; i <= c[1]; i++) low[i] = row;
          put(n, c, row);
        });
        view.appendChild(g);
        // a long word gets the room it needs
        var own = [].slice.call(g.querySelectorAll(":scope > .mc-col:not(.is-span)")), base = S.brief ? screen_ ? 190 : 150 : 220, need = own.map(function () { return base; });
        for (var turn = 0; turn < 4; turn++) {
          var grew = false;
          own.forEach(function (c, i) {
            [].forEach.call(c.querySelectorAll(".mc-cell,.mc-head"), function (x) {
              var w = x.scrollWidth - x.clientWidth;
              if (w > 0) { need[i] = Math.max(need[i], Math.ceil(c.offsetWidth + w + 2)); grew = true; }
            });
          });
          if (!grew) break;
          g.style.gridTemplateColumns = need.map(function (x) { return "minmax(" + x + "px,1fr)"; }).join(" ");
        }
      }
      if (S.panels && S.panels.length) {
        var ps = el("div", "mc-stage mc-panels");
        S.panels.forEach(function (p) { ps.appendChild(mcBox({ title: p.title, lines: p.items }, "mc-cell", b.interactive)); });
        view.appendChild(ps);
      }
      tabs.forEach(function (t, i) { t.setAttribute("aria-pressed", !whole && i === at ? "true" : "false"); });
      if (act === "test") coverSteps();
      if (act === "walk") walkSteps();
      if (whole) view.scrollLeft = side;
      if (screen_) screen_.scrollTop = down;
      link();
    }

    // each step of a pathway: its label, and the boxes under it
    function eachStep(fn) {
      [].forEach.call(view.querySelectorAll(".mc-col"), function (c, ci) {
        var row = null, name = null, k = 0;
        [].forEach.call(c.children, function (n) {
          if (n.matches(".mc-row")) { row = n; name = n.textContent; k = 0; fn(n, name, true); }
          else if (row && n.matches(".mc-stage")) fn(n, name, false, (whole ? "all" : at) + ":" + ci + ":" + name + ":" + (k++), row);
        });
      });
    }
    function stepNames() {
      var have = {}, out = [];
      eachStep(function (n, name, isRow) { if (isRow) have[name] = 1; });
      rows.forEach(function (k) {
        out.push(nice(names[k] || k));
        (S.spans || []).forEach(function (sp) { if (sp.section === k) out.push(sp.name || nice(names[k] || k)); });
      });
      Object.keys(have).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
      return out.filter(function (n, i) { return have[n] && out.indexOf(n) === i; });
    }
    // Test: every box is covered until it is tapped; a step opened with its + counts as checked
    function coverSteps() {
      var left = {};
      eachStep(function (st, name, isRow, key, row) {
        if (isRow || shown[key] || row.getAttribute("aria-expanded") === "true") return;
        var c = el("button", "f-cover", "Tap to reveal");
        c.type = "button";
        c.addEventListener("click", function () { shown[key] = 1; c.remove(); st.classList.remove("is-hid"); });
        st.classList.add("is-hid");
        st.appendChild(c);
        (left[name] = left[name] || []).push(c);
      });
      clearStrip();
      var opts = [];
      if (whole) stepNames().forEach(function (n) { opts.push([n, function () { (left[n] || []).forEach(function (c) { if (c.isConnected) c.click(); }); }, true]); });
      opts.push(["Hide all again", function () { shown = {}; opened = {}; draw(); }]);
      strip = mcAsk(whole ? "Compare one step across every diagnosis, then reveal it:" : "Recall each step, then tap to check it.", opts);
      box.insertBefore(strip, view);
    }
    // Walk: the next step appears when asked for; side by side, it appears for every diagnosis at once
    function walkSteps() {
      var order = stepNames(), more = order[stepAt + 1];
      eachStep(function (n, name) { n.classList.toggle("is-off", order.indexOf(name) > stepAt); });
      clearStrip();
      function go(to) { return function () { stepAt = to; draw(); reach(); }; }
      var opts = [];
      if (more) opts.push(["Next: " + more, go(stepAt + 1), true]);
      if (stepAt) opts.push(["Back", go(stepAt - 1)]);
      else if (!whole && branch !== null) opts.push(["Back", function () { walkTo(branch, null); reach(); }]);
      if (stepAt || (!whole && branch !== null)) opts.push(["Start again", function () { stepAt = 0; if (!whole && !flow) walkTo(null, null); else draw(); reach(); }]);
      strip = mcAsk(more ? (whole ? "Compare: " : "") + (order[stepAt] || "") : "End of this pathway.", opts);
      strip.classList.add("is-under");
      box.insertBefore(strip, view.nextSibling);
    }
    function reach() {
      var s = strip, b0 = s && s.querySelector("button");
      if (b0) b0.focus({ preventScroll: true });
      setTimeout(function () { if (s && s.isConnected) s.scrollIntoView({ block: "nearest", behavior: "auto" }); }, 60);
    }
    function clearStrip() { if (strip) { strip.remove(); strip = null; } }

    // a chart without a hand-written flowchart asks its own questions first: which branch, then which diagnosis
    function walkTo(gi, ci, picked) {
      var arm = arms.children, name = function (i) { return tabs[i].textContent; };
      function short(g) {
        if (!g.title) { var a = []; for (var i = g.cols[0]; i <= g.cols[1]; i++) a.push(name(i)); return a.join(" or "); }
        return g.title.replace(/\*\*/g, "");
      }
      if (gi === null && groups.length === 1) gi = 0;
      if (gi !== null && ci === null && groups[gi].cols[0] === groups[gi].cols[1]) { ci = groups[gi].cols[0]; picked = true; }
      if (ci !== null) {
        // a single-diagnosis branch has no second question to go back to
        branch = picked || flow ? null : gi;
        at = ci; stepAt = 0;
      }
      [].forEach.call(arm, function (a, k) {
        a.classList.toggle("is-off", gi !== null && ci === null && k !== gi);
        a.querySelector(".mc-leaf").classList.toggle("is-off", gi === null && !!groups[k].title);
      });
      view.classList.toggle("is-off", ci === null);
      clearStrip();
      var opts = [], q;
      if (gi === null) { q = "Which branch fits?"; groups.forEach(function (g, k) { opts.push([short(g), function () { walkTo(k, null); }, true]); }); }
      else if (ci === null) { q = "Which diagnosis?"; for (var i = groups[gi].cols[0]; i <= groups[gi].cols[1]; i++) (function (i) { opts.push([name(i), function () { walkTo(gi, i); }, true]); })(i); }
      if (ci !== null) { draw(); if (branch !== null) reach(); return; }
      if (gi !== null && groups.length > 1) opts.push(["Back", function () { walkTo(null, null); reach(); }]);
      strip = mcAsk(q, opts);
      box.insertBefore(strip, view);
      tabs.forEach(function (t) { t.setAttribute("aria-pressed", "false"); });
      link();
    }

    // a view (flowchart, one, all) and what is being done in it (nothing, walk, test)
    function setMode(m, a) {
      var easyOn = !!flow && m === "easy";
      mode = m; act = a || null;
      whole = m === "all";
      box.classList.toggle("is-all", whole);
      stepAt = 0; branch = null; shown = {};
      if (act) opened = {};
      clearStrip();
      [].forEach.call(box.querySelectorAll(".mc-arm.is-off,.mc-leaf.is-off,.mc-view.is-off"), function (n) { n.classList.remove("is-off"); });
      box.classList.toggle("is-easy", easyOn);
      if (flow) { flow.walked = false; flow.plain(); }
      if (road) road.api.plain();
      if (road) box.classList.toggle("has-path", !!S.path || drawnNow());
      if (drawnNow()) {
        var o3 = box.querySelector(":scope > .mc-links"); if (o3) o3.remove();
        road.api.fit();
        if (act === "walk") road.api.walk(); else if (act === "test") road.api.test();
      }
      else if (easyOn) { if (act === "walk") flow.walk(); else if (act === "test") flow.test(); if (box.isConnected) link(); }
      else if (act === "walk" && !whole && !flow) walkTo(null, null);
      else {
        if (!act && whole && screen_ && S.brief) {
          var each = function (on) { return function () { [].forEach.call(view.querySelectorAll(".mc-row.is-tog"), function (x) { opened[x.dataset.key] = on; }); draw(); }; };
          strip = mcAsk("Every diagnosis, step by step. A + opens that step.", [["Open every step", each(true)], ["Close every step", each(false)]]);
          box.insertBefore(strip, view);
        }
        draw();
      }
      [[one, "one"], [all, "all"], [easy, "easy"]].forEach(function (p) { if (p[0]) p[0].setAttribute("aria-pressed", p[1] === m ? "true" : "false"); });
      readB.setAttribute("aria-pressed", act ? "false" : "true");
      walkB.setAttribute("aria-pressed", act === "walk" ? "true" : "false");
      testB.setAttribute("aria-pressed", act === "test" ? "true" : "false");
    }
    /* Full screen: this same chart, moved into a dialog that shows every
       diagnosis side by side, and put back in the note, as it was, on close */
    var screen_ = null;
    function fullScreen() {
      var was = mode, wasAct = act, hold = el("div"), y = box.getBoundingClientRect().top, pushed = false;
      var note = box.closest(".note"), name = note && note.querySelector(".note-head h4");
      at_ = hold;
      shut.textContent = "\u2190 Back to " + (name ? name.textContent.trim() : "the lecture note");
      // the browser's own Back button returns to the note as well
      function popped() { pushed = false; if (screen_) screen_.leave(); }
      try { history.pushState({ mcFull: 1 }, ""); pushed = true; window.addEventListener("popstate", popped); } catch (e) { /* no history here */ }
      hold.style.height = box.offsetHeight + "px";
      box.parentNode.insertBefore(hold, box);
      screen_ = el("dialog", "mc-full");
      screen_.setAttribute("aria-label", "Medchart, full screen");
      screen_.appendChild(box);
      document.body.appendChild(screen_);
      document.documentElement.classList.add("mc-lock");
      screen_.leave = function () {
        if (!screen_) return;
        hold.parentNode.replaceChild(box, hold);
        at_ = null;
        screen_.remove();
        screen_ = null;
        document.documentElement.classList.remove("mc-lock");
        window.removeEventListener("popstate", popped);
        if (pushed) { pushed = false; history.back(); }
        setMode(was, wasAct);
        // hold the chart where it was on screen, also after the browser restores its own scroll
        var hold2 = function () { if (!screen_) window.scrollBy({ top: box.getBoundingClientRect().top - y, behavior: "instant" }); };
        hold2(); setTimeout(hold2, 60); setTimeout(hold2, 200);
        full.focus({ preventScroll: true });
      };
      screen_.addEventListener("cancel", function (e) { if (e.target === screen_) { e.preventDefault(); screen_.leave(); } });
      screen_.addEventListener("close", function (e) { if (screen_ && e.target === screen_) screen_.leave(); });
      screen_.showModal();
      setMode(S.path ? "one" : "all", null);
    }
    var easy = null;
    if (b.flow) {
      flow = buildFlow(S, b.flow, b.interactive);
      easy = el("button", "mc-btn", "Flowchart");
      easy.type = "button";
      easy.title = "What to decide and what to do";
      easy.addEventListener("click", function () { setMode("easy", act); });
      one.parentNode.insertBefore(easy, one);
      box.insertBefore(flow, bar.nextSibling);
    }
    function link() {
      if (!box.offsetWidth) return;
      if (box.classList.contains("is-easy")) { var o = box.querySelector(":scope > .mc-links"); if (o) o.remove(); flow.link(); return; }
      if (drawnNow()) { road.api.fit(); return; }
      if (whole) {
        var o2 = box.querySelector(":scope > .mc-links"); if (o2) o2.remove();
        linkGrid(view.querySelector(".mc-grid"));
        [].forEach.call(view.querySelectorAll(".mc-col"), inCol);
        return;
      }
      var L = mcLinks(box), root = box.querySelector(".mc-root"), all = [].filter.call(arms.children, function (a) { return !a.classList.contains("is-off"); });
      var tops = all.map(function (a) { return a.firstChild; });
      box.classList.remove("is-railed");
      box.classList.toggle("is-railed", all.length > 1 && !L.oneRow(all));
      L = mcLinks(box);
      if (root) {
        if (box.classList.contains("is-railed")) L.rail(root, tops, 12);
        else L.down([root], tops);
      }
      all.forEach(function (a) {
        var gh = a.querySelector(".mc-gh"), leaf = a.querySelector(".mc-leaf"), ts = [].slice.call(leaf.children);
        var many = !L.oneRow(ts);
        leaf.classList.toggle("is-many", many);
        if (gh && leaf.offsetWidth) L.down([gh], many ? [leaf] : ts);
      });
      var on = tabs[at], hd = view.querySelector(".mc-col");
      // only from the bottom row of buttons: a line from higher up would cross the others
      if (!whole && !(strip && strip.nextSibling === view) && hd && on.getBoundingClientRect().bottom > arms.getBoundingClientRect().bottom - 14) L.drop(on, hd, on.style.getPropertyValue("--c"));
      [].forEach.call(view.querySelectorAll(".mc-col"), inCol);
    }
    // side by side: top to branches, branch to each of its diagnoses, diagnoses to what they share
    function linkGrid(g) {
      var K = mcLinks(g), kid = function (q) { return [].slice.call(g.querySelectorAll(":scope > " + q)); };
      var root = kid(".mc-root")[0], ghs = kid(".mc-gh"), cs = kid(".mc-col:not(.is-span)"), last = [];
      function covers(n) { return n.style.gridColumn.split("/").map(Number); }
      function under(n) { var c = covers(n), out = []; for (var i = c[0]; i < c[1]; i++) out.push(i - 1); return out; }
      var heads = cs.map(function (c) { return c.querySelector(".mc-head"); }), held = {};
      ghs.forEach(function (h) { under(h).forEach(function (i) { held[i] = 1; }); });
      if (root && ghs.length) K.down([root], ghs);
      heads.forEach(function (h, i) { if (root && !held[i]) K.drop2(root, h); });
      ghs.forEach(function (h) { K.down([h], under(h).map(function (i) { return heads[i]; })); });
      cs.forEach(function (c, i) { last[i] = c; });
      kid(".is-span").forEach(function (sp) {
        var from = under(sp).map(function (i) { return last[i]; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
        K.down(from, [sp]);
        under(sp).forEach(function (i) { last[i] = sp; });
      });
    }
    function inCol(c) {
      if (drugs && whole && c.closest(".mc-grid") && c.querySelector(".mc-head")) {
        mcLinks(c).hang(c.querySelector(".mc-head"), [].slice.call(c.querySelectorAll(".mc-stage:not(.is-off) > .mc-cell")), 13);
        return;
      }
      var K = mcLinks(c), colour = c.style.getPropertyValue("--c"), prev = null, list = [];
      [].forEach.call(c.children, function (n) {
        if (n.classList.contains("is-off")) return;
        if (n.matches(".mc-fig")) { prev = [n]; return; }
        var now = n.matches(".mc-stage") ? [].slice.call(n.children) : n.matches(".mc-head,.mc-cell") ? [n] : null;
        if (!now) return;
        if (n.matches(".is-list")) { list = list.concat(now); return; }
        if (prev) K.down(prev, now, colour);
        prev = now;
      });
      if (list.length && prev) K.rail(prev[0], list, 13, colour);
    }
    /* The same chart on paper: ONE chart on ONE page, every diagnosis side by
       side under its branch, every detail printed, nothing to click. Fuller
       pathways get wider columns. A chart too dense for Letter keeps readable
       text by making its page larger; a printer scales that to its paper. */
    var made = null;
    box.mcSheet = function () {
      if (made) return made;
      if (S.drawn) {
        // the drawing is the whole chart already: it goes on paper as it is
        var pw = 1240, ph = Math.ceil(pw * b.h / b.w), pg = el("div", "mc-page"), art = el("img"), rule = el("style"), nm = "mc" + Math.random().toString(36).slice(2, 9);
        art.src = b.src; art.alt = b.alt || "";
        art.style.cssText = "display:block;width:100%;height:auto;max-width:none;margin:0;";
        pg.style.width = pw + "px"; pg.style.height = ph + "px";
        pg.dataset.size = ((pw + 4) / 96 + .79).toFixed(2) + "in " + ((ph + 4) / 96 + .79).toFixed(2) + "in";
        rule.textContent = "@page " + nm + "{size:" + pg.dataset.size + ";margin:10mm;}";
        pg.style.setProperty("page", nm);
        pg.appendChild(rule); pg.appendChild(art);
        return (made = new Promise(function (ok) { var go = function () { ok(pg); }; art.addEventListener("load", go); art.addEventListener("error", go); setTimeout(go, 4000); }));
      }
      var bench = el("div", "mc-page is-measuring"), t = sheetOf();
      document.body.appendChild(bench);
      bench.appendChild(t.s);
      if (S.drawing) {
        var pic = el("img", "mc-drawn");
        pic.src = b.src; pic.alt = ""; pic.style.maxWidth = "100%"; pic.style.display = "block"; pic.style.margin = "14px auto 0";
        t.g.parentNode.insertBefore(pic, t.g.nextSibling);
      }
      return (made = Promise.all([].map.call(bench.querySelectorAll("img"), function (im) {
        return im.complete ? null : new Promise(function (ok) {
          im.addEventListener("load", ok); im.addEventListener("error", ok); setTimeout(ok, 4000);
        });
      })).then(function () {
        var page = fit(t);
        bench.remove();
        return page;
      }));
      function fit(t) {
        var n = cols.length, s = t.s, best = null, lo = Math.max(700, n * 165), hi = Math.max(1200, n * 400);
        function spills(w) {
          return s.scrollWidth > w + 1 || [].some.call(t.g.querySelectorAll(".mc-cell,.mc-head,.mc-gh"), function (c) { return c.scrollWidth > c.clientWidth + 1; });
        }
        function widths(w) {
          // move width towards the columns that run longest, until they end about level
          var share = cols.map(function () { return 1; }), min = 135 * n / w, top = null;
          for (var r = 0; r < 7; r++) {
            t.g.style.gridTemplateColumns = share.map(function (x) { return "minmax(min-content," + x.toFixed(3) + "fr)"; }).join(" ");
            var h = s.offsetHeight;
            if (!spills(w) && (!top || h < top.h)) top = { h: h, g: t.g.style.gridTemplateColumns };
            var ends = t.cols.map(function (c, i) {
              return c.offsetHeight + t.spans.reduce(function (a, x) { return a + (x[1] <= i && i <= x[2] ? x[0].offsetHeight : 0); }, 0);
            }), sum = 0;
            share = share.map(function (x, i) { x = Math.max(min, x * Math.pow(ends[i], .5)); return x; });
            sum = share.reduce(function (a, x) { return a + x; }, 0);
            share = share.map(function (x) { return Math.max(min, x * n / sum); });
          }
          return top;
        }
        for (var q = 0; q < 9; q++) {
          var w = Math.round(lo + (hi - lo) * q / 8);
          s.style.width = w + "px";
          var got = widths(w);
          if (!got) continue;
          [[965, 700], [700, 965]].forEach(function (p) {
            var k = Math.min(p[0] / w, p[1] / got.h, 1);
            if (!best || k > best.k + .001) best = { k: k, w: w, g: got.g, p: p };
          });
        }
        if (!best) best = { k: .3, w: s.scrollWidth, g: "repeat(" + n + ",minmax(0,1fr))", p: [965, 700] };
        s.style.width = best.w + "px";
        t.g.style.gridTemplateColumns = best.g;
        var h = s.offsetHeight, K = mcLinks(t.g), k = best.k, grow = 1;
        if (k < .6) { grow = .7 / k; k = .7; }
        t.links.forEach(function (l) { K.down([l[0]], l[1]); });
        t.cols.forEach(inCol);
        var page = el("div", "mc-page"), W = Math.ceil(best.p[0] * grow), H = Math.ceil(best.p[1] * grow), css = el("style");
        page.style.width = W + "px";
        page.style.height = Math.min(H, Math.ceil(h * k)) + "px";
        s.style.transform = "scale(" + k + ")";
        s.style.left = Math.max(0, (W - best.w * k) / 2) + "px";
        page.dataset.k = k.toFixed(3);
        page.dataset.letter = best.k.toFixed(3);
        // the page the chart prints on: its own size plus 10mm all round
        page.dataset.size = ((W + 4) / 96 + .79).toFixed(2) + "in " + ((H + 4) / 96 + .79).toFixed(2) + "in";
        var name = "mc" + Math.random().toString(36).slice(2, 9);
        css.textContent = "@page " + name + "{size:" + page.dataset.size + ";margin:10mm;}";
        page.style.setProperty("page", name);
        page.appendChild(css);
        page.appendChild(s);
        return page;
      }
      function sheetOf() {
        var n = cols.length, s = el("div", "mchart mc-sheet"), g = el("div", "mc-lay"), row = 1, links = [], last = [], L = [], made = [], spans = [];
        if (noteName()) s.appendChild(el("p", "mc-name", noteName()));
        if (b.flow && b.flow.take) s.appendChild(mcRich(el("p", "mc-take"), b.flow.take));
        s.appendChild(g);
        function put(node, c) {
          node.style.gridRow = row;
          node.style.gridColumn = (c[0] + 1) + " / " + (c[1] + 2);
          g.appendChild(node);
          L.push([node, c[0], c[1]]);
        }
        // a layer hangs from whatever box is above it in each column
        function hang(layer) {
          var from = [];
          if (layer.length) row++;
          layer.forEach(function (t) {
            for (var i = t[1]; i <= t[2]; i++) {
              var f = last[i];
              if (!f) continue;
              var e = from.filter(function (x) { return x[0] === f; })[0];
              if (!e) from.push(e = [f, []]);
              if (e[1].indexOf(t[0]) < 0) e[1].push(t[0]);
            }
          });
          links = links.concat(from);
          layer.forEach(function (t) { for (var i = t[1]; i <= t[2]; i++) last[i] = t[0]; });
          L = [];
        }
        if (S.root) { put(mcBox(S.root, "mc-root", b.interactive), [0, n - 1]); hang(L); }
        var open = b.flow && b.flow.spec && b.flow.rows[0];
        if (open && open.k === "start" && open.m) {
          var pro = el("div", "mc-cell mc-pro");
          pro.appendChild(el("p", "mc-ct", open.m[0][0]));
          mcLines(pro, { rows: open.m[0][1] });
          put(pro, [0, n - 1]);
          hang(L);
        }
        groups.forEach(function (gr) {
          if (!gr.title) return;
          var h = el("div", "mc-gh");
          h.appendChild(mcRich(el("p", "mc-ct"), gr.title));
          mcLines(h, gr.lines);
          put(h, gr.cols);
        });
        hang(L);
        (S.pres || []).forEach(function (p) {
          var gr = groups.filter(function (x) { return x.id === p.group; })[0];
          if (gr) put(mcBox(p, "mc-cell", b.interactive), p.cols || gr.cols);
        });
        hang(L);
        (S.tiers || []).forEach(function (t) { put(mcBox(t, "mc-cell", b.interactive), t.cols || [0, n - 1]); hang(L); });
        cols.forEach(function (c, i) { made.push(column(i, "paper")); put(made[i], [i, i]); });
        hang(L.map(function (t) { return [t[0].firstChild, t[1], t[2]]; }));
        (S.spans || []).forEach(function (sp) {
          var c = sp.cols || [0, n - 1], d = el("div", "mc-col is-span");
          d.style.setProperty("--c", MC.slate);
          shared_(d, sp);
          put(d, c);
          spans.push([d, c[0], c[1]]);
          row++;
        });
        if (S.panels && S.panels.length) {
          var ps = el("div", "mc-stage mc-panels");
          S.panels.forEach(function (p) { ps.appendChild(mcBox({ title: p.title, lines: p.items }, "mc-cell", b.interactive)); });
          ps.style.gridColumn = "1 / -1";
          g.appendChild(ps);
        }
        if (S.figs && Object.keys(S.figs).length) s.appendChild(mcCredits(S.figs));
        [].forEach.call(s.querySelectorAll("img"), function (im) { im.loading = "eager"; });
        return { s: s, g: g, links: links, cols: made, spans: spans };
      }
    };
    if (!road) draw();
    setMode(flow ? "easy" : "one");
    if (S.figs && Object.keys(S.figs).length) box.appendChild(mcCredits(S.figs));
    if (window.ResizeObserver) {
      var last = 0;
      new window.ResizeObserver(function () {
        var now = box.offsetWidth * 1e5 + box.offsetHeight;
        if (now !== last) { last = now; link(); }
      }).observe(box);
    }
    return box;
  }

  /* fetched as the reader gets near it: a block has dozens of charts */
  var figsAsked = null;
  function mcFigs(at) {
    var m = /^(.*?)([^\/]+)\/$/.exec(at);
    if (!m) return Promise.resolve({});
    figsAsked = figsAsked || fetch(m[1] + "figures.json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return figsAsked.then(function (all) {
      var out = {}, mine = all[m[2]] || {};
      Object.keys(mine).forEach(function (k) {
        var f = mine[k];
        out[k] = { src: f.src || m[1] + "img/" + m[2] + "/" + f.file, caption: f.caption, author: f.author, licence: f.licence, source_page_url: f.source_page_url };
      });
      return out;
    });
  }

  // print one sheet and nothing else on the page
  function mcPrintPage(page) {
    var out = el("div", "mc-print"), done = false, t = null, css = el("style");
    // the only page there is, so its size can be the document's
    css.textContent = "@page{size:" + page.dataset.size + ";margin:10mm;}";
    out.appendChild(css);
    out.appendChild(page.cloneNode(true));
    out.lastChild.style.setProperty("page", "auto");
    document.body.appendChild(out);
    document.body.dataset.printing = "chart";
    function clear() {
      if (done) return;
      done = true;
      clearTimeout(t);
      out.remove();
      delete document.body.dataset.printing;
      window.removeEventListener("afterprint", clear);
    }
    window.addEventListener("afterprint", clear);
    t = setTimeout(clear, 60000);
    window.print();
  }

  // the sheet as it will come out of the printer
  function mcPreview(ready, name) {
    ready.then(function (page) {
      var d = el("dialog", "mc-full mc-proof"), bar = el("div", "mc-bar"), desk = el("div", "mc-desk"), copy = page.cloneNode(true);
      function btn(t, go) { var x = el("button", "mc-btn", t); x.type = "button"; x.addEventListener("click", go); bar.appendChild(x); return x; }
      btn("\u2190 Back" + (name ? " to " + name : ""), function () { d.close(); }).classList.add("mc-back");
      bar.appendChild(el("p", "mc-title", "Printable chart"));
      bar.appendChild(el("span", "spacer"));
      btn("Print or save as PDF", function () { mcPrintPage(page); }).classList.add("is-main");
      d.setAttribute("aria-label", "Printable medchart");
      d.appendChild(bar);
      desk.appendChild(copy);
      d.appendChild(desk);
      document.body.appendChild(d);
      function fit() { copy.style.zoom = Math.max(.35, Math.min(1.4, (desk.clientWidth - 32) / (parseFloat(copy.style.width) + 40))); }
      window.addEventListener("resize", fit);
      d.addEventListener("close", function () { window.removeEventListener("resize", fit); d.remove(); });
      d.showModal();
      fit();
    });
  }

  function liveChart(fbox, b, drawn) {
    fbox.classList.add("has-chart");
    var addMin = mcMin(fbox, b), top = el("div", "mc-bar mc-pic");
    top.appendChild(el("p", "mc-title", "Medchart"));
    top.appendChild(el("span", "spacer"));
    addMin(top);
    fbox.insertBefore(top, fbox.firstChild);
    if (b.interactive && !window.fetch) return;
    var asked = false;
    function load() {
      if (asked) return asked;
      // a drawing with no interactive page: its flowchart is all the chart needs
      if (!b.interactive) { var S0 = flowSpec(b.flow); S0.figs = {}; return (asked = drawnPath(S0).then(put)); }
      return (asked = fetch(b.interactive + "index.html")
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (t) {
          var S = (b.flow && b.flow.spec) || chartSpec(t) || (b.flow && flowSpec(b.flow));
          if (!S) return;
          return mcFigs(b.interactive).then(function (figs) { S.figs = figs; return drawnPath(S); }).then(mcShort).then(put);
        })
        .catch(function () { /* the picture is already there */ }));
      // one topic, one drawing (a pathway, or a drug-class tree): bring it in. The
      // wide many-diagnosis drawings keep their columns.
      // the short version of each diagnosis, written beside the chart
      function mcShort(S) {
        if (S.drawing || S.brief) return S;
        return fetch(b.interactive + "brief.json").then(function (r) { return r.ok ? r.json() : null; })
          .then(function (t) { S.short = t; return S; }, function () { return S; });
      }
      function drawnPath(S) {
        S.tree = /charts\/tree-/.test(b.interactive || "");
        if (/\.svg$/.test(b.src) && (S.groups || []).some(function (g) { return g.tube; }))
          return fetch(b.src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
            .then(function (t) { S.drawn = t; return S; }, function () { return S; });
        if (!S.drawing || !/\.svg$/.test(b.src) || (b.w > 1250 && !S.tree)) return Promise.resolve(S);
        return fetch(b.src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
          .then(function (t) { S.path = t; return S; }, function () { return S; });
      }
      function put(S) {
          var chart = buildChart(S, b, drawn);
          addMin(chart.querySelector(".mc-bar"));
          if (S.drawing && !S.path) {
            var fold = el("details", "more mc-orig");
            fold.appendChild(el("summary", null, "The full drawing"));
            [].slice.call(fbox.children).forEach(function (x) { if (x !== top) fold.appendChild(x); });
            chart.appendChild(fold);
          }
          fbox.insertBefore(chart, fbox.firstChild);
          fbox.classList.add("is-live");
          fbox.mcChart = chart;
      }
    }
    // the note's PDF waits for this: the chart on its own page, in place of the picture
    fbox.mcReady = function () {
      return Promise.resolve(load()).then(function () { return fbox.mcChart && fbox.mcChart.mcSheet(); }).then(function (page) {
        if (!page || fbox.querySelector(":scope > .mc-page")) return;
        fbox.appendChild(page.cloneNode(true));
        fbox.classList.add("is-sheet");
      }).catch(function () { /* the picture prints instead */ });
    };
    if (!window.IntersectionObserver) { load(); return; }
    var io = new window.IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); }
    }, { rootMargin: "900px 0px" });
    io.observe(fbox);
  }

  /* The key points open the note. Some notes write them as one
     paragraph of bold sentences: each becomes a point of its own, and the bold,
     which marked every word, goes. A note already written as a list is kept. */
  // key points written as a grid: what it is, the answer in large type, the rest small
  function keyGrid(rows) {
    var kp = el("div", "keypoints is-top is-grid"), dl = el("dl", "kpg");
    kp.appendChild(el("span", "kt", "Key points"));
    rows.forEach(function (r) {
      var c = el("div");
      c.appendChild(el("dt", null, r[0]));
      if (r[3]) c.className = "is-list";
      c.appendChild(el("dd", "kp-big", r[1]));
      if (Array.isArray(r[2])) r[2].forEach(function (x) {
        var d = el("dd", "kp-sub");
        d.appendChild(el("b", null, x[0]));
        d.appendChild(document.createTextNode(" = " + x[1]));
        c.appendChild(d);
      });
      else if (r[2]) c.appendChild(el("dd", "kp-sub", r[2]));
      dl.appendChild(c);
    });
    kp.appendChild(dl);
    return kp;
  }

  function keyPoints(lec) {
    if (lec.kpgrid) return keyGrid(lec.kpgrid);
    var kp = el("div", "keypoints is-top"), body = html("div", null, lec.keypoints);
    [].forEach.call(body.querySelectorAll("p"), function (p) {
      var kids = [].slice.call(p.childNodes), bold = [];
      var only = kids.every(function (n) {
        if (n.nodeType === 1 && n.tagName === "STRONG") { bold.push(n); return true; }
        return n.nodeType === 3 && !n.textContent.replace(/[\s\u2B50\uFE0F]/g, "");
      });
      if (!only || bold.length < 2) return;
      var ul = el("ul");
      bold.forEach(function (s) { ul.appendChild(html("li", null, s.innerHTML)); });
      p.parentNode.replaceChild(ul, p);
    });
    kp.appendChild(el("span", "kt", "Key points"));
    kp.appendChild(body);
    return kp;
  }

  /* the parts arrive in the order they were written, because the sentence above
     a table is the reason the table is there - splitting them into separate
     fields would have shuffled the argument */
  function buildBlock(b, lec, ctx) {
    // the one line a section comes down to, under its heading
    if (b.t === "main") return html("div", "mainpt", b.html);
    // fine detail: open unless the reader has asked for it to be folded
    if (b.t === "more") {
      var more = el("details", "more");
      more.open = true;
      more.appendChild(el("summary", null, "More detail: " + b.title));
      (b.blocks || []).forEach(function (x) { more.appendChild(buildBlock(x, lec, ctx)); });
      return more;
    }
    if (b.t === "pathway") {
      var box = el("div", "pwblock");
      var p = el("div", "pathway");
      // mermaid parses the element's own text, so this must not be innerHTML
      p.textContent = b.mermaid;
      /* drawing replaces that text with the SVG, and the theme's colours are
         baked into the SVG, so the source is kept for drawing again after a
         theme change; see redrawPathways */
      p.setAttribute("data-src", b.mermaid);
      box.appendChild(p);

      /* the button sits outside .pathway: mermaid reads that element's text and
         would swallow anything else put inside it */
      var open = el("button", "pw-open", "Open full size");
      open.type = "button";
      // nothing to open until mermaid has drawn; revealed in drawPathways
      open.hidden = true;
      open.title = "Open this pathway in its own tab, big enough to read";
      open.addEventListener("click", function () { openPathway(p, lec, ctx); });
      box.appendChild(open);

      // the diagram is the obvious thing to click, so let it be
      p.addEventListener("click", function () { openPathway(p, lec, ctx); });

      return box;
    }
    if (b.t === "figure") {
      // openable the moment it is built, unlike a pathway, which has to wait
      // for mermaid to draw before there is anything to open
      var fbox = el("div", "figblock is-openable");
      // a drawn SVG (a class tree) is meant to be read where it sits, so it
      // takes the column's width instead of the illustration height cap
      if (/\.svg$/i.test(b.src)) fbox.classList.add("is-diagram");
      /* a big drawn chart prints on a page of its own, sideways when it is
         wider than tall, so its text is not shrunk to fit beside the note */
      if (/\.svg$/i.test(b.src) && (b.w > 1000 || b.h > 900)) {
        fbox.classList.add("is-big", b.w > b.h ? "is-wide" : "is-tall");
      }
      var fig = el("figure", "fig");

      var img = el("img");
      // properties, never markup: a filename is not HTML and must not be parsed
      img.src = b.src;
      img.alt = b.alt || "";
      img.loading = "lazy";
      img.decoding = "async";
      /* the intrinsic size reserves the space, so a figure arriving late does
         not shunt the chart down the page under someone already reading it */
      if (b.w) img.width = b.w;
      if (b.h) img.height = b.h;
      if (b.width) {
        img.style.maxWidth = b.width + "px";
        img.style.maxHeight = "none";
        img.style.width = "100%";
      }
      fig.appendChild(img);

      if (b.cap) fig.appendChild(html("figcaption", null, b.cap));
      fbox.appendChild(fig);

      var fopen = el("button", "fig-open", "Open full size");
      fopen.type = "button";
      fopen.title = "Open this figure in its own tab, big enough to read";
      fopen.addEventListener("click", function () { openFigure(b, lec, ctx); });
      fbox.appendChild(fopen);

      /* A chart that also exists as an interactive page (<course>/charts) gets
         a button to it, in a new tab, and the note keeps the drawn chart: a
         picture prints cleanly and keeps the note calm, and Look / Walk / Test
         is a click away.
         Both are drawn from the same content file, and interactive_charts.py
         re-renders the picture whenever it rebuilds the page, so they agree. */
      if (b.interactive) {
        /* People did not know the chart could be used, so the way in is a filled
           button that says what it does, not a grey pill */
        var live = el("a", "fig-open fig-live", "▶ Interactive: focus, walk, test yourself");
        live.href = b.interactive;
        live.target = "_blank";
        live.rel = "noopener";
        live.title = "In a new tab: focus a column or box, walk the chart's questions, or test yourself";
        fbox.appendChild(live);
      }

      /* A box that names another chart ("→ Acute Monoarthritis") opens that lecture's
         note. The links are laid over the picture rather than drawn into it, so the
         note keeps a plain picture that prints; tools/interactive_charts.py records
         each box as [x, y, w, h, lecture id, label] in the picture's own pixels. */
      if (b.hot && b.hot.length && b.w) {
        fig.classList.add("has-hot");
        var layer = el("div", "fig-hot");
        var spots = b.hot.map(function (h) {
          var a = el("a", "fig-hotlink");
          a.href = "#n-" + h[4];
          a.title = h[5];
          a.setAttribute("aria-label", h[5]);
          /* the lecture list's own button scrolls there properly (notes off screen have
             no height yet, so a bare #anchor jump lands short); the href stays for a new tab */
          a.addEventListener("click", function (e) {
            e.stopPropagation();
            var row = document.querySelector('.lecrow[data-id="' + h[4] + '"]');
            if (!row || e.ctrlKey || e.metaKey || e.shiftKey) return;
            e.preventDefault();
            row.click();
            try { history.replaceState(null, "", "#n-" + h[4]); } catch (err) {}
          });
          layer.appendChild(a);
          return [a, h];
        });
        fig.appendChild(layer);
        var place = function () {
          var s = img.clientWidth / b.w;
          if (!s) return;
          layer.style.left = img.offsetLeft + "px";
          layer.style.top = img.offsetTop + "px";
          layer.style.width = img.clientWidth + "px";
          layer.style.height = img.clientHeight + "px";
          spots.forEach(function (p) {
            var h = p[1], st = p[0].style;
            st.left = (h[0] * s) + "px"; st.top = (h[1] * s) + "px";
            st.width = (h[2] * s) + "px"; st.height = (h[3] * s) + "px";
          });
        };
        img.addEventListener("load", place);
        if (window.ResizeObserver) new ResizeObserver(place).observe(img);
        else window.addEventListener("resize", place);
      }

      if (b.interactive || b.flow) liveChart(fbox, b, function () { openFigure(b, lec, ctx); });

      // the picture is the obvious thing to click, so let it be
      img.addEventListener("click", function () { openFigure(b, lec, ctx); });

      return fbox;
    }
    if (b.t === "table") {
      var box = el("div", "tblock" + (b.tone === "no" ? " tone-no" : ""));
      if (b.lead) box.appendChild(html("div", "tlead", b.lead));
      box.appendChild(buildTable(b));
      return box;
    }
    if (b.t === "callout") {
      var c = el("div", "callout k-" + (/^[a-z]+$/.test(b.kind || "") ? b.kind : "note"));
      c.appendChild(el("span", "ct", b.title || "Note"));
      c.appendChild(html("div", null, b.html));
      return c;
    }
    if (b.t === "list") return html("div", "clist", b.html);
    return html("div", "cnote", b.html);
  }

  /* A lecture is "covered" when the material is written up, but under a
     neighbouring lecture's heading - the upper-year notes chart "Esophagus
     Pathologies" or "Small Bowel Obstruction" across two or three of the
     course's lectures at once. Counting those as gaps understated the
     coverage and, worse, sent you looking for a note that is already there. */

  function written(lec) {
    return lec.hasNote === true || !!lec.coveredBy;
  }

  /* A lecture taught in two parts (07.1 anatomy, 07.2 clinical) is one note,
     with one number and name for the pair; tools/merge_notes.py sets merged. */
  function displayNum(lec) { return lec.merged ? lec.merged.num : lec.num; }

  function coveredTitle(lec) {
    if (lec.merged) return lec.merged.name;
    var names = [lec.name];
    (lec.covers || []).forEach(function (c) { names.push(c.name); });
    return names.join(" + ");
  }

  function displayName(lec) {
    if (lec.merged) return lec.merged.name;
    return lec.inClass ? String(lec.name).replace(/^In-Class - /, "") : lec.name;
  }

  function inClassTag() {
    var t = el("span", "inclass-tag", "In-class");
    t.title = "Live in-class session, not a recorded lecture";
    return t;
  }

  function buildNote(lec, opts) {
    opts = opts || {};
    var art = el("article", "note");
    /* the block page addresses notes by key; the dialog holds one note and
       needs no id, and must not plant one that could collide with the page */
    if (lec.key) {
      art.id = "n-" + lec.key;
      art.dataset.id = lec.key;
    }

    var head = el("div", "note-head");
    head.appendChild(el("span", "note-num", displayNum(lec)));
    if (lec.inClass) head.appendChild(inClassTag());
    /* These notes are not written one per lecture: one chart carries two or
       three of them. The note is titled with every lecture it covers, rather
       than being filed under one and leaving the rest reading as unwritten. */
    head.appendChild(el("h4", null, displayName(lec)));
    head.appendChild(el("span", "spacer"));
    /* a note is reported by the block it came from, which in the bank's
       dialog is the question's block and not the page's */
    if (lec.id && opts.slug) head.appendChild(noteReportButton(lec, opts, art));
    art.appendChild(head);

    /* The lectures this note also holds, as a line under the heading. They
       used to be joined into the heading itself, which with six lectures made
       a paragraph of a title; the names belong in the heading's shadow, each
       with its number so it reads like the week's own list. */
    if (lec.covers && lec.covers.length) {
      var cv = el("div", "covers");
      cv.appendChild(el("span", "covers-label", lec.merged ? "Covers" : "Also covers"));
      (lec.merged ? [{ num: lec.num, name: lec.name }] : []).concat(lec.covers).forEach(function (c, i) {
        if (i) cv.appendChild(el("span", "covers-sep", "·"));
        var item = el("span", "covers-item");
        item.appendChild(el("span", "covers-num", c.num));
        item.appendChild(document.createTextNode(" " + c.name));
        cv.appendChild(item);
      });
      art.appendChild(cv);
    }

    /* PDFs pinned to the note (a classmate's notes, a lab handout), opened in
       a tab of their own so the note stays where the reader left it */
    if (lec.pdfs && lec.pdfs.length) {
      var pl = el("div", "note-pdfs");
      lec.pdfs.forEach(function (p) {
        var a = el("a", "note-pdf", p.label);
        a.href = p.href;
        a.target = "_blank";
        a.rel = "noopener";
        a.title = "Open as a PDF in a new tab";
        pl.appendChild(a);
      });
      art.appendChild(pl);
    }

    if (lec.title) art.appendChild(el("p", "note-title", lec.title));
    (lec.flags || []).forEach(function (f) {
      var c = el("div", "callout k-" + (/^[a-z]+$/.test(f.type || "") ? f.type : "report"));
      c.appendChild(el("span", "ct", f.title || "Reader report"));
      c.appendChild(html("div", null, f.html));
      art.appendChild(c);
    });
    /* a radiology lecture's button into Imaging (IMAGING in build_pages.py) */
    var film = opts.imaging && lec.id ? opts.imaging[lec.id] : null;
    if (film) {
      var fp = el("p", "note-imaging"), fa = el("a", null, film[0] + " \u2192");
      fa.href = film[1];
      fp.appendChild(fa);
      art.appendChild(fp);
    }
    if (lec.framing) art.appendChild(html("div", "framing", lec.framing));

    if (lec.keypoints || lec.kpgrid) art.appendChild(keyPoints(lec));

    (lec.blocks || []).forEach(function (b) { art.appendChild(buildBlock(b, lec, opts)); });

    /* The end of a note is where you want to test yourself, so it hands you to
       the bank filtered to this block and to the lectures this note is about:
       its own and every one it also covers. build_pages.py (lecture_counts)
       worked out which of those have questions and how many, and a note with
       none gets no button rather than one that lands on an empty bank. Only
       the block page passes the counts; the bank's own note dialog is already
       in the bank. */
    var lq = opts.lecq && lec.id ? opts.lecq[lec.id] : null;
    if (lq && lq.n && lq.lec && opts.slug) {
      var go = el("p", "note-qbank");
      var a = el("a", null, "Practice questions for this lecture · " + lq.n);
      a.href = qbankUrl(opts.slug) + "&lecture=" + lq.lec;
      /* a tab of its own, as the pinned PDFs open, so the note stays where
         the reader left it to come back to after the questions */
      a.target = "_blank";
      a.rel = "noopener";
      a.title = "Open this lecture's questions in a new tab";
      go.appendChild(a);
      art.appendChild(go);
    }

    return art;
  }

  /* The preview is read off the rendered note rather than the data, so it
     is the text the reader was looking at when they pressed the button. */
  function noteReportButton(lec, opts, art) {
    return reportButton({
      kind: "note",
      id: lec.id,
      where: (BLOCK && BLOCK.course ? BLOCK.course + " \u00b7 " : "") +
             (opts.block || opts.slug) + " \u00b7 " + (lec.num ? lec.num + " " : "") + lec.name,
      get preview() {
        var f = art.querySelector(".framing, .note-title");
        return f ? f.textContent : coveredTitle(lec);
      },
      fields: {
        course: (BLOCK && BLOCK.dir) || "", block: opts.slug,
        lecture: lec.id, num: String(lec.num || ""), name: lec.name || ""
      }
    });
  }

  /* Inside the stream a pathway is capped at the column width, so a wide one is
     scaled down and its labels go with it. This hands the diagram to a tab of
     its own, where it has the whole window.

     It goes as SVG, which is what mermaid has already drawn: it stays sharp at
     any zoom the browser offers, costs the repo no image files and no build
     step, and works offline. A PNG would be a fixed grid of pixels and would
     blur at exactly the moment you leaned in, which is the problem being fixed.

     document.write into a blank tab rather than a blob URL: blobs inherit an
     opaque origin that some browsers refuse to render as a document, and this
     page has no server to fetch a real one from. */
  function openPathway(host, lec, ctx) {
    var svg = host.querySelector("svg");
    if (!svg) return;            // mermaid never drew it; the source is on screen

    var copy = svg.cloneNode(true);
    copy.removeAttribute("style");        // mermaid pins a max-width here
    copy.setAttribute("width", "100%");
    copy.removeAttribute("height");
    if (!copy.getAttribute("xmlns")) {
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    }

    var w = window.open("", "_blank");
    if (!w) return;                       // a blocked popup is not worth a dialog

    var title = (lec && displayName(lec)) || "Pathway";
    var block = (ctx && ctx.block) || (BLOCK && BLOCK.name) || "Course";
    var num = (lec && displayNum(lec)) ? displayNum(lec) + " \u00b7 " : "";

    w.document.open();
    w.document.write([
      "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">",
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
      "<title>", esc(num + title), " \u00b7 ", esc(block), "</title>",
      "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">",
      "<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>",
      "<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?",
      "family=Archivo:wdth,wght@62..125,400..800&display=swap\">",
      /* the page's own tokens, so the tab is in the theme the diagram was
         drawn in; the print rule is light, as it is on the page */
      "<style>",
      "*{margin:0;padding:0;box-sizing:border-box}",
      "body{background:", token("--bg", "#ffffff"), ";color:", token("--text", "#201436"), ";",
      "font:16px/1.6 Archivo,system-ui,-apple-system,sans-serif;",
      /* the diagram fills the width and scrolls, which is how a flowchart is
         read anyway and keeps the labels as large as they can be - but not
         past a comfortable measure on a very wide screen */
      "max-width:1500px;margin:auto;padding:22px clamp(16px,4vw,40px) 40px}",
      "p.eyebrow{font-size:.9rem;font-weight:700;font-stretch:85%;",
      "color:", token("--muted", "#625a70"), ";margin-bottom:4px}",
      "h1{font-size:clamp(1.4rem,3vw,2rem);font-stretch:112%;letter-spacing:-.02em;",
      "font-weight:800;line-height:1.2;text-wrap:balance;margin-bottom:18px}",
      /* the whole point: the diagram gets the window, not a 900px column */
      "figure{background:", token("--card-bg", "#fff"), ";border:1px solid ", token("--border", "#dcd6e6"), ";",
      "border-radius:8px;padding:clamp(14px,3vw,30px);overflow-x:auto}",
      "svg{width:100%;height:auto;display:block}",
      "footer{margin-top:16px;font-size:.8rem;color:", token("--muted", "#625a70"), "}",
      "@media print{body{padding:0;background:#fff;color:#201436}",
      "figure{border:0;padding:0}footer{display:none}}",
      "</style></head><body>",
      "<p class=\"eyebrow\">", esc(block), "</p>",
      "<h1>", esc(num + title), "</h1>",
      "<figure>", new XMLSerializer().serializeToString(copy), "</figure>",
      "<footer>Zoom with your browser, or print this page to keep it. ",
      "The diagram is drawn, not photographed, so it stays sharp at any size.</footer>",
      "</body></html>"
    ].join(""));
    w.document.close();
  }

  /* The pathway's problem, and the same answer: inside the stream a figure is
     capped at the note's column, and the labels printed inside an axis diagram
     go down with it. This hands it a tab of its own.

     The picture is a file, not an inline SVG, so the new document just points
     at the same asset the browser has already cached - nothing is re-encoded
     and nothing is copied across.

     The img is built with DOM calls after the write rather than concatenated
     into the markup, because esc() escapes &<> but NOT quotes, and a src is an
     attribute. Nothing here would break on the hashed filenames we generate;
     building it this way means nothing later can. */
  function openFigure(b, lec, ctx) {
    var w = window.open("", "_blank");
    if (!w) return;                       // a blocked popup is not worth a dialog

    var title = (lec && displayName(lec)) || "Figure";
    var block = (ctx && ctx.block) || (BLOCK && BLOCK.name) || "Course";
    var num = (lec && displayNum(lec)) ? displayNum(lec) + " · " : "";

    w.document.open();
    w.document.write([
      "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">",
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
      "<title>", esc(num + title), " · ", esc(block), "</title>",
      "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">",
      "<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>",
      "<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?",
      "family=Archivo:wdth,wght@62..125,400..800&display=swap\">",
      "<style>",
      "*{margin:0;padding:0;box-sizing:border-box}",
      "body{background:#ffffff;color:#2c2638;",
      "font:16px/1.6 Archivo,system-ui,-apple-system,sans-serif;",
      "max-width:1500px;margin:auto;padding:22px clamp(16px,4vw,40px) 40px}",
      "p.eyebrow{font-size:.9rem;font-weight:700;font-stretch:85%;",
      "color:#625a70;margin-bottom:4px}",
      "h1{font-size:clamp(1.4rem,3vw,2rem);font-stretch:112%;letter-spacing:-.02em;",
      "font-weight:800;line-height:1.2;text-wrap:balance;margin-bottom:18px}",
      "figure{background:#fff;border:1px solid #dcd6e6;border-radius:12px;",
      "padding:clamp(14px,3vw,30px)}",
      "img{width:100%;height:auto;display:block;margin:auto}",
      "figcaption{margin-top:12px;font-size:.8rem;color:#625a70;text-align:center}",
      "footer{margin-top:16px;font-size:.8rem;color:#625a70}",
      "@media print{body{padding:0;background:#fff}",
      "figure{border:0;padding:0}footer{display:none}}",
      "</style></head><body>",
      "<p class=\"eyebrow\">", esc(block), "</p>",
      "<h1>", esc(num + title), "</h1>",
      "<figure id=\"fig\"></figure>",
      "<footer>Zoom with your browser, or print this page to keep it.</footer>",
      "</body></html>"
    ].join(""));
    w.document.close();

    var host = w.document.getElementById("fig");
    if (!host) return;
    var big = w.document.createElement("img");
    big.src = new URL(b.src, location.href).href;   // the popup has no base url
    big.alt = b.alt || "";
    host.appendChild(big);
    if (b.cap) {
      var cap = w.document.createElement("figcaption");
      cap.innerHTML = b.cap;
      host.appendChild(cap);
    }
  }

  /* One diagram failing to parse should not take the others' buttons with it, so
     this asks each block on its own whether it has a drawing to show. */
  function revealOpen(root) {
    [].forEach.call(root.querySelectorAll(".pwblock"), function (box) {
      var drawn = !!box.querySelector(".pathway svg");
      box.classList.toggle("is-openable", drawn);
      var btn = box.querySelector(".pw-open");
      if (btn) btn.hidden = !drawn;
    });
  }

  /* The theme the page is in right now: the head script sets data-theme
     before anything paints, and a page without it is light. */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  /* A token's value as the browser would paint it. getComputedStyle hands a
     custom property back as written, and in the dark theme the accent's soft
     wash and ink are written as color-mix(), which mermaid cannot read: it
     wants a colour it can parse. Painting the value onto a probe and reading
     the colour back resolves it, to rgb() or, in a newer browser, to
     color(srgb ...), which mermaid cannot read either and is turned into
     rgb() here. Anything else falls back rather than reaching mermaid. */
  function token(name, fallback) {
    var got = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    if (!got) return fallback;
    if (got.indexOf("(") < 0) return got;
    var probe = document.createElement("span");
    probe.style.color = got;
    document.documentElement.appendChild(probe);
    var seen = getComputedStyle(probe).color;
    document.documentElement.removeChild(probe);
    if (seen.indexOf("rgb") === 0) return seen;
    var m = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/.exec(seen);
    if (!m) return fallback;
    function ch(x) { return Math.round(parseFloat(x) * 255); }
    return "rgb(" + ch(m[1]) + ", " + ch(m[2]) + ", " + ch(m[3]) + ")";
  }

  function themeVars() {
    return {
      darkMode: currentTheme() === "dark",
      background: token("--card-bg", "#ffffff"),
      primaryColor: token("--q-accent-soft", "#eeeeee"),
      primaryTextColor: token("--text", "#201436"),
      /* the accent as text, which is the lightened one in the dark theme: the
         raw accent is dark on a near-black fill and the outline all but goes */
      primaryBorderColor: token("--q-accent-text", "#4f2683"),
      lineColor: token("--muted", "#625a70"),
      secondaryColor: token("--bg", "#ffffff"),
      tertiaryColor: token("--bg", "#ffffff"),
      /* named rather than left to mermaid, which lightens them from the
         colours above and lands on white edge labels in the dark theme */
      edgeLabelBackground: token("--bg", "#ffffff"),
      clusterBkg: token("--bg", "#ffffff"),
      clusterBorder: token("--border", "#dcd6e6"),
      titleColor: token("--text", "#201436"),
      fontFamily: token("--sans", "Inter, sans-serif"),
      fontSize: "13px"
    };
  }

  /* Mermaid is configured for one theme at a time, and it is told again only
     when the page's theme has changed since: the tokens are read at that
     moment, so a diagram is always drawn in the theme the page is in. */
  function configure(mermaid) {
    var theme = currentTheme();
    if (theme === THEMED) return theme;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: themeVars(),
      flowchart: { htmlLabels: true, useMaxWidth: true }
    });
    THEMED = theme;
    return theme;
  }

  /* The library is fetched once per page, the first time any note on it
     needs a diagram, and every later call waits on that same load. */
  function loadMermaid() {
    if (MERMAID) return MERMAID;
    MERMAID = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = MERMAID_SRC;
      s.async = true;
      s.onload = function () { resolve(window.mermaid || null); };
      s.onerror = function () { reject(new Error("mermaid did not load")); };
      document.head.appendChild(s);
    });
    return MERMAID;
  }

  /* Draws these nodes in the page's theme and settles once they are drawn or
     have fallen back to text. Each node is marked with the theme it was drawn
     in, which is what redrawPathways reads; and if the theme moved on while
     the drawing was under way, the drawing is done again. */
  var LO_NIGHT = "classDef lo fill:#3a3010,stroke:#c9a227,color:#ffd75e";
  function themedSource(src, theme) {
    return theme === "dark" ? src.replace(/classDef lo [^\n]*/g, LO_NIGHT) : src;
  }

  function drawNodes(mermaid, nodes, root) {
    var theme = configure(mermaid);
    nodes.forEach(function (n) {
      n.setAttribute("data-drawn", theme);
      var src = n.getAttribute("data-src");
      if (src && !n.hasAttribute("data-processed")) n.textContent = themedSource(src, theme);
    });
    function done() {
      revealOpen(root);
      if (currentTheme() !== theme) return redrawPathways();
    }
    try {
      var drawing = mermaid.run({ nodes: nodes });
      if (drawing && drawing.then) return drawing.then(done, done);
    } catch (e) {
      // a diagram that will not parse should cost the page nothing; the
      // source text stays on screen and the rest of the note is unaffected
    }
    return done();
  }

  /* Returns a promise that settles once every diagram is drawn or has fallen
     back to text. Drawing swaps source text for a taller SVG, which moves
     everything below it, so a caller that scrolled to a note must re-aim
     afterwards. */
  function drawPathways(root) {
    if (!root) return Promise.resolve();
    var nodes = [].slice.call(root.querySelectorAll(".pathway"));
    if (!nodes.length) return Promise.resolve();

    return loadMermaid().then(function (mermaid) {
      if (!mermaid) return;       // loaded but exposed nothing; the source stays on screen
      return drawNodes(mermaid, nodes, root);
    }, function () {
      nodes.forEach(function (n) {
        n.textContent = "";
        n.appendChild(el("p", null, "The diagram library could not be loaded, so this pathway is not drawn."));
      });
    });
  }

  /* Mermaid bakes the theme's colours into each SVG it draws, so a diagram
     drawn light stays light after the toggle. Drawing again is cheap: the
     library is already here, the source is kept on the element, and only the
     diagrams drawn in another theme are asked for, wherever they are on the
     page, the stream or the note dialog. Settles once they are redrawn, and
     at once when there is nothing to redraw. */
  function redrawPathways() {
    if (!MERMAID) return Promise.resolve();
    return MERMAID.then(function (mermaid) {
      if (!mermaid) return;
      var theme = currentTheme();
      var nodes = [].filter.call(document.querySelectorAll(".pathway[data-src]"), function (n) {
        return n.getAttribute("data-drawn") !== theme && !!n.querySelector("svg");
      });
      if (!nodes.length) return;
      /* drawNodes configures too, and has to, for the first draw of a page;
         this call is the same one made early, before any drawing is taken
         down, so a theme mermaid will not take leaves the diagrams as they
         are rather than as source text. It costs nothing the second time. */
      try { configure(mermaid); } catch (e) { return; }
      nodes.forEach(function (n) {
        n.textContent = n.getAttribute("data-src");
        n.removeAttribute("data-processed");    // mermaid skips a node it has done
      });
      return drawNodes(mermaid, nodes, document);
    }, function () {});
  }

  /* The head script flips data-theme on the root; nothing else on the page
     needs telling, only the diagrams. */
  if (window.MutationObserver) {
    new MutationObserver(function () { redrawPathways(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  window.PORTAL_NOTES = {
    written: written,
    coveredTitle: coveredTitle,
    displayName: displayName,
    inClassTag: inClassTag,
    build: buildNote,
    drawPathways: drawPathways,
    redrawPathways: redrawPathways
  };

  /* ---------- the report dialog: one for questions and notes ---------- */

  /* Corrections are the most useful thing a reader can send, and a note is
     as likely to be wrong as a question, so both carry a Report button and
     both open this dialog. It lives here, in the file the bank and the block
     pages both load. Send posts to the relay in tools/report-worker/ when
     the page knows its URL, and otherwise opens an email with the same
     fields, so the button is useful before the relay exists. Reports are
     public issues, and the dialog says so.

     A caller describes what is being reported, and nothing else: its kind,
     the fields the relay and tools/report_to_pr.py read, a line saying where
     it is, and a stretch of its text so the reader can see it is the right
     one. The reasons differ by kind - a note has no answer key - and are
     repeated in the worker and report_to_pr.py: change all three together. */
  var RCFG = BLOCK || window.PORTAL_REPORT_CFG || {};
  var REPORT_URL = RCFG.report || "";
  var CONTACT = RCFG.contact || "";
  var REASONS = {
    question: [
      ["wrong-key", "The answer key is wrong"],
      ["explanation", "The explanation is wrong or missing"],
      ["typo", "A typo or formatting problem"],
      ["misfiled", "It belongs to a different week or lecture"],
      ["outdated", "It is out of date (an older guideline or lecture)"],
      ["other", "Something else"]
    ],
    note: [
      ["wrong", "Something in the note is wrong"],
      ["missing", "Something important is missing"],
      ["typo", "A typo or formatting problem"],
      ["misfiled", "It belongs to a different week or lecture"],
      ["outdated", "It is out of date (an older guideline or lecture)"],
      ["other", "Something else"]
    ]
  };
  var NOTE_MAX = 2000, NOTE_MIN = 3, PREVIEW_MAX = 140;
  var DIALOG_OK = !!window.HTMLDialogElement;
  var RDLG = null, ROPENER = null, RT = null, RKIND = null;

  /* the order the fields are listed in an email; absent ones are skipped */
  var MAIL_ORDER = ["course", "block", "kind", "qid", "lecture", "name", "reason", "page"];

  function reportFields(t, reason, note) {
    var f = {};
    Object.keys(t.fields).forEach(function (k) { f[k] = t.fields[k]; });
    f.site = "study-hub";
    f.kind = t.kind;
    f.reason = reason;
    f.note = note;
    f.page = window.location.href.split("#")[0];
    f.hp = "";
    return f;
  }

  /* the same fields, one per line, in an email to the portal's address: what
     the button does before the relay exists and what it offers if the relay
     fails, so a report is never stranded in the dialog */
  function reportMailto(t, reason, note) {
    var f = reportFields(t, reason, note);
    var lines = MAIL_ORDER.filter(function (k) { return f[k]; })
      .map(function (k) { return k + ": " + f[k]; });
    lines.push("", note);
    return "mailto:" + CONTACT + "?subject=" + encodeURIComponent("Report: " + t.id) +
           "&body=" + encodeURIComponent(lines.join("\n"));
  }

  function reportButton(t) {
    var label = "Report this " + t.kind;
    if (!DIALOG_OK) {
      var a = el("a", "report-q", label);
      a.href = reportMailto(t, "other", "");
      return a;
    }
    var b = el("button", "report-q", label);
    b.type = "button";
    b.addEventListener("click", function () { openReport(t, b); });
    return b;
  }

  /* Built once, on first use. The body is the form; the result view is its
     own box, shown in the form's place once the relay has answered, so a
     failed send leaves the form and the note untouched. */
  function ensureReport() {
    if (RDLG) return RDLG;
    var d = el("dialog", "reportdlg");
    d.setAttribute("aria-labelledby", "reportdlg-title");

    var head = el("div", "reportdlg-head");
    var text = el("div", "reportdlg-text");
    text.appendChild(el("p", "eyebrow reportdlg-where"));
    var h = el("h2", null, "Report");
    h.id = "reportdlg-title";
    text.appendChild(h);
    head.appendChild(text);
    var x = el("button", "reportdlg-close", "×");
    x.type = "button";
    x.title = "Close (Esc)";
    x.setAttribute("aria-label", "Close");
    x.addEventListener("click", function () { d.close(); });
    head.appendChild(x);
    d.appendChild(head);

    var body = el("div", "reportdlg-body");
    body.appendChild(el("p", "reportdlg-stem"));
    var l1 = el("label", null, "What is wrong?");
    l1.htmlFor = "report-reason";
    body.appendChild(l1);
    var sel = el("select", "report-reason");
    sel.id = "report-reason";
    sel.addEventListener("change", noteChanged);
    body.appendChild(sel);
    var l2 = el("label", null, "Tell us what is wrong");
    l2.htmlFor = "report-note";
    body.appendChild(l2);
    var ta = el("textarea", "report-note");
    ta.id = "report-note";
    ta.required = true;
    ta.maxLength = NOTE_MAX;
    ta.rows = 5;
    ta.addEventListener("input", noteChanged);
    body.appendChild(ta);
    body.appendChild(el("p", "report-count"));
    body.appendChild(el("p", "small report-public",
      REPORT_URL
        ? "Reports are posted as issues on GitHub, without your name. Do not include anything personal."
        : "Send opens an email to the people who run this hub."));
    /* a field no person sees or fills; the relay refuses a report that has it */
    var hp = el("input", "report-hp");
    hp.type = "text";
    hp.name = "hp";
    hp.tabIndex = -1;
    hp.autocomplete = "off";
    hp.setAttribute("aria-hidden", "true");
    body.appendChild(hp);
    var err = el("p", "report-error");
    err.hidden = true;
    body.appendChild(err);
    var act = el("div", "reportdlg-actions");
    var cancel = el("button", "btn ghost report-cancel", "Cancel");
    cancel.type = "button";
    cancel.addEventListener("click", function () { d.close(); });
    act.appendChild(cancel);
    var send;
    if (REPORT_URL) {
      send = el("button", "btn report-send", "Send");
      send.type = "button";
      send.addEventListener("click", sendReport);
    } else {
      send = el("a", "btn report-send", "Send");
      /* the link keeps its address so it stays a link to assistive tech,
         and is held shut until the note is long enough to be worth sending */
      send.addEventListener("click", function (e) {
        if (send.getAttribute("aria-disabled") === "true") e.preventDefault();
      });
    }
    act.appendChild(send);
    body.appendChild(act);
    d.appendChild(body);

    var res = el("div", "reportdlg-body report-result");
    res.hidden = true;
    /* no link to the issue: the repo is private, so a reader could not open it */
    res.appendChild(el("p", null, "Thank you for helping improve this hub. " +
      "It is a collaborative, open-source project that relies on contributions like yours."));
    var ract = el("div", "reportdlg-actions");
    var close = el("button", "btn report-close", "Close");
    close.type = "button";
    close.addEventListener("click", function () { d.close(); });
    ract.appendChild(close);
    res.appendChild(ract);
    d.appendChild(res);

    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    d.addEventListener("close", function () {
      /* opened over the bank's note dialog, that one is still up and still
         owns the page's scroll lock */
      if (!document.querySelector("dialog[open]")) document.body.classList.remove("has-dialog");
      if (ROPENER && ROPENER.focus) ROPENER.focus();
      ROPENER = null;
    });
    document.body.appendChild(d);
    RDLG = d;
    return d;
  }

  /* the count, the Send control and, with no relay, the email it opens all
     follow the note as it is typed */
  function noteChanged() {
    var d = RDLG;
    if (!d || !RT) return;
    var note = d.querySelector(".report-note").value;
    var ok = note.trim().length >= NOTE_MIN;
    d.querySelector(".report-count").textContent = note.length + " / " + NOTE_MAX;
    var send = d.querySelector(".report-send");
    if (send.tagName === "A") {
      send.href = reportMailto(RT, d.querySelector(".report-reason").value, note.trim());
      if (ok) send.removeAttribute("aria-disabled");
      else send.setAttribute("aria-disabled", "true");
    } else {
      send.disabled = !ok;
    }
  }

  function openReport(t, opener) {
    var d = ensureReport();
    RT = t;
    ROPENER = opener || null;
    d.querySelector("#reportdlg-title").textContent = "Report this " + t.kind;
    d.querySelector(".reportdlg-where").textContent = t.where;
    var stem = (t.preview || "").replace(/\s+/g, " ").trim();
    d.querySelector(".reportdlg-stem").textContent = stem.length > PREVIEW_MAX
      ? stem.slice(0, PREVIEW_MAX).replace(/\s+\S*$/, "") + "…" : stem;
    var sel = d.querySelector(".report-reason");
    if (RKIND !== t.kind) {
      sel.innerHTML = "";
      REASONS[t.kind].forEach(function (r) {
        var o = el("option", null, r[1]);
        o.value = r[0];
        sel.appendChild(o);
      });
      RKIND = t.kind;
    }
    sel.value = REASONS[t.kind][0][0];
    d.querySelector(".report-note").value = "";
    d.querySelector(".report-hp").value = "";
    d.querySelector(".report-error").hidden = true;
    var send = d.querySelector(".report-send");
    if (send.tagName !== "A") { send.disabled = false; send.textContent = "Send"; }
    d.querySelector(".report-result").hidden = true;
    d.querySelector(".reportdlg-body:not(.report-result)").hidden = false;
    noteChanged();
    document.body.classList.add("has-dialog");
    if (!d.open) d.showModal();
    d.querySelector(".report-note").focus();
  }

  function sendReport() {
    var d = RDLG, t = RT;
    if (!d || !t) return;
    var reason = d.querySelector(".report-reason").value;
    var note = d.querySelector(".report-note").value.trim();
    if (note.length < NOTE_MIN) return;
    var send = d.querySelector(".report-send"), err = d.querySelector(".report-error");
    var fields = reportFields(t, reason, note);
    fields.hp = d.querySelector(".report-hp").value;
    send.disabled = true;
    send.textContent = "Sending";
    err.hidden = true;
    fetch(REPORT_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(fields)
    })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)); })
      .then(function (j) {
        if (!j || !j.url) throw new Error("no url");
        d.querySelector(".reportdlg-body:not(.report-result)").hidden = true;
        d.querySelector(".report-result").hidden = false;
        d.querySelector(".report-close").focus();
      })
      .then(null, function () {
        /* the form stays, note and all: the email route carries the same
           fields, so nothing typed is lost to a relay that is down */
        send.disabled = false;
        send.textContent = "Send";
        err.innerHTML = "";
        err.appendChild(document.createTextNode("It could not be sent. "));
        var a = el("a", null, "Email it instead");
        a.href = reportMailto(t, reason, note);
        err.appendChild(a);
        err.appendChild(document.createTextNode("."));
        err.hidden = false;
      });
  }

  window.PORTAL_REPORT = { button: reportButton };

  /* ---------- search: one rule and one highlighter for both tabs ---------- */

  /* The notes tab and the bank each carry a search box, and for a while they
     disagreed: the bank wanted every word of the query somewhere in the
     question, in any order, and the notes tab wanted the phrase whole. The
     bank's rule is the one people mean, on a note as much as on a stem:
     "insulin glucagon" is the note that covers both, wherever the two words
     sit in it. So the rule lives here, in the file both pages load, and each
     tab keeps only what is its own: which text it reads, and how it paints.

     Below two characters a word is not a search term yet, it is a keystroke:
     one letter would narrow a bank of hundreds to whichever happen to lack
     it, and the stream would lurch on every first key pressed. The floor is
     per word, so "warfarin a" is still the warfarin search while the next
     word is being typed, and a query with no word past the floor does not
     narrow at all. */
  var SEARCH_MIN = 2;

  /* A term is a word, or a "quoted phrase" whose words must sit together in
     that order: "rheumatoid arthritis" on its own is every note that names the
     disease, where the two loose words are also every note that mentions
     rheumatoid factor and, separately, any arthritis. An unclosed quote runs
     to the end of the box, so the phrase already narrows while it is typed. */
  function searchWords(query) {
    var out = [];
    (query || "").toLowerCase().replace(/"([^"]*)"?|(\S+)/g, function (m, phrase, word) {
      var t = (phrase != null ? phrase : word).replace(/\s+/g, " ").replace(/^ | $/g, "");
      if (t.length >= SEARCH_MIN && out.indexOf(t) === -1) out.push(t);
      return m;
    });
    return out;
  }

  /* A phrase is matched across any run of whitespace, since a note's text
     breaks lines wherever its markup did. The pattern is built once per term. */
  var PHRASE_RE = Object.create(null);
  function phraseRe(t) {
    if (!PHRASE_RE[t]) {
      PHRASE_RE[t] = new RegExp(t.split(" ").map(function (w) {
        return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }).join("\\s+"), "g");
    }
    return PHRASE_RE[t];
  }

  function hasTerm(hay, t) {
    if (t.indexOf(" ") === -1) return hay.indexOf(t) !== -1;
    var re = phraseRe(t);
    re.lastIndex = 0;
    return re.test(hay);
  }

  /* every position a term starts at, capped: a score only needs to know
     whether a term is rare or everywhere, not how everywhere */
  function termAt(hay, t, cap) {
    var out = [];
    if (t.indexOf(" ") === -1) {
      var i = hay.indexOf(t);
      while (i !== -1 && out.length < cap) { out.push(i); i = hay.indexOf(t, i + t.length); }
    } else {
      var re = phraseRe(t), m;
      re.lastIndex = 0;
      while (out.length < cap && (m = re.exec(hay))) out.push(m.index);
    }
    return out;
  }

  /* the haystack is the caller's, already lowercased; an empty word list is
     the "all" of this facet and matches everything */
  function searchHit(hay, words) {
    return words.every(function (t) { return hasTerm(hay, t); });
  }

  /* Every-word-anywhere decides WHAT matches; this decides the ORDER. Search
     two common words across a block and most notes hold both somewhere, so a
     list in roster order hides the one note that is about them among the many
     that mention them in passing. In falling weight:
       - the terms are in the title (the lecture is about them)
       - the terms sit side by side, in the order typed (the phrase)
       - the terms sit within a sentence or so of each other
       - each term is mentioned often, with diminishing returns
     The title is the caller's too, lowercased. */
  var NEAR = 160;                 // characters: about a sentence either side

  /* in a title a term has to start a word: "arthritis" is not what
     "Osteoarthritis" is about, though the body search rightly finds it there */
  function titleHas(title, t) {
    return termAt(title, t, 20).some(function (i) {
      return i === 0 || !/[a-z0-9]/.test(title.charAt(i - 1));
    });
  }

  function searchScore(hay, title, words) {
    if (!words.length) return 0;
    title = title || "";
    var s = 0, at = [];
    words.forEach(function (t) {
      if (titleHas(title, t)) s += 40;
      var pos = termAt(hay, t, 60);
      at.push(pos);
      s += 4 * Math.log(1 + pos.length);
    });
    if (words.length > 1) {
      var phrase = words.join(" ");
      if (titleHas(title, phrase)) s += 60;
      s += 12 * Math.min(termAt(hay, phrase, 10).length, 10);

      /* proximity, anchored on the rarest term: each of its mentions with
         every other term close by is a passage that discusses them together */
      var rare = 0;
      at.forEach(function (p, i) { if (p.length < at[rare].length) rare = i; });
      var near = 0;
      at[rare].forEach(function (a) {
        var all = at.every(function (p, i) {
          return i === rare || p.some(function (b) { return Math.abs(b - a) <= NEAR; });
        });
        if (all) near++;
      });
      s += 6 * Math.min(near, 10);
    }
    return s;
  }

  /* Highlighting is the expensive half of a search, and its cost is the
     number of hits, not the number of notes. One letter typed into a 43-note
     block matches about 27,000 times, and painting that many marks locks the
     page up for seconds. So a word earns highlighting by being long enough
     to mean something, and even then a pass stops at a budget. Filtering is
     never capped: the stream and the index always tell the truth, whether or
     not the words inside them get painted. */
  var MARK_MIN = 3;               // a word shorter than this filters but is not painted
  var MARK_BUDGET = 800;          // and never more than this many marks in one pass

  /* the words worth painting; a two-letter word narrows the stream but would
     light up every "of" and "in" on the page */
  function paintWords(words) {
    return (words || []).filter(function (w) { return w.length >= MARK_MIN; });
  }

  /* Highlighting walks text nodes instead of rewriting innerHTML: a note and
     a stem are real markup, and a string replace across them would corrupt a
     tag the moment a search term straddled one. Each text node is cut at the
     earliest of any word, so several words paint in one pass and two words
     that overlap ("thyroid" inside "thyroiditis") never nest a mark. The
     budget is handed in by the caller, who may spend it across several
     roots; whatever it does not reach stays as it was written.

     skip is a selector for text that must not be touched. The notes tab
     passes ".pathway", since mermaid parses that element's own text and a
     mark inside it is a syntax error rather than a highlight. */
  function markWords(root, words, budget, skip) {
    if (!document.createTreeWalker || !words.length || !(budget > 0)) return 0;
    var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var targets = [], n;
    while ((n = walk.nextNode())) {
      var low = (n.nodeValue || "").toLowerCase();
      if (!words.some(function (w) { return low.indexOf(w) !== -1; })) continue;
      var host = n.parentNode;
      if (skip && host && host.closest && host.closest(skip)) continue;
      targets.push(n);
    }
    var made = 0;
    targets.forEach(function (node) {
      if (made >= budget) return;
      var raw = node.nodeValue, lowv = raw.toLowerCase();
      var frag = document.createDocumentFragment(), i = 0;
      while (made < budget) {
        var best = -1, len = 0;
        words.forEach(function (w) {
          var j = lowv.indexOf(w, i);
          if (j !== -1 && (best === -1 || j < best)) { best = j; len = w.length; }
        });
        if (best === -1) break;
        if (best > i) frag.appendChild(document.createTextNode(raw.slice(i, best)));
        frag.appendChild(el("mark", "hit", raw.slice(best, best + len)));
        i = best + len;
        made++;
      }
      if (i < raw.length) frag.appendChild(document.createTextNode(raw.slice(i)));
      node.parentNode.replaceChild(frag, node);
    });
    return made;
  }

  /* every highlight comes off each element handed in, and the split halves of
     its text nodes are put back together, so the next search sees whole words
     rather than the pieces this one left behind */
  function unmarkWords(arts) {
    (arts || []).forEach(function (art) {
      [].forEach.call(art.querySelectorAll("mark.hit"), function (m) {
        m.parentNode.replaceChild(document.createTextNode(m.textContent), m);
      });
      art.normalize();
    });
  }

  /* "/" jumps to the search box, the way it does on GitHub and most
     documentation sites. It is taken only while the tab the box belongs to
     is showing, no dialog has the keyboard and the key was not typed into
     some other field. Shift is allowed, and a caller must ask here before
     its own shift guard, because on many European layouts "/" IS shifted.
     The text is selected so the next keystroke replaces the old query.
     Returns true when it took the key, so the caller can stop there. */
  function jumpKey(e, box, panelId) {
    if (!box || e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return false;
    var panel = panelId ? byId(panelId) : null;
    if (panel && panel.hidden) return false;
    if (document.querySelector("dialog[open]")) return false;
    var t = e.target;
    if (t && (t.isContentEditable ||
              /^(input|textarea|select)$/i.test(t.tagName || ""))) return false;
    e.preventDefault();
    box.focus();
    if (box.select) box.select();
    return true;
  }

  window.PORTAL_SEARCH = {
    words: searchWords,
    hit: searchHit,
    score: searchScore,
    MARK_MIN: MARK_MIN,
    MARK_BUDGET: MARK_BUDGET,
    paintWords: paintWords,
    mark: markWords,
    unmark: unmarkWords,
    jumpKey: jumpKey
  };

  /* Notes come first when there are any - they are what you read before you
     test yourself. A block with none of them written yet would otherwise open
     on a page of nothing but gaps, so it falls through to the questions. */
  function fallback() {
    var tc = byId("tc-notes");
    var written = tc ? parseInt(tc.textContent, 10) : 0;
    /* Notes first where any are written - they are what you read before you
       test yourself. A block with none of them falls through to Anki rather
       than to questions, which are no longer on this page at all. */
    return written > 0 ? "notes" : "anki";
  }

  function wanted() {
    var h = (window.location.hash || "").replace("#", "");
    /* #n-<lecture id> names one note, the way the bank's note dialog links
       back here. The tab is implied by the note. */
    if (h.indexOf("n-") === 0) return "notes";
    return TABS[h] ? h : fallback();
  }

  /* How many of this block's questions have been answered, read straight out
     of the store. The bank itself is 44 to 269 KB and lives on another page;
     the answer to "how far in am I" is already here, in a record per question
     carrying its own status, so it costs one localStorage read and no fetch. */
  function answeredHere() {
    var raw = null;
    var none = { done: 0, due: 0 };
    try { raw = window.localStorage.getItem((BLOCK.store || "nsq.v1.") + BLOCK.slug); }
    catch (e) { return none; }
    if (!raw) return none;
    var parsed;
    try { parsed = JSON.parse(raw); }
    catch (e) { return none; }
    if (!parsed || typeof parsed !== "object") return none;
    var n = 0, due = 0, now = Date.now();
    Object.keys(parsed).forEach(function (qid) {
      var r = parsed[qid];
      if (r && (r.status === "correct" || r.status === "wrong")) n++;
      if (r && r.family !== "offcurriculum" && dueAt(r) <= now) due++;
    });
    return { done: n, due: due };
  }

  /* quiz.js's review schedule (reviewOf), mirrored because a block page does
     not load quiz.js: wrong, then back after 1, 3, 7 and 21 days of getting it
     right, by calendar day. Infinity when the record is not in the queue. */
  var REVIEW_DAYS = [1, 3, 7, 21];
  function midnight(ts) { var d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function dueAt(r) {
    var a = Array.isArray(r.attempts) ? r.attempts : [], lastWrong = -1;
    for (var i = a.length - 1; i >= 0; i--) {
      if (a[i] && a[i].correct === false) { lastWrong = i; break; }
    }
    if (lastWrong === -1) return Infinity;
    var streak = a.length - 1 - lastWrong, last = a[a.length - 1];
    if (streak >= REVIEW_DAYS.length || !last || typeof last.ts !== "number") return Infinity;
    return midnight(midnight(last.ts) + REVIEW_DAYS[streak] * 864e5 + 432e5);
  }

  function paintDone() {
    var el = byId("qb-done"), c = answeredHere();
    if (!el) return;
    el.hidden = c.done === 0;
    el.textContent = c.done + " done" + (c.due ? " \u00b7 " + c.due + " due" : "");
  }

  function show(key) {
    /* the stylesheet reads this: the questions tab is a working view and drops
       the block's blurb from the masthead, where the notes tab keeps it */
    document.body.dataset.tab = key;
    Object.keys(TABS).forEach(function (k) {
      var t = TABS[k], on = k === key;
      byId(t.tab).setAttribute("aria-selected", on ? "true" : "false");
      /* roving tabindex: Tab stops on the chosen tab only, the arrows move
         between them (see init) */
      byId(t.tab).tabIndex = on ? 0 : -1;
      byId(t.panel).hidden = !on;
    });
    TABS[key].boot();
  }

  function init() {
    /* The question bank has one panel and therefore no tab strip. It says its
       own eyebrow in QUIZ_BLOCK, because "Block 3 · Weeks 7–11" is not a true
       thing to say about a page that is every block at once. */
    if (BLOCK.blocks && BLOCK.blocks.length) {
      byId("m-eyebrow").textContent =
        (BLOCK.site ? BLOCK.site + " · " : "") + (BLOCK.course || "Course") + " · " +
        (BLOCK.eyebrow || "Every block");
      /* not "questions": that value hides the masthead blurb, which the block
         pages can afford because their notes tab carries it and this page,
         having no other tab, cannot */
      document.body.dataset.tab = "qbank";
      if (window.HUB_QUIZ) window.HUB_QUIZ.boot();
      return;
    }

    /* quiz.js used to write this, but it only runs once questions are booted -
       landing on the notes tab would have left the masthead blank */
    byId("m-eyebrow").textContent =
      (BLOCK.site ? BLOCK.site + " · " : "") + (BLOCK.course || "Course") + " · Block " + BLOCK.n +
      (/[–—-]/.test(BLOCK.weeks) ? " · Weeks " : " · Week ") + BLOCK.weeks;

    if (leftForQbank()) return;

    Object.keys(TABS).forEach(function (k) {
      byId(TABS[k].tab).addEventListener("click", function () {
        if (wanted() === k) { show(k); return; }
        window.location.hash = k;   // hashchange does the rest, and history keeps it
      });
    });

    /* The keyboard half of the ARIA tab pattern: Left and Right (and Home and
       End) move along the strip and open what they land on, the way a screen
       reader user is told a tablist behaves. */
    var order = Object.keys(TABS);
    order.forEach(function (k, i) {
      byId(TABS[k].tab).addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 :
                e.key === "Home" ? 0 : e.key === "End" ? order.length - 1 : null;
        if (j === null) return;
        e.preventDefault();
        var next = order[(j + order.length) % order.length];
        byId(TABS[next].tab).focus();
        byId(TABS[next].tab).click();
      });
    });

    paintDone();
    /* answers another device made, just brought in by sync.js */
    window.addEventListener("portal:synced", paintDone);
    window.addEventListener("hashchange", function () {
      if (leftForQbank()) return;
      show(wanted());
    });
    show(wanted());
  }

  if (!BLOCK) return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* Tables that scroll sideways - a chart in a note, a lab table in a question -
   are reachable from the keyboard. A box that only scrolls under a mouse or a
   finger strands anyone on a keyboard at its left edge, so each one that
   actually overflows becomes a focusable, labelled region (the arrow keys then
   scroll it), and stops being one if a wider window means it no longer has to
   scroll. Boxes that fit are left alone, so they add no stray Tab stops.

   Cards are built after the data arrives, so new boxes are picked up as they
   are added rather than looked for once. A ResizeObserver reports each box
   when it is first laid out, which for a card the browser has skipped
   (content-visibility) is when it nears the viewport, so off-screen work is
   never forced. */
(function () {
  "use strict";
  if (!window.ResizeObserver || !window.MutationObserver) return;

  var SEL = ".ct-wrap, .tw";

  var ro = new window.ResizeObserver(function (entries) {
    entries.forEach(function (e) {
      var box = e.target;
      var scrolls = box.scrollWidth > box.clientWidth + 1;
      if (scrolls === box.hasAttribute("data-scrolls")) return;
      if (scrolls) {
        box.setAttribute("data-scrolls", "");
        box.tabIndex = 0;
        box.setAttribute("role", "region");
        box.setAttribute("aria-label", label(box));
      } else {
        box.removeAttribute("data-scrolls");
        box.removeAttribute("tabindex");
        box.removeAttribute("role");
        box.removeAttribute("aria-label");
      }
    });
  });

  /* Each region needs its own name, or a screen reader's landmark list is
     forty identical entries: the line the note sets above the table if there
     is one, else its first few column headings. */
  function label(box) {
    var lead = box.previousElementSibling, name = "";
    if (lead && lead.classList.contains("tlead")) name = lead.textContent;
    if (!name.trim()) {
      var heads = box.querySelectorAll("th"), cols = [];
      for (var i = 0; i < heads.length && cols.length < 3; i++) {
        var t = heads[i].textContent.trim();
        if (t) cols.push(t);
      }
      name = cols.join(", ");
    }
    name = name.replace(/\s+/g, " ").trim();
    if (name.length > 70) name = name.slice(0, 69) + "\u2026";
    return (name ? "Table: " + name : "Table") + " (scrolls sideways)";
  }

  function watch(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(SEL)) ro.observe(node);
    var boxes = node.querySelectorAll(SEL);
    for (var i = 0; i < boxes.length; i++) ro.observe(boxes[i]);
  }

  new window.MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var added = muts[i].addedNodes;
      for (var j = 0; j < added.length; j++) watch(added[j]);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

  if (document.body) watch(document.body);
})();

/* The course nav is pinned to the top on a wide screen (portal.css). Keep
   --bn-h at the depth it covers, nav plus the gap above it, so the bars and
   rails pinned below it sit under it rather than behind it; 0 when it is
   not pinned. */
(function () {
  var nav = document.querySelector(".blocknav");
  if (!nav) return;
  var root = document.documentElement;
  function set() {
    var pinned = window.getComputedStyle(nav).position === "sticky";
    var top = parseFloat(window.getComputedStyle(nav).top) || 0;
    root.style.setProperty("--bn-h", pinned ? (nav.offsetHeight + top) + "px" : "0px");
  }
  set();
  if (window.ResizeObserver) new window.ResizeObserver(set).observe(nav);
  window.addEventListener("resize", set);
})();
