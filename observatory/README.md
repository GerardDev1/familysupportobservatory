# Ireland & Europe Family Support Observatory

*A comparative international study of how governments support pregnancy, motherhood, parenthood, children and families.*

A static, data-driven website comparing Ireland with the EU-27 on family support, child poverty, childcare and mothers' employment. Every figure carries its source, reference year and retrieval date. Built with **React + Vite + TypeScript**; charts are hand-built SVG (no charting dependency). It deploys to **GitHub Pages** with the included GitHub Actions workflow.

## What's in v0.1

| Page | Content |
|---|---|
| Overview | Headline figures, Ireland-vs-EU table with selectable comparison country, policy-area guide, data-selected "countries worth a closer look", methodology summary |
| Spending | ESSPROS family/children spending (% GDP), with the Irish GDP warning; planned GNI*/per-child measures |
| Supports | Searchable explorer of 20 Irish supports: amount, duration, eligibility, source, last-checked date, verification status |
| What families receive | Two illustrative welfare scenarios vs the poverty line; four working-family scenarios marked as planned |
| Costs | Childcare fee caps (official); MESL share of child costs met (research estimate) |
| Poverty | Child AROPE, child poverty rate, before/after transfers, lone-parent AROPE; CSO national measures |
| Mothers & work | Mothers' employment, childcare under 3, gender pay gap |
| What the data tell us | 9 observations **generated from the data** with evidence, sources and caveats |
| Compare / Sources | Full comparison table; methodology, definitions and dataset list |

## Quick start

Requires **Node.js 20+** (22 recommended).

```bash
npm install
npm run dev        # http://localhost:5173  (rebuilds the data bundle first)
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
```

## Deploy to GitHub Pages

1. Create a new repository on GitHub (e.g. `family-support-observatory`) and push this folder to its `main` branch:
   ```bash
   git remote add origin https://github.com/<your-user>/family-support-observatory.git
   git push -u origin main
   ```
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` runs on every push to `main`. After about a minute the site is live at `https://<your-user>.github.io/family-support-observatory/`.

No repository path needs configuring: `vite.config.ts` uses `base: './'` (relative asset paths) and pages use hash URLs (`#/poverty`), so the site works under any repository name, or on a custom domain.

## Repository structure

```
├── .github/workflows/deploy.yml   GitHub Pages build & deploy
├── data/
│   ├── indicators.json            ← central indicator registry (metadata + Eurostat API filters)
│   └── raw/eurostat/*.csv         ← raw values, one row per country, one column per year
├── scripts/
│   ├── build-data.mjs             registry + raw CSV → src/data/generated/observations.json
│   └── fetch-eurostat.mjs         refresh raw CSVs from the Eurostat API
├── src/
│   ├── data/
│   │   ├── countries.json         countries, display names, "suggested comparison" flags
│   │   ├── supports-ireland.json  policy explorer content (with sources & verification status)
│   │   ├── ireland-national.json  CSO national statistics + MESL research estimate
│   │   ├── scenarios.json         illustrative family scenarios (rates + assumptions)
│   │   └── generated/             build output — do not edit by hand
│   ├── lib/                       data access, formatting, insight generator, router, state
│   ├── components/                charts, indicator panel, tables, layout
│   └── pages/                     one file per page
├── data-sources.md                provenance of every dataset and update procedures
└── README.md
```

Data is kept separate from code: components read only from the JSON files.

## Updating data

See **`data-sources.md`** for full procedures. In short:

```bash
npm run data:fetch    # pulls fresh Eurostat data (needs internet; runs on your machine)
npm run data:build
git diff data/raw     # review before committing
```

The live site never calls external APIs, so an Eurostat outage cannot break it.

## Adding a new indicator (Eurostat)

1. Find the dataset code in the [Eurostat data browser](https://ec.europa.eu/eurostat/databrowser/) and note the dimension codes you need.
2. Add an entry to `data/indicators.json`, copying an existing one. Key fields:
   - `id`, `name`, `shortName`, `description`, `unit`, `unitShort`, `decimals`
   - `section`: one of `expenditure`, `poverty`, `employment` (sets which page lists it in the comparison table links)
   - `polarity`: `lower-better` | `higher-better` | `neutral`
   - `rankable`: `true` only if the indicator is harmonised and a ranking is meaningful
   - `rawFile`: the CSV file name
   - `source.api.filters`: one value for every dimension except `geo` and `time` (the fetch script tells you if one is missing)
   - `comparability`, `sourceUpdated`, `accessed`, `status`
3. `npm run data:fetch <id>` then `npm run data:build`.
4. Show it on a page: `<IndicatorPanel ind={getIndicator('<id>')} />`. It then also appears automatically in the comparison table and on the Sources page.
5. Optional: write an observation for it in `src/lib/insights.ts`, reading every number from the data.

For a **non-Eurostat** indicator (OECD, UNICEF…), create the CSV by hand in the same wide format (`geo,2022,2023,…`; leave cells empty for missing data, never 0), set `source.organisation` accordingly and omit `source.api`.

## Adding a country

1. Add it to `src/data/countries.json` (`code` must match the source's geo code; set `featured: true` to list it among suggested comparisons).
2. Re-run `npm run data:fetch` — the script writes a row for every country in that list. For hand-made CSVs, add a row.
3. Non-EU countries (e.g. Norway, UK) are supported by the data layer; note that "EU average" comparisons and rankings currently count member states only (`aggregate: false` entries).

## Data integrity rules (enforced in code)

- Missing values are absent keys: shown as "n/a", never zero; trend lines break at gaps rather than interpolating.
- Each figure displays its reference year; when a country lacks the selected year, its latest year is shown and labelled.
- Rankings appear only for indicators with `rankable: true` and a non-neutral polarity; other bar charts are alphabetical.
- Observations on "What the data tell us" compute their numbers from the data and use explicit wording thresholds (±1 point = "close to").
- Verified data, illustrative calculations (≈ badge), research estimates and unverified gaps (! badge) are visibly distinguished.

## Licence and attribution

Eurostat data © European Union, reused under Eurostat's copyright and reuse policy (source acknowledged). CSO and gov.ie material is reused under their open-data terms; MESL figures © Vincentian MESL Research Centre at SVP. Add your own licence for the code (MIT is a common choice).
