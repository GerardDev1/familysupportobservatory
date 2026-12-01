import { getIndicator } from '../lib/data';
import { CompareBar, IndicatorPanel, PageHead, Placeholder } from '../components/UI';

export default function Spending() {
  return (
    <>
      <PageHead
        crumb="Family expenditure"
        title="Family expenditure and government investment"
        intro="What governments spend on family and child benefits. This section starts with the one fully harmonised EU series — ESSPROS family/children expenditure — and is explicit about why it should not be used on its own to judge Ireland."
      />
      <section className="block">
        <div className="wrap">
          <div className="caveat" style={{ marginTop: 0, marginBottom: 20 }}>
            <b>Read this first — Ireland and GDP.</b> Ireland's GDP is inflated by the profits and intellectual-property assets of multinational companies.
            Expressing any Irish spending as a share of GDP therefore makes Ireland look like a much lower spender than it is relative to the income of Irish
            residents. The CSO publishes <b>modified GNI (GNI*)</b> to correct for this, but it has no equivalent in other countries. For that reason the chart
            below shows countries alphabetically and the observatory does not rank Ireland on this measure.
          </div>
          <CompareBar />
          <IndicatorPanel ind={getIndicator('family_exp_gdp')} />

          <h2 style={{ marginTop: 40 }}>Planned measures</h2>
          <div className="grid g2">
            <Placeholder title="Family spending relative to GNI* (Ireland only)">
              <p className="small">
                Ireland's family/children expenditure in € millions (Eurostat ESSPROS, unit MIO_EUR) divided by CSO modified GNI for the same year. Shown as an
                Irish national context figure only, never ranked against other countries' GDP ratios.
              </p>
            </Placeholder>
            <Placeholder title="Spending per child in purchasing power standards">
              <p className="small">
                Family/children expenditure per child aged 0–17 in PPS, combining ESSPROS expenditure with Eurostat population by age and PPP conversion. An
                attempt to retrieve a ready-made per-inhabitant PPS series for this release returned values that failed validation, so it was left out rather
                than published.
              </p>
            </Placeholder>
            <Placeholder title="Cash benefits vs services (benefits in kind)">
              <p className="small">ESSPROS splits family expenditure into cash benefits and benefits in kind (childcare, home help, etc.). To be added as a stacked comparison.</p>
            </Placeholder>
            <Placeholder title="Public investment in childcare and tax-based family support">
              <p className="small">
                OECD Family Database indicators on public spending on early childhood education and care, and OECD Social Expenditure (SOCX) data on tax
                breaks for families — which ESSPROS excludes.
              </p>
            </Placeholder>
          </div>
        </div>
      </section>
    </>
  );
}
