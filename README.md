# DeepMind and AGI/ASI Research Hub

**Live site:** https://addu864.github.io/deepmind-agi-hub/

An unofficial, kid-friendly field guide to Google DeepMind's work on AGI and ASI: 83 verified papers, essays, models and libraries, each with a kid-level summary, why it matters, a film hook, a game idea, a co-evolution impact score and its sources. It is the research base for a series of short motion-picture explainers and interactive models for school children.

> **Disclaimer.** This is a fan-made learning project. It is **not affiliated with, endorsed by, or speaking for Google DeepMind or Google.** Titles, quotes and figures come from the linked public sources. Kid-explainer stars, film hooks, game ideas and the 1–5 co-evolution impact scores (with their reasons) are **editorial judgement**, not DeepMind statements. Some overview visuals are illustrations, and each one is labelled where that applies. Always follow the source links for the original work.

## What's on the site

| Page | Route | What it does |
|---|---|---|
| Overview | `#/overview` | Animated particle hero, DeepMind's own AGI and ASI definitions, live stats, and **ten key-idea panels** (Levels of AGI, four ways to superintelligence, mosaic intelligence, the "why work?" survey, the sandbox economy, the Era of Experience, world models, AlphaFold, the Habermas Machine, the safety approach). Deep link to any idea with `#/overview?idea=03`. |
| Themes | `#/themes` | Six colour-coded themes, expandable, with clickable sub-themes. `#/themes?open=tech,eco` opens themes. |
| Mind Map | `#/mindmap` | D3 force-directed radial map. The centre is *how humans and AI co-evolve best*; each item settles onto the ring for its impact score (5 = closest). Drag, zoom, filter by theme, highlight by search. `#/mindmap?focus=dreamerv3&theme=tech`. |
| Library | `#/library` | Search, theme / sub-theme / category / year filters, sorting and four views. Every filter is in the URL, e.g. `#/library?theme=eco&sub=Economic%20policy&view=AGI%20lens`. |
| Item detail | `#/item/<id>` | Full card for one item, with related items, earlier/later navigation and a link to its place on the mind map. |
| What's New | `#/whatsnew` | Items dated on or after `meta.newCutoff`, filterable by theme. |
| Film Shortlist | `#/films` | The next five films to make, in order, with hook and game pitch. |
| Timeline | `#/timeline` | Milestone items by era. |
| Coverage & Notes | `#/coverage` | Charts by theme, year, kid stars and impact, plus the workflow and caveats. |

**Keyboard:** ← / → previous or next page · 1–8 jump to a page · `/` search · Esc close · `?` shortcuts.
The site respects *prefers-reduced-motion*, works on phones, and uses relative paths only.

## Project layout

```
index.html              app shell (sticky tab bar, footer, dialogs)
assets/css/style.css    dark neon theme, responsive and reduced-motion rules
assets/js/app.js        hash router, all pages, keyboard shortcuts, data loading
assets/js/mindmap.js    D3 force-directed radial mind map
assets/js/visuals.js    idea-panel visuals, hero particles, background stars
assets/vendor/d3.v7.min.js
data/items.json         the 83 items
data/themes.json        the 6 themes and their sub-themes
data/ideas.json         hero text and the 10 overview idea panels
data/meta.json          last-updated date, new-items cutoff, film shortlist, eras, sorts, views, caveats
```

No build step, no framework and no GitHub Actions. GitHub Pages serves the `main` branch root as it is.

## Data structure

### `data/items.json`
```json
{
  "id": "dqn",                       // unique, used in URLs: #/item/dqn
  "title": "DQN: Human-level control through deep reinforcement learning",
  "short": "DQN",                    // label on the mind map
  "date": "2015-02",                 // YYYY, YYYY-MM or YYYY-MM-DD; "" for living libraries
  "category": "Research & breakthroughs",   // one of meta.categories
  "theme": "tech",                   // a theme id from themes.json
  "subTheme": "Learning from experience",   // one of that theme's subThemes
  "milestone": true,                 // shows on the Timeline
  "kidStars": 5,                     // 1-5 kid-explainer potential (editorial)
  "impact": 2,                       // 1-5 co-evolution impact = mind-map ring (editorial)
  "impactReason": "…",
  "summary": "…", "whyItMatters": "…", "filmHook": "…", "gameIdea": "…",
  "links": [{ "label": "Nature paper", "url": "https://www.nature.com/articles/nature14236" }]
}
```

### `data/themes.json`
`{ id, name, code, color, description, subThemes: [{ name, items: [ids in display order] }] }`

### `data/ideas.json`
`hero` (eyebrow, title, lede, definitions) and `panels[]` with `n, eyebrow, title, color, itemId, body, tags [[label, themeId]], sources [[label, url]]` and a `visual` whose `type` is one of `ladder, paths, radar, bars, grid2x2, loop, world, fold, converge, risks`. Put a `caveat` on any visual that is an illustration rather than data.

### `data/meta.json`
`lastUpdated`, `newCutoff` (YYYY-MM-DD for What's New), `categories`, `yearGroups`, `sorts`, `views`, `filmShortlist [{id, reason}]`, `eras [{heading, from, to}]`, `pipeline`, `caveats`, `mindMap` text.

## How to add or update items (weekly refresh)

1. Add an object to `data/items.json` with a new unique `id`. Use only facts, numbers and links that appear in the source.
2. Add the id to the right sub-theme's `items` list in `data/themes.json`. This only sets the order; the page also picks up items by `theme` and `subTheme`.
3. Update `lastUpdated` (and `newCutoff` if you like) in `data/meta.json`.
4. Check it locally, then commit and push to `main`. Pages redeploys in a minute or two.

```bash
python3 -m http.server 8000     # then open http://localhost:8000
# or: npx serve .
```

(Opening `index.html` straight from disk will not work, because browsers block `fetch` of local JSON files.)

## Credits and sources

- Research: Google DeepMind, the DeepMind Institute and co-authors, as linked on every item. All rights in the original papers, essays, figures and model names belong to their owners.
- Visualisation: [D3.js](https://d3js.org) (ISC licence), vendored in `assets/vendor`.
- Fonts: Space Grotesk and JetBrains Mono via Google Fonts.
- Built for the Next Gen: a kids' explainer film series for all next-gen learners. Items dated 2026 were read from DeepMind, Google, DeepMind Institute, Nature and arXiv pages on 15 Dec 2026.

## Licence

- **Code** (HTML, CSS, JavaScript, and the structure of this site): [MIT License](LICENSE). Vendored D3.js keeps its own ISC licence.
- **Content:** the summaries, explanations, film hooks, game ideas and scores are the hub's own writing. The linked papers, essays, blog posts, figures, model and product names belong to their owners (Google DeepMind, publishers and co-authors) and are not covered by the MIT licence.
- This is an **unofficial** learning project. It is **not affiliated with, endorsed by, or speaking for Google DeepMind**.
