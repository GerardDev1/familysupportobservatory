# Data sources

This file documents **where every dataset in the observatory comes from, how it was retrieved, and how to update it.** Keep it in step with `data/indicators.json` and the JSON files in `src/data/`.

Release: **v0.1.0**, data retrieved and verified **1 December 2026**.

---

## 1. Cross-country statistics (Eurostat)

All retrieved from the Eurostat dissemination API (JSON-stat), with explicit filters so each response held one series per country. Values were stored unchanged (no rounding) in `data/raw/eurostat/*.csv`. A sample was re-checked with separate single-country queries on 1 Dec 2026 (IE lone-parent AROPE 2025, IE/NL childcare 2025, IE family spending 2025, FI child poverty 2025, EU mothers' employment 2025): all matched. Ireland's 2025 child at-risk-of-poverty rate (16.9%) also matches CSO SILC 2025 exactly.

| Indicator id | Eurostat dataset | Filters | Years | Source updated | Raw file |
|---|---|---|---|---|---|
| `child_arope` | [ilc_peps01n](https://ec.europa.eu/eurostat/databrowser/view/ilc_peps01n/default/table?lang=en) | age=Y_LT18, sex=T, unit=PC | 2015–2025 | 2026-10-05 | `child_arope.csv` |
| `child_arop` | [ilc_li02](https://ec.europa.eu/eurostat/databrowser/view/ilc_li02/default/table?lang=en) | age=Y_LT18, sex=T, statinfo=MED_EI, rskpovth=B_60, unit=PC | 2021–2025 | 2026-10-20 | `child_arop.csv` |
| `child_arop_before` | [ilc_li10](https://ec.europa.eu/eurostat/databrowser/view/ilc_li10/default/table?lang=en) | same as above | 2021–2025 | 2026-10-20 | `arop_before_transfers.csv` |
| `lone_parent_arope` | [ilc_peps03n](https://ec.europa.eu/eurostat/databrowser/view/ilc_peps03n/default/table?lang=en) | hhcomp=A1_DCH, quant_inc=TOTAL, unit=PC | 2021–2025 | 2026-10-20 | `lone_parent_arope.csv` |
| `family_exp_gdp` | [spr_exp_func](https://ec.europa.eu/eurostat/databrowser/view/spr_exp_func/default/table?lang=en) | spfunc=FAM, unit=PC_GDP | 2016–2025 | 2026-10-26 | `family_exp_gdp.csv` |
| `childcare_u3` | [tepsr_sp210](https://ec.europa.eu/eurostat/databrowser/view/tepsr_sp210/default/table?lang=en) | (single series) | 2016–2025 | 2026-10-20 | `childcare_u3.csv` |
| `mothers_emp_u6` | [lfst_hheredch](https://ec.europa.eu/eurostat/databrowser/view/lfst_hheredch/default/table?lang=en) | sex=F, age=Y25-49, n_child=TOTAL, agechild=Y_LT6, isced11=TOTAL, unit=RT | 2021–2025 | 2026-09-10 | `mothers_emp_u6.csv` |
| `women_nochild_emp` | lfst_hheredch | sex=F, age=Y25-49, n_child=0, agechild=NAP, isced11=TOTAL, unit=RT | 2024–2025 | 2026-09-10 | `women_nochild_emp.csv` |
| `gpg` | [sdg_05_20](https://ec.europa.eu/eurostat/databrowser/view/sdg_05_20/default/table?lang=en) | (single series) | 2019–2024 | 2026-02-26 | `gpg.csv` |

Countries: the EU-27 member states plus the `EU27_2020` aggregate (see `src/data/countries.json`).

**Excluded after failing validation:** family/children expenditure in PPS per inhabitant (`spr_exp_func`, unit=PPS_HAB). The decoded values were implausible (e.g. Portugal far above every Nordic country) and were not published. To be re-fetched with `npm run data:fetch` and validated before use.

**Status flags.** Eurostat marks some values as provisional (p), estimated (e), break in series (b) or definition differs (d). This release summarises the flags in each indicator's `comparability` note rather than storing them per value. A future improvement is to store flags in the CSV (e.g. a parallel `*_flags.csv`).

## 2. Irish national statistics (CSO) — `src/data/ireland-national.json`

| Figure | Value | Source |
|---|---|---|
| Child consistent poverty, 2025 (2024) | 7.8% (8.5%) | [CSO SILC 2025 – Key findings](https://www.cso.ie/en/releasesandpublications/ep/p-silc/surveyonincomeandlivingconditionssilc2025/keyfindings) |
| One-parent households, consistent poverty 2025 | 13.4% | [CSO SILC 2025 – Poverty](https://www.cso.ie/en/releasesandpublications/ep/p-silc/surveyonincomeandlivingconditionssilc2025/poverty) |
| — 2024 comparison | 11% | One Family Budget 2026 addendum citing CSO SILC 2024 (secondary; replace with CSO table) |
| Child enforced deprivation, 2025 | 19.6% | CSO SILC 2025 – Poverty |
| One-parent households, enforced deprivation, 2025 | 48.7% | CSO SILC 2025 – Poverty |
| One-parent households, AROP with / without cost-of-living measures | 30.3% / 40.9% | [CSO SILC 2025 – Impact of cost-of-living measures](https://www.cso.ie/en/releasesandpublications/ep/p-silc/surveyonincomeandlivingconditionssilc2025/impactofcostoflivingmeasuresonpovertyandincome) |
| At-risk-of-poverty threshold (single adult) | €19,060/yr | CSO SILC 2025 – Poverty |
| Median household disposable income | €61,666 | [CSO SILC 2025](https://www.cso.ie/en/releasesandpublications/ep/p-silc/surveyonincomeandlivingconditionssilc2025) |

SILC 2025 was published 11 March 2026; its income reference year is 2024.

## 3. Research estimates

| Figure | Source | Notes |
|---|---|---|
| Share of child MESL needs met by core welfare supports (infant 117%, pre-school 123%, primary 94.5%, second level 72.2%) | [Vincentian MESL Research Centre, MESL 2026 report](https://budgeting.ie/pdf/mesl-2026-report/attachment/mesl-2026-2/), Executive Summary Chart A, published 18 June 2026 | Research-based; excludes housing and childcare. Labelled "research-based estimate" on the site. |

## 4. Irish policy information — `src/data/supports-ireland.json`

Each support entry carries its own `sources`, `verified` date and `status`. Main sources:

- gov.ie — [Budget 2026 (DSP)](https://www.gov.ie/en/department-of-social-protection/publications/budget-2026): Maternity/Paternity/Adoptive/Parent's Benefit €299/week; Child Support Payment €58/€78 from January 2026.
- Citizens Information Board — [Benefits and Taxes 2026 booklet](https://www.citizensinformationboard.ie/downloads/benefits_and_taxes/benefits_and_taxes_booklet_2026.pdf): OPFP and JTP €254; WFP thresholds; BSCFA €160/€285; Child Benefit; New Baby Grant €280; DCA €380/month.
- gov.ie — [Child Benefit](https://www.gov.ie/en/department-of-social-protection/services/child-benefit/): €140 per child per month.
- gov.ie — [Maximum fee caps, Core Funding Year 5](https://www.gov.ie/en/department-of-children-disability-and-equality/press-releases/minister-foley-announces-details-of-maximum-fee-caps-alongside-over-480-million-for-core-funding-year-5/): €280 cap; €183.70 after universal NCS subsidy (2026/27).
- Oireachtas PQ [30 Apr 2024](https://www.oireachtas.ie/en/debates/question/2024-04-30/118/): NCS universal subsidy €2.14/hour from Sept 2024.
- Citizens Information pages for leave durations and scheme conditions (maternity leave, parent's leave, paternity benefit, OPFP, ECCE). **Note:** several Citizens Information pages retrieved still displayed 2024 payment rates; rates were therefore taken from the 2026 sources above, and conditions from those pages are flagged where they might be dated.
- Budget 2027 (effective January 2027) — press reports only, flagged as "reported": [Irish Times 6 Oct 2026](https://www.irishtimes.com/your-money/2026/10/06/qa-how-will-social-welfare-changes-affect-you/), [Irish Examiner](https://www.irishexaminer.com/news/politics/arid-41920438.html). **Replace with DSP 2027 rate tables when published.**

Entries marked `to-verify` (Maternity and Infant Care Scheme, Parental Leave, housing supports, AIM, family support services) have no verified details and must be sourced before being filled in.

## 5. Illustrative calculations — `src/data/scenarios.json`

Computed in the browser from the 2026 rates above and the CSO threshold, using the CSO national equivalence scale (1 / 0.66 / 0.33). Not official estimates; all assumptions are listed in the file and on the page.

---

## How to update

### Eurostat indicators (recommended every October–November, after the EU-SILC release)
```bash
npm run data:fetch                 # refresh all Eurostat raw CSVs from the API
npm run data:fetch child_arope     # or just one
npm run data:build                 # rebuild src/data/generated/observations.json
git diff data/raw                  # REVIEW the changes before committing
```
Then update `sourceUpdated` and `accessed` for each refreshed indicator in `data/indicators.json`, and update the dates in this file.

### Irish payment rates (every January, after the Budget measures take effect)
Edit `src/data/supports-ireland.json`: amounts, `verified` date, `status`, and move any `upcoming` notes into the main text once in force. Update `src/data/scenarios.json` component rates to match.

### CSO SILC (each spring) and MESL (each summer)
Edit `src/data/ireland-national.json`.
