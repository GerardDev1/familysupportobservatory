/**
 * "What the data tell us" — observations GENERATED from the verified datasets.
 *
 * Every number in these sentences is read from the data at build time, so when
 * the data are refreshed the text updates with them. Thresholds for wording
 * (e.g. "close to the EU average") are explicit below. Editorial judgement is
 * limited to choosing which comparisons to show and to the caveats.
 */
import national from '../data/ireland-national.json';
import { EU, IE, getIndicator, latestCommonYear, value, rankOf, crossSection, countryName, type Indicator } from './data';
import { fmtInd, pts, fmt } from './format';

export type Tone = 'strength' | 'concern' | 'mixed' | 'context';

export interface Evidence {
  label: string;
  value: string;
  year: number | string;
  sourceName: string;
  url: string;
}

export interface Insight {
  id: string;
  tone: Tone;
  area: string;
  headline: string;
  body: string;
  evidence: Evidence[];
  caveat: string;
  link: string; // route to explore
}

/** Within ±1 point of the EU average is described as "close to". */
const CLOSE = 1.0;

function ev(ind: Indicator, geo: string, year: number): Evidence {
  return {
    label: `${ind.shortName} — ${countryName(geo, true)}`,
    value: fmtInd(ind, value(ind, geo, year)),
    year,
    sourceName: `${ind.source.organisation}, ${ind.source.code}`,
    url: ind.source.url,
  };
}

function compareWord(diff: number, lowerBetter: boolean): { word: string; tone: Tone } {
  if (Math.abs(diff) < CLOSE) return { word: 'close to', tone: 'mixed' };
  const below = diff < 0;
  if (lowerBetter) return below ? { word: 'below', tone: 'strength' } : { word: 'above', tone: 'concern' };
  return below ? { word: 'below', tone: 'concern' } : { word: 'above', tone: 'strength' };
}

function rankText(ind: Indicator, year: number): string {
  const r = rankOf(ind, IE, year);
  if (!r) return '';
  const dir = ind.polarity === 'lower-better' ? 'lowest' : 'highest';
  return ` Ireland ranks ${r.rank === 1 ? '1st' : ordinal(r.rank)} of ${r.of} member states with data (1st = ${dir}).`;
}

function ordinal(n: number): string {
  if (n === 1) return '';
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function childArope(): Insight {
  const ind = getIndicator('child_arope');
  const y = latestCommonYear(ind)!;
  const ie = value(ind, IE, y)!;
  const eu = value(ind, EU, y)!;
  const prev = value(ind, IE, y - 1);
  const first = 2015;
  const ie0 = value(ind, IE, first);
  const c = compareWord(ie - eu, true);
  const change =
    prev !== undefined
      ? ` It ${ie > prev ? 'rose' : 'fell'} by ${pts(ie - prev)} between ${y - 1} and ${y}${ie0 !== undefined ? `, but remains ${ie < ie0 ? 'lower' : 'higher'} than in ${first} (${fmtInd(ind, ie0)})` : ''}.`
      : '';
  return {
    id: 'child-arope',
    tone: c.tone,
    area: 'Child poverty and social exclusion',
    headline: `Child poverty or social exclusion in Ireland is ${c.word} the EU average`,
    body: `In ${y}, ${fmtInd(ind, ie)} of children in Ireland were at risk of poverty or social exclusion, compared with ${fmtInd(ind, eu)} across the EU.${rankText(ind, y)}${change}`,
    evidence: [ev(ind, IE, y), ev(ind, EU, y), ...(prev !== undefined ? [ev(ind, IE, y - 1)] : [])],
    caveat: 'Single-year changes in survey data can reflect sampling variation. Look at the trend rather than one year.',
    link: '/poverty',
  };
}

function transfers(): Insight {
  const before = getIndicator('child_arop_before');
  const after = getIndicator('child_arop');
  const y = latestCommonYear(before, [IE, EU])!;
  const red = (g: string) => (value(before, g, y) ?? NaN) - (value(after, g, y) ?? NaN);
  const ieRed = red(IE);
  const euRed = red(EU);
  const all = crossSection(before, y).present
    .map((p) => ({ code: p.code, r: red(p.code) }))
    .filter((p) => !Number.isNaN(p.r))
    .sort((a, b) => b.r - a.r);
  const pos = all.findIndex((p) => p.code === IE) + 1;
  return {
    id: 'transfers',
    tone: ieRed > euRed + CLOSE ? 'strength' : ieRed < euRed - CLOSE ? 'concern' : 'mixed',
    area: 'Effect of social transfers',
    headline:
      pos <= Math.ceil(all.length / 3)
        ? 'Social transfers do more to reduce child poverty in Ireland than in most EU countries'
        : pos > Math.floor((2 * all.length) / 3)
          ? 'Social transfers do less to reduce child poverty in Ireland than in most EU countries'
          : 'Social transfers reduce child poverty in Ireland by a mid-ranking amount among EU countries',
    body: `Before social transfers (excluding pensions), ${fmtInd(before, value(before, IE, y))} of Irish children would have been below the poverty line in ${y}; after transfers the rate was ${fmtInd(after, value(after, IE, y))} — a reduction of ${fmt(ieRed)} points, against ${fmt(euRed)} points for the EU as a whole. That is the ${pos === 1 ? 'largest' : `${ordinal(pos)} largest`} reduction among ${all.length} member states. Pre-transfer child poverty in Ireland is ${(value(before, IE, y) ?? 0) > (value(before, EU, y) ?? 0) ? 'higher' : 'lower'} than the EU figure, so transfers start from ${(value(before, IE, y) ?? 0) > (value(before, EU, y) ?? 0) ? 'a worse' : 'a better'} position.`,
    evidence: [ev(before, IE, y), ev(after, IE, y), ev(before, EU, y), ev(after, EU, y)],
    caveat: 'This is a static accounting comparison: it does not model how people would behave without transfers, and a large reduction can partly reflect high pre-transfer poverty.',
    link: '/poverty',
  };
}

function childArop(): Insight {
  const ind = getIndicator('child_arop');
  const y = latestCommonYear(ind)!;
  const ie = value(ind, IE, y)!;
  const eu = value(ind, EU, y)!;
  const prev = value(ind, IE, y - 1);
  const c = compareWord(ie - eu, true);
  const rising = prev !== undefined && ie - prev >= CLOSE;
  return {
    id: 'child-arop',
    tone: rising && c.tone === 'strength' ? 'mixed' : c.tone,
    area: 'Income poverty',
    headline: rising
      ? `Ireland's child poverty rate is ${c.word} the EU average, but rose in ${y}`
      : `Ireland's child poverty rate is ${c.word} the EU average`,
    body: `${fmtInd(ind, ie)} of children lived below 60% of median income in ${y} (EU: ${fmtInd(ind, eu)}).${prev !== undefined ? ` The rate was ${fmtInd(ind, prev)} in ${y - 1}.` : ''} The CSO reports that once-off cost-of-living measures held the rate down; their withdrawal is a risk for future years.`,
    evidence: [ev(ind, IE, y), ev(ind, EU, y), ...(prev !== undefined ? [ev(ind, IE, y - 1)] : [])],
    caveat: 'A relative measure: it tracks how far families fall behind the national median, not absolute living standards.',
    link: '/poverty',
  };
}

function loneParents(): Insight {
  const ind = getIndicator('lone_parent_arope');
  const y = latestCommonYear(ind)!;
  const ie = value(ind, IE, y)!;
  const eu = value(ind, EU, y)!;
  const c = compareWord(ie - eu, true);
  const cp = national.stats.find((s) => s.id === 'cso_oneparent_consistent_poverty')!;
  return {
    id: 'lone-parents',
    tone: c.tone,
    area: 'Lone-parent families',
    headline: `Lone-parent households in Ireland face a risk of poverty or exclusion ${c.word === 'above' ? 'well above' : c.word} the EU average`,
    body: `${fmtInd(ind, ie)} of people in single-adult households with children were at risk of poverty or social exclusion in ${y}, against ${fmtInd(ind, eu)} in the EU (a gap of ${pts(ie - eu)}).${rankText(ind, y)} Nationally, the CSO measured consistent poverty in one-parent households at ${cp.value}% in ${cp.year}, up from ${cp.previous!.value}% a year earlier.`,
    evidence: [
      ev(ind, IE, y),
      ev(ind, EU, y),
      { label: cp.name, value: `${cp.value}%`, year: cp.year, sourceName: 'CSO, SILC 2025', url: cp.source.url },
    ],
    caveat: 'Small samples make single-year rankings for this group volatile; several countries have series breaks.',
    link: '/poverty',
  };
}

function childcare(): Insight {
  const ind = getIndicator('childcare_u3');
  const y = latestCommonYear(ind)!;
  const ie = value(ind, IE, y)!;
  const eu = value(ind, EU, y)!;
  const c = compareWord(ie - eu, false);
  const series = [2021, 2022, 2023, 2024, 2025].filter((yy) => yy <= y).map((yy) => value(ind, IE, yy));
  const monotonic = series.every((v, i) => v !== undefined && (i === 0 || v > (series[i - 1] as number)));
  const first = monotonic ? value(ind, IE, 2021) : undefined;
  return {
    id: 'childcare',
    tone: c.tone,
    area: 'Childcare participation',
    headline: `Participation of under-3s in formal childcare is ${c.word} the EU average`,
    body: `${fmtInd(ind, ie)} of children under 3 in Ireland were in formal childcare in ${y}, compared with ${fmtInd(ind, eu)} across the EU.${rankText(ind, y)}${first !== undefined ? ` Participation has risen every year since 2021 (${fmtInd(ind, first)}), a period in which childcare subsidies were increased and fee caps introduced.` : ''}`,
    evidence: [ev(ind, IE, y), ev(ind, EU, y), ...(first !== undefined ? [ev(ind, IE, 2021)] : [])],
    caveat: 'Informal care and unregistered childminders are not counted as formal childcare, and definitions vary between countries. The link between subsidy changes and participation is described, not causally estimated.',
    link: '/employment',
  };
}

function mothers(): Insight {
  const m = getIndicator('mothers_emp_u6');
  const w = getIndicator('women_nochild_emp');
  const y = latestCommonYear(w)!;
  const ieM = value(m, IE, y)!;
  const euM = value(m, EU, y)!;
  const ieGap = value(w, IE, y)! - ieM;
  const euGap = value(w, EU, y)! - euM;
  return {
    id: 'mothers',
    tone: 'mixed',
    area: 'Mothers and employment',
    headline: `${ieM >= euM ? 'More' : 'Fewer'} mothers of young children are in work in Ireland than the EU average — and the gap with women without children is ${ieGap > euGap ? 'wider' : 'narrower'}`,
    body: `${fmtInd(m, ieM)} of women aged 25–49 whose youngest child is under 6 were employed in ${y} (EU: ${fmtInd(m, euM)}). The difference between their employment rate and that of women without children was ${fmt(ieGap)} points in Ireland and ${fmt(euGap)} points in the EU.`,
    evidence: [ev(m, IE, y), ev(m, EU, y), ev(w, IE, y), ev(w, EU, y)],
    caveat: 'The two groups differ in age and education, so the gap is descriptive, not a measured "motherhood penalty". Employment includes part-time work.',
    link: '/employment',
  };
}

function gpg(): Insight {
  const ind = getIndicator('gpg');
  const y = latestCommonYear(ind)!;
  const ie = value(ind, IE, y)!;
  const eu = value(ind, EU, y)!;
  const c = compareWord(ie - eu, true);
  return {
    id: 'gpg',
    tone: c.tone,
    area: 'Gender pay gap',
    headline: `Ireland's unadjusted gender pay gap is ${c.word} the EU average`,
    body: `Women's average gross hourly earnings were ${fmtInd(ind, ie)} lower than men's in Ireland in ${y}, against ${fmtInd(ind, eu)} across the EU.`,
    evidence: [ev(ind, IE, y), ev(ind, EU, y)],
    caveat: 'Unadjusted and provisional. Hourly pay gaps do not capture differences in hours worked, which are strongly linked to caring responsibilities.',
    link: '/employment',
  };
}

function spending(): Insight {
  const ind = getIndicator('family_exp_gdp');
  const y = latestCommonYear(ind)!;
  return {
    id: 'spending',
    tone: 'context',
    area: 'Public spending',
    headline: 'Ireland looks like a low spender on families as a share of GDP — but that measure is misleading for Ireland',
    body: `Family/children benefits were ${fmtInd(ind, value(ind, IE, y))} of GDP in Ireland in ${y}, against ${fmtInd(ind, value(ind, EU, y))} for the EU. Because Irish GDP is inflated by multinational accounting, this ratio understates Ireland's spending relative to its domestic economy. The observatory therefore does not rank Ireland on it; a GNI*-based and per-child comparison is planned.`,
    evidence: [ev(ind, IE, y), ev(ind, EU, y)],
    caveat: 'ESSPROS excludes tax reliefs for families, which matter more in some countries than others.',
    link: '/spending',
  };
}

function mesl(): Insight {
  const m = national.mesl;
  const teen = m.items.find((i) => i.label.startsWith('Second'))!;
  const prim = m.items.find((i) => i.label.startsWith('Primary'))!;
  return {
    id: 'mesl',
    tone: 'concern',
    area: 'Adequacy of child income supports',
    headline: 'Welfare supports fall short of the minimum cost of older children',
    body: `Research by the Vincentian MESL Research Centre estimates that core social welfare supports cover ${teen.value}% of the minimum essential cost of a child aged 12 or over, and ${prim.value}% for a primary-school child, in ${m.year}. Supports exceed the estimated minimum cost for infants and pre-school children (housing and childcare excluded).`,
    evidence: m.items.map((i) => ({ label: `MESL need met — ${i.label}`, value: `${i.value}%`, year: m.year, sourceName: m.source.organisation, url: m.source.url })),
    caveat: 'Research-based estimate, not an official statistic. Excludes housing and childcare costs.',
    link: '/costs',
  };
}

export function buildInsights(): Insight[] {
  return [childArope(), transfers(), childArop(), loneParents(), childcare(), mothers(), gpg(), mesl(), spending()];
}
