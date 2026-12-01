import data from '../data/scenarios.json';
import { PageHead, Placeholder, StatusBadge } from '../components/UI';
import { euro } from '../lib/format';

type Key = keyof typeof data.components;

function calc(s: (typeof data.scenarios)[number]) {
  const lines = (s.lines ?? []).map(([k, n]) => {
    const c = data.components[k as Key];
    return { label: c.label, n: n as number, weekly: c.weekly, total: c.weekly * (n as number) };
  });
  const income = lines.reduce((a, l) => a + l.total, 0);
  const scale = 1 + 0.66 * ((s.adults ?? 1) - 1) + 0.33 * (s.childrenUnder14 ?? 0);
  const threshold = (data.povertyThresholdAnnual * scale) / 52;
  return { lines, income, scale, threshold, gap: income - threshold };
}

export default function Receive() {
  return (
    <>
      <PageHead
        crumb="What families actually receive"
        title="What families actually receive"
        intro="Individual payment rates say little on their own. This section adds up what a household is entitled to and compares it with the poverty line. The first release includes two families relying on social welfare; working-family scenarios need full tax modelling and are clearly marked as planned."
      />
      <section className="block">
        <div className="wrap">
          <div className="caveat" style={{ marginTop: 0 }}>
            <b>Illustrative calculations, not official statistics.</b> {data.method}
          </div>
          <div className="grid g2" style={{ marginTop: 20 }}>
            {data.scenarios
              .filter((s) => s.available)
              .map((s) => {
                const r = calc(s);
                const max = Math.max(r.income, r.threshold) * 1.05;
                return (
                  <article key={s.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                      <h3>{s.title}</h3>
                      <StatusBadge status="illustrative" />
                    </div>
                    <table style={{ fontSize: '0.86rem', marginTop: 8 }}>
                      <tbody>
                        {r.lines.map((l) => (
                          <tr key={l.label}>
                            <td>{l.label}{l.n > 1 ? ` × ${l.n}` : ''}</td>
                            <td className="num">{euro(l.total)}</td>
                          </tr>
                        ))}
                        <tr>
                          <td><b>Weekly core entitlement</b></td>
                          <td className="num"><b>{euro(r.income)}</b></td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="bars-h" aria-label="Income compared with poverty threshold">
                      <div className="row">
                        <span>Core entitlement</span>
                        <div className="track"><div className="fill" style={{ width: `${(r.income / max) * 100}%`, background: 'var(--series-ie)' }} /></div>
                        <span className="v">{euro(r.income, 0)}</span>
                      </div>
                      <div className="row">
                        <span>Poverty threshold</span>
                        <div className="track"><div className="fill" style={{ width: `${(r.threshold / max) * 100}%`, background: 'var(--series-eu)' }} /></div>
                        <span className="v">{euro(r.threshold, 0)}</span>
                      </div>
                    </div>
                    <p className="small" style={{ marginBottom: 4 }}>
                      Core entitlement is <b>{euro(Math.abs(r.gap))} per week {r.gap < 0 ? 'below' : 'above'}</b> the at-risk-of-poverty threshold for this household
                      ({((r.income / r.threshold) * 100).toFixed(0)}% of it).
                    </p>
                    <p className="xsmall muted" style={{ margin: 0 }}>
                      Equivalence scale {r.scale.toFixed(2)} × €{data.povertyThresholdAnnual.toLocaleString('en-IE')} ÷ 52. Rates for {data.assumptionsYear}.
                    </p>
                  </article>
                );
              })}
          </div>

          <h3 style={{ marginTop: 28 }}>What these calculations leave out</h3>
          <ul className="small" style={{ paddingLeft: 18, maxWidth: '85ch' }}>
            {data.limitations.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="xsmall muted">
            Sources:{' '}
            {data.componentSources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noreferrer" style={{ marginRight: 10 }}>{s.name}</a>
            ))}
          </p>

          <h2 style={{ marginTop: 40 }}>Scenarios planned for the next release</h2>
          <div className="grid g2">
            {data.scenarios
              .filter((s) => !s.available)
              .map((s) => (
                <Placeholder key={s.id} title={s.title}>
                  <p className="small"><b>Needs:</b> {s.needs}</p>
                </Placeholder>
              ))}
          </div>
          <div className="caveat" style={{ marginTop: 20 }}>{data.futureModelling}</div>
        </div>
      </section>
    </>
  );
}
