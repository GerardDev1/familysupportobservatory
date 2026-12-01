import national from '../data/ireland-national.json';
import supports from '../data/supports-ireland.json';
import { PageHead, Placeholder, StatusBadge } from '../components/UI';
import { longDate } from '../lib/format';

const TYPES = [
  ['Actual household expenditure', 'What households report spending (e.g. CSO Household Budget Survey, Eurostat HBS).'],
  ['Estimated cost of raising a child', 'Modelled cost of a child at a given standard, usually from research.'],
  ['Minimum income budgets', 'The cost of a defined minimum standard of living, e.g. the Vincentian MESL.'],
  ['Childcare costs', 'Fees charged and net costs after subsidies (official fee caps; OECD net childcare costs).'],
  ['Housing costs', 'Rents, housing cost overburden (Eurostat), RTB rent index.'],
  ['Research-based estimates', 'Any of the above produced by researchers rather than official statistics — always labelled.'],
];

export default function Costs() {
  const fee = supports.supports.find((s) => s.id === 'fee-cap')!;
  const m = national.mesl;
  return (
    <>
      <PageHead
        crumb="Cost of raising children"
        title="The cost of raising children"
        intro="What families pay for childcare, housing, food and the other essentials of raising children. Different kinds of cost figures answer different questions, so each figure here is labelled with the type of evidence it is."
      />
      <section className="block">
        <div className="wrap">
          <h2>Six kinds of cost evidence</h2>
          <div className="grid g3" style={{ marginBottom: 32 }}>
            {TYPES.map(([t, d]) => (
              <div key={t} className="card"><h3 style={{ fontSize: '1rem' }}>{t}</h3><p className="small muted" style={{ margin: 0 }}>{d}</p></div>
            ))}
          </div>

          <div className="grid g2" style={{ gap: 24 }}>
            <article className="indicator" style={{ margin: 0 }}>
              <div className="indicator-head">
                <h3>Childcare: the most a parent can be charged (Ireland)</h3>
                <StatusBadge status="verified" />
              </div>
              <p className="indicator-desc">Type: <b>childcare cost — official fee regulation</b>. {fee.eligibility}</p>
              <div className="keyfigs" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div className="keyfig"><div className="k">Maximum weekly fee, 45-hour place<span className="year-tag">2026/27</span></div><div className="v">€280</div></div>
                <div className="keyfig"><div className="k">Max. parent pays after universal NCS<span className="year-tag">2026/27</span></div><div className="v">€183.70</div></div>
              </div>
              <p className="small">
                A ceiling, not a typical fee. Families eligible for income-assessed NCS subsidies pay less. Over a year (≈52 weeks) the post-subsidy ceiling is about
                €9,550 per child.
              </p>
              <p className="xsmall muted">
                Source: <a href={fee.sources[0].url} target="_blank" rel="noreferrer">{fee.sources[0].name}</a> · checked {longDate(fee.verified!)}
              </p>
            </article>

            <article className="indicator" style={{ margin: 0 }}>
              <div className="indicator-head">
                <h3>{m.title}</h3>
                <StatusBadge status="research" />
              </div>
              <p className="indicator-desc">Type: <b>minimum income budget — {m.kind.toLowerCase()}</b>. {m.description}</p>
              <div className="bars-h">
                {m.items.map((i) => (
                  <div className="row" key={i.label}>
                    <span>{i.label}</span>
                    <div className="track">
                      <div className="fill" style={{ width: `${(i.value / 130) * 100}%`, background: i.value < 100 ? 'var(--bad)' : 'var(--series-ie)' }} />
                      <div style={{ position: 'absolute', left: `${(100 / 130) * 100}%`, top: -3, bottom: -3, borderLeft: '2px dashed var(--ink)' }} title="100% = needs fully met" />
                    </div>
                    <span className="v">{i.value}%{i.value < 100 ? ' ▼' : ''}</span>
                  </div>
                ))}
              </div>
              <p className="xsmall muted">Dashed line = 100% of minimum need met. ▼ = shortfall. {m.limitations}</p>
              <p className="xsmall muted">
                Source: <a href={m.source.url} target="_blank" rel="noreferrer">{m.source.organisation}, {m.source.dataset}</a> · published {longDate(m.published)}
              </p>
            </article>
          </div>

          <h2 style={{ marginTop: 40 }}>Planned cost indicators</h2>
          <div className="grid g3">
            <Placeholder title="Net childcare costs across the EU">
              <p className="small">OECD net childcare costs for parents as a share of household income (OECD Benefits and Wages / TaxBEN) — the standard cross-country comparison.</p>
            </Placeholder>
            <Placeholder title="Housing costs for families">
              <p className="small">Eurostat housing cost overburden rate and overcrowding for households with dependent children, plus RTB rents for Ireland.</p>
            </Placeholder>
            <Placeholder title="Food, clothing, education, health, transport, energy">
              <p className="small">CSO Household Budget Survey spending by household type; MESL component budgets (weekly € by child age) from the full MESL report.</p>
            </Placeholder>
          </div>
        </div>
      </section>
    </>
  );
}
