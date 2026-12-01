import { indicators, years } from '../lib/data';
import { longDate } from '../lib/format';
import { PageHead, StatusBadge } from '../components/UI';
import supports from '../data/supports-ireland.json';
import national from '../data/ireland-national.json';

export default function Sources() {
  const policySources = new Map<string, string>();
  supports.supports.forEach((s) => s.sources.forEach((src) => policySources.set(src.url, src.name)));
  return (
    <>
      <PageHead
        crumb="Sources & methodology"
        title="Data sources and methodology"
        intro="How the observatory chooses, checks and presents its data — and the full list of datasets used in this release."
      />
      <section className="block">
        <div className="wrap narrow">
          <h2>Principles</h2>
          <ol>
            <li><b>Primary sources first.</b> Cross-country statistics come from Eurostat's harmonised datasets; Irish figures from the CSO and government departments. News reports are used only to flag recently announced changes, and are labelled as such.</li>
            <li><b>Every figure is traceable.</b> Each statistic carries its indicator definition, unit, reference year, source organisation, dataset code, source URL, the date the source was last updated and the date we retrieved it.</li>
            <li><b>Missing means missing.</b> Gaps are shown as "n/a" or "not available"; they are never treated as zero or interpolated in charts.</li>
            <li><b>Years are always visible.</b> Where countries report different years, the year is shown beside each figure.</li>
            <li><b>Rank only what is comparable.</b> An indicator is ranked only if it is harmonised across countries and has a clear "better" direction. Spending as a share of GDP is never used to rank Ireland.</li>
            <li><b>Three kinds of content, kept apart.</b> <StatusBadge status="verified" /> official data; <StatusBadge status="illustrative" /> our own calculations from official rates; <StatusBadge status="research" /> estimates from research organisations. Editorial observations are generated from the data and list their evidence.</li>
            <li><b>Not verified? Not shown as fact.</b> Supports and indicators we could not verify are listed as gaps (<StatusBadge status="to-verify" />) so the gap is visible.</li>
          </ol>

          <h2 style={{ marginTop: 32 }}>Key definitions</h2>
          <dl className="meta">
            <dt>EU-SILC</dt><dd>EU Statistics on Income and Living Conditions: the harmonised survey behind EU poverty indicators. Income refers to the year before the survey year in most countries, including Ireland.</dd>
            <dt>At risk of poverty</dt><dd>Equivalised disposable household income below 60% of the national median.</dd>
            <dt>AROPE</dt><dd>At risk of poverty or social exclusion: at risk of poverty, OR severely materially and socially deprived, OR in a household with very low work intensity.</dd>
            <dt>Consistent poverty</dt><dd>Irish national measure: at risk of poverty AND enforced deprivation (lacking 2+ of 11 basic items). No EU equivalent.</dd>
            <dt>ESSPROS</dt><dd>European System of integrated Social Protection Statistics: the basis for comparable social spending by function, including "family/children". Excludes tax reliefs.</dd>
            <dt>GNI*</dt><dd>Modified gross national income: the CSO's measure of the Irish economy that strips out the distorting effects of multinational activity. Ireland-only.</dd>
            <dt>EU-27 average</dt><dd>Eurostat's population-weighted aggregate for the 27 current member states (code EU27_2020), not a simple average of country values.</dd>
          </dl>

          <h2 style={{ marginTop: 32 }}>Statistical datasets in this release</h2>
        </div>
        <div className="wrap">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Indicator</th>
                  <th>Source & dataset</th>
                  <th>Years</th>
                  <th>Source updated</th>
                  <th>Retrieved</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {indicators.map((i) => {
                  const ys = years(i);
                  return (
                    <tr key={i.id}>
                      <td><b>{i.shortName}</b><div className="xsmall muted">{i.unit}</div></td>
                      <td>{i.source.organisation} — <a href={i.source.url} target="_blank" rel="noreferrer">{i.source.code}</a><div className="xsmall muted">{i.source.dataset}</div></td>
                      <td>{ys[0]}–{ys[ys.length - 1]}</td>
                      <td>{i.sourceUpdated}</td>
                      <td>{i.accessed}</td>
                      <td><StatusBadge status={i.status} /></td>
                    </tr>
                  );
                })}
                {national.stats.map((s) => (
                  <tr key={s.id}>
                    <td><b>{s.name}</b><div className="xsmall muted">Ireland only</div></td>
                    <td>{s.source.organisation} — <a href={s.source.url} target="_blank" rel="noreferrer">{s.source.dataset}</a></td>
                    <td>{s.year}</td>
                    <td>—</td>
                    <td>{s.accessed}</td>
                    <td><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
                <tr>
                  <td><b>MESL share of child costs met</b><div className="xsmall muted">Ireland only</div></td>
                  <td>{national.mesl.source.organisation} — <a href={national.mesl.source.url} target="_blank" rel="noreferrer">MESL 2026</a></td>
                  <td>{national.mesl.year}</td>
                  <td>{national.mesl.published}</td>
                  <td>{national.mesl.accessed}</td>
                  <td><StatusBadge status="research" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="wrap narrow">
          <h2 style={{ marginTop: 32 }}>Policy information sources (Ireland)</h2>
          <p className="small muted">Supports reviewed {longDate(supports.lastReviewed)}.</p>
          <ul className="small">
            {[...policySources.entries()].map(([url, name]) => (
              <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>
            ))}
          </ul>

          <h2 style={{ marginTop: 32 }}>Known limitations of this release</h2>
          <ul className="small">
            <li>Values were retrieved from the Eurostat API on the dates shown. Eurostat status flags (provisional, estimated, break in series) are summarised in each indicator's notes rather than shown per value.</li>
            <li>Spending per child in PPS, GNI*-based ratios, OECD indicators (leave, net childcare costs, tax-benefit modelling), EIGE and UNICEF data are planned but not yet included.</li>
            <li>Policy descriptions for comparison countries are not yet written; only their statistical outcomes are shown.</li>
            <li>Budget 2027 changes (effective January 2027) are noted from press reports where available and should be confirmed against official 2027 rate tables.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
