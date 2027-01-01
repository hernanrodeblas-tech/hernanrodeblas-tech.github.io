// hernirod: project cards from data/projects.json, the radial language chart from data/languages.json,
// the email link, and the scroll motion. To add a project, edit data/projects.json only (see README.md).
(function () {
  "use strict";
  var root = document.documentElement;
  var lang = root.lang === "en" ? "en" : "es";
  var base = root.getAttribute("data-base") || "./";
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";

  var T = {
    es: { site: "Web", code: "Código", download: "Descargar", demo: "Demo", video: "Tráiler", more: "Más", tech: "Tecnologías",
      empty: "No se han podido cargar los proyectos.", other: "Otros", repos: "repos", updated: "Actualizado el", profile: "Mi perfil en siete ejes" },
    en: { site: "Website", code: "Code", download: "Download", demo: "Demo", video: "Trailer", more: "More", tech: "Technologies",
      empty: "The projects could not be loaded.", other: "Other", repos: "repos", updated: "Updated on", profile: "My profile on seven axes" }
  }[lang];

  // Cover colours for projects without a picture: deep reds and oranges.
  var PALETTE = [["#b3001b", "#e85d04"], ["#e85d04", "#9d0208"], ["#6a040f", "#f48c06"], ["#dc2f02", "#370617"], ["#9d0208", "#faa307"]];
  // Card sizes for the non-featured projects, repeated: rows of big+small, small+big.
  var SIZES = ["big", "small", "small", "big"];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function pick(v) { return v && typeof v === "object" ? (v[lang] || v.es || v.en || "") : (v || ""); }
  function url(u) { return /^(https?:)?\/\//.test(u) ? u : base + u; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }

  // Crops a cover image so its focus point (imageFocus, 0..1) sits as close to the middle of the box as the crop allows.
  function fitFocus(im) {
    var w = im.clientWidth, h = im.clientHeight, iw = im.naturalWidth, ih = im.naturalHeight;
    if (!w || !h || !iw || !ih) return;
    var k = Math.max(w / iw, h / ih), sw = iw * k, sh = ih * k;
    var fx = parseFloat(im.getAttribute("data-fx")), fy = parseFloat(im.getAttribute("data-fy"));
    var px = sw - w > 0.5 ? clamp((w / 2 - fx * sw) / (w - sw), 0, 1) * 100 : 50;
    var py = sh - h > 0.5 ? clamp((h / 2 - fy * sh) / (h - sh), 0, 1) * 100 : 50;
    im.style.setProperty("--pos", px.toFixed(1) + "% " + py.toFixed(1) + "%");
  }
  window.addEventListener("resize", function () {
    Array.prototype.forEach.call(document.querySelectorAll("img[data-fx]"), fitFocus);
  });
  function json(path) {
    return fetch(base + path, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  /* ---------- Projects ---------- */

  function media(p, i, size) {
    var box = el("div", "media");
    var img = pick(p.image);
    if (img) {
      var pic = document.createElement("picture");
      var dark = pick(p.imageDark);
      if (dark) {
        var s = document.createElement("source");
        s.media = "(prefers-color-scheme: dark)";
        s.srcset = url(dark);
        pic.appendChild(s);
      }
      var im = document.createElement("img");
      im.src = url(img);
      im.alt = pick(p.imageAlt);
      im.loading = i === 0 ? "eager" : "lazy";
      im.decoding = "async";
      if (p.imagePosition) im.style.setProperty("--pos", p.imagePosition);
      if (p.imageFocus) {
        im.setAttribute("data-fx", p.imageFocus.x);
        im.setAttribute("data-fy", p.imageFocus.y);
        im.addEventListener("load", function () { fitFocus(im); });
      }
      if (size !== "featured") { im.setAttribute("data-float", "-0.07"); im.setAttribute("data-float-max", "0.05"); }
      pic.appendChild(im);
      box.appendChild(pic);
    } else {
      var c = el("div", "cover");
      var col = PALETTE[i % PALETTE.length];
      c.style.setProperty("--c1", col[0]);
      c.style.setProperty("--c2", col[1]);
      if (p.badge) c.setAttribute("data-badge", p.badge);
      c.setAttribute("aria-hidden", "true");
      c.appendChild(el("span", null, p.mark || p.name.slice(0, 2)));
      box.appendChild(c);
    }
    return box;
  }

  function card(p, i, size) {
    var a = el("article", "card " + size + (p.imageFit === "cover" ? " bleed" : ""));
    a.id = "p-" + p.id;
    a.setAttribute("data-reveal", "");
    a.appendChild(media(p, i, size));
    var b = el("div", "body");
    b.appendChild(el("h3", null, p.name));
    b.appendChild(el("p", null, pick(p.summary)));
    if (p.tags && p.tags.length) {
      var ul = el("ul", "tags");
      ul.setAttribute("aria-label", T.tech);
      p.tags.forEach(function (t) { ul.appendChild(el("li", null, t)); });
      b.appendChild(ul);
    }
    var links = el("div", "plinks");
    (p.links || []).forEach(function (l) {
      var text = pick(l.label) || T[l.type] || T.more;
      var x = el("a", null, text);
      x.href = pick(l.url);
      x.rel = "noopener";
      x.setAttribute("aria-label", text + ": " + p.name);
      links.appendChild(x);
    });
    b.appendChild(links);
    a.appendChild(b);
    return a;
  }

  function renderProjects(list) {
    var box = document.getElementById("project-list");
    if (!box) return;
    box.textContent = "";
    var n = 0, shown = 0;
    list.forEach(function (p, i) {
      if (p.hidden) return;
      shown++;
      var size = p.size || (p.featured ? "featured" : SIZES[n++ % SIZES.length]);
      box.appendChild(card(p, i, size));
    });
    var count = document.getElementById("project-count");
    if (count) count.textContent = String(shown);
    motion.refresh();
    // The cards arrive after the browser tried to jump to a #fragment: jump again now that they exist.
    if (location.hash.length > 1) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
  }

  /* ---------- Radial language chart ---------- */

  var chart = { rings: [] };

  function renderLanguages(d) {
    var host = document.getElementById("lang-chart");
    if (!host || !d || !d.languages) return;
    var list = d.languages.filter(function (l) { return l.bytes > 0; });
    var total = list.reduce(function (s, l) { return s + l.bytes; }, 0);
    var pct = function (x) {
      return new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: x < 0.1 ? 1 : 0 }).format(x);
    };
    var kb = function (b) { return new Intl.NumberFormat(lang, { maximumFractionDigits: 0 }).format(b / 1024) + " KB"; };
    var name = function (l) { return l.name === "other" ? T.other : l.name; };

    // A half circle: each ring runs from the left end, over the top, to the right end (= 100 %).
    var VW = 400, C = VW / 2, CY = 198, OUTER = 186, STEP = 22, W = 14, SWEEP = 180;
    var s = svg("svg", { viewBox: "0 0 " + VW + " " + (CY + 10), "aria-hidden": "true", focusable: "false" });
    host.textContent = "";
    host.appendChild(s);
    var tip = document.getElementById("lang-tip");
    var fig = host.closest("figure");
    var legend = document.getElementById("lang-legend");
    if (!legend) {
      legend = el("ul", "lang-legend");
      legend.id = "lang-legend";
      host.parentNode.insertBefore(legend, host.nextSibling);
    }
    legend.textContent = "";

    function point(r, deg) {
      var a = (deg - 180) * Math.PI / 180;
      return [C + r * Math.cos(a), CY + r * Math.sin(a)];
    }
    function arc(r, deg) {
      var p0 = point(r, 0), p1 = point(r, Math.max(deg, 0.01));
      return "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + " A" + r + " " + r + " 0 " + (deg > 180 ? 1 : 0) + " 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2);
    }
    function showTip(e, l, g) {
      if (!tip || !fig) return;
      var box = fig.getBoundingClientRect();
      var extra = l.includes ? "<br>" + l.includes.join(", ") : "";
      tip.innerHTML = "<b></b>" + kb(l.bytes) + " · " + pct(l.bytes / total) + extra;
      tip.querySelector("b").textContent = name(l);
      tip.hidden = false;
      tip.style.left = (e.clientX - box.left) + "px";
      tip.style.top = (e.clientY - box.top) + "px";
      chart.rings.forEach(function (x) { x.g.classList.toggle("on", x.g === g); });
    }
    function hideTip() {
      if (tip) tip.hidden = true;
      chart.rings.forEach(function (x) { x.g.classList.remove("on"); });
    }

    chart.rings = [];
    list.forEach(function (l, i) {
      var r = OUTER - i * STEP;
      var share = l.bytes / total;
      var deg = share * SWEEP;
      var g = svg("g", { "class": "ring-group" });
      g.appendChild(svg("path", { "class": "ring-track", d: arc(r, SWEEP), "stroke-width": W }));
      var ring = svg("path", { "class": "ring", d: arc(r, deg), "stroke-width": W, stroke: "var(--r" + Math.min(i, 5) + ")" });
      if (l.name === "other") ring.setAttribute("stroke", "var(--r5)");
      g.appendChild(ring);
      var hit = svg("path", { "class": "ring-hit", d: arc(r, SWEEP), "stroke-width": STEP });
      g.appendChild(hit);
      s.appendChild(g);
      // Legend under the half circle, outer ring first, with the same colour as its ring.
      var li = el("li");
      var sw = el("span", "sw");
      sw.style.background = ring.getAttribute("stroke");
      li.appendChild(sw);
      li.appendChild(el("span", "ln", name(l)));
      li.appendChild(el("span", "lv", pct(share)));
      if (l.includes) li.title = l.includes.join(", ");
      li.addEventListener("pointerenter", function () { chart.rings.forEach(function (x) { x.g.classList.toggle("on", x.g === g); }); });
      li.addEventListener("pointerleave", hideTip);
      legend.appendChild(li);
      var len = ring.getTotalLength ? ring.getTotalLength() : 2 * Math.PI * r * deg / 360;
      ring.style.strokeDasharray = len + " " + (len + 40);
      chart.rings.push({ ring: ring, len: len, g: g, i: i });
      g.addEventListener("pointermove", function (e) { showTip(e, l, g); });
      g.addEventListener("pointerleave", hideTip);
      g.addEventListener("pointerdown", function (e) { showTip(e, l, g); });
    });
    // Centre: sits on the baseline, well inside the innermost ring.
    var c1 = svg("text", { "class": "r-center", x: C, y: CY - 26, "text-anchor": "middle" });
    c1.textContent = String(d.repos || "");
    var c2 = svg("text", { "class": "r-center-sub", x: C, y: CY - 4, "text-anchor": "middle" });
    c2.textContent = T.repos;
    s.appendChild(c1); s.appendChild(c2);
    document.addEventListener("pointerdown", function (e) { if (!host.contains(e.target)) hideTip(); });

    // Screen readers get the numbers in the chart's own label.
    host.setAttribute("aria-label", host.getAttribute("aria-label") + " " +
      list.map(function (l) { return name(l) + " " + pct(l.bytes / total); }).join(", ") + ".");
    var meta = document.getElementById("lang-meta");
    if (meta && d.updated) {
      meta.textContent = T.updated + " " + new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric" }).format(new Date(d.updated + "T12:00:00")) + ".";
    }
    motion.refresh();
  }

  /* ---------- Profile spider chart ---------- */

  var spider = { draw: null };

  function renderProfile(d) {
    var host = document.getElementById("profile-chart");
    var note = document.getElementById("profile-note");
    if (!host || !d || !d.axes || d.axes.length < 3) return;
    var axes = d.axes, n = axes.length, max = d.max || 5;
    var W = 440, H = 400, CX = W / 2, CY = H / 2 + 4, R = 150;
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "group", "aria-label": T.profile });
    host.textContent = "";
    host.appendChild(s);

    var defs = svg("defs", {});
    var lg = svg("linearGradient", { id: "spider-fill", x1: "0", y1: "1", x2: "1", y2: "0" });
    lg.appendChild(svg("stop", { offset: "0", "stop-color": "#b3001b" }));
    lg.appendChild(svg("stop", { offset: "1", "stop-color": "#f48c06" }));
    defs.appendChild(lg);
    s.appendChild(defs);

    function at(i, r) {
      var a = (i / n) * 2 * Math.PI - Math.PI / 2;
      return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
    }
    function ring(r) {
      var pts = [];
      for (var i = 0; i < n; i++) pts.push(at(i, r).map(function (v) { return v.toFixed(1); }).join(","));
      return pts.join(" ");
    }

    // Grid: one polygon per level, spokes, and the level numbers along the first spoke.
    for (var lv = 1; lv <= max; lv++) s.appendChild(svg("polygon", { "class": "sp-grid", points: ring(R * lv / max) }));
    for (var i = 0; i < n; i++) {
      var e = at(i, R);
      s.appendChild(svg("line", { "class": "sp-spoke", x1: CX, y1: CY, x2: e[0].toFixed(1), y2: e[1].toFixed(1) }));
    }
    for (lv = 1; lv <= max; lv++) {
      var t = svg("text", { "class": "sp-level", x: CX + 6, y: (CY - R * lv / max + 4).toFixed(1) });
      t.textContent = String(lv);
      s.appendChild(t);
    }

    var area = svg("polygon", { "class": "sp-area", fill: "url(#spider-fill)" });
    s.appendChild(area);
    var dots = [], groups = [];

    function select(k) {
      groups.forEach(function (g, j) { g.classList.toggle("on", j === k); });
      if (!note) return;
      var a = axes[k];
      note.innerHTML = "<div class=\"sn-top\"><b></b><span class=\"sn-val\"></span></div><p></p>";
      note.querySelector("b").textContent = pick(a.label);
      note.querySelector(".sn-val").textContent = a.value + " / " + max;
      note.querySelector("p").textContent = pick(a.note);
    }

    axes.forEach(function (a, k) {
      var g = svg("g", { "class": "sp-axis", tabindex: "0", role: "button", "aria-label": pick(a.label) + ": " + a.value + " / " + max });
      var lp = at(k, R + 26);
      var anchor = Math.abs(lp[0] - CX) < 8 ? "middle" : (lp[0] > CX ? "start" : "end");
      var dy = lp[1] < CY - R * 0.9 ? -2 : (lp[1] > CY + R * 0.9 ? 12 : 4);
      var label = svg("text", { "class": "sp-label", x: lp[0].toFixed(1), y: (lp[1] + dy).toFixed(1), "text-anchor": anchor });
      label.textContent = pick(a.short || a.label);
      var vp = at(k, R * a.value / max);
      // The whole slice around the axis reacts, so it is easy to hit with a finger.
      var hitPts = [[CX, CY], at(k - 0.5, R + 34), at(k, R + 34), at(k + 0.5, R + 34)].map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
      var hit = svg("polygon", { "class": "sp-hit", points: hitPts });
      var dot = svg("circle", { "class": "sp-dot", cx: vp[0].toFixed(1), cy: vp[1].toFixed(1), r: 5 });
      g.appendChild(hit); g.appendChild(dot); g.appendChild(label);
      s.appendChild(g);
      dots.push(dot); groups.push(g);
      g.addEventListener("pointerenter", function () { select(k); });
      g.addEventListener("pointerdown", function () { select(k); });
      g.addEventListener("focus", function () { select(k); });
      g.addEventListener("keydown", function (ev) {
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { ev.preventDefault(); groups[(k + 1) % n].focus(); }
        if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { ev.preventDefault(); groups[(k - 1 + n) % n].focus(); }
      });
    });

    // Draw the shape at a given growth (0..1); the scroll calls this so it opens out as it comes into view.
    spider.draw = function (q) {
      var pts = axes.map(function (a, k) {
        var p = at(k, R * (a.value / max) * q);
        dots[k].setAttribute("cx", p[0].toFixed(1));
        dots[k].setAttribute("cy", p[1].toFixed(1));
        return p[0].toFixed(1) + "," + p[1].toFixed(1);
      });
      area.setAttribute("points", pts.join(" "));
    };
    spider.draw(still ? 1 : 0.15);
    select(0);
    motion.refresh();
  }

  /* ---------- Scroll motion ---------- */

  var motion = (function () {
    var floats = [], rows = [], io = null, queued = false;

    function reveal(list) {
      if (still || !("IntersectionObserver" in window)) {
        list.forEach(function (e) { e.classList.add("in"); });
        return;
      }
      if (!io) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
          });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
      }
      list.forEach(function (e) { if (!e.classList.contains("in")) io.observe(e); });
    }

    function frame() {
      queued = false;
      var vh = window.innerHeight || 800;
      // Things that drift: offset from the middle of the screen times their factor.
      floats.forEach(function (e) {
        var r = e.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var f = parseFloat(e.getAttribute("data-float")) || 0;
        var y = (r.top + r.height / 2 - vh / 2) * f;
        var max = parseFloat(e.getAttribute("data-float-max"));
        if (max) { var m = r.height * max; y = clamp(y, -m, m); }
        e.style.setProperty("--fy", y.toFixed(1) + "px");
      });
      // Skill rows: the top line fills as the row comes up; the row in the middle lights its number.
      rows.forEach(function (li) {
        var r = li.getBoundingClientRect();
        li.style.setProperty("--p", clamp((vh * 0.92 - r.top) / (vh * 0.45), 0, 1).toFixed(3));
        li.classList.toggle("lit", r.top < vh * 0.55 && r.bottom > vh * 0.45);
      });
      // Chart rings draw themselves following the scroll, outer ring first.
      var host = document.getElementById("lang-chart");
      if (host && chart.rings.length) {
        var hr = host.getBoundingClientRect();
        var p = clamp((vh * 0.95 - hr.top) / (vh * 0.6), 0, 1);
        chart.rings.forEach(function (x) {
          var q = clamp(p * 1.5 - x.i * 0.09, 0, 1);
          q = 1 - Math.pow(1 - q, 3);
          x.ring.style.strokeDashoffset = (x.len * (1 - q)).toFixed(1);
        });
      }
      // The profile shape opens out from the centre as it comes up.
      var sp = document.getElementById("profile-chart");
      if (sp && spider.draw) {
        var sr = sp.getBoundingClientRect();
        var g = clamp((vh * 0.95 - sr.top) / (vh * 0.55), 0, 1);
        spider.draw(0.15 + 0.85 * (1 - Math.pow(1 - g, 3)));
      }
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }

    function refresh() {
      Array.prototype.forEach.call(document.querySelectorAll("main section > h2, .about > div > p, .contact .big, .channels li"), function (e) {
        e.setAttribute("data-reveal", "");
      });
      var q = document.querySelector(".quote");
      if (q && !q.hasAttribute("data-float")) q.setAttribute("data-float", "0.08");
      reveal(Array.prototype.slice.call(document.querySelectorAll("[data-reveal]")));
      if (still) {
        floats = []; rows = [];
        chart.rings.forEach(function (x) { x.ring.style.strokeDashoffset = "0"; });
        if (spider.draw) spider.draw(1);
        return;
      }
      floats = Array.prototype.slice.call(document.querySelectorAll("[data-float]"));
      rows = Array.prototype.slice.call(document.querySelectorAll(".skillrows li"));
      queue();
    }

    if (!still) {
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", queue);
    }
    return { refresh: refresh };
  })();

  motion.refresh();

  json("data/projects.json")
    .then(function (d) { renderProjects(d.projects || []); })
    .catch(function () {
      var box = document.getElementById("project-list");
      if (box) { box.textContent = ""; box.appendChild(el("p", "empty", T.empty)); }
    });

  json("data/languages.json").then(renderLanguages).catch(function () {
    var f = document.querySelector(".radial");
    if (f) f.hidden = true;
  });

  json("data/profile.json").then(renderProfile).catch(function () {
    var f = document.querySelector(".spider");
    if (f) f.hidden = true;
  });

  // Email: assembled here so simple scrapers reading the HTML do not find it.
  var m = document.querySelectorAll("[data-mail]");
  var addr = ["hernanrodeblas", "gmail.com"].join("@");
  for (var k = 0; k < m.length; k++) {
    m[k].href = "mailto:" + addr;
    var s = m[k].querySelector("[data-mail-text]");
    if (s) s.textContent = addr;
  }
})();
