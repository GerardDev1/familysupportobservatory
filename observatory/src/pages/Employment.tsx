import { EU, IE, countryName, getIndicator, latestCommonYear, value } from '../lib/data';
import { fmt } from '../lib/format';
import { useCompare } from '../lib/compare';
import { CompareBar, IndicatorPanel, PageHead, Placeholder, YearTag } from '../components/UI';

function MotherhoodGap() {
  const { compare } = useCompare();
  const m = getIndicator('mothers_emp_u6');
  const w = getIndicator('women_nochild_emp');
  const y = latestCommonYear(w)!;
  return (
    <div style={{ marginTop: 18 }}>
      <div className="chart-title">Employment rate of women aged 25–49: youngest child under 6 vs no children <YearTag year={y} /></div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th />
              <th className="num">Youngest child &lt;6</th>
              <th className="num">No children</th>
              <th className="num">Difference (pts)</th>
            </tr>
          </thead>
          <tbody>
            {[IE, EU, compare].map((g) => {
              const a = value(m, g, y);
              const b = value(w, g, y);
              return (
                <tr key={g} className={g === IE ? 'hl' : ''}>
                  <td>{g === EU ? 'EU-27 average' : countryName(g)}</td>
                  <td className="num">{a !== undefined ? fmt(a) + '%' : 'n/a'}</td>
                  <td className="num">{b !== undefined ? fmt(b) + '%' : 'n/a'}</td>
                  <td className="num">{a !== undefined && b !== undefined ? fmt(b - a) : 'n/a'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="xsmall muted" style={{ marginTop: 6 }}>
        Source: Eurostat <a href={w.source.url} target="_blank" rel="noreferrer">lfst_hheredch</a>. {w.comparability}
      </p>
    </div>
  );
}

export default function Employment() {
  return (
    <>
      <PageHead
        crumb="Mothers, employment & gender"
        title="Mothers, employment and gender"
        intro="How family policy relates to mothers' and parents' paid work: employment rates of mothers of young children, use of formal childcare, and the gender pay gap. Outcomes here are shaped by many factors besides family policy; the charts describe, they do not prove cause."
      />
      <section className="block">
        <div className="wrap">
          <CompareBar />
          <IndicatorPanel ind={getIndicator('mothers_emp_u6')}>
            <MotherhoodGap />
          </IndicatorPanel>
          <IndicatorPanel ind={getIndicator('childcare_u3')} />
          <IndicatorPanel ind={getIndicator('gpg')} />

          <h2 style={{ marginTop: 40 }}>Planned indicators</h2>
          <div className="grid g2">
            <Placeholder title="Part-time work and hours by parental status">
              <p className="small">Eurostat EU-LFS part-time rates for women and men by presence and age of children.</p>
            </Placeholder>
            <Placeholder title="Parental leave uptake and return to work">
              <p className="small">Uptake of paternity, parent's and parental leave in Ireland (DSP statistics) and cross-country context from the International Network on Leave Policies and Research. Rarely comparable — will be labelled accordingly.</p>
            </Placeholder>
            <Placeholder title="Unpaid care and caring responsibilities">
              <p className="small">EIGE Gender Equality Index (domain of time) and EU-LFS reasons for inactivity due to care responsibilities.</p>
            </Placeholder>
            <Placeholder title="Employment rates of parents by age of youngest child (fathers and mothers)">
              <p className="small">The same Eurostat dataset already used here, extended to men and to children aged 6–11 and 12+.</p>
            </Placeholder>
          </div>
        </div>
      </section>
    </>
  );
}
