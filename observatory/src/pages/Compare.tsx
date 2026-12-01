import { CompareBar, PageHead } from '../components/UI';
import { ComparisonTable } from '../components/ComparisonTable';
import { countryName } from '../lib/data';
import { useCompare } from '../lib/compare';

export default function Compare() {
  const { compare } = useCompare();
  return (
    <>
      <PageHead
        crumb="Country comparison"
        title={`Ireland and ${countryName(compare)}`}
        intro="Pick any EU member state to set it beside Ireland and the EU-27 average. Your choice carries across every chart on the site. Figures are for the latest year both Ireland and the EU have published; where the comparison country has no value for that year its latest available year is shown and labelled."
      />
      <section className="block">
        <div className="wrap">
          <CompareBar />
          <ComparisonTable />
          <p className="xsmall muted" style={{ marginTop: 10 }}>
            "Ireland vs EU" uses a ±1 percentage point band for "close to". Indicators without a clear direction (e.g. spending as a share of GDP, employment
            rates where higher is not unambiguously better) or with significant comparability problems are not assessed. Open any section for full charts,
            definitions and source notes.
          </p>
        </div>
      </section>
    </>
  );
}
