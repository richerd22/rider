(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "House lights" : "Lights down"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("rider-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["rq", "#requests"], ["ge", "#gear"], ["cl", "#clauses"], ["ho", "#houses"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* The 1982 clause: pick every brown one out of the bowl */
  var bw = $("bowl");
  if (bw) {
    var svg = $("mm"), left = $("b-left"), stamp = $("b-stamp"), NS = "http://www.w3.org/2000/svg";
    var COL = ["#d62d20", "#f3c300", "#1f7a3a", "#1f5fbf", "#ef7a1a", "#d62d20", "#f3c300", "#1f5fbf"];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function bowl() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      stamp.hidden = true;
      var pts = [], n = 46, browns = 7, tries = 0;
      while (pts.length < n && tries < 4000) {
        tries++;
        var x = rnd(40, 320), y = rnd(32, 198), dx = (x - 180) / 150, dy = (y - 112) / 88;
        if (dx * dx + dy * dy > 1) continue;
        if (pts.some(function (p) { return (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y) < 330; })) continue;
        pts.push([x, y]);
      }
      pts.forEach(function (p, k) {
        var br = k < browns, g = document.createElementNS(NS, "g");
        g.setAttribute("class", "m" + (br ? " br" : ""));
        g.style.transformOrigin = p[0] + "px " + p[1] + "px";
        var rot = rnd(-40, 40).toFixed(0);
        g.innerHTML = '<g transform="rotate(' + rot + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')">' +
          '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + (p[1] + 2).toFixed(1) + '" rx="10" ry="8" fill="rgba(0,0,0,.18)"/>' +
          '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="10" ry="8.4" fill="' + (br ? "#5b3a29" : COL[k % COL.length]) + '"/>' +
          '<ellipse cx="' + (p[0] - 3).toFixed(1) + '" cy="' + (p[1] - 3).toFixed(1) + '" rx="3.6" ry="2" fill="rgba(255,255,255,.45)"/>' +
          '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 3).toFixed(1) + '" text-anchor="middle" font-size="8" font-family="Georgia,serif" fill="rgba(255,255,255,.85)">m</text></g>';
        if (br) {
          g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", "Brown candy - remove it");
          var take = function () { if (g.classList.contains("gone")) return; g.classList.add("gone"); g.removeAttribute("tabindex"); count(); };
          g.addEventListener("click", take);
          g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); take(); } });
        }
        svg.appendChild(g);
      });
      for (var k = pts.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)); svg.insertBefore(svg.childNodes[r], svg.childNodes[k]); }
      count();
    }
    function count() {
      var n = svg.querySelectorAll(".m.br:not(.gone)").length;
      left.textContent = n ? n + " brown left" : "No brown. Clause satisfied.";
      stamp.hidden = n > 0;
    }
    $("b-new").addEventListener("click", bowl);
    bowl();
  }
  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }
})();
