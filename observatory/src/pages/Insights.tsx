import { buildInsights, type Tone } from '../lib/insights';
import { InsightCard, PageHead } from '../components/UI';
import { dataBuiltAt } from '../lib/data';

const ORDER: Tone[] = ['concern', 'mixed', 'strength', 'context'];
const TITLES: Record<Tone, string> = {
  concern: 'Where Ireland falls behind',
  mixed: 'Mixed or changing pictures',
  strength: 'Where Ireland performs well',
  context: 'Context — handle with care',
};

export default function Insights() {
  const all = buildInsights();
  return (
    <>
      <PageHead
        crumb="What the data tell us"
        title="What the data tell us"
        intro="Short, evidence-based observations about Ireland's position. Each one is generated from the verified figures held in the observatory — the numbers in the text are read directly from the data, so they update when the data do. Each lists its evidence, sources, years and caveats."
      >
        <p className="xsmall muted">
          Generated from the data bundle built {dataBuiltAt}. Wording rules: "close to" = within 1 percentage point of the EU average; rankings only for indicators
          flagged as comparable. Observations describe associations, not causes.
        </p>
      </PageHead>
      {ORDER.map((tone) => {
        const items = all.filter((i) => i.tone === tone);
        if (!items.length) return null;
        return (
          <section className="block" key={tone} style={{ paddingBottom: 8 }}>
            <div className="wrap">
              <h2>{TITLES[tone]}</h2>
              <div className="grid g2">
                {items.map((i) => (
                  <InsightCard key={i.id} ins={i} />
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
