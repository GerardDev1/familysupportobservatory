import bundle from '../data/generated/observations.json';
import countriesJson from '../data/countries.json';

export type Polarity = 'lower-better' | 'higher-better' | 'neutral';
export type SectionId = 'expenditure' | 'supports' | 'receive' | 'costs' | 'poverty' | 'employment';

export interface SourceInfo {
  organisation: string;
  dataset: string;
  code?: string;
  url: string;
}

export interface Indicator {
  id: string;
  name: string;
  shortName: string;
  section: SectionId;
  description: string;
  unit: string;
  unitShort: string;
  decimals: number;
  polarity: Polarity;
  rankable: boolean;
  source: SourceInfo;
  sourceUpdated: string;
  accessed: string;
  status: 'verified' | 'provisional' | 'to-verify';
  comparability: string;
  /** values[geo][year] — absent key means "not available", never zero */
  values: Record<string, Record<string, number>>;
}

export interface Country {
  code: string;
  name: string;
  short: string;
  aggregate: boolean;
  featured: boolean;
}

export const EU = 'EU27_2020';
export const IE = 'IE';

export const indicators = bundle.indicators as unknown as Indicator[];
export const dataBuiltAt = bundle.builtAt as string;
export const countries = countriesJson as Country[];
export const memberStates = countries.filter((c) => !c.aggregate);

export function getIndicator(id: string): Indicator {
  const ind = indicators.find((i) => i.id === id);
  if (!ind) throw new Error(`Unknown indicator ${id}`);
  return ind;
}

export function countryName(code: string, short = false): string {
  const c = countries.find((x) => x.code === code);
  return c ? (short ? c.short : c.name) : code;
}

export function years(ind: Indicator): number[] {
  const set = new Set<number>();
  Object.values(ind.values).forEach((v) => Object.keys(v).forEach((y) => set.add(Number(y))));
  return [...set].sort((a, b) => a - b);
}

export function value(ind: Indicator, geo: string, year: number): number | undefined {
  return ind.values[geo]?.[String(year)];
}

/** Most recent year with a value for this geo. */
export function latest(ind: Indicator, geo: string): { year: number; value: number } | undefined {
  const v = ind.values[geo];
  if (!v) return undefined;
  const ys = Object.keys(v).map(Number).sort((a, b) => b - a);
  return ys.length ? { year: ys[0], value: v[String(ys[0])] } : undefined;
}

/** Most recent year for which Ireland AND the EU average both have data. */
export function latestCommonYear(ind: Indicator, geos: string[] = [IE, EU]): number | undefined {
  const ys = years(ind).reverse();
  return ys.find((y) => geos.every((g) => value(ind, g, y) !== undefined));
}

/** Member-state values for a year, sorted. Missing countries are reported separately. */
export function crossSection(ind: Indicator, year: number) {
  const present: { code: string; value: number }[] = [];
  const missing: string[] = [];
  for (const c of memberStates) {
    const v = value(ind, c.code, year);
    if (v === undefined) missing.push(c.code);
    else present.push({ code: c.code, value: v });
  }
  return { present, missing };
}

/** Rank of a country among member states (1 = best by the indicator's polarity). Only for rankable indicators. */
export function rankOf(ind: Indicator, geo: string, year: number) {
  if (!ind.rankable || ind.polarity === 'neutral') return undefined;
  const { present } = crossSection(ind, year);
  const sorted = [...present].sort((a, b) => (ind.polarity === 'lower-better' ? a.value - b.value : b.value - a.value));
  const idx = sorted.findIndex((p) => p.code === geo);
  return idx < 0 ? undefined : { rank: idx + 1, of: sorted.length };
}
