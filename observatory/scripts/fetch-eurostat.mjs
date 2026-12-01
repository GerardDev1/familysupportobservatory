#!/usr/bin/env node
/**
 * Refresh raw Eurostat data from the public Eurostat dissemination API
 * (no API key needed). For every indicator in data/indicators.json that has
 * `source.api`, this downloads the JSON-stat response, decodes it, and
 * rewrites data/raw/eurostat/<rawFile> in wide CSV format.
 *
 *   npm run data:fetch            # all Eurostat indicators
 *   npm run data:fetch child_arope gpg   # selected indicators only
 *
 * Then run `npm run data:build` (or just `npm run build`) and review the git
 * diff before committing — never commit refreshed data without looking at it.
 *
 * Requires Node 18+ (global fetch). Run on your own machine or in GitHub
 * Actions; the website itself never calls the API, so an Eurostat outage
 * cannot break the live site.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const indicators = JSON.parse(readFileSync(join(root, 'data/indicators.json'), 'utf8'));
const countries = JSON.parse(readFileSync(join(root, 'src/data/countries.json'), 'utf8'));
const GEOS = countries.map((c) => c.code); // EU27_2020 + member states, in display order

const only = process.argv.slice(2);
const BASE = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/';

/** Decode a JSON-stat 2.0 response where every non-geo/time dimension has exactly one category. */
function decode(js) {
  const ids = js.id; // dimension order
  const sizes = js.size;
  for (let d = 0; d < ids.length; d++) {
    if (!['geo', 'time'].includes(ids[d]) && sizes[d] !== 1) {
      const cats = Object.keys(js.dimension[ids[d]].category.index).join(', ');
      throw new Error(`Dimension "${ids[d]}" has ${sizes[d]} categories (${cats}). Add a filter for it in indicators.json.`);
    }
  }
  const geoIdx = js.dimension.geo.category.index; // code -> position
  const timeIdx = js.dimension.time.category.index;
  const strides = sizes.map((_, d) => sizes.slice(d + 1).reduce((a, b) => a * b, 1));
  const gPos = ids.indexOf('geo');
  const tPos = ids.indexOf('time');
  const result = {};
  for (const [geo, gi] of Object.entries(geoIdx)) {
    for (const [year, ti] of Object.entries(timeIdx)) {
      const flat = gi * strides[gPos] + ti * strides[tPos];
      const v = js.value[flat] ?? js.value[String(flat)];
      if (v === undefined || v === null) continue;
      (result[geo] ??= {})[year] = v;
    }
  }
  return { result, years: Object.keys(timeIdx).sort(), updated: js.updated };
}

for (const ind of indicators) {
  const api = ind.source?.api;
  if (!api || ind.source.organisation !== 'Eurostat') continue;
  if (only.length && !only.includes(ind.id)) continue;
  const params = new URLSearchParams({ format: 'JSON', lang: 'EN' });
  for (const [k, v] of Object.entries(api.filters)) params.append(k, v);
  if (api.since) params.append('sinceTimePeriod', String(api.since));
  const url = `${BASE}${api.dataset}?${params}`;
  process.stdout.write(`↓ ${ind.id} … `);
  const res = await fetch(url);
  if (!res.ok) {
    console.log(`FAILED (HTTP ${res.status}) — ${url}`);
    continue;
  }
  const { result, years, updated } = decode(await res.json());
  const rows = ['geo,' + years.join(',')];
  for (const geo of GEOS) rows.push(geo + ',' + years.map((y) => result[geo]?.[y] ?? '').join(','));
  writeFileSync(join(root, 'data/raw/eurostat', ind.rawFile), rows.join('\n') + '\n');
  console.log(`ok (Eurostat updated ${updated}). Remember to update "sourceUpdated"/"accessed" in indicators.json.`);
}
