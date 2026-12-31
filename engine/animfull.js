/* Full screen for an animation row (.gsec), in the lecture notes and on the Imaging page.
   A drawing in a note is squeezed into the text column and its labels go small, so full
   screen enlarges the drawing itself, not only the box: the frame is laid out at a
   comfortable width and scaled up to fill the screen. The frame is never moved in the page,
   because moving an iframe reloads it and loses the reader's place. It is lifted into the
   browser's top layer as a popover, since a note's own layout would otherwise trap a fixed
   box inside the text column. The page also goes full screen where the browser allows it;
   where it does not (iPhone), the box still covers the window. */
(function () {
  "use strict";
  var open = null;   // {box, frame, btn, close, ro, y}

  // a flowchart too wide for its box scrolls sideways inside it, which hides its last step
  function cut(a) {
    return [].some.call(a.querySelectorAll(".flowx"), function (e) { return e.offsetWidth && e.scrollWidth > e.clientWidth + 2; });
  }

  function fit() {
    if (!open || !open.frame) return;
    var box = open.box, f = open.frame, d;
    try { d = f.contentDocument; } catch (e) {}
    if (!d || !d.body) return;
    var W = box.clientWidth - 2 * (window.innerWidth > 700 ? 24 : 8), H = window.innerHeight - 80;
    var a = d.querySelector("article.sheet") || d.body, z = 1, h = 0;
    // the narrowest layout that still fits the screen's height is the largest drawing;
    // one too tall to fit at any width is scrolled, at a readable size
    for (var w = 780; w <= 1140; w += 60) {
      z = Math.max(1, Math.min(2.6, W / w));
      f.style.width = W / z + "px";
      h = a.getBoundingClientRect().height;
      if ((h * z <= H || z === 1) && !cut(a)) break;
    }
    f.style.transform = z > 1 ? "scale(" + z + ")" : "";
    box.style.setProperty("--full-top", Math.max(56, Math.round((window.innerHeight - h * z) / 2)) + "px");
  }

  function lift(box) {
    if (!box.showPopover) return;
    try {
      if (box.matches(":popover-open")) box.hidePopover();
      box.setAttribute("popover", "manual");
      box.showPopover();
    } catch (e) {}
  }

  function native() { return document.fullscreenElement || document.webkitFullscreenElement; }

  function shut() {
    if (!open) return;
    var o = open; open = null;
    window.removeEventListener("resize", fit);
    if (o.wait) o.wait.disconnect();
    if (o.close) o.close.remove();
    if (o.box.hasAttribute("popover")) {
      try { o.box.hidePopover(); } catch (e) {}
      o.box.removeAttribute("popover");
    }
    o.box.classList.remove("is-full");
    document.documentElement.classList.remove("has-full");
    o.box.style.removeProperty("--full-top");
    if (o.frame) { o.frame.style.width = ""; o.frame.style.transform = ""; }
    if (native()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    window.scrollTo({ top: o.y, behavior: "instant" });
    o.btn.focus({ preventScroll: true });
  }

  function key(e) { if (e.key === "Escape" && open) { e.preventDefault(); shut(); } }

  function start(btn) {
    var sec = btn.closest(".gsec"), box = sec && sec.querySelector(".gsec-frame");
    if (!box) return;
    if (open) shut();
    var o = open = { box: box, btn: btn, y: window.pageYOffset };
    sec.open = true;   // the row loads its frame when it opens
    var c = o.close = document.createElement("button");
    c.type = "button"; c.className = "gsec-close"; c.textContent = "\u00d7 Close";
    c.addEventListener("click", shut);
    box.appendChild(c);
    box.classList.add("is-full");
    document.documentElement.classList.add("has-full");
    window.addEventListener("resize", fit);
    lift(box);
    var root = document.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen;
    if (ask) { try { var p = ask.call(root); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    function ready() {
      var f = box.querySelector("iframe");
      if (!f || open !== o) return false;
      o.frame = f;
      function on() {
        if (open !== o) return;
        fit();
        try {
          if (!f._esc) { f._esc = 1; f.contentWindow.addEventListener("keydown", key); }
        } catch (e) {}
        [300, 1200, 3000].forEach(function (t) { window.setTimeout(fit, t); });
      }
      if (box.classList.contains("is-on")) on(); else f.addEventListener("load", function () { window.setTimeout(on, 0); });
      return true;
    }
    if (!ready()) {
      o.wait = new MutationObserver(function () { if (ready()) o.wait.disconnect(); });
      o.wait.observe(box, { childList: true });
    }
    c.focus({ preventScroll: true });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".gsec-full");
    if (!b) return;
    e.preventDefault();   // it sits in the row's summary: do not fold the row
    start(b);
  });
  document.addEventListener("keydown", key);
  function changed() {
    if (!open) return;
    if (!native()) { shut(); return; }
    lift(open.box);   // the page has just joined the top layer: put the box back above it
    fit();
  }
  document.addEventListener("fullscreenchange", changed);
  document.addEventListener("webkitfullscreenchange", changed);
})();
