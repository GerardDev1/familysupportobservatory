import { useState, type ReactNode } from 'react';
import { EU, IE, countries, countryName, latest, latestCommonYear, rankOf, value, years, type Indicator } from '../lib/data';
import { fmtInd, longDate } from '../lib/format';
import { useCompare } from '../lib/compare';
import { BarsChart, TrendChart } from './Charts';
import type { Insight } from '../lib/insights';
import { Link } from '../lib/router';

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, [string, string, string]> = {
    verified: ['good', '✓', 'Verified'],
    'partly-verified': ['warn', '◐', 'Partly verified'],
    provisional: ['warn', '◐', 'Provisional'],
    'to-verify': ['bad', '!', 'Not yet verified'],
    illustrative: ['neutral', '≈', 'Illustrative estimate'],
    research: ['neutral', '≈', 'Research-based estimate'],
    placeholder: ['neutral', '○', 'Planned'],
  };
  const [cls, icon, label] = map[status] ?? ['neutral', '·', status];
  return (
    <span className={`badge ${cls}`}>
      <span aria-hidden>{icon}</span>
      {label}
    </span>
  );
}

export function YearTag({ year }: { year: number | string | undefined }) {
  return <span className="year-tag">{year ?? 'n/a'}</span>;
}

export function CountrySelect({ label = 'Compare Ireland with' }: { label?: string }) {
  const { compare, setCompare } = useCompare();
  const featured = countries.filter((c) => c.featured);
  const rest = countries.filter((c) => !c.featured && !c.aggregate && c.code !== IE);
  return (
    <label className="control">
      {label}
      <select value={compare} onChange={(e) => setCompare(e.target.value)}>
        <optgroup label="Suggested comparisons">
          {featured.map((c) => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </optgroup>
        <optgroup label="Other EU member states">
          {rest.map((c) => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </optgroup>
      </select>
    </label>
  );
}

export function CompareBar() {
  const { compare } = useCompare();
  return (
    <div className="compare-bar">
      <CountrySelect />
      <div className="legend">
        <span><i className="bar" style={{ background: 'var(--series-ie)' }} />Ireland</span>
        <span><i className="bar" style={{ background: 'var(--series-eu)' }} />EU-27 average</span>
        <span><i className="bar" style={{ background: 'var(--series-cmp)' }} />{countryName(compare)}</span>
        <span><i className="bar" style={{ background: 'var(--series-other)' }} />Other member states</span>
      </div>
    </div>
  );
}

export function SourceNote({ ind }: { ind: Indicator }) {
  const ys = years(ind);
  return (
    <details className="source">
      <summary>
        Source, definitions and limitations <StatusBadge status={ind.status} />
      </summary>
      <dl className="meta">
        <dt>Indicator</dt>
        <dd>{ind.name}</dd>
        <dt>Unit</dt>
        <dd>{ind.unit}</dd>
        <dt>Source organisation</dt>
        <dd>{ind.source.organisation}</dd>
        <dt>Dataset</dt>
        <dd>
          {ind.source.dataset} {ind.source.code && <code>({ind.source.code})</code>}
        </dd>
        <dt>Source URL</dt>
        <dd>
          <a href={ind.source.url} target="_blank" rel="noreferrer">{ind.source.url}</a>
        </dd>
        <dt>Years held here</dt>
        <dd>{ys[0]}–{ys[ys.length - 1]}</dd>
        <dt>Source last updated</dt>
        <dd>{longDate(ind.sourceUpdated)}</dd>
        <dt>Retrieved / verified</dt>
        <dd>{longDate(ind.accessed)}</dd>
        <dt>Comparability</dt>
        <dd>{ind.comparability}</dd>
      </dl>
    </details>
  );
}

function DataTable({ ind, compare }: { ind: Indicator; compare: string }) {
  const ys = years(ind);
  const geos = [IE, EU, compare];
  return (
    <div className="table-wrap" style={{ marginTop: 14 }}>
      <table>
        <caption className="sr-only" style={{ position: 'absolute', left: -9999 }}>{ind.name}</caption>
        <thead>
          <tr>
            <th>Year</th>
            {geos.map((g) => (
              <th key={g} className="num">{g === EU ? 'EU-27' : countryName(g, true)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...ys].reverse().map((y) => (
            <tr key={y}>
              <td>{y}</td>
              {geos.map((g) => (
                <td key={g} className="num">{fmtInd(ind, value(ind, g, y))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function IndicatorPanel({ ind, children }: { ind: Indicator; children?: ReactNode }) {
  const { compare } = useCompare();
  const ys = years(ind);
  const defaultYear = latestCommonYear(ind) ?? ys[ys.length - 1];
  const [year, setYear] = useState(defaultYear);
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const rank = rankOf(ind, IE, year);
  const fig = (code: string, label: string, color: string) => {
    const v = value(ind, code, year);
    const l = latest(ind, code);
    return (
      <div className="keyfig">
        <div className="k">
          <span className="swatch" style={{ background: color }} />
          {label}
          <YearTag year={v !== undefined ? year : l?.year} />
        </div>
        <div className="v">{v !== undefined ? fmtInd(ind, v) : l ? fmtInd(ind, l.value) : 'Not available'}</div>
        {v === undefined && l && <div className="xsmall muted">No {year} value — latest shown</div>}
      </div>
    );
  };
  return (
    <article className="indicator" id={ind.id}>
      <div className="indicator-head">
        <div>
          <h3>{ind.name}</h3>
          <p className="indicator-desc">{ind.description}</p>
        </div>
        <div>
          <StatusBadge status={ind.status} />
        </div>
      </div>
      <div className="controls">
        <label className="control">
          Year
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {[...ys].reverse().map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
        <div className="seg" role="group" aria-label="View">
          <button aria-pressed={view === 'chart'} onClick={() => setView('chart')}>Charts</button>
          <button aria-pressed={view === 'table'} onClick={() => setView('table')}>Table</button>
        </div>
        {rank && (
          <span className="small muted">
            Ireland: <b style={{ color: 'var(--ink)' }}>{rank.rank} of {rank.of}</b> ({ind.polarity === 'lower-better' ? '1 = lowest' : '1 = highest'}) in {year}
          </span>
        )}
      </div>
      <div className="keyfigs">
        {fig(IE, 'Ireland', 'var(--series-ie)')}
        {fig(EU, 'EU-27 average', 'var(--series-eu)')}
        {fig(compare, countryName(compare), 'var(--series-cmp)')}
      </div>
      {view === 'chart' ? (
        <div className="chart-pair">
          <div>
            <div className="chart-title">All EU member states, {year}</div>
            <BarsChart ind={ind} year={year} compare={compare} />
          </div>
          <div>
            <div className="chart-title">Trend, {ys[0]}–{ys[ys.length - 1]}</div>
            <TrendChart ind={ind} compare={compare} />
          </div>
        </div>
      ) : (
        <DataTable ind={ind} compare={compare} />
      )}
      {children}
      <SourceNote ind={ind} />
    </article>
  );
}

export function StatCard({ ind, label, note }: { ind: Indicator; label?: string; note?: string }) {
  const y = latestCommonYear(ind)!;
  const r = rankOf(ind, IE, y);
  return (
    <div className="card stat">
      <div className="label">{label ?? ind.shortName}</div>
      <div className="figures">
        <span className="big">{fmtInd(ind, value(ind, IE, y))}</span>
        <span className="vs">
          EU <b>{fmtInd(ind, value(ind, EU, y))}</b>
        </span>
      </div>
      <div className="small muted">
        Ireland, {y}
        {r ? ` · ${r.rank} of ${r.of} (${ind.polarity === 'lower-better' ? 'lowest first' : 'highest first'})` : ''}
      </div>
      {note && <div className="small" style={{ color: 'var(--ink-2)' }}>{note}</div>}
      <div className="foot">
        {ind.source.organisation} · <a href={ind.source.url} target="_blank" rel="noreferrer">{ind.source.code}</a> · retrieved {ind.accessed}
      </div>
    </div>
  );
}

const TONE_LABEL: Record<string, string> = {
  strength: '▲ Ireland performs better',
  concern: '▼ Ireland performs worse',
  mixed: '◆ Mixed picture',
  context: '● Context',
};

export function InsightCard({ ins, compact = false }: { ins: Insight; compact?: boolean }) {
  return (
    <article className={`card insight ${ins.tone}`}>
      <div className="area">
        <span>{ins.area}</span>
        <span style={{ textTransform: 'none', letterSpacing: 0 }}>{TONE_LABEL[ins.tone]}</span>
      </div>
      <h3>{ins.headline}</h3>
      <p className="small" style={{ color: 'var(--ink-2)' }}>{ins.body}</p>
      {!compact && (
        <>
          <ul className="evidence">
            {ins.evidence.map((e, i) => (
              <li key={i}>
                <span>
                  {e.label} ({e.year}) — <a href={e.url} target="_blank" rel="noreferrer">{e.sourceName}</a>
                </span>
                <b>{e.value}</b>
              </li>
            ))}
          </ul>
          <p className="xsmall muted" style={{ marginTop: 10, marginBottom: 0 }}>
            <b>Caveat:</b> {ins.caveat}
          </p>
        </>
      )}
      <Link to={ins.link} className="more small" style={{ marginTop: 10, display: 'inline-block', fontWeight: 600 }}>
        Explore the data →
      </Link>
    </article>
  );
}

export function Placeholder({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="placeholder">
      <h3>
        {title} <StatusBadge status="placeholder" />
      </h3>
      {children}
    </div>
  );
}

export function PageHead({ crumb, title, intro, children }: { crumb: string; title: string; intro: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div className="wrap">
        <div className="crumb">
          <Link to="/">Home</Link> / {crumb}
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem, 3.4vw, 2.5rem)' }}>{title}</h1>
        <p className="intro">{intro}</p>
        {children}
      </div>
    </header>
  );
}
