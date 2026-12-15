/* Idea-panel visuals, hero particle field and background stars.
   Every visual is drawn from data/ideas.json; numbers shown come from there. */
(function () {
  "use strict";
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  function ladder(v) {
    var s = '<svg viewBox="0 0 520 330" role="img" aria-label="Five rising steps: ' + v.levels.map(function (l) { return esc(l[0]); }).join(", ") + '">';
    s += '<line x1="10" y1="300" x2="510" y2="300" stroke="rgba(255,255,255,0.25)"/>';
    v.levels.forEach(function (l, i) {
      var h = 50 + i * 48, x = 12 + i * 100;
      s += '<g class="lad" style="--d:' + (i * 0.15) + 's"><title>' + esc(l[0] + ": " + l[1]) + '</title>' +
        '<rect x="' + x + '" y="' + (300 - h) + '" width="92" height="' + h + '" rx="6" fill="' + l[2] + '" fill-opacity="0.22" stroke="' + l[2] + '">' +
        '<animate attributeName="fill-opacity" values="0.12;0.38;0.12" dur="4s" begin="' + (i * 0.5) + 's" repeatCount="indefinite"/></rect>' +
        '<text x="' + (x + 46) + '" y="' + (300 - h - 8) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + l[2] + '">' + esc(l[0]) + '</text>' +
        '<text x="' + (x + 46) + '" y="' + (300 - h + 24) + '" text-anchor="middle" font-size="20" font-weight="800" fill="' + l[2] + '">' + (i + 1) + '</text>';
      // wrap description
      var words = l[1].split(" "), line = "", lines = [];
      words.forEach(function (w) { if ((line + " " + w).trim().length > 14) { lines.push(line.trim()); line = w; } else line += " " + w; });
      if (line.trim()) lines.push(line.trim());
      lines.slice(0, Math.max(1, Math.floor((h - 34) / 13))).forEach(function (t, k) {
        s += '<text x="' + (x + 46) + '" y="' + (300 - h + 42 + k * 13) + '" text-anchor="middle" font-size="9.5" fill="#cfd6ea">' + esc(t) + '</text>';
      });
      s += '</g>';
    });
    s += '<text x="12" y="322" font-size="11" fill="#9aa6c4">' + esc(v.footnote) + '</text></svg>';
    return s;
  }

  function paths(v) {
    var ys = [-10, 90, 250, 350];
    var s = '<svg viewBox="0 0 520 340" role="img" aria-label="Four animated paths lead from AGI to ASI: ' + v.paths.map(function (p) { return esc(p[0]); }).join(", ") + '">' +
      '<defs><radialGradient id="vN1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0.1"/></radialGradient>' +
      '<radialGradient id="vN2"><stop offset="0" stop-color="#ff5fd2"/><stop offset="1" stop-color="#ff5fd2" stop-opacity="0.1"/></radialGradient></defs>';
    v.paths.forEach(function (p, i) {
      var y = ys[i], my = (340 + 6 * y) / 8, d = "M 66 170 C 150 " + y + ", 370 " + y + ", 454 170";
      s += '<path id="vp' + i + '" d="' + d + '" fill="none" stroke="' + p[1] + '" stroke-width="2.5" stroke-dasharray="7 9" class="dash" style="filter:drop-shadow(0 0 5px ' + p[1] + ')"/>' +
        '<circle r="5" fill="#fff" style="filter:drop-shadow(0 0 6px ' + p[1] + ')"><animateMotion dur="' + (3 + i * 0.6) + 's" repeatCount="indefinite"><mpath href="#vp' + i + '"/></animateMotion></circle>' +
        '<rect x="170" y="' + (my - 14) + '" width="180" height="28" rx="14" fill="#060913" stroke="' + p[1] + '"/>' +
        '<text x="260" y="' + (my + 5) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + p[1] + '">' + (i + 1) + '  ' + esc(p[0]) + '</text>';
    });
    s += '<circle cx="48" cy="170" r="30" fill="url(#vN1)"/><text x="48" y="175" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">AGI</text>' +
      '<circle cx="472" cy="170" r="34" fill="url(#vN2)"><animate attributeName="r" values="30;38;30" dur="3s" repeatCount="indefinite"/></circle>' +
      '<text x="472" y="175" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">ASI</text></svg>';
    return s;
  }

  function radar(v) {
    var pts = function (vals) { return vals.map(function (x, i) { var a = -Math.PI / 2 + (i * 2 * Math.PI) / 6; return (260 + Math.cos(a) * x * 100).toFixed(1) + "," + (150 + Math.sin(a) * x * 100).toFixed(1); }).join(" "); };
    var s = '<svg viewBox="0 0 520 330" role="img" aria-label="Illustrative radar chart: three jagged specialists and the larger combined envelope of a mosaic organisation">';
    [0.33, 0.66, 1].forEach(function (k) { s += '<polygon points="' + pts([k, k, k, k, k, k]) + '" fill="none" stroke="rgba(255,255,255,0.12)"/>'; });
    v.axes.forEach(function (l, i) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
      s += '<line x1="260" y1="150" x2="' + (260 + Math.cos(a) * 100) + '" y2="' + (150 + Math.sin(a) * 100) + '" stroke="rgba(255,255,255,0.12)"/>' +
        '<text x="' + (260 + Math.cos(a) * 118) + '" y="' + (154 + Math.sin(a) * 118) + '" text-anchor="middle" font-size="11" fill="#9aa6c4">' + esc(l) + '</text>';
    });
    s += '<polygon points="' + pts(v.team) + '" fill="#34f5a5" fill-opacity="0.1" stroke="#34f5a5" stroke-width="2.5"><animate attributeName="fill-opacity" values="0.06;0.22;0.06" dur="4s" repeatCount="indefinite"/></polygon>';
    v.specialists.forEach(function (sp, i) {
      s += '<polygon class="spec" points="' + pts(sp[0]) + '" fill="' + sp[1] + '" fill-opacity="0.28" stroke="' + sp[1] + '"><animate attributeName="fill-opacity" values="0.12;0.4;0.12" dur="4.5s" begin="' + (i * 1.5) + 's" repeatCount="indefinite"/></polygon>';
    });
    s += '<text x="10" y="300" font-size="11.5" fill="#22d3ee">' + esc(v.legend[0]) + '</text><text x="10" y="316" font-size="11.5" fill="#34f5a5">' + esc(v.legend[1]) + '</text>' +
      '<text x="510" y="20" text-anchor="end" font-size="10.5" fill="#9aa6c4">' + esc(v.caveat) + '</text></svg>';
    return s;
  }

  function bars(v) {
    var s = '<div style="padding:10px 8px"><div class="eyebrow" style="--c:#ffc233;margin-bottom:6px">' + esc(v.heading) + '</div>';
    v.bars.forEach(function (b) {
      s += '<div class="wbar"><div class="lbl"><span>' + esc(b[0]) + (b[2] ? ' <span class="note">(' + esc(b[2]) + ')</span>' : '') + '</span><b style="color:' + b[3] + '">' + b[1] + '%</b></div>' +
        '<div class="track"><div class="fill" style="--w:' + (b[1] * 2.4) + '%;background:' + b[3] + ';color:' + b[3] + '"></div></div></div>';
    });
    var C = 2 * Math.PI * 17, f = v.donut.fraction;
    s += '<div class="donut"><svg viewBox="0 0 44 44" width="56" height="56" aria-hidden="true" style="flex:none"><circle cx="22" cy="22" r="17" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="6"/>' +
      '<circle cx="22" cy="22" r="17" fill="none" stroke="#ffc233" stroke-width="6" stroke-dasharray="' + (C * f).toFixed(1) + ' ' + C.toFixed(1) + '" stroke-linecap="round" transform="rotate(-90 22 22)"/></svg><div>' + v.donut.text + '</div></div>';
    s += '<div class="vis-caveat">Bar lengths are scaled for readability; the percentages are the essay\'s rounded shares.</div></div>';
    return s;
  }

  function grid2x2(v) {
    var s = '<svg viewBox="0 0 520 330" role="img" aria-label="Two by two grid: origin, emergent or intentional, against boundary, permeable or impermeable">' +
      '<text x="285" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#9aa6c4">' + esc(v.xAxis[0].toUpperCase()) + '</text>' +
      '<text x="190" y="48" text-anchor="middle" font-size="12.5" fill="#22d3ee">' + esc(v.xAxis[1]) + '</text>' +
      '<text x="380" y="48" text-anchor="middle" font-size="12.5" fill="#a78bfa">' + esc(v.xAxis[2]) + '</text>' +
      '<text x="28" y="185" text-anchor="middle" font-size="12" font-weight="700" fill="#9aa6c4" transform="rotate(-90 28 185)">' + esc(v.yAxis[0].toUpperCase()) + '</text>' +
      '<text x="62" y="124" text-anchor="middle" font-size="11.5" fill="#34f5a5">' + esc(v.yAxis[1]) + '</text>' +
      '<text x="62" y="254" text-anchor="middle" font-size="11.5" fill="#ff6b6b">' + esc(v.yAxis[2]) + '</text>';
    var pos = [[100, 60], [290, 60], [100, 190], [290, 190]];
    v.cells.forEach(function (c, i) {
      var p = pos[i];
      s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="180" height="120" rx="12" fill="' + c[1] + '" fill-opacity="' + (c[2] ? 0.2 : 0.07) + '" stroke="' + c[1] + '" stroke-opacity="' + (c[2] ? 1 : 0.4) + '"' + (c[2] ? ' style="filter:drop-shadow(0 0 10px ' + c[1] + ')"' : '') + '>' +
        (c[2] ? '<animate attributeName="fill-opacity" values="0.12;0.32;0.12" dur="3s" repeatCount="indefinite"/>' : '') + '</rect>' +
        '<text x="' + (p[0] + 90) + '" y="' + (p[1] + 66) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="#e8ecf8">' + esc(c[0]) + '</text>';
      if (c[2]) {
        for (var k = 0; k < 6; k++) {
          s += '<circle r="3" fill="#fff"><animate attributeName="cx" values="' + (p[0] + 20 + k * 25) + ';' + (p[0] + 160 - k * 18) + ';' + (p[0] + 20 + k * 25) + '" dur="' + (3 + k * 0.4) + 's" repeatCount="indefinite"/>' +
            '<animate attributeName="cy" values="' + (p[1] + 20 + (k % 3) * 35) + ';' + (p[1] + 100 - (k % 2) * 50) + ';' + (p[1] + 20 + (k % 3) * 35) + '" dur="' + (3 + k * 0.4) + 's" repeatCount="indefinite"/></circle>';
        }
      }
    });
    s += '<text x="190" y="318" text-anchor="middle" font-size="11" fill="#22d3ee">' + esc(v.footnote) + '</text></svg>';
    return s;
  }

  function loop(v) {
    var s = '<svg viewBox="0 0 520 320" role="img" aria-label="An agent and its environment in a loop: action goes out, observation and reward come back">' +
      '<rect x="14" y="30" width="150" height="250" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.2)"/>';
    var lw = v.left.toUpperCase().split(" "), half = Math.ceil(lw.length / 2);
    s += '<text x="89" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#9aa6c4">' + esc(lw.slice(0, half).join(" ")) + '</text>' +
      '<text x="89" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#9aa6c4">' + esc(lw.slice(half).join(" ")) + '</text>';
    for (var i = 0; i < 5; i++) s += '<rect x="34" y="' + (92 + i * 32) + '" width="' + (110 - (i % 3) * 18) + '" height="10" rx="5" fill="#9aa6c4" fill-opacity="0.6"/>';
    s += '<text x="89" y="268" text-anchor="middle" font-size="11" fill="#9aa6c4">' + esc(v.leftNote) + '</text>' +
      '<defs><marker id="vArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#22d3ee"/></marker></defs>' +
      '<path d="M 176 155 L 214 155" stroke="#22d3ee" stroke-width="3" marker-end="url(#vArr)"/>' +
      '<rect x="226" y="30" width="280" height="250" rx="14" fill="rgba(34,211,238,0.06)" stroke="#22d3ee" stroke-opacity="0.6"/>' +
      '<text x="366" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#22d3ee">' + esc(v.right.toUpperCase()) + '</text>' +
      '<circle cx="300" cy="170" r="34" fill="rgba(167,139,250,0.25)" stroke="#a78bfa"/><text x="300" y="175" text-anchor="middle" font-size="13" font-weight="700" fill="#e8ecf8">Agent</text>' +
      '<circle cx="436" cy="170" r="34" fill="rgba(52,245,165,0.2)" stroke="#34f5a5"/><text x="436" y="175" text-anchor="middle" font-size="13" font-weight="700" fill="#e8ecf8">World</text>' +
      '<path id="vl1" d="M 318 142 C 340 100, 396 100, 418 142" fill="none" stroke="#a78bfa" stroke-width="2.5" stroke-dasharray="6 8" class="dash"/>' +
      '<path id="vl2" d="M 418 198 C 396 240, 340 240, 318 198" fill="none" stroke="#34f5a5" stroke-width="2.5" stroke-dasharray="6 8" class="dash"/>' +
      '<circle r="5" fill="#a78bfa"><animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#vl1"/></animateMotion></circle>' +
      '<circle r="5" fill="#34f5a5"><animateMotion dur="2.2s" begin="1.1s" repeatCount="indefinite"><mpath href="#vl2"/></animateMotion></circle>' +
      '<text x="366" y="108" text-anchor="middle" font-size="11.5" fill="#a78bfa">' + esc(v.out) + '</text>' +
      '<text x="366" y="238" text-anchor="middle" font-size="11.5" fill="#34f5a5">' + esc(v.back) + '</text>' +
      '<text x="366" y="266" text-anchor="middle" font-size="11" fill="#9aa6c4">' + esc(v.note) + '</text></svg>';
    return s;
  }

  function world(v) {
    var s = '<svg viewBox="0 0 520 320" role="img" aria-label="A perspective grid rushing toward the viewer, like moving through a generated world">' +
      '<defs><linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1055"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0.35"/></linearGradient>' +
      '<clipPath id="vFloor"><rect x="20" y="150" width="480" height="150"/></clipPath></defs>' +
      '<rect x="20" y="20" width="480" height="130" fill="url(#vSky)" rx="10"/>' +
      '<circle cx="380" cy="96" r="26" fill="#ff5fd2" fill-opacity="0.85"><animate attributeName="cy" values="100;88;100" dur="6s" repeatCount="indefinite"/></circle>' +
      '<polygon points="20,150 90,90 140,150" fill="#0d1030" stroke="#a78bfa" stroke-opacity="0.5"/><polygon points="110,150 190,70 260,150" fill="#0d1030" stroke="#22d3ee" stroke-opacity="0.5"/>' +
      '<rect x="20" y="150" width="480" height="150" fill="#080b1e"/><g clip-path="url(#vFloor)" stroke="#22d3ee" stroke-opacity="0.55">';
    [-6, -4, -2, 0, 2, 4, 6].forEach(function (k) { s += '<line x1="260" y1="150" x2="' + (260 + k * 120) + '" y2="300"/>'; });
    for (var i = 0; i < 5; i++) { var y = 160 + i * 30; s += '<line x1="20" x2="500" y1="' + y + '" y2="' + y + '"><animate attributeName="y1" values="' + y + ';' + (y + 30) + '" dur="2s" repeatCount="indefinite"/><animate attributeName="y2" values="' + y + ';' + (y + 30) + '" dur="2s" repeatCount="indefinite"/></line>'; }
    s += '</g><rect x="40" y="36" width="270" height="30" rx="15" fill="#060913" stroke="#a78bfa"/>' +
      '<text x="56" y="56" font-size="12" fill="#e8ecf8" class="typed-svg">' + esc(v.prompt) + '</text>' +
      '<text x="260" y="314" text-anchor="middle" font-size="11" fill="#9aa6c4">' + esc(v.footnote) + '</text></svg>';
    return s;
  }

  function fold(v) {
    var flat = [[40, 100, 160, 220, 280, 340, 400, 460], [95, 95, 95, 95, 95, 95, 95, 95]];
    var mid = [[60, 130, 120, 190, 250, 310, 360, 330], [40, 60, 120, 150, 110, 140, 90, 50]];
    var done = [[200, 240, 290, 300, 255, 215, 235, 265], [70, 50, 70, 115, 135, 115, 90, 95]];
    var P = function (f) { return f[0].map(function (x, i) { return x + "," + f[1][i]; }).join(" "); };
    var s = '<svg viewBox="0 0 520 190" role="img" aria-label="An animated chain folding itself into a compact shape, like a protein">' +
      '<polyline fill="none" stroke="#34f5a5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" points="' + P(flat) + '">' +
      '<animate attributeName="points" dur="7s" repeatCount="indefinite" keyTimes="0;0.3;0.6;0.8;1" values="' + [P(flat), P(mid), P(done), P(done), P(flat)].join(";") + '"/></polyline>';
    var cols = ["#22d3ee", "#a78bfa", "#ff5fd2", "#ffc233"];
    for (var i = 0; i < 8; i++) {
      s += '<circle r="7" cx="' + flat[0][i] + '" cy="95" fill="' + cols[i % 4] + '">' +
        '<animate attributeName="cx" dur="7s" repeatCount="indefinite" keyTimes="0;0.3;0.6;0.8;1" values="' + [flat, mid, done, done, flat].map(function (f) { return f[0][i]; }).join(";") + '"/>' +
        '<animate attributeName="cy" dur="7s" repeatCount="indefinite" keyTimes="0;0.3;0.6;0.8;1" values="' + [flat, mid, done, done, flat].map(function (f) { return f[1][i]; }).join(";") + '"/></circle>';
    }
    s += '</svg><div class="fold-stats">' + v.stats.map(function (m) { return '<div><b data-count="' + esc(m[0]) + '">' + esc(m[0]) + '</b><span>' + esc(m[1]) + '</span></div>'; }).join("") + '</div>' +
      '<div class="vis-caveat">' + esc(v.caveat) + '</div>';
    return s;
  }

  function converge(v) {
    var dots = [[50, 40, "#22d3ee"], [470, 50, "#ffc233"], [40, 160, "#a78bfa"], [480, 170, "#34f5a5"], [60, 280, "#ff6b6b"], [460, 285, "#7dd3fc"], [150, 20, "#ff5fd2"], [380, 300, "#ffc233"]];
    var w = v.center.split(" ");
    var s = '<svg viewBox="0 0 520 320" role="img" aria-label="Scattered coloured dots, standing for different opinions, drift toward a shared centre">' +
      '<circle cx="260" cy="160" r="46" fill="rgba(255,95,210,0.12)" stroke="#ff5fd2"><animate attributeName="r" values="42;50;42" dur="3s" repeatCount="indefinite"/></circle>' +
      '<text x="260" y="156" text-anchor="middle" font-size="12" font-weight="700" fill="#e8ecf8">' + esc(w[0]) + '</text>' +
      '<text x="260" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="#e8ecf8">' + esc(w.slice(1).join(" ")) + '</text>';
    dots.forEach(function (d, i) {
      var dur = (6 + (i % 3)) + "s";
      s += '<line x1="' + d[0] + '" y1="' + d[1] + '" x2="260" y2="160" stroke="' + d[2] + '" stroke-opacity="0.25" stroke-dasharray="4 8"/>' +
        '<circle r="9" cx="' + d[0] + '" cy="' + d[1] + '" fill="' + d[2] + '"><animate attributeName="cx" values="' + d[0] + ';' + (260 + (d[0] - 260) * 0.45) + ';' + d[0] + '" dur="' + dur + '" repeatCount="indefinite"/>' +
        '<animate attributeName="cy" values="' + d[1] + ';' + (160 + (d[1] - 160) * 0.45) + ';' + d[1] + '" dur="' + dur + '" repeatCount="indefinite"/></circle>';
    });
    s += '<text x="260" y="314" text-anchor="middle" font-size="11" fill="#9aa6c4">' + esc(v.footnote) + '</text></svg>';
    return s;
  }

  function risks(v) {
    return '<div class="risk-grid">' + v.tiles.map(function (r) {
      return '<div class="risk' + (r[2] ? " hot" : "") + '" style="--c:' + r[3] + '"><b>' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p>' + (r[2] ? '<div class="focus">DEEPER FOCUS</div>' : "") + '</div>';
    }).join("") + '</div><div class="vis-caveat">' + esc(v.caveat) + '</div>';
  }

  var RENDER = { ladder: ladder, paths: paths, radar: radar, bars: bars, grid2x2: grid2x2, loop: loop, world: world, fold: fold, converge: converge, risks: risks };

  function render(v) { var f = RENDER[v.type]; return f ? f(v) : '<p class="note">Unknown visual type: ' + esc(v.type) + '</p>'; }

  /* ---------- hero particle field (canvas 2D, light) ---------- */
  function hero(canvas, reduced) {
    var ctx = canvas.getContext("2d"); if (!ctx) return function () {};
    var cols = ["#22d3ee", "#a78bfa", "#ff5fd2", "#34f5a5", "#ffc233", "#7dd3fc"];
    var W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), P = [], raf = 0, mouse = { x: -1e4, y: -1e4 }, running = true, t0 = performance.now();
    function size() {
      var r = canvas.getBoundingClientRect(); W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, Math.max(36, W * H / 9000)));
      P = []; for (var i = 0; i < n; i++) {
        var orbit = i % 3 === 0;
        P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: 1 + Math.random() * 2.2, c: cols[i % cols.length], orbit: orbit, R: 60 + Math.random() * Math.min(W, H) * .38, a: Math.random() * 6.28, s: (Math.random() < .5 ? -1 : 1) * (0.0012 + Math.random() * .0025) });
      }
    }
    function frame(now) {
      var t = (now - t0) / 1000, cx = W > 900 ? W * .74 : W * .5, cy = W > 900 ? H * .5 : H * .28;
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * .32 * (1 + .06 * Math.sin(t * 1.3)));
      g.addColorStop(0, "rgba(255,255,255,0.55)"); g.addColorStop(.25, "rgba(125,211,252,0.35)"); g.addColorStop(.6, "rgba(167,139,250,0.12)"); g.addColorStop(1, "rgba(167,139,250,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * .4, 0, 6.29); ctx.fill();
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (p.orbit) { p.a += p.s * (reduced ? 0 : 16); p.x = cx + Math.cos(p.a) * p.R; p.y = cy + Math.sin(p.a) * p.R * .62; }
        else if (!reduced) {
          p.x += p.vx; p.y += p.vy;
          var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < 12000) { p.x += dx / 60; p.y += dy / 60; }
          if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        }
      }
      ctx.lineWidth = 1;
      for (var a = 0; a < P.length; a++) for (var b = a + 1; b < P.length; b++) {
        var ex = P[a].x - P[b].x, ey = P[a].y - P[b].y, dd = ex * ex + ey * ey;
        if (dd < 13000) { ctx.strokeStyle = "rgba(125,211,252," + (0.22 * (1 - dd / 13000)).toFixed(3) + ")"; ctx.beginPath(); ctx.moveTo(P[a].x, P[a].y); ctx.lineTo(P[b].x, P[b].y); ctx.stroke(); }
      }
      for (var k = 0; k < P.length; k++) { var q = P[k]; ctx.fillStyle = q.c; ctx.shadowColor = q.c; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.29); ctx.fill(); }
      ctx.shadowBlur = 0;
      if (!reduced && running) raf = requestAnimationFrame(frame);
    }
    size();
    var onResize = function () { size(); if (reduced) frame(performance.now()); };
    var onMove = function (e) { var r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    window.addEventListener("resize", onResize);
    canvas.parentElement.addEventListener("pointermove", onMove);
    var io = new IntersectionObserver(function (es) { var vis = es[0].isIntersecting; if (vis && !running && !reduced) { running = true; raf = requestAnimationFrame(frame); } else if (!vis) { running = false; cancelAnimationFrame(raf); } });
    io.observe(canvas);
    raf = requestAnimationFrame(frame);
    return function destroy() { running = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", onResize); };
  }

  /* ---------- static background stars ---------- */
  function stars(canvas) {
    var ctx = canvas.getContext("2d"); if (!ctx) return;
    function draw() {
      var dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var s = 7;
      for (var i = 0; i < 140; i++) {
        s = (s * 9301 + 49297) % 233280; var x = s / 233280 * W;
        s = (s * 9301 + 49297) % 233280; var y = s / 233280 * H;
        s = (s * 9301 + 49297) % 233280; var r = .3 + s / 233280 * 1.2;
        ctx.fillStyle = "rgba(207,227,255," + (.15 + (s / 233280) * .5).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
      }
    }
    draw(); window.addEventListener("resize", draw);
  }

  window.Visuals = { render: render, hero: hero, stars: stars };
})();
