#!/usr/bin/env node
/**
 * Build step: combines indicator metadata (data/indicators.json) with the raw
 * wide-format CSV files (data/raw/eurostat/*.csv) into a single JSON bundle
 * the website imports at build time: src/data/generated/observations.json
 *
 * Raw CSV format (one row per country, one column per year):
 *   geo,2021,2022,2023
 *   EU27_2020,19.6,19.4,19.5
 *   IE,14.5,,14.7          <- empty cell = data not available (never 0)
 *
 * Run: npm run data:build   (also runs automatically before `npm run build`)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const indicators = JSON.parse(readFileSync(join(root, 'data/indicators.json'), 'utf8'));

function parseWideCsv(text, file) {
  const lines = text.trim().split(/\r?\n/);
  const header = lines[0].split(',').map((s) => s.trim());
  if (header[0] !== 'geo') throw new Error(`${file}: first column must be "geo"`);
  const years = header.slice(1);
  const values = {};
  for (const line of lines.slice(1)) {
    const cells = line.split(',').map((s) => s.trim());
    const geo = cells[0];
    values[geo] = {};
    years.forEach((y, i) => {
      const raw = cells[i + 1];
      if (raw === undefined || raw === '' || raw === ':') return; // missing ≠ zero
      const n = Number(raw);
      if (Number.isNaN(n)) throw new Error(`${file}: non-numeric value "${raw}" for ${geo} ${y}`);
      values[geo][y] = n;
    });
  }
  return values;
}

const out = [];
for (const ind of indicators) {
  for (const key of ['id', 'name', 'section', 'unit', 'rawFile', 'source', 'status']) {
    if (!ind[key]) throw new Error(`indicator ${ind.id ?? '?'} is missing "${key}"`);
  }
  const file = join(root, 'data/raw/eurostat', ind.rawFile);
  const values = parseWideCsv(readFileSync(file, 'utf8'), ind.rawFile);
  out.push({ ...ind, values });
  const n = Object.values(values).reduce((a, v) => a + Object.keys(v).length, 0);
  console.log(`✓ ${ind.id.padEnd(22)} ${String(n).padStart(4)} observations  (${ind.rawFile})`);
}

const target = join(root, 'src/data/generated/observations.json');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify({ builtAt: new Date().toISOString().slice(0, 10), indicators: out }, null, 1));
console.log(`\nWrote ${out.length} indicators → src/data/generated/observations.json`);
