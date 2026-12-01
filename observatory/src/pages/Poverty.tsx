import { EU, IE, countryName, getIndicator, latestCommonYear, value } from '../lib/data';
import { fmt, longDate } from '../lib/format';
import { useCompare } from '../lib/compare';
import { CompareBar, IndicatorPanel, PageHead, Placeholder, StatusBadge } from '../components/UI';
import national from '../data/ireland-national.json';

function TransfersDumbbell() {
  const { compare } = useCompare();
  const before = getIndicator('child_arop_before');
  const after = getIndicator('child_arop');
  const y = latestCommonYear(before, [IE, EU, compare]) ?? latestCommonYear(before)!;
  const rows = [IE, EU, compare].map((g) => ({ g, b: value(before, g, y), a: value(after, g, y) }));
  const W = 560, rowH = 46, left = 120, right = 40, H = rows.length * rowH + 34;
  const max = 45;
  const x = (v: number) => left + (v / max) * (W - left - right);
  const color = (g: string) => (g === IE ? 'var(--series-ie)' : g === EU ? 'var(--series-eu)' : 'var(--series-cmp)');
  return (
    <article className="indicator">
      <div className="indicator-head">
        <div>
          <h3>How much do social transfers reduce child poverty?</h3>
          <p className="indicator-desc">
            Child at-risk-of-poverty rate before social transfers (hollow circle) and after them (filled circle), {y}. The length of the line is the
            reduction attributable to transfers other than pensions, in percentage points.
          </p>
        </div>
        <StatusBadge status="verified" />
      </div>
      <div className="chart" style={{ maxWidth: 680 }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Child poverty before and after social transfers, ${y}`}>
          {[0, 10, 20, 30, 40].map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={6} y2={H - 22} stroke="var(--line)" />
              <text x={x(t)} y={H - 6} fontSize={10} textAnchor="middle" fill="var(--muted)">{t}%</text>
            </g>
          ))}
          {rows.map((r, i) => {
            const cy = 10 + i * rowH + rowH / 2;
            if (r.a === undefined || r.b === undefined)
              return (
                <text key={r.g} x={left} y={cy + 4} fontSize={11} fill="var(--muted)">{countryName(r.g, true)}: data not available for {y}</text>
              );
            return (
              <g key={r.g}>
                <text x={left - 10} y={cy + 4} fontSize={12} textAnchor="end" fontWeight={600} fill="var(--ink)">{r.g === EU ? 'EU average' : countryName(r.g, true)}</text>
                <line x1={x(r.a)} x2={x(r.b)} y1={cy} y2={cy} stroke={color(r.g)} strokeWidth={3} opacity={0.45} />
                <circle cx={x(r.b)} cy={cy} r={6} fill="#fff" stroke={color(r.g)} strokeWidth={2.5} />
                <circle cx={x(r.a)} cy={cy} r={6.5} fill={color(r.g)} stroke="#fff" strokeWidth={2} />
                <text x={x(r.a)} y={cy - 11} fontSize={10.5} textAnchor="middle" fill="var(--ink)">{fmt(r.a)}%</text>
                <text x={x(r.b)} y={cy - 11} fontSize={10.5} textAnchor="middle" fill="var(--muted)">{fmt(r.b)}%</text>
                <text x={(x(r.a) + x(r.b)) / 2} y={cy + 17} fontSize={10.5} textAnchor="middle" fontWeight={600} fill="var(--ink-2)">−{fmt(r.b - r.a)} pts</text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="xsmall muted" style={{ marginTop: 8 }}>
        Sources: Eurostat <a href={before.source.url} target="_blank" rel="noreferrer">ilc_li10</a> (before transfers) and{' '}
        <a href={after.source.url} target="_blank" rel="noreferrer">ilc_li02</a> (after transfers), retrieved {before.accessed}. Static comparison — see
        limitations below.
      </p>
    </article>
  );
}

export default function Poverty() {
  return (
    <>
      <PageHead
        crumb="Poverty & family wellbeing"
        title="Poverty and family wellbeing"
        intro="How many children and families live with low income or deprivation, how this compares across the EU, and how much the welfare system reduces it. EU comparisons use the harmonised EU-SILC survey; Irish national measures (such as consistent poverty) are shown separately because they use different definitions."
      />
      <section className="block">
        <div className="wrap">
          <CompareBar />
          <IndicatorPanel ind={getIndicator('child_arope')} />
          <IndicatorPanel ind={getIndicator('child_arop')} />
          <TransfersDumbbell />
          <IndicatorPanel ind={getIndicator('child_arop_before')} />
          <IndicatorPanel ind={getIndicator('lone_parent_arope')} />

          <h2 style={{ marginTop: 40 }}>Ireland: national measures (CSO)</h2>
          <p className="muted" style={{ maxWidth: '75ch' }}>{national.note}</p>
          <div className="grid g3">
            {national.stats
              .filter((s) => !['cso_arop_threshold', 'cso_median_income'].includes(s.id))
              .map((s) => (
                <div className="card stat" key={s.id}>
                  <div className="label">{s.name}</div>
                  <div className="figures">
                    <span className="big">{s.value}%</span>
                    {'previous' in s && s.previous && <span className="vs">{s.previous.year}: <b>{s.previous.value}%</b></span>}
                    {'counterfactual' in s && s.counterfactual && <span className="vs">without cost-of-living measures: <b>{s.counterfactual}%</b></span>}
                  </div>
                  <div className="small muted">Ireland, SILC {s.year}</div>
                  <p className="small" style={{ color: 'var(--ink-2)', margin: 0 }}>{s.description}</p>
                  <p className="xsmall muted" style={{ margin: 0 }}><b>Limitations:</b> {s.limitations}</p>
                  <div className="foot">
                    {s.source.organisation} · <a href={s.source.url} target="_blank" rel="noreferrer">{s.source.dataset}</a> · retrieved {longDate(s.accessed)}
                  </div>
                </div>
              ))}
          </div>

          <h2 style={{ marginTop: 40 }}>Planned indicators</h2>
          <div className="grid g2">
            <Placeholder title="Material and social deprivation of children (EU)">
              <p className="small">Eurostat's child-specific deprivation indicators and severe material and social deprivation by age (dataset codes to be confirmed when added). To be added with the same verification process.</p>
            </Placeholder>
            <Placeholder title="In-work poverty, housing deprivation, food insecurity, child wellbeing">
              <p className="small">
                Candidates: Eurostat in-work at-risk-of-poverty rate for households with children; housing cost overburden and overcrowding by household type;
                UNICEF Innocenti Report Card league tables (child wellbeing) — clearly labelled where methods differ from EU-SILC.
              </p>
            </Placeholder>
          </div>
        </div>
      </section>
    </>
  );
}
