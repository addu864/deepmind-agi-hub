/* Force-directed radial mind map (D3 v7).
   Centre: "How humans and AI co-evolve best". Each item is pulled to the ring for its impact score
   (5 = closest) and toward its theme's sector. Impact scores are editorial judgement. */
(function () {
  "use strict";
  var RING = { 5: 175, 4: 258, 3: 338, 2: 410, 1: 474 };

  function create(opts) {
    var el = opts.el, items = opts.items, themes = opts.themes, reduced = opts.reduced;
    var themeById = {}; themes.forEach(function (t) { themeById[t.id] = t; });
    // sectors proportional to item counts, starting at the top
    var a = -Math.PI / 2, SECT = {};
    themes.forEach(function (t) {
      var n = items.filter(function (i) { return i.theme === t.id; }).length;
      var span = 2 * Math.PI * n / items.length; SECT[t.id] = { a0: a, a1: a + span, mid: a + span / 2 }; a += span;
    });
    // deterministic starting positions (like the original layout) so the map settles fast
    var nodes = items.map(function (it) {
      var s = SECT[it.theme], ring = items.filter(function (j) { return j.theme === it.theme && j.impact === it.impact; }).sort(function (p, q) { return p.subTheme.localeCompare(q.subTheme); });
      var j = ring.indexOf(it), pad = Math.min(0.05, (s.a1 - s.a0) * 0.12);
      var f = ring.length === 1 ? 0.5 : (j + 0.5) / ring.length, ang = s.a0 + pad + (s.a1 - s.a0 - 2 * pad) * f;
      return { id: it.id, it: it, tx: Math.cos(ang) * RING[it.impact], ty: Math.sin(ang) * RING[it.impact], x: Math.cos(ang) * RING[it.impact], y: Math.sin(ang) * RING[it.impact], r: it.impact >= 4 ? 8 : 6 };
    });

    function compact0(e) { return e.clientWidth < 620; }
    var compact = compact0(el);
    var svg = d3.select(el).append("svg").attr("viewBox", compact0(el) ? "-560 -530 1120 1060" : "-700 -540 1400 1080").attr("role", "img")
      .attr("aria-label", "Force-directed mind map. Centre: how humans and AI co-evolve best. Items closer to the centre have a higher co-evolution impact score.");
    var defs = svg.append("defs");
    var glow = defs.append("filter").attr("id", "mmGlow").attr("x", "-60%").attr("y", "-60%").attr("width", "220%").attr("height", "220%");
    glow.append("feGaussianBlur").attr("stdDeviation", 4).attr("result", "b");
    var fm = glow.append("feMerge"); fm.append("feMergeNode").attr("in", "b"); fm.append("feMergeNode").attr("in", "SourceGraphic");
    var cg = defs.append("radialGradient").attr("id", "mmCore");
    [["0%", "#ffffff", .95], ["35%", "#7dd3fc", .9], ["75%", "#a78bfa", .85], ["100%", "#ff5fd2", .8]].forEach(function (s) { cg.append("stop").attr("offset", s[0]).attr("stop-color", s[1]).attr("stop-opacity", s[2]); });

    var root = svg.append("g");
    var zoom = d3.zoom().scaleExtent([0.6, 4]).on("zoom", function (e) { root.attr("transform", e.transform); k = e.transform.k; styleAll(); });
    svg.call(zoom).on("dblclick.zoom", null);

    // sector wedges
    var arc = d3.arc();
    var wedges = root.append("g").selectAll("path").data(themes).join("path")
      .attr("d", function (t) { var s = SECT[t.id]; return arc({ innerRadius: 128, outerRadius: 494, startAngle: s.a0 + Math.PI / 2 + 0.004, endAngle: s.a1 + Math.PI / 2 - 0.004 }); })
      .attr("fill", function (t) { return t.color; }).attr("opacity", 0.07);
    // rings
    var rings = root.append("g");
    [5, 4, 3, 2, 1].forEach(function (s, i) {
      var c = rings.append("circle").attr("r", RING[s]).attr("fill", "none").attr("stroke", "#7dd3fc").attr("stroke-opacity", .22).attr("stroke-dasharray", "3 9");
      if (!reduced) c.append("animateTransform").attr("attributeName", "transform").attr("type", "rotate").attr("from", i % 2 ? "360" : "0").attr("to", i % 2 ? "0" : "360").attr("dur", (160 + i * 30) + "s").attr("repeatCount", "indefinite");
      rings.append("text").attr("x", 4).attr("y", -RING[s] + 14).attr("font-size", 11).attr("fill", "#7dd3fc").attr("opacity", .75).attr("font-family", "JetBrains Mono, monospace")
        .text("impact " + s + (s === 5 ? " (closest)" : s === 1 ? " (outermost)" : ""));
    });
    // spokes
    var hubPos = function (t) { var m = SECT[t].mid; return [Math.cos(m) * 100, Math.sin(m) * 100]; };
    var spokes = root.append("g").selectAll("line").data(nodes).join("line").attr("stroke", function (d) { return themeById[d.it.theme].color; }).attr("stroke-opacity", .14);
    // theme hubs
    var hubs = root.append("g").selectAll("g").data(themes).join("g").attr("class", "mm-node").attr("filter", "url(#mmGlow)")
      .attr("tabindex", 0).attr("role", "button").attr("aria-label", function (t) { return "Filter mind map to " + t.name; })
      .on("click", function (e, t) { opts.onTheme && opts.onTheme(t.id); })
      .on("keydown", function (e, t) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); opts.onTheme && opts.onTheme(t.id); } });
    hubs.append("circle").attr("cx", function (t) { return hubPos(t.id)[0]; }).attr("cy", function (t) { return hubPos(t.id)[1]; }).attr("r", 19).attr("fill", "#070b1a").attr("stroke", function (t) { return t.color; }).attr("stroke-width", 2);
    hubs.append("text").attr("x", function (t) { return hubPos(t.id)[0]; }).attr("y", function (t) { return hubPos(t.id)[1] + 4; }).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", 700)
      .attr("fill", function (t) { return t.color; }).attr("font-family", "JetBrains Mono, monospace").text(function (t) { return t.code; });
    hubs.append("title").text(function (t) { return t.name; });
    var themeLabels = root.append("g").attr("class", "mm-theme-labels").selectAll("text").data(themes).join("text")
      .attr("x", function (t) { return Math.cos(SECT[t.id].mid) * 508; }).attr("y", function (t) { return Math.sin(SECT[t.id].mid) * 508 + 4; })
      .attr("text-anchor", function (t) { var c = Math.cos(SECT[t.id].mid); return c > .3 ? "start" : c < -.3 ? "end" : "middle"; })
      .attr("font-size", 13).attr("font-weight", 700).attr("letter-spacing", 1.5).attr("font-family", "JetBrains Mono, monospace")
      .attr("fill", function (t) { return t.color; }).attr("pointer-events", "none").attr("class", "mm-theme-label").text(function (t) { return t.name.toUpperCase(); });
    // compact screens: replace tiny sector labels with readable HTML labels pinned to the stage edges
    var edgeLabels = null;
    if (compact) {
      themeLabels.attr("display", "none");
      edgeLabels = d3.select(el).append("div").attr("class", "mm-edge-labels").attr("aria-hidden", "true")
        .selectAll("span").data(themes).join("span").text(function (t) { return t.name; })
        .style("color", function (t) { return t.color; }).style("border-color", function (t) { return t.color + "88"; });
      placeEdgeLabels();
    }
    function placeEdgeLabels() {
      if (!edgeLabels) return;
      edgeLabels.style("left", function (t) { var c = Math.cos(SECT[t.id].mid); var x = 50 + c * 50; return Math.max(2, Math.min(98, x)) + "%"; })
        .style("top", function (t, i) { var y = 50 + Math.sin(SECT[t.id].mid) * 47; return Math.max(1.5, Math.min(90, y + (t.id === "soc" ? 9 : 0))) + "%"; })
        .style("transform", function (t) { var c = Math.cos(SECT[t.id].mid), sN = Math.sin(SECT[t.id].mid); var tx = c > .3 ? -100 : c < -.3 ? 0 : -50; var ty = sN > .3 ? -100 : sN < -.3 ? 0 : -50; return "translate(" + tx + "%," + ty + "%)"; });
    }

    // core
    var core = root.append("g").attr("filter", "url(#mmGlow)");
    var halo = core.append("circle").attr("r", 92).attr("fill", "#a78bfa").attr("opacity", .12);
    if (!reduced) halo.append("animate").attr("attributeName", "r").attr("values", "86;100;86").attr("dur", "5s").attr("repeatCount", "indefinite");
    core.append("circle").attr("r", 68).attr("fill", "url(#mmCore)");
    var ct = core.append("text").attr("text-anchor", "middle").attr("fill", "#060913").attr("font-weight", 800).attr("font-size", 13).attr("pointer-events", "none");
    ["How humans", "and AI co-evolve", "best"].forEach(function (l, i) { ct.append("tspan").attr("x", 0).attr("y", -12 + i * 17).text(l); });

    // nodes
    var nodeG = root.append("g").selectAll("g").data(nodes, function (d) { return d.id; }).join("g").attr("class", "mm-node")
      .attr("tabindex", 0).attr("role", "button").attr("aria-label", function (d) { return d.it.title + ", impact " + d.it.impact + " of 5"; });
    nodeG.append("circle").attr("class", "hit").attr("r", 16).attr("fill", "transparent");
    nodeG.append("circle").attr("class", "n").attr("r", function (d) { return d.r; }).attr("fill", function (d) { return themeById[d.it.theme].color; }).attr("stroke", "#060913").attr("stroke-width", 1.5).attr("filter", "url(#mmGlow)");
    var labels = root.append("g").selectAll("text").data(nodes, function (d) { return d.id; }).join("text").attr("class", "mm-label").attr("font-size", 12).text(function (d) { return d.it.short; });

    var tip = d3.select(el).append("div").attr("class", "mm-tip");
    var k = 1;
    var active = opts.initial || null, visible = new Set(items.map(function (i) { return i.id; }));
    nodeG.on("mouseenter", function (e, d) {
      tip.style("opacity", 1).html("<b>" + d.it.short + "</b><br><span style='color:#a6b1cc'>" + themeById[d.it.theme].name + " · impact " + d.it.impact + "</span>");
      opts.onHover && opts.onHover(d.id);
    }).on("mousemove", function (e) {
      var r = el.getBoundingClientRect(); tip.style("left", (e.clientX - r.left + 14) + "px").style("top", (e.clientY - r.top + 14) + "px");
    }).on("mouseleave", function () { tip.style("opacity", 0); opts.onHover && opts.onHover(null); })
      .on("click", function (e, d) { setActive(d.id); opts.onSelect && opts.onSelect(d.id); })
      .on("keydown", function (e, d) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(d.id); opts.onSelect && opts.onSelect(d.id); } });

    function place() {
      nodeG.attr("transform", function (d) { return "translate(" + d.x + "," + d.y + ")"; });
      spokes.attr("x1", function (d) { return hubPos(d.it.theme)[0]; }).attr("y1", function (d) { return hubPos(d.it.theme)[1]; }).attr("x2", function (d) { return d.x; }).attr("y2", function (d) { return d.y; });
      labels.attr("x", function (d) { var c = d.x / Math.hypot(d.x, d.y); return d.x + (c > .25 ? 14 : c < -.25 ? -14 : 0); })
        .attr("y", function (d) { var c = d.x / Math.hypot(d.x, d.y); return d.y + (Math.abs(c) <= .25 ? (d.y > 0 ? 24 : -16) : 4); })
        .attr("text-anchor", function (d) { var c = d.x / Math.hypot(d.x, d.y); return c > .25 ? "start" : c < -.25 ? "end" : "middle"; });
    }
    // keep labels at a readable on-screen size: SVG units per CSS pixel
    var VBW = compact ? 1120 : 1400;
    function labelSize(d) {
      var px = 1400 / (el.clientWidth || 1000) * (VBW / 1400) / k; // SVG units per screen px at current zoom
      var want = (d.id === active ? (compact ? 15 : 14) : 12) * px;
      return compact ? want : Math.max(want, d.id === active ? 14 : 12);
    }
    function styleAll() {
      nodeG.attr("opacity", function (d) { return visible.has(d.id) ? 1 : .12; });
      nodeG.select("circle.n").attr("r", function (d) { return d.id === active ? 12 : d.r; }).attr("stroke", function (d) { return d.id === active ? "#fff" : "#060913"; }).attr("stroke-width", function (d) { return d.id === active ? 2.5 : 1.5; });
      spokes.attr("stroke-opacity", function (d) { return visible.has(d.id) ? (d.id === active ? .6 : .14) : .03; });
      var zoomed = k >= 1.6;
      labels.attr("display", function (d) {
        if (!visible.has(d.id)) return "none";
        if (d.id === active) return null;
        if (compact) return zoomed && d.it.impact >= 4 ? null : "none";
        return d.it.impact === 5 || (zoomed && d.it.impact === 4) ? null : "none";
      }).attr("font-size", labelSize).attr("font-weight", function (d) { return d.id === active ? 700 : 500; })
        .attr("class", function (d) { return "mm-label" + (d.id === active ? " mm-label-active" : ""); });
      if (compact) nodeG.select("circle.hit").attr("r", 22);
    }
    function setActive(id) { active = id; styleAll(); }

    // physics: radial ring by impact + pull toward the sector, plus collision
    var sim = d3.forceSimulation(nodes)
      .force("ring", d3.forceRadial(function (d) { return RING[d.it.impact]; }, 0, 0).strength(0.9))
      .force("x", d3.forceX(function (d) { return d.tx; }).strength(0.12))
      .force("y", d3.forceY(function (d) { return d.ty; }).strength(0.12))
      .force("collide", d3.forceCollide(function (d) { return d.r + 5; }).iterations(2))
      .alphaDecay(0.03).on("tick", place);
    if (reduced) { sim.stop(); for (var i = 0; i < 260; i++) sim.tick(); place(); }
    else {
      // gentle entrance: start everything at the core
      nodes.forEach(function (n) { n.x = n.tx * 0.15; n.y = n.ty * 0.15; });
      sim.alpha(1).restart();
      nodeG.call(d3.drag().on("start", function (e, d) { if (!e.active) sim.alphaTarget(.2).restart(); d.fx = d.x; d.fy = d.y; })
        .on("drag", function (e, d) { d.fx = e.x; d.fy = e.y; })
        .on("end", function (e, d) { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }));
    }
    styleAll();

    function setFilter(ids) { visible = new Set(ids); wedges.attr("opacity", function (t) { return items.some(function (i) { return i.theme === t.id && visible.has(i.id); }) ? .08 : .02; }); styleAll(); }
    function zoomBy(k) { svg.transition().duration(reduced ? 0 : 300).call(zoom.scaleBy, k); }
    function reset() { svg.transition().duration(reduced ? 0 : 400).call(zoom.transform, d3.zoomIdentity); }
    function focus(id) {
      var n = nodes.find(function (x) { return x.id === id; }); if (!n) return; setActive(id);
      svg.transition().duration(reduced ? 0 : 600).call(zoom.transform, d3.zoomIdentity.scale(1.8).translate(-n.x, -n.y));
    }
    return { setFilter: setFilter, setActive: setActive, zoomBy: zoomBy, reset: reset, focus: focus, destroy: function () { sim.stop(); } };
  }
  window.MindMap = { create: create };
})();
