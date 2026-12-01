import type { Indicator } from './data';

export function fmt(v: number | undefined, decimals = 1): string {
  if (v === undefined || Number.isNaN(v)) return 'n/a';
  return v.toLocaleString('en-IE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function fmtInd(ind: Indicator, v: number | undefined): string {
  if (v === undefined) return 'n/a';
  const n = fmt(v, ind.decimals);
  return ind.unitShort === '%' ? `${n}%` : `${n} ${ind.unitShort}`;
}

export function euro(v: number, decimals = 2): string {
  return '€' + v.toLocaleString('en-IE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** "4.2 points" style difference. */
export function pts(diff: number, decimals = 1): string {
  const a = Math.abs(diff).toLocaleString('en-IE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${a} percentage point${a === '1.0' ? '' : 's'}`;
}

export function longDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric' });
}
