/* ============================================================================
   controller.js — PNU Teaching Slides timeline controller (canonical source)
   build.mjs INLINES this before </body> in each chapter's index.html. It stays
   inline (not <script src>) because the HyperFrames linter requires the
   window.__timelines registration to be statically visible in the composition,
   and the interactive player 404s external relative sub-resources in present mode.
   Reads scenes + the slideshow island straight from the DOM, so it is generic
   across all chapters. Requires GSAP loaded (blocking) before it.
   ========================================================================== */
(function () {
  var RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var E = "power2.out";
  window.__timelines = window.__timelines || {};
  var sceneEls = [].slice.call(document.querySelectorAll(".scene[data-composition-id]"));
  var scenes = sceneEls.map(function (el) {
    var st = parseFloat(el.getAttribute("data-start")) || 0;
    var du = parseFloat(el.getAttribute("data-duration")) || 8;
    return { el: el, id: el.getAttribute("data-composition-id"), start: st, end: st + du };
  });
  var total = scenes.reduce(function (m, s) { return Math.max(m, s.end); }, 0) || 60;
  var fragMap = {};
  try {
    var isl = JSON.parse(document.querySelector('script[type="application/hyperframes-slideshow+json"]').textContent);
    (isl.slides || []).forEach(function (sl) { if (sl.fragments && sl.fragments.length) fragMap[sl.sceneId] = sl.fragments.slice().sort(function (a, b) { return a - b; }); });
  } catch (e) {}
  var SEL = [
    ":scope > .kicker", ":scope > .headline", ":scope > .sub",
    ":scope > .bullets > li", ":scope > .chips > .chip",
    ":scope > .grid2 > .card", ":scope > .grid2 > .iconcard",
    ":scope > .grid3 > .card", ":scope > .grid3 > .iconcard",
    ":scope > .roadmap > .rm", ":scope > .flow > .node",
    ":scope > .flow > .step", ":scope > .flow > .arrow",
    ":scope > .codewin", ":scope > .codebox",
    ":scope > .try", ":scope > .trap", ":scope > .promptcard",
    ":scope > .memetag", ":scope > .memehero", ":scope > .memeimg", ":scope > .slideimg",
    ":scope > .memepunch", ":scope > .memecap",
    ":scope > .steps > .step-row", ":scope > .tiers > .tier", ":scope > .tiers > .tarrow",
    ":scope > .promptbox", ":scope > .callout", ":scope > .feats > .feat",
    ":scope > .ttab", ":scope > .pill", ":scope > .big", ":scope > .eq",
    ":scope > .bad", ":scope > .twocol > .col", ":scope > .ents > .ent"
  ].join(", ");
  scenes.forEach(function (s) {
    var units = [].slice.call(s.el.querySelectorAll(SEL));
    var fr = fragMap[s.id] || [];
    var k = Math.min(fr.length, units.length);
    s.base = units.slice(0, units.length - k);
    s.frags = units.slice(units.length - k).map(function (el, i) { return { el: el, t: fr[i], done: false }; });
    units.forEach(function (u) { u.style.opacity = "0"; });
  });
  function isPop(el) { return el.classList.contains("memehero") || el.classList.contains("memepunch") || el.getAttribute("data-anim") === "pop"; }
  var last = null;
  function enter(s, lt) {
    var span = s.base.length * 0.06 + 0.6;
    var settle = RM || lt > span;
    s.base.forEach(function (el, i) {
      gsap.killTweensOf(el);
      if (settle) { gsap.set(el, { opacity: 1, scale: 1, x: 0, y: 0 }); return; }
      if (isPop(el)) gsap.fromTo(el, { opacity: 0, scale: 0.82 }, { opacity: 1, scale: 1, duration: 0.55, delay: i * 0.06, ease: "back.out(1.6)", overwrite: true });
      else gsap.fromTo(el, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.5, delay: i * 0.06, ease: E, overwrite: true });
    });
    s.frags.forEach(function (f) { f.done = false; gsap.set(f.el, { opacity: 0, y: 14 }); });
  }
  function doFrags(s, t) {
    s.frags.forEach(function (f) {
      if (t >= f.t) { if (!f.done) { f.done = true; gsap.fromTo(f.el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: E, overwrite: true }); } else { gsap.set(f.el, { opacity: 1, y: 0 }); } }
      else { f.done = false; gsap.set(f.el, { opacity: 0, y: 14 }); }
    });
  }
  function update(t) {
    var active = null;
    scenes.forEach(function (s) {
      if (t >= s.start && t < s.end) active = s;
      else { s.el.style.opacity = "0"; s.el.style.visibility = "hidden"; s.el.style.pointerEvents = "none"; }
    });
    if (!active && scenes.length && t >= scenes[scenes.length - 1].end) active = scenes[scenes.length - 1];
    if (active) {
      active.el.style.visibility = "visible"; active.el.style.pointerEvents = "auto"; active.el.style.opacity = "1";
      if (last !== active.id) { last = active.id; enter(active, t - active.start); }
      doFrags(active, t);
    }
  }
  var tl = gsap.timeline({ paused: true });
  tl.to({}, { duration: total });
  window.__timelines["root"] = tl;
  window.__hfSetTime = update;
  tl.eventCallback("onUpdate", function () { update(tl.time()); });
  update(0);
  var FPS = 30;
  var sceneInfo = scenes.map(function (s) { return { id: s.id, start: s.start, duration: s.end - s.start }; });
  function post() { try { parent.postMessage({ source: "hf-preview", type: "timeline", durationInFrames: Math.round(total * FPS), scenes: sceneInfo }, "*"); } catch (e) {} }
  if (document.readyState === "complete") setTimeout(post, 300);
  else window.addEventListener("load", function () { setTimeout(post, 300); });
})();
