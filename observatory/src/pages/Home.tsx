import { EU, IE, countries, countryName, getIndicator, indicators, latestCommonYear, rankOf, value } from '../lib/data';
import { fmtInd } from '../lib/format';
import { buildInsights } from '../lib/insights';
import { Link } from '../lib/router';
import { CompareBar, InsightCard, StatCard, StatusBadge } from '../components/UI';
import { ComparisonTable } from '../components/ComparisonTable';
import { TrendChart } from '../components/Charts';
import { useCompare } from '../lib/compare';

const AREAS = [
  { to: '/spending', n: '1', title: 'Family expenditure & investment', text: 'What governments spend on family and child benefits, and why GDP-based measures mislead for Ireland.', status: [['verified', 'EU spending series'], ['placeholder', 'Per-child, GNI*, tax supports']] },
  { to: '/supports', n: '2', title: 'Supports available to families', text: 'Maternity and parental leave, Child Benefit, lone-parent and in-work payments, childcare subsidies — with amounts, eligibility and sources.', status: [['verified', 'Ireland policy explorer'], ['placeholder', 'EU leave comparison']] },
  { to: '/receive', n: '3', title: 'What families actually receive', text: 'Illustrative family scenarios that add up the payments a household is entitled to and compare them with the poverty line.', status: [['illustrative', '2 welfare scenarios'], ['placeholder', 'Working-family modelling']] },
  { to: '/costs', n: '4', title: 'Cost of raising children', text: 'Childcare fee caps and research-based minimum costs of a child, kept separate from official statistics.', status: [['verified', 'Childcare fee caps'], ['research', 'MESL child costs']] },
  { to: '/poverty', n: '5', title: 'Poverty & family wellbeing', text: 'Child poverty, social exclusion, lone-parent households, and how much social transfers reduce poverty.', status: [['verified', '4 EU indicators + CSO']] },
  { to: '/employment', n: '6', title: 'Mothers, employment & gender', text: "Mothers' employment, childcare participation and the gender pay gap.", status: [['verified', '4 EU indicators'], ['placeholder', 'Leave uptake, unpaid care']] },
];


function Spotlight() {
  const rankables = indicators.filter((i) => i.rankable && i.polarity !== 'neutral');
  // Data-driven selection: suggested comparison countries ordered by how many
  // ranked indicators they are in the EU top five on (ties keep list order).
  const top5Count = (code: string) =>
    rankables.filter((ind) => {
      const y = latestCommonYear(ind, [code, EU]);
      const r = y ? rankOf(ind, code, y) : undefined;
      return r && r.rank <= 5;
    }).length;
  const spotlight = countries
    .filter((c) => c.featured)
    .map((c) => ({ code: c.code, n: top5Count(c.code) }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 6)
    .map((c) => c.code);
  return (
    <div className="grid g3">
      {spotlight.map((code) => {
        const standouts = rankables
          .map((ind) => {
            const y = latestCommonYear(ind, [code, EU]);
            if (!y) return null;
            const r = rankOf(ind, code, y);
            return r && r.rank <= 5 ? { ind, y, r, v: value(ind, code, y)!, eu: value(ind, EU, y)! } : null;
          })
          .filter(Boolean) as { ind: ReturnType<typeof getIndicator>; y: number; r: { rank: number; of: number }; v: number; eu: number }[];
        return (
          <div key={code} className="card">
            <h3>{countryName(code)}</h3>
            {standouts.length ? (
              <ul className="small" style={{ paddingLeft: 18, margin: '0 0 10px' }}>
                {standouts.map((s) => (
                  <li key={s.ind.id}>
                    <b>{s.ind.shortName}:</b> {fmtInd(s.ind, s.v)} in {s.y} (EU {fmtInd(s.ind, s.eu)}) — {s.ind.polarity === 'lower-better' ? 'among the 5 lowest' : 'among the 5 highest'} in the EU
                  </li>
                ))}
              </ul>
            ) : (
              <p className="small muted">Not in the top five on any ranked indicator held here.</p>
            )}
            <p className="xsmall muted" style={{ margin: 0 }}>
              Selected because of its outcomes in the data above. A summary of its policy design is <b>not yet written</b> — planned from{' '}
              <a href="https://www.missoc.org" target="_blank" rel="noreferrer">MISSOC</a> and the{' '}
              <a href="https://www.leavenetwork.org" target="_blank" rel="noreferrer">International Network on Leave Policies</a>.
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  const insights = buildInsights();
  const arope = getIndicator('child_arope');
  const y = latestCommonYear(arope)!;
  const { compare } = useCompare();
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow">Independent research observatory · Ireland &amp; the EU-27</div>
            <h1>Ireland &amp; Europe Family Support Observatory</h1>
            <p className="subtitle">A comparative international study of how governments support pregnancy, motherhood, parenthood, children and families.</p>
            <p className="lede">
              <b>How well do governments support pregnancy, motherhood, parenthood, children and families?</b> This observatory brings together official
              statistics, policy information and research to compare how Ireland and other European countries support families — what governments invest,
              what supports exist, what parents actually receive, what raising children costs, and how all of this relates to poverty, employment and
              wellbeing.
            </p>
            <p className="lede">
              It is built on a simple principle: show the data transparently, with sources and years, and let the evidence show where Ireland does well,
              where it falls behind, and what other countries do differently.
            </p>
            <div className="btn-row">
              <Link to="/insights" className="btn primary">What the data tell us</Link>
              <Link to="/compare" className="btn ghost">Compare Ireland with a country</Link>
            </div>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <div className="chart-title" style={{ fontSize: '0.95rem' }}>
              Children at risk of poverty or social exclusion, {2015}–{y}
            </div>
            <p className="xsmall muted" style={{ marginBottom: 6 }}>
              % of children aged 0–17. Ireland {fmtInd(arope, value(arope, IE, y))} vs EU {fmtInd(arope, value(arope, EU, y))} in {y}.
            </p>
            <TrendChart ind={arope} compare={compare} />
            <p className="xsmall muted" style={{ margin: '8px 0 0' }}>
              Source: Eurostat, <a href={arope.source.url} target="_blank" rel="noreferrer">ilc_peps01n</a> (EU-SILC), retrieved {arope.accessed}. Change the comparison
              country below.
            </p>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Headline figures</h2>
              <p>Latest year for which both Ireland and the EU average are published. Each card links to its source dataset.</p>
            </div>
          </div>
          <div className="grid g4">
            <StatCard ind={getIndicator('child_arope')} label="Children at risk of poverty or social exclusion" />
            <StatCard ind={getIndicator('child_arop')} label="Child at-risk-of-poverty rate" />
            <StatCard ind={getIndicator('lone_parent_arope')} label="Lone-parent households at risk of poverty or exclusion" />
            <StatCard ind={getIndicator('childcare_u3')} label="Under-3s in formal childcare" />
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Ireland compared with the EU</h2>
              <p>
                Every indicator held in the observatory, for Ireland, the EU-27 average and a country of your choice. "Better/worse" is only shown where the
                indicator has a clear direction and is comparable enough to judge; years are shown beside every figure.
              </p>
            </div>
          </div>
          <CompareBar />
          <ComparisonTable />
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>What the data tell us</h2>
              <p>Short observations generated directly from the verified figures, with the evidence and caveats behind each one.</p>
            </div>
            <Link to="/insights" className="btn ghost">All {insights.length} observations →</Link>
          </div>
          <div className="grid g3">
            {insights.slice(0, 3).map((i) => (
              <InsightCard key={i.id} ins={i} compact />
            ))}
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Explore the policy areas</h2>
              <p>Six areas, from what the state spends to what families experience. Badges show what is live in this release and what is planned.</p>
            </div>
          </div>
          <div className="grid g3">
            {AREAS.map((a) => (
              <Link key={a.to} to={a.to} className="card link-card">
                <div className="area-icon">{a.n}</div>
                <h3>{a.title}</h3>
                <p className="small muted" style={{ margin: 0 }}>{a.text}</p>
                <div className="status-line">
                  {a.status.map(([s, l]) => (
                    <span key={l} title={l}><StatusBadge status={s} /> <span className="xsmall muted">{l}</span></span>
                  ))}
                </div>
                <span className="more">Explore →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Countries worth a closer look</h2>
              <p>
                Suggested comparison countries that appear among the five best EU performers on at least one ranked indicator (chosen automatically from the data). This is a starting point for policy learning, not a
                league table — outcomes depend on much more than family policy.
              </p>
            </div>
          </div>
          <Spotlight />
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <div className="grid g2" style={{ gap: 32 }}>
            <div>
              <h2>Data sources &amp; methodology</h2>
              <p>
                Cross-country figures come from <b>Eurostat</b> (EU-SILC, EU-LFS, ESSPROS and earnings statistics), which are harmonised across member states.
                Irish national figures come from the <b>CSO</b>; policy details from <b>gov.ie</b>, the <b>Department of Social Protection</b>, the{' '}
                <b>Department of Children, Disability and Equality</b> and <b>Citizens Information</b>. Research estimates (such as the Vincentian MESL) are
                labelled as research, never as official statistics.
              </p>
              <Link to="/sources" className="btn ghost">Read the methodology →</Link>
            </div>
            <div>
              <h3>Our data rules</h3>
              <ul className="small" style={{ paddingLeft: 18 }}>
                <li>Every figure shows its reference year; countries with different years are labelled.</li>
                <li>Missing data are shown as missing — never as zero, never interpolated.</li>
                <li>Countries are only ranked where the indicator is comparable and has a clear direction.</li>
                <li>Verified data, illustrative calculations and interpretation are kept visibly separate.</li>
                <li>Ireland's GDP is not used to judge Irish effort without a warning.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
