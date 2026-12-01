import { useMemo, useState } from 'react';
import { EU, IE, countryName, crossSection, value, years as yearsOf, type Indicator } from '../lib/data';
import { fmtInd } from '../lib/format';

const COLORS = {
  ie: 'var(--series-ie)',
  cmp: 'var(--series-cmp)',
  eu: 'var(--series-eu)',
  other: 'var(--series-other)',
};

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * p;
}

function ticks(min: number, max: number, count = 4): number[] {
  const span = max - min;
  const raw = span / count;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((s) => s * p).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) out.push(+t.toFixed(6));
  return out;
}

/* ------------------------------------------------------------------ */
/* Ranked / ordered horizontal bar chart: all member states + EU       */
/* ------------------------------------------------------------------ */
export function BarsChart({ ind, year, compare }: { ind: Indicator; year: number; compare: string }) {
  const [hover, setHover] = useState<{ code: string; x: number; y: number } | null>(null);
  const { present, missing } = crossSection(ind, year);
  const euV = value(ind, EU, year);

  // Rank-order only when the indicator is comparable enough to rank; otherwise alphabetical.
  const rows = useMemo(() => {
    const r = [...present];
    if (ind.rankable) r.sort((a, b) => (ind.polarity === 'higher-better' ? b.value - a.value : a.value - b.value));
    else r.sort((a, b) => countryName(a.code).localeCompare(countryName(b.code)));
    if (euV !== undefined) {
      // EU sits in its value position when sorted; at the top when alphabetical
      const euRow = { code: EU, value: euV };
      if (ind.rankable) {
        const i = r.findIndex((x) => (ind.polarity === 'higher-better' ? x.value < euV : x.value > euV));
        r.splice(i < 0 ? r.length : i, 0, euRow);
      } else r.unshift(euRow);
    }
    return r;
  }, [present, euV, ind]);

  const W = 520;
  const labelW = 112;
  const valueW = 52;
  const rowH = 17;
  const top = 6;
  const H = top + rows.length * rowH + 22;
  const minV = Math.min(0, ...rows.map((r) => r.value));
  const maxV = niceMax(Math.max(...rows.map((r) => r.value)));
  const plotW = W - labelW - valueW;
  const x = (v: number) => labelW + ((v - minV) / (maxV - minV)) * plotW;
  const tickVals = ticks(minV, maxV, 4);

  const colorFor = (code: string) => (code === IE ? COLORS.ie : code === compare ? COLORS.cmp : code === EU ? COLORS.eu : COLORS.other);
  const isKey = (code: string) => code === IE || code === EU || code === compare;

  return (
    <div className="chart" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${ind.shortName}, ${year}: bar chart of EU member states${ind.rankable ? ', ordered by value' : ', in alphabetical order'}. Ireland ${fmtInd(ind, value(ind, IE, year))}, EU average ${fmtInd(ind, euV)}.`}>
        {tickVals.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={top} y2={H - 20} stroke="var(--line)" strokeWidth={1} />
            <text x={x(t)} y={H - 6} fontSize={10} textAnchor="middle" fill="var(--muted)">
              {t}
            </text>
          </g>
        ))}
        {minV < 0 && <line x1={x(0)} x2={x(0)} y1={top} y2={H - 20} stroke="var(--line-strong)" />}
        {rows.map((r, i) => {
          const y = top + i * rowH;
          const x0 = x(Math.min(0, r.value));
          const w = Math.max(1, Math.abs(x(r.value) - x(0)));
          const key = isKey(r.code);
          return (
            <g
              key={r.code}
              onMouseEnter={() => setHover({ code: r.code, x: x(r.value), y })}
              onFocus={() => setHover({ code: r.code, x: x(r.value), y })}
              tabIndex={key ? 0 : -1}
            >
              <rect x={0} y={y} width={W} height={rowH} fill={hover?.code === r.code ? '#f3f5f4' : 'transparent'} />
              <text x={labelW - 8} y={y + rowH / 2 + 4} fontSize={11} textAnchor="end" fill={key ? 'var(--ink)' : 'var(--muted)'} fontWeight={key ? 600 : 400}>
                {r.code === EU ? 'EU average' : countryName(r.code, true)}
              </text>
              <rect x={x0} y={y + 3} width={w} height={rowH - 6} rx={2} fill={colorFor(r.code)} />
              {key && (
                <text x={x(Math.max(r.value, 0)) + 5} y={y + rowH / 2 + 4} fontSize={10.5} fill="var(--ink)" fontWeight={600}>
                  {fmtInd(ind, r.value)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {hover && (
        <div className="tooltip" style={{ left: `${(hover.x / W) * 100}%`, top: `${((hover.y + 4) / H) * 100}%` }}>
          <b>{countryName(hover.code)}</b> · {fmtInd(ind, rows.find((r) => r.code === hover.code)?.value)} <span style={{ opacity: 0.75 }}>({year})</span>
        </div>
      )}
      {missing.length > 0 && <div className="nodata">No data for {year}: {missing.map((m) => countryName(m, true)).join(', ')}.</div>}
      {!ind.rankable && <div className="nodata">Countries shown alphabetically: this indicator is not ranked because of comparability limits (see notes).</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Trend line chart: Ireland, EU average, comparison country           */
/* ------------------------------------------------------------------ */
export function TrendChart({ ind, compare }: { ind: Indicator; compare: string }) {
  const ys = yearsOf(ind);
  const [hoverYear, setHoverYear] = useState<number | null>(null);
  const series = [
    { code: compare, color: COLORS.cmp, dash: undefined as string | undefined },
    { code: EU, color: COLORS.eu, dash: '5 4' },
    { code: IE, color: COLORS.ie, dash: undefined },
  ];

  const W = 520;
  const H = 280;
  const m = { l: 36, r: 86, t: 12, b: 26 };
  const all = series.flatMap((s) => ys.map((y) => value(ind, s.code, y)).filter((v): v is number => v !== undefined));
  if (all.length === 0) return <p className="muted small">No time series available.</p>;
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pad = (hi - lo) * 0.15 || 1;
  const minY = Math.max(0, Math.floor((lo - pad) / 5) * 5);
  const maxY = Math.ceil((hi + pad) / 5) * 5;
  const x = (yr: number) => m.l + ((yr - ys[0]) / Math.max(1, ys[ys.length - 1] - ys[0])) * (W - m.l - m.r);
  const y = (v: number) => m.t + (1 - (v - minY) / (maxY - minY)) * (H - m.t - m.b);
  const yt = ticks(minY, maxY, 4);

  // direct end labels, nudged apart to avoid collisions
  const ends = series
    .map((s) => {
      const last = [...ys].reverse().find((yr) => value(ind, s.code, yr) !== undefined);
      return last === undefined ? null : { ...s, yr: last, v: value(ind, s.code, last)!, ly: y(value(ind, s.code, last)!) };
    })
    .filter(Boolean) as { code: string; color: string; yr: number; v: number; ly: number }[];
  ends.sort((a, b) => a.ly - b.ly);
  for (let i = 1; i < ends.length; i++) if (ends[i].ly - ends[i - 1].ly < 13) ends[i].ly = ends[i - 1].ly + 13;

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = ys[0];
    ys.forEach((yr) => {
      if (Math.abs(x(yr) - px) < Math.abs(x(best) - px)) best = yr;
    });
    setHoverYear(best);
  };

  return (
    <div className="chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onMouseMove={onMove}
        onMouseLeave={() => setHoverYear(null)}
        role="img"
        aria-label={`${ind.shortName} over time, ${ys[0]}–${ys[ys.length - 1]}, for Ireland, the EU average and ${countryName(compare)}.`}
      >
        {yt.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="var(--line)" />
            <text x={m.l - 6} y={y(t) + 3.5} fontSize={10} textAnchor="end" fill="var(--muted)">
              {t}
            </text>
          </g>
        ))}
        {ys.map((yr, i) =>
          ys.length <= 6 || i % 2 === (ys.length - 1) % 2 ? (
            <text key={yr} x={x(yr)} y={H - 8} fontSize={10} textAnchor="middle" fill="var(--muted)">
              {yr}
            </text>
          ) : null,
        )}
        {hoverYear !== null && <line x1={x(hoverYear)} x2={x(hoverYear)} y1={m.t} y2={H - m.b} stroke="var(--line-strong)" />}
        {series.map((s) => {
          // break the line where data are missing (never interpolate across gaps)
          const segs: string[] = [];
          let cur = '';
          ys.forEach((yr) => {
            const v = value(ind, s.code, yr);
            if (v === undefined) {
              if (cur) segs.push(cur);
              cur = '';
            } else cur += `${cur ? 'L' : 'M'}${x(yr).toFixed(1)},${y(v).toFixed(1)}`;
          });
          if (cur) segs.push(cur);
          return (
            <g key={s.code}>
              {segs.map((d, i) => (
                <path key={i} d={d} fill="none" stroke={s.color} strokeWidth={s.code === IE ? 2.6 : 2} strokeDasharray={s.dash} strokeLinejoin="round" strokeLinecap="round" />
              ))}
              {hoverYear !== null && value(ind, s.code, hoverYear) !== undefined && (
                <circle cx={x(hoverYear)} cy={y(value(ind, s.code, hoverYear)!)} r={4.5} fill={s.color} stroke="#fff" strokeWidth={2} />
              )}
            </g>
          );
        })}
        {ends.map((e) => (
          <text key={e.code} x={x(e.yr) + 8} y={e.ly + 4} fontSize={11} fontWeight={600} fill="var(--ink)">
            <tspan fill={e.color}>●</tspan> {e.code === EU ? 'EU' : countryName(e.code, true)}
          </text>
        ))}
      </svg>
      {hoverYear !== null && (
        <div className="tooltip" style={{ left: `${(x(hoverYear) / W) * 100}%`, top: '8%' }}>
          <b>{hoverYear}</b>
          {[IE, EU, compare].map((c) => (
            <div key={c}>
              {c === EU ? 'EU average' : countryName(c, true)}: <b>{fmtInd(ind, value(ind, c, hoverYear))}</b>
            </div>
          ))}
        </div>
      )}
      <div className="legend" style={{ marginTop: 6 }}>
        <span><i style={{ background: 'var(--series-ie)' }} />Ireland</span>
        <span><i className="dash" />EU average</span>
        <span><i style={{ background: 'var(--series-cmp)' }} />{countryName(compare, true)}</span>
      </div>
    </div>
  );
}
