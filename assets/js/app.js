/* DeepMind and AGI/ASI Research Hub: router, pages and interactions.
   All content is loaded from /data/*.json so a weekly refresh only edits data files. */
(function () {
  "use strict";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var D = {}; // data
  var byId = {}, themeById = {};
  var main = document.getElementById("main");
  var cleanup = [];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  var PAGES = [
    { id: "overview", label: "Overview", color: "#7dd3fc", icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' },
    { id: "themes", label: "Themes", color: "#22d3ee", icon: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>' },
    { id: "mindmap", label: "Mind Map", color: "#a78bfa", icon: '<circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="5.5" r="2"/><circle cx="19.5" cy="5.5" r="2"/><circle cx="12" cy="20" r="2"/><path d="M6 7l4 3M18 7l-4 3M12 15v3"/>' },
    { id: "library", label: "Library", color: "#ff5fd2", icon: '<path d="M4 4h5v16H4zM11 4h4v16h-4z"/><path d="M17 5l3 1-3 14-3-1"/>' },
    { id: "whatsnew", label: "What's New", color: "#34f5a5", icon: '<path d="M12 3l2.4 5.4L20 9.3l-4 4 1 5.7-5-2.8-5 2.8 1-5.7-4-4 5.6-.9z"/>' },
    { id: "films", label: "Film Shortlist", color: "#ffc233", icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5l5 2.5-5 2.5z" fill="currentColor"/>' },
    { id: "timeline", label: "Timeline", color: "#ff8a3d", icon: '<path d="M4 12h16"/><circle cx="7" cy="12" r="2"/><circle cx="13" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>' },
    { id: "coverage", label: "Coverage & Notes", color: "#ff6b6b", icon: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' }
  ];

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fd(d) { if (!d) return "Ongoing"; var p = d.split("-"); if (p.length === 1) return p[0]; if (p.length === 2) return MONTHS[+p[1] - 1] + " " + p[0]; return (+p[2]) + " " + MONTHS[+p[1] - 1] + " " + p[0]; }
  function yr(d) { return d ? +d.slice(0, 4) : 0; }
  function yearGroup(d) { var y = yr(d); if (!y) return "Ongoing (libraries)"; return y >= 2023 ? String(y) : "2022 and earlier"; }
  function stars(n) { return '<span class="stars" aria-label="' + n + ' of 5 stars">' + "★".repeat(n) + "<i>" + "★".repeat(5 - n) + "</i></span>"; }
  function dots(n, c) { return '<span class="dots" style="color:' + c + '" aria-label="impact ' + n + ' of 5">' + "●".repeat(n) + "<i>" + "●".repeat(5 - n) + "</i></span>"; }
  function qs(o) { var p = []; Object.keys(o).forEach(function (k) { if (o[k] != null && o[k] !== "" && o[k] !== "all") p.push(encodeURIComponent(k) + "=" + encodeURIComponent(o[k])); }); return p.length ? "?" + p.join("&") : ""; }
  function libHref(o) { return "#/library" + qs(o || {}); }
  function itemHref(id) { return "#/item/" + encodeURIComponent(id); }
  function th(id) { return themeById[id]; }
  function linksHtml(it) { return it.links.map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + ' ↗</a>'; }).join(" · "); }
  function toast(msg) { var t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 1800); }
  function share(hash) {
    var url = location.href.split("#")[0] + hash;
    if (navigator.share && /Mobi/.test(navigator.userAgent)) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast("Link copied"); }, function () { toast(url); }); else toast(url);
  }
  function head(eyebrow, color, title, text) {
    return '<header class="head"><div class="eyebrow" style="--c:' + color + '">' + esc(eyebrow) + '</div><h1 class="grad">' + esc(title) + '</h1>' + (text ? '<p>' + text + '</p>' : '') + '</header>';
  }
  function card(it) {
    var t = th(it.theme);
    return '<a class="card" style="--c:' + t.color + '" href="' + itemHref(it.id) + '"><div class="ct">' + esc(it.title) + '</div>' +
      '<div class="cm"><span>' + esc(fd(it.date)) + '</span><span>' + dots(it.impact, t.color) + '</span></div><div class="cs">' + esc(it.summary) + '</div></a>';
  }
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, ""); var qi = h.indexOf("?"); var path = qi >= 0 ? h.slice(0, qi) : h; var q = {};
    if (qi >= 0) new URLSearchParams(h.slice(qi + 1)).forEach(function (v, k) { q[k] = v; });
    var parts = path.split("/").filter(Boolean).map(decodeURIComponent);
    return { page: parts[0] || "overview", arg: parts[1], q: q };
  }
  function observeReveal(root) {
    var els = root.querySelectorAll(".reveal");
    if (REDUCED || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); }); cleanup.push(function () { io.disconnect(); });
  }
  function stripSmil(root) { if (REDUCED) root.querySelectorAll("animate,animateTransform,animateMotion").forEach(function (a) { a.remove(); }); }

  /* ---------- tab bar + pager ---------- */
  function renderTabs(cur) {
    document.getElementById("tabs").innerHTML = PAGES.map(function (p, i) {
      return '<a class="tab" style="--c:' + p.color + '" href="#/' + p.id + '"' + (p.id === cur ? ' aria-current="page"' : '') + ' title="' + esc(p.label) + ' (' + (i + 1) + ')">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true">' + p.icon + '</svg><span class="num">0' + (i + 1) + '</span><span>' + esc(p.label) + '</span></a>';
    }).join("");
    var on = document.querySelector('.tab[aria-current="page"]'); if (on) on.scrollIntoView({ block: "nearest", inline: "center", behavior: REDUCED ? "auto" : "smooth" });
    var idx = PAGES.findIndex(function (p) { return p.id === cur; });
    var pager = document.getElementById("pager");
    if (idx < 0) { pager.innerHTML = '<a class="btn small" href="#/library">← Back to Library</a><span class="pos">ITEM DETAIL</span><a class="btn small" href="#/mindmap">Mind map →</a>'; return; }
    var prev = PAGES[idx - 1], next = PAGES[idx + 1];
    pager.innerHTML = '<a class="btn small" ' + (prev ? 'href="#/' + prev.id + '"' : 'aria-disabled="true"') + '>← ' + (prev ? esc(prev.label) : "Previous") + '</a>' +
      '<span class="pos">PAGE ' + (idx + 1) + ' OF ' + PAGES.length + ' · ' + esc(PAGES[idx].label.toUpperCase()) + '</span>' +
      '<a class="btn small" ' + (next ? 'href="#/' + next.id + '"' : 'aria-disabled="true"') + '>' + (next ? esc(next.label) : "Next") + ' →</a>';
  }

  /* ---------- pages ---------- */
  function pageOverview(q) {
    var I = D.ideas, items = D.items;
    var stat = [
      [items.length, "Items in the library", "#22d3ee", "#/library"],
      [items.filter(function (i) { return yr(i.date) >= 2025; }).length, "From 2025 to 2026", "#a78bfa", libHref({ sort: "new" })],
      [D.themes.length, "Themes", "#ff5fd2", "#/themes"],
      [items.filter(function (i) { return i.impact === 5; }).length, "Impact-5 items", "#34f5a5", libHref({ sort: "imp" })],
      [items.filter(function (i) { return i.kidStars === 5; }).length, "Five-star kid explainers", "#ffc233", libHref({ sort: "kid", view: "Film and game pitch" })]
    ];
    var h = '<section class="hero"><canvas id="hero-canvas" aria-hidden="true"></canvas><div>' +
      '<div class="eyebrow"><span class="live-dot"></span>' + esc(I.hero.eyebrow) + '</div>' +
      '<h1 class="grad">' + esc(I.hero.title) + '</h1><p class="lede">' + esc(I.hero.lede) + '</p>' +
      '<div class="ctas"><a class="btn primary" href="#/overview?idea=01" data-tour>Start the tour ↓</a><a class="btn" style="--c:#a78bfa" href="#/mindmap">See the mind map</a><a class="btn" style="--c:#ff5fd2" href="#/library">Browse ' + items.length + ' items</a></div>' +
      '<div class="updated">LAST UPDATED: ' + esc(D.meta.lastUpdated).toUpperCase() + ' · A RESEARCH HUB BUILT FOR THE NEXT GEN</div></div>' +
      '<div class="defs">' + I.hero.definitions.map(function (d, i) {
        return '<div class="def"><div class="eyebrow" style="--c:' + (i ? "#ff5fd2" : "#7dd3fc") + '">' + esc(d.label) + '</div><div class="q">“<span class="tw" data-text="' + esc(d.quote) + '">' + esc(d.quote) + '</span>”</div><div class="s"><a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.source) + ' ↗</a></div></div>';
      }).join("") + '</div></section>';
    h += '<div class="band band-c"><div class="stats">' + stat.map(function (s) { return '<a class="stat reveal" style="--c:' + s[2] + '" href="' + s[3] + '"><div class="v" data-n="' + s[0] + '">' + s[0] + '</div><div class="l">' + esc(s[1]) + '</div></a>'; }).join("") + '</div>';
    h += '<div class="section-title" id="ki-start"><div class="eyebrow">Ten ideas to start with</div><h2 class="grad">The field in ten pictures</h2><div class="bar"></div></div>';
    h += '<nav class="idea-index" aria-label="Jump to an idea">' + I.panels.map(function (p) { return '<a style="--c:' + p.color + '" href="#/overview?idea=' + p.n + '"><b>' + p.n + '</b>' + esc(p.title) + '</a>'; }).join("") + '</nav></div>';
    var BANDS = ["band-a", "band-b", "band-c"];
    I.panels.forEach(function (p, i) {
      if (i % 4 === 0) h += '<div class="band ' + BANDS[(i / 4) % 3] + '">';
      h += '<section class="ki reveal" id="idea-' + p.n + '" style="--c:' + p.color + '"><div class="ki-grid' + (i % 2 ? " rev" : "") + '"><div class="ki-vis">' + Visuals.render(p.visual) + '</div><div>' +
        '<div class="eyebrow"><span class="num">' + p.n + '</span>' + esc(p.eyebrow) + '</div><h2>' + esc(p.title) + '</h2><div class="body">' + esc(p.body) + '</div>' +
        '<div class="row">' + p.tags.map(function (t) { var tt = th(t[1]); return '<a class="tag" style="--c:' + tt.color + '" href="' + libHref({ theme: t[1] }) + '" title="Open ' + esc(tt.name) + ' in the Library">' + esc(t[0]) + '</a>'; }).join("") + '</div>' +
        '<div class="row">' + p.sources.map(function (l) { return '<a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' ↗</a>'; }).join("") + '</div>' +
        '<div class="row"><a class="btn small" style="--c:' + p.color + '" href="' + itemHref(p.itemId) + '">OPEN THE ITEM →</a><a class="btn small" style="--c:' + p.color + '" href="#/mindmap?focus=' + encodeURIComponent(p.itemId) + '">ON THE MIND MAP</a><button class="share" data-share="#/overview?idea=' + p.n + '">copy link</button></div>' +
        '</div></div></section>';
      if (i % 4 === 3 || i === I.panels.length - 1) h += '</div>';
    });
    h += '<div class="keep reveal band-b"><div class="eyebrow">Keep going</div><h2>Every idea above connects to more</h2><p style="color:var(--dim)">See how the papers relate to the question of human and AI co-evolution, or browse all ' + items.length + ' items.</p>' +
      '<div class="ctas"><a class="btn" style="--c:#a78bfa" href="#/mindmap">Open the mind map</a><a class="btn" style="--c:#ff5fd2" href="#/library">Browse the library</a><a class="btn" style="--c:#34f5a5" href="#/whatsnew">What\'s new</a></div></div>';
    main.innerHTML = '<div class="page">' + h + '</div>';
    stripSmil(main);
    var canvas = document.getElementById("hero-canvas"); cleanup.push(Visuals.hero(canvas, REDUCED));
    // typewriter on definitions
    if (!REDUCED) main.querySelectorAll(".tw").forEach(function (el, k) {
      var full = el.getAttribute("data-text"), i = 0; el.textContent = ""; el.classList.add("typed");
      var iv = setInterval(function () { i += 2; el.textContent = full.slice(0, i); if (i >= full.length) { clearInterval(iv); el.classList.remove("typed"); } }, 28 + k * 6);
      cleanup.push(function () { clearInterval(iv); });
    });
    // count-up stats
    if (!REDUCED) main.querySelectorAll(".stat .v").forEach(function (el) {
      var n = +el.getAttribute("data-n"), t0 = performance.now();
      (function step(now) { var f = Math.min(1, (now - t0) / 1100); el.textContent = Math.round(n * (1 - Math.pow(1 - f, 3))); if (f < 1) requestAnimationFrame(step); })(t0);
    });
    observeReveal(main);
    if (q.idea) { var tgt = document.getElementById("idea-" + q.idea); if (tgt) setTimeout(function () { tgt.classList.add("in"); tgt.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); }, 60); }
  }

  function pageThemes(q) {
    var open = (q.open || "").split(",").filter(Boolean);
    var h = head("01 / Themes", "#22d3ee", "Six themes, one big question", "Every item sits under one theme. Click a theme to expand its items, click a sub-theme to open the Library filtered to it, and click an item card to see its details.");
    h += '<div class="theme-grid">' + D.themes.map(function (t) {
      var mem = D.items.filter(function (i) { return i.theme === t.id; });
      var avg = mem.reduce(function (s, i) { return s + i.impact; }, 0) / mem.length, isOpen = open.indexOf(t.id) >= 0;
      var s = '<section class="theme reveal" style="--c:' + t.color + '" id="theme-' + t.id + '"><button class="theme-head" data-toggle="' + t.id + '" aria-expanded="' + isOpen + '"><span class="code">' + esc(t.code) + '</span><span><span class="t">' + esc(t.name) + '</span><br><span class="m">' + mem.length + ' items / avg impact ' + avg.toFixed(1) + '</span></span><span class="tog">' + (isOpen ? "Hide ▲" : "Show items ▼") + '</span></button>' +
        '<p>' + esc(t.description) + '</p><div class="chips">' + t.subThemes.map(function (st) { var n = mem.filter(function (i) { return i.subTheme === st.name; }).length; return '<a class="chip" style="--c:' + t.color + '" href="' + libHref({ theme: t.id, sub: st.name }) + '">' + esc(st.name) + '<span class="ct">' + n + '</span> →</a>'; }).join("") +
        '<a class="chip" style="--c:' + t.color + '" aria-pressed="true" href="' + libHref({ theme: t.id }) + '">Open in Library →</a></div>';
      if (isOpen) s += t.subThemes.map(function (st) {
        var its = st.items.map(function (id) { return byId[id]; }).filter(Boolean);
        mem.forEach(function (i) { if (i.subTheme === st.name && its.indexOf(i) < 0) its.push(i); });
        if (!its.length) return "";
        return '<div class="sub-block"><h3><a style="color:' + t.color + '" href="' + libHref({ theme: t.id, sub: st.name }) + '">' + esc(st.name) + ' (' + its.length + ') →</a></h3><div class="cards">' + its.map(card).join("") + '</div></div>';
      }).join("");
      return s + '</section>';
    }).join("") + '</div>';
    main.innerHTML = '<div class="page">' + h + '</div>';
    main.querySelectorAll("[data-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-toggle"), i = open.indexOf(id); if (i >= 0) open.splice(i, 1); else open.push(id);
        history.replaceState(null, "", "#/themes" + qs({ open: open.join(",") })); pageThemes({ open: open.join(",") }); var el = document.getElementById("theme-" + id); if (el) el.scrollIntoView({ block: "nearest" });
      });
    });
    observeReveal(main);
    main.querySelectorAll(".reveal").forEach(function (e) { e.classList.add("in"); });
  }

  var mm = null;
  function pageMindmap(q) {
    var initial = q.focus && byId[q.focus] ? q.focus : "habermas";
    var theme = q.theme || "all";
    var h = head("02 / Mind map", "#a78bfa", "How humans and AI co-evolve best", "Distance from the centre is each item's bearing on that question. Nodes settle into their rings with a little physics: drag them, scroll or pinch to zoom, hover or click a node to read the reason. Theme chips and the search box dim what they leave out.");
    h += '<div class="mm-wrap"><div><div class="mm-stage' + (window.innerWidth < 660 ? " mm-compact" : "") + '" id="mm-stage"><div class="mm-tools"><button data-z="1.3" aria-label="Zoom in">+</button><button data-z="0.77" aria-label="Zoom out">−</button><button data-z="0" aria-label="Reset view">⟲</button></div></div>' +
      '<div class="controls" style="margin-top:14px"><input class="search" id="mm-q" type="search" placeholder="Highlight: Minecraft, safety, jobs, weather…" aria-label="Highlight items on the mind map" value="' + esc(q.q || "") + '"><div class="chips" id="mm-chips"></div></div></div>' +
      '<aside class="mm-side"><div class="panel" id="mm-active" aria-live="polite"></div><div class="panel"><div class="eyebrow">How to read it</div><p style="color:var(--dim);font-size:14px;margin:8px 0 0">' + esc(D.meta.mindMap.howToRead) + '</p></div>' +
      '<div class="panel"><div class="eyebrow" style="--c:#34f5a5">Closest to the centre (impact 5)</div><div class="closest" style="margin-top:10px">' +
      D.items.filter(function (i) { return i.impact === 5; }).map(function (i) { return '<button class="chip" style="--c:' + th(i.theme).color + '" data-focus="' + i.id + '">' + esc(i.short) + '</button>'; }).join("") + '</div></div></aside></div>';
    main.innerHTML = '<div class="page">' + h + '</div>';
    var stage = document.getElementById("mm-stage"), qEl = document.getElementById("mm-q"), pinned = initial;
    function showActive(id) {
      var it = byId[id], t = th(it.theme);
      document.getElementById("mm-active").innerHTML = '<div class="eyebrow" style="--c:' + t.color + '">' + esc(t.name) + ' / ' + esc(it.subTheme) + '</div><h3>' + esc(it.title) + '</h3>' +
        '<div>' + dots(it.impact, t.color) + ' <span style="font-size:13px;color:var(--dim)">Co-evolution impact ' + it.impact + ' of 5</span></div>' +
        '<p style="font-size:14.5px">' + esc(it.impactReason) + '</p><p class="note">' + esc(D.meta.mindMap.judgementNote) + '</p><p style="color:var(--dim);font-size:14px">' + esc(it.summary) + '</p>' +
        '<div style="font-size:13.5px">' + linksHtml(it) + '</div><div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn small" style="--c:' + t.color + '" href="' + itemHref(it.id) + '">FULL DETAILS →</a><button class="btn small share-btn" style="--c:' + t.color + '" data-share="#/mindmap?focus=' + it.id + '">LINK</button></div>';
    }
    function apply() {
      var needle = qEl.value.trim().toLowerCase();
      var ids = D.items.filter(function (it) { return (theme === "all" || it.theme === theme) && (!needle || searchText(it).indexOf(needle) >= 0); }).map(function (i) { return i.id; });
      mm.setFilter(ids);
      document.getElementById("mm-chips").innerHTML = chipHtml("All themes", theme === "all", "#7dd3fc", "all", D.items.length) + D.themes.map(function (t) { return chipHtml(t.name, theme === t.id, t.color, t.id, D.items.filter(function (i) { return i.theme === t.id; }).length); }).join("");
      history.replaceState(null, "", "#/mindmap" + qs({ theme: theme, q: qEl.value.trim(), focus: pinned !== "habermas" ? pinned : "" }));
    }
    function chipHtml(label, on, c, val, n) { return '<button class="chip" style="--c:' + c + '" aria-pressed="' + on + '" data-theme="' + val + '">' + esc(label) + '<span class="ct">' + n + '</span></button>'; }
    mm = MindMap.create({ el: stage, items: D.items, themes: D.themes, reduced: REDUCED, initial: initial,
      onHover: function (id) { showActive(id || pinned); },
      onSelect: function (id) { pinned = id; showActive(id); apply(); },
      onTheme: function (id) { theme = theme === id ? "all" : id; apply(); } });
    cleanup.push(function () { mm && mm.destroy(); mm = null; });
    stripSmil(stage);
    showActive(initial); apply();
    if (q.focus && byId[q.focus]) setTimeout(function () { mm && mm.focus(q.focus); }, REDUCED ? 0 : 900);
    qEl.addEventListener("input", apply);
    main.firstElementChild.addEventListener("click", function (e) {
      var b = e.target.closest("[data-theme]"); if (b) { var v = b.getAttribute("data-theme"); theme = (v === theme && v !== "all") ? "all" : v; apply(); }
      var f = e.target.closest("[data-focus]"); if (f) { pinned = f.getAttribute("data-focus"); showActive(pinned); mm.focus(pinned); apply(); }
      var z = e.target.closest("[data-z]"); if (z) { var k = +z.getAttribute("data-z"); if (k) mm.zoomBy(k); else mm.reset(); }
    });
  }

  function searchText(it) { var t = th(it.theme); return (it.title + " " + it.summary + " " + it.whyItMatters + " " + it.filmHook + " " + it.gameIdea + " " + it.category + " " + it.subTheme + " " + t.name + " " + it.impactReason).toLowerCase(); }

  function pageLibrary(q) {
    var st = { q: q.q || "", theme: q.theme || "all", sub: q.sub || "all", cat: q.cat || "all", year: q.year || "all", sort: q.sort || "kid", view: q.view || "Overview" };
    var h = head("03 / Library", "#ff5fd2", "Explore all " + D.items.length + " items", "Search, filter by theme, sub-theme, category or year, sort, and switch the columns. Every filter lives in the address bar, so any view is a shareable link. Click a row for full details. Press <kbd>/</kbd> to jump to search.");
    h += '<div class="controls"><input class="search" id="lib-q" type="search" placeholder="Search: Minecraft, safety, jobs, weather, cooperation, world model" aria-label="Search the library" value="' + esc(st.q) + '">' +
      '<div class="chips" id="lib-themes"></div><div class="chips" id="lib-subs"></div><div class="selects">' +
      sel("cat", "Category", [["all", "All categories"]].concat(D.meta.categories.map(function (c) { return [c, c]; }))) +
      sel("year", "Year", [["all", "All years"]].concat(D.meta.yearGroups.map(function (c) { return [c, c]; }))) +
      sel("sort", "Sort by", D.meta.sorts) + '</div><div class="chips" id="lib-views"></div></div>' +
      '<div class="count"><span id="lib-count"></span><button class="share" id="lib-share" style="background:none;border:0;color:var(--sky);cursor:pointer;font-family:var(--mono)">COPY LINK TO THIS VIEW</button></div><div id="lib-results"></div>';
    main.innerHTML = '<div class="page">' + h + '</div>';
    function sel(k, label, opts) { return '<label>' + label + '<select data-k="' + k + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (st[k] === o[0] ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select></label>'; }
    function chip(label, on, c, attr, n) { return '<button class="chip" style="--c:' + c + '" aria-pressed="' + on + '" ' + attr + '>' + esc(label) + (n != null ? '<span class="ct">' + n + '</span>' : '') + '</button>'; }
    function filtered() {
      var needle = st.q.trim().toLowerCase();
      var out = D.items.filter(function (it) {
        if (st.theme !== "all" && it.theme !== st.theme) return false;
        if (st.sub !== "all" && it.subTheme !== st.sub) return false;
        if (st.cat !== "all" && it.category !== st.cat) return false;
        if (st.year !== "all" && yearGroup(it.date) !== st.year) return false;
        return !needle || searchText(it).indexOf(needle) >= 0;
      });
      var cmpNew = function (a, b) { return (b.date || "0000").localeCompare(a.date || "0000"); };
      out.sort(function (a, b) {
        if (st.sort === "kid") return b.kidStars - a.kidStars || cmpNew(a, b);
        if (st.sort === "imp") return b.impact - a.impact || cmpNew(a, b);
        if (st.sort === "new") return cmpNew(a, b);
        if (st.sort === "old") return (a.date || "9999").localeCompare(b.date || "9999");
        return a.title.localeCompare(b.title);
      });
      return out;
    }
    function table(rows, v) {
      var cols = ["Item", "Date", "Category", "Impact", "Kid", "What it is", "Sources"];
      if (v === "Film and game pitch") cols = ["Item", "Kid", "Film hook", "Interactive game idea"];
      if (v === "AGI lens") cols = ["Item", "Impact", "Why it matters for AGI", "Co-evolution reason (editorial)"];
      return '<div class="tbl-wrap"><table><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join("") + '</tr></thead><tbody>' + rows.map(function (it) {
        var t = th(it.theme), tc = '<td><a class="it" href="' + itemHref(it.id) + '">' + esc(it.title) + '</a><div class="sub" style="--c:' + t.color + '">' + esc(t.name) + ' / ' + esc(it.subTheme) + '</div></td>';
        var r = '<tr class="rowlink" data-href="' + itemHref(it.id) + '">' + tc;
        if (v === "Film and game pitch") r += '<td style="white-space:nowrap">' + stars(it.kidStars) + '</td><td>' + esc(it.filmHook) + '</td><td>' + esc(it.gameIdea) + '</td>';
        else if (v === "AGI lens") r += '<td style="white-space:nowrap">' + dots(it.impact, t.color) + '</td><td>' + esc(it.whyItMatters) + '</td><td>' + esc(it.impactReason) + '</td>';
        else r += '<td style="white-space:nowrap">' + esc(fd(it.date)) + '</td><td>' + esc(it.category) + '</td><td style="white-space:nowrap">' + dots(it.impact, t.color) + '</td><td style="white-space:nowrap">' + stars(it.kidStars) + '</td><td>' + esc(it.summary) + '</td><td>' + linksHtml(it) + '</td>';
        return r + '</tr>';
      }).join("") + '</tbody></table></div>';
    }
    function draw(push) {
      document.getElementById("lib-themes").innerHTML = chip("All themes", st.theme === "all", "#7dd3fc", 'data-th="all"', D.items.length) + D.themes.map(function (t) { return chip(t.name, st.theme === t.id, t.color, 'data-th="' + t.id + '"', D.items.filter(function (i) { return i.theme === t.id; }).length); }).join("");
      document.getElementById("lib-subs").innerHTML = '<span class="eyebrow" style="align-self:center;margin-right:4px">Sub-theme</span>' + chip("All sub-themes", st.sub === "all", "#5eead4", 'data-sub="all"') +
        D.themes.filter(function (t) { return st.theme === "all" || st.theme === t.id; }).map(function (t) { return t.subThemes.map(function (s) { return chip(s.name, st.sub === s.name, t.color, 'data-sub="' + esc(s.name) + '" data-subth="' + t.id + '"', D.items.filter(function (i) { return i.subTheme === s.name; }).length); }).join(""); }).join("");
      document.getElementById("lib-views").innerHTML = D.meta.views.map(function (v) { return chip(v, st.view === v, "#a78bfa", 'data-view="' + esc(v) + '"'); }).join("");
      main.querySelectorAll("select[data-k]").forEach(function (s) { s.value = st[s.getAttribute("data-k")]; });
      var rows = filtered();
      document.getElementById("lib-count").textContent = rows.length + " OF " + D.items.length + " ITEMS SHOWN";
      var res = document.getElementById("lib-results");
      if (!rows.length) res.innerHTML = '<div class="panel">No items match these filters. <a href="#/library">Clear all filters</a>.</div>';
      else if (st.view === "Grouped by theme") res.innerHTML = D.themes.map(function (t) { var r = rows.filter(function (i) { return i.theme === t.id; }); if (!r.length) return ""; return '<div class="group-h" style="--c:' + t.color + '"><span class="sw"></span>' + esc(t.name) + ' <span class="eyebrow" style="--c:var(--dim)">' + r.length + ' items</span></div><p style="color:var(--dim);margin:0 0 10px">' + esc(t.description) + '</p>' + table(r, "Overview"); }).join("");
      else res.innerHTML = table(rows, st.view);
      var hash = libHref({ q: st.q.trim(), theme: st.theme, sub: st.sub, cat: st.cat, year: st.year, sort: st.sort === "kid" ? "" : st.sort, view: st.view === "Overview" ? "" : st.view });
      if (push !== false) history.replaceState(null, "", hash);
    }
    draw(false);
    var qEl = document.getElementById("lib-q");
    qEl.addEventListener("input", function () { st.q = qEl.value; draw(); });
    if (q.focus === "search") qEl.focus();
    main.firstElementChild.addEventListener("change", function (e) { var s = e.target.closest("select[data-k]"); if (s) { st[s.getAttribute("data-k")] = s.value; draw(); } });
    main.firstElementChild.addEventListener("click", function (e) {
      var b;
      if ((b = e.target.closest("[data-th]"))) { st.theme = b.getAttribute("data-th"); st.sub = "all"; draw(); return; }
      if ((b = e.target.closest("[data-sub]"))) { var v = b.getAttribute("data-sub"); if (v === "all" || st.sub === v) st.sub = "all"; else { st.sub = v; st.theme = b.getAttribute("data-subth"); } draw(); return; }
      if ((b = e.target.closest("[data-view]"))) { st.view = b.getAttribute("data-view"); draw(); return; }
      if (e.target.id === "lib-share") { share(location.hash); return; }
      var tr = e.target.closest("tr.rowlink"); if (tr && !e.target.closest("a")) location.hash = tr.getAttribute("data-href");
    });
  }

  function pageItem(id) {
    var it = byId[id];
    if (!it) { main.innerHTML = '<div class="page">' + head("Not found", "#ff6b6b", "No item called “" + id + "”", 'It may have been renamed. <a href="#/library">Search the library</a>.') + '</div>'; return; }
    var t = th(it.theme), sib = D.items.filter(function (i) { return i.subTheme === it.subTheme && i.id !== it.id; });
    var order = D.items.slice().sort(function (a, b) { return (a.date || "9999").localeCompare(b.date || "9999"); }), k = order.indexOf(it);
    var prev = order[k - 1], next = order[k + 1];
    var shortlist = D.meta.filmShortlist.findIndex(function (n) { return n.id === it.id; });
    var h = '<div class="crumbs"><a href="#/library">Library</a> / <a href="' + libHref({ theme: it.theme }) + '">' + esc(t.name) + '</a> / <a href="' + libHref({ theme: it.theme, sub: it.subTheme }) + '">' + esc(it.subTheme) + '</a></div>' +
      '<article class="item-hero" style="--c:' + t.color + '"><div class="eyebrow">' + esc(it.category) + (it.milestone ? ' · MILESTONE' : '') + (shortlist >= 0 ? ' · FILM SHORTLIST #' + (shortlist + 1) : '') + '</div><h1>' + esc(it.title) + '</h1>' +
      '<div class="item-meta"><span>' + esc(fd(it.date)) + '</span><a class="tag" style="--c:' + t.color + '" href="' + libHref({ theme: it.theme }) + '">' + esc(t.name) + '</a><a class="tag" style="--c:' + t.color + '" href="' + libHref({ theme: it.theme, sub: it.subTheme }) + '">' + esc(it.subTheme) + '</a>' +
      '<span>Kid explainer ' + stars(it.kidStars) + '</span><span>Impact ' + dots(it.impact, t.color) + '</span></div>' +
      '<div class="facets"><div class="facet wide"><h3>What it is</h3><p style="font-size:17px">' + esc(it.summary) + '</p></div>' +
      '<div class="facet"><h3>Why it matters</h3><p>' + esc(it.whyItMatters) + '</p></div>' +
      '<div class="facet"><h3>Co-evolution impact ' + it.impact + ' of 5</h3><p>' + esc(it.impactReason) + '</p><p class="note" style="margin-top:6px">' + esc(D.meta.mindMap.judgementNote) + '</p></div>' +
      '<div class="facet" style="--c:#ffc233"><h3>🎬 Film hook</h3><p>' + esc(it.filmHook) + '</p></div>' +
      '<div class="facet" style="--c:#34f5a5"><h3>🎮 Game idea</h3><p>' + esc(it.gameIdea) + '</p></div>' +
      '<div class="facet wide"><h3>Sources</h3><p>' + linksHtml(it) + '</p></div></div>' +
      '<div class="item-nav"><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn small" style="--c:' + t.color + '" href="#/mindmap?focus=' + encodeURIComponent(it.id) + '">SHOW ON MIND MAP</a><button class="btn small" style="--c:' + t.color + '" data-share="' + itemHref(it.id) + '">COPY LINK</button></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (prev ? '<a class="btn small" href="' + itemHref(prev.id) + '" title="' + esc(prev.title) + '">← Earlier</a>' : '') + (next ? '<a class="btn small" href="' + itemHref(next.id) + '" title="' + esc(next.title) + '">Later →</a>' : '') + '</div></div></article>';
    if (sib.length) h += '<h2 style="margin:28px 0 12px">More in ' + esc(it.subTheme) + '</h2><div class="cards">' + sib.map(card).join("") + '</div>';
    main.innerHTML = '<div class="page">' + h + '</div>';
    document.title = it.short + " · DeepMind Hub";
  }

  function pageWhatsNew(q) {
    var theme = q.theme || "all";
    var items = D.items.filter(function (i) { return i.date >= D.meta.newCutoff; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    var cut = D.meta.newCutoff.split("-");
    var h = head("04 / What's new", "#34f5a5", "Since " + (+cut[2]) + " " + MONTHS[+cut[1] - 1] + " " + cut[0], "The newest items, newest first. Filter by theme with the chips, click a theme or sub-theme tag to open the Library filtered to it, and click a title for full details.");
    h += '<div class="chips" style="margin-bottom:16px"><a class="chip" style="--c:#7dd3fc" aria-pressed="' + (theme === "all") + '" href="#/whatsnew">All themes<span class="ct">' + items.length + '</span></a>' +
      D.themes.filter(function (t) { return items.some(function (i) { return i.theme === t.id; }); }).map(function (t) { return '<a class="chip" style="--c:' + t.color + '" aria-pressed="' + (theme === t.id) + '" href="#/whatsnew' + (theme === t.id ? "" : "?theme=" + t.id) + '">' + esc(t.name) + '<span class="ct">' + items.filter(function (i) { return i.theme === t.id; }).length + '</span></a>'; }).join("") + '</div>';
    h += '<div class="feed">' + items.filter(function (i) { return theme === "all" || i.theme === theme; }).map(function (it) {
      var t = th(it.theme);
      return '<div class="feed-item reveal" style="--c:' + t.color + '"><div class="d">' + esc(fd(it.date)) + '</div><div><a class="t" href="' + itemHref(it.id) + '">' + esc(it.title) + '</a><p>' + esc(it.summary) + '</p>' +
        '<div class="chips"><a class="tag" style="--c:' + t.color + '" href="' + libHref({ theme: it.theme }) + '">' + esc(t.name) + '</a><a class="tag" style="--c:' + t.color + '" href="' + libHref({ theme: it.theme, sub: it.subTheme }) + '">' + esc(it.subTheme) + '</a></div></div></div>';
    }).join("") + '</div>';
    main.innerHTML = '<div class="page">' + h + '</div>'; observeReveal(main);
  }

  function pageFilms() {
    var h = head("05 / Next up for a film", "#ffc233", "The shortlist of five", "In the order to make them. Suggested first film: DQN, the AI that learned by playing, then Levels of AGI to answer what AGI is.");
    h += '<div class="films">' + D.meta.filmShortlist.map(function (n, i) {
      var it = byId[n.id], t = th(it.theme);
      return '<article class="film reveal" style="--c:' + (i === 0 ? "#ffc233" : t.color) + '"><div class="film-strip"></div><div class="rank">' + (i + 1) + '</div><div><div class="eyebrow">' + esc(t.name) + ' · ' + stars(it.kidStars) + '</div><h3><a href="' + itemHref(it.id) + '">' + esc(it.title) + '</a></h3><p class="reason">' + esc(n.reason) + '</p>' +
        '<div class="pitch"><div><b>FILM HOOK</b>' + esc(it.filmHook) + '</div><div><b>GAME IDEA</b>' + esc(it.gameIdea) + '</div></div></div></article>';
    }).join("") + '</div>';
    main.innerHTML = '<div class="page">' + h + '</div>'; observeReveal(main);
  }

  function pageTimeline() {
    var h = head("06 / Timeline", "#ff8a3d", "Milestones, oldest first", "Milestone items only; colour is the theme. Click any milestone for details.");
    h += '<div class="tl">' + D.meta.eras.map(function (era) {
      var rows = D.items.filter(function (i) { return i.milestone && yr(i.date) >= era.from && yr(i.date) <= era.to; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
      return '<div class="era">' + esc(era.heading.toUpperCase()) + '</div>' + rows.map(function (it) {
        var t = th(it.theme);
        return '<a class="tl-item reveal" style="--c:' + t.color + '" href="' + itemHref(it.id) + '"><span class="d">' + esc(fd(it.date)) + '</span><span class="t">' + esc(it.title) + '</span><p>' + esc(it.summary) + '</p><div class="s">' + esc(t.name) + ' / ' + esc(it.subTheme) + '</div></a>';
      }).join("");
    }).join("") + '</div>';
    main.innerHTML = '<div class="page">' + h + '</div>'; observeReveal(main);
  }

  function pageCoverage() {
    var items = D.items;
    var buckets = ["Before 2020", "2020", "2021", "2022", "2023", "2024", "2025", "2026"];
    var yearCols = buckets.map(function (b) { return { label: b, value: items.filter(function (i) { var y = yr(i.date); if (!y) return false; return b === "Before 2020" ? y < 2020 : y === +b; }).length }; });
    var kidCols = [1, 2, 3, 4, 5].map(function (k) { return { label: k + " star", value: items.filter(function (i) { return i.kidStars === k; }).length }; });
    var impCols = [1, 2, 3, 4, 5].map(function (k) { return { label: "Impact " + k, value: items.filter(function (i) { return i.impact === k; }).length }; });
    function cols(data, c) { var mx = Math.max.apply(null, data.map(function (d) { return d.value; }).concat(1)); return '<div class="cols">' + data.map(function (d) { return '<div class="col"><div class="v">' + d.value + '</div><div class="b" style="--h:' + (d.value / mx * 130) + 'px;background:linear-gradient(180deg,' + c + ',' + c + '55);box-shadow:0 0 14px ' + c + '66"></div><div class="l">' + esc(d.label) + '</div></div>'; }).join("") + '</div>'; }
    var mxT = Math.max.apply(null, D.themes.map(function (t) { return items.filter(function (i) { return i.theme === t.id; }).length; }));
    var h = head("07 / Coverage", "#ff6b6b", "What the library covers", "Counts by theme, year, kid-explainer stars and co-evolution impact. Libraries are undated and left out of the year chart. Click a theme bar to open it in the Library.");
    h += '<div class="charts"><div class="chart reveal"><h3>Items by theme</h3>' + D.themes.map(function (t) { var n = items.filter(function (i) { return i.theme === t.id; }).length; return '<a class="hbar" href="' + libHref({ theme: t.id }) + '"><span>' + esc(t.name) + '</span><span class="tr"><span class="f" style="display:block;--w:' + (n / mxT * 100) + '%;background:' + t.color + ';box-shadow:0 0 10px ' + t.color + '"></span></span><b style="font-family:var(--mono)">' + n + '</b></a>'; }).join("") + '</div>' +
      '<div class="chart reveal"><h3>Items by year</h3>' + cols(yearCols, "#22d3ee") + '</div><div class="chart reveal"><h3>Kid-explainer stars</h3>' + cols(kidCols, "#ffc233") + '</div><div class="chart reveal"><h3>Co-evolution impact</h3>' + cols(impCols, "#ff5fd2") + '</div></div>';
    h += '<div class="head" style="margin-top:36px"><div class="eyebrow" style="--c:#ff6b6b">Notes</div><h2 style="margin:6px 0">How this hub works and stays current</h2></div>';
    h += '<div class="notes"><div class="panel reveal"><div class="eyebrow">The pipeline</div><div class="steps" style="margin-top:12px">' + D.meta.pipeline.map(function (s, i) { return '<div class="step"><span class="n">' + (i + 1) + '</span><div><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div></div>'; }).join("") + '</div></div>' +
      '<div class="panel reveal"><div class="eyebrow" style="--c:#ff5fd2">Caveats</div>' + D.meta.caveats.map(function (c) { return '<div class="caveat"><span>◆</span><span>' + esc(c) + '</span></div>'; }).join("") +
      '<div class="caveat"><span>◆</span><span>This is an unofficial site and is not affiliated with Google DeepMind. Some overview visuals are illustrations, and each one is labelled where that applies.</span></div></div></div>';
    main.innerHTML = '<div class="page">' + h + '</div>'; observeReveal(main);
  }

  /* ---------- router ---------- */
  var lastPage = null;
  function route() {
    var r = parseHash();
    var pageId = r.page === "item" ? "item" : (PAGES.some(function (p) { return p.id === r.page; }) ? r.page : (r.page === "nextup" ? "films" : "overview"));
    var samePage = lastPage === pageId && pageId !== "item";
    // overview idea anchors: just scroll, don't re-render
    if (samePage && pageId === "overview" && r.q.idea) { var tgt = document.getElementById("idea-" + r.q.idea); if (tgt) { tgt.classList.add("in"); tgt.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); return; } }
    var render = function () {
      cleanup.forEach(function (f) { try { f && f(); } catch (e) {} }); cleanup = [];
      document.title = "DeepMind and AGI/ASI Research Hub";
      renderTabs(pageId);
      document.body.setAttribute("data-page", pageId);
      ({ overview: pageOverview, themes: pageThemes, mindmap: pageMindmap, library: pageLibrary, whatsnew: pageWhatsNew, films: pageFilms, timeline: pageTimeline, coverage: pageCoverage })[pageId] ?
        ({ overview: pageOverview, themes: pageThemes, mindmap: pageMindmap, library: pageLibrary, whatsnew: pageWhatsNew, films: pageFilms, timeline: pageTimeline, coverage: pageCoverage })[pageId](r.q) : pageItem(r.arg);
      if (!(pageId === "overview" && r.q.idea)) window.scrollTo({ top: 0, behavior: "auto" });
      main.querySelectorAll("[data-share]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); share(b.getAttribute("data-share")); }); });
      if (!samePage) main.focus({ preventScroll: true });
    };
    lastPage = pageId;
    if (!samePage && !REDUCED && document.startViewTransition) document.startViewTransition(render); else render();
  }

  // mind map share buttons are re-rendered dynamically: delegate
  document.addEventListener("click", function (e) { var b = e.target.closest(".share-btn[data-share]"); if (b) { e.preventDefault(); share(b.getAttribute("data-share")); } });

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase(), typing = tag === "input" || tag === "select" || tag === "textarea" || e.target.isContentEditable;
    var dlg = document.getElementById("kbd-dialog");
    if (e.key === "Escape") { if (dlg.open) dlg.close(); else if (parseHash().page === "item") history.length > 1 ? history.back() : (location.hash = "#/library"); else if (typing) e.target.blur(); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    var idx = PAGES.findIndex(function (p) { return p.id === parseHash().page; });
    if (e.key === "ArrowRight" && idx < PAGES.length - 1) { location.hash = "#/" + PAGES[idx + 1].id; e.preventDefault(); }
    else if (e.key === "ArrowLeft" && idx > 0) { location.hash = "#/" + PAGES[idx - 1].id; e.preventDefault(); }
    else if (/^[1-8]$/.test(e.key)) location.hash = "#/" + PAGES[+e.key - 1].id;
    else if (e.key === "/") { e.preventDefault(); var s = document.getElementById("lib-q"); if (s) s.focus(); else location.hash = "#/library?focus=search"; }
    else if (e.key === "?") { dlg.showModal(); }
  });
  document.getElementById("kbd-btn").addEventListener("click", function () { document.getElementById("kbd-dialog").showModal(); });
  document.getElementById("kbd-close").addEventListener("click", function () { document.getElementById("kbd-dialog").close(); });
  window.addEventListener("scroll", function () { var h = document.documentElement; var f = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); document.getElementById("progress").style.width = (f * 100).toFixed(1) + "%"; }, { passive: true });

  /* ---------- boot ---------- */
  function load(name) { return fetch("data/" + name + ".json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(name + ".json: HTTP " + r.status); return r.json(); }); }
  Visuals.stars(document.getElementById("bg-stars"));
  Promise.all([load("items"), load("themes"), load("ideas"), load("meta")]).then(function (res) {
    D.items = res[0].items; D.themes = res[1].themes; D.ideas = res[2]; D.meta = res[3];
    D.items.forEach(function (i) { byId[i.id] = i; }); D.themes.forEach(function (t) { themeById[t.id] = t; });
    var bad = D.items.filter(function (i) { return !themeById[i.theme]; }); if (bad.length) console.warn("Items with unknown theme:", bad.map(function (b) { return b.id; }));
    document.getElementById("last-updated").textContent = "Last updated " + D.meta.lastUpdated + ".";
    window.__HUB__ = { items: D.items.length, themes: D.themes.length, ideas: D.ideas.panels.length };
    window.addEventListener("hashchange", route);
    route();
  }).catch(function (err) {
    main.innerHTML = '<div class="panel" style="margin-top:40px"><h2>Could not load the data files</h2><p>' + esc(err.message) + '</p><p class="note">If you opened index.html straight from disk, run a local server instead (see README).</p></div>';
    console.error(err);
  });
})();
