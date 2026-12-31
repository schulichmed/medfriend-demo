/* The "What's inside" showcase: tabs, and short scenes that play one after another while they are
   on screen. The scenes are CSS animations; this file only decides which one is on. Without it
   every feature's words are on the page as a list. */
(function () {
  "use strict";
  [].forEach.call(document.querySelectorAll("[data-show]"), function (root) {
    var tabs = [].slice.call(root.querySelectorAll("[role=tab]")), stage = root.querySelector(".show-stage");
    var ticks = root.querySelector(".show-ticks"), play = root.querySelector(".show-play");
    var phone = window.matchMedia("(max-width:600px)").matches;
    var still = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    var paused = still, seen = false, blocked = false, tab = null, beats = [], now = null, scene = null;
    /* tour: untouched, so it runs through every tab. tab: someone chose a tab, so it stays there.
       beat: someone chose a scene, so that scene repeats. */
    var mode = window.matchMedia("(max-width:820px)").matches ? "tab" : "tour";   // tabs differ in height on a phone

    function panel(t) { return document.getElementById(t.getAttribute("aria-controls")); }
    function film() { return scene && scene.querySelector("video"); }
    /* An iPhone in Low Power Mode plays no video until the reader taps, so every film has its last
       moment as its picture: the scene is never an empty box, playing or not. */
    function ready(v) {
      if (v.getAttribute("src")) return;
      var f = v.getAttribute("data-src").replace("/", phone ? "/m-" : "/");
      v.poster = f + ".webp";
      if (still && paused) return;
      v.preload = "auto";
      v.src = f + ".mp4";
    }
    /* the open tab's films, fetched before their scenes come round */
    function fetchFilms() {
      beats.forEach(function (li) {
        var v = document.querySelector("#sc-" + li.getAttribute("data-beat") + " video");
        if (v) ready(v);
      });
    }
    function sync() {
      var stop = paused || !seen, v = film();
      root.classList.toggle("is-still", still && paused);
      root.classList.toggle("is-paused", stop && !(still && paused));
      play.textContent = paused ? "Play" : "Pause";
      play.setAttribute("aria-label", (paused ? "Play" : "Pause") + " the preview");
      if (seen) fetchFilms();
      if (!v) return;
      if (stop) { v.pause(); return; }
      var p = v.play();
      if (p) p.catch(function (e) { if (e.name === "NotAllowedError") blocked = true; });   // the poster stays
    }
    function show(li) {
      if (scene) { scene.classList.remove("on"); if (film()) film().pause(); }
      if (now) now.classList.remove("is-on");
      now = li;
      now.classList.add("is-on");
      scene = document.getElementById("sc-" + li.getAttribute("data-beat"));
      var v = film(), at = beats.indexOf(li);
      if (v && v.currentTime) v.currentTime = 0;      // not at 0 already: a seek would drop its picture
      void scene.offsetWidth;                       // the same scene again starts from its beginning
      scene.classList.add("on");
      [].forEach.call(ticks.children, function (b, i) {
        b.classList.remove("is-now");
        b.classList.toggle("is-done", i < at);
        b.removeAttribute("aria-current");
        if (i !== at) return;
        b.style.setProperty("--ms", scene.style.getPropertyValue("--ms"));
        void b.offsetWidth;
        b.classList.add("is-now");
        b.setAttribute("aria-current", "true");
      });
      sync();
    }
    function select(t, focus) {
      tab = t;
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        panel(x).hidden = !on;
      });
      if (focus) t.focus();
      var strip = t.parentNode;
      if (strip.scrollWidth > strip.clientWidth) strip.scrollLeft = t.offsetLeft - strip.offsetLeft - 40;
      beats = [].slice.call(panel(t).querySelectorAll("[data-beat]"));
      ticks.textContent = "";
      beats.forEach(function (li) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", li.querySelector("h3").textContent);
        b.appendChild(document.createElement("i"));
        b.addEventListener("click", function () { mode = "beat"; show(li); });
        ticks.appendChild(b);
      });
      show(beats[0]);
    }
    function next() {
      if (paused) return;
      if (mode === "beat") { show(now); return; }
      var i = beats.indexOf(now) + 1;
      if (i < beats.length) show(beats[i]);
      else if (mode === "tour") select(tabs[(tabs.indexOf(tab) + 1) % tabs.length]);
      else show(beats[0]);
    }
    function fromHash() {
      var t = tabs.filter(function (x) { return "#" + x.id === location.hash; })[0];
      if (t) { mode = "tab"; select(t); }
      return !!t;
    }

    ticks.addEventListener("animationend", next);
    /* the buttons must not change under a pointer on its way to one */
    [].forEach.call(root.querySelectorAll(".show-go"), function (g) { g.addEventListener("pointerover", function () { if (mode === "tour") mode = "tab"; }); });
    ["pointerdown", "focusin"].forEach(function (ev) { root.addEventListener(ev, function () { if (mode === "tour") mode = "tab"; }); });
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { mode = "tab"; select(t); });
      t.addEventListener("keydown", function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        mode = "tab";
        select(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
    play.addEventListener("click", function () { paused = !paused; if (still && !paused) show(now); else sync(); });
    window.addEventListener("hashchange", fromHash);
    /* a second click on the same link changes no hash */
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && a.getAttribute("href") === location.hash) fromHash();
    });

    /* a tap is the permission a blocked film was waiting for: load() inside it frees each one */
    root.addEventListener("click", function () {
      if (!blocked) return;
      blocked = false;
      [].forEach.call(root.querySelectorAll("video"), function (v) { ready(v); v.load(); });
      sync();
    });

    stage.hidden = false;
    root.classList.add("is-on");
    if (!fromHash()) select(tabs[0]);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.25 }).observe(stage);
    } else { seen = true; sync(); }
  });
})();
