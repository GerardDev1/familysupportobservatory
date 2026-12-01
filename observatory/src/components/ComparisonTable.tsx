import { EU, IE, countryName, indicators, latest, latestCommonYear, value, type Indicator } from '../lib/data';
import { fmtInd } from '../lib/format';
import { useCompare } from '../lib/compare';
import { YearTag } from './UI';
import { Link } from '../lib/router';

const ROUTE: Record<string, string> = { poverty: '/poverty', expenditure: '/spending', employment: '/employment' };

function assess(ind: Indicator, ie: number, eu: number) {
  if (ind.polarity === 'neutral' || !ind.rankable) {
    if (ind.polarity === 'neutral') return { cls: 'neutral', text: 'Not assessed', why: 'No clear "better" direction' };
    return { cls: 'neutral', text: 'Not assessed', why: 'Comparability limits' };
  }
  const d = ie - eu;
  if (Math.abs(d) < 1) return { cls: 'warn', text: '◆ Close to EU', why: `${d > 0 ? '+' : ''}${d.toFixed(1)} pts` };
  const better = ind.polarity === 'lower-better' ? d < 0 : d > 0;
  return better
    ? { cls: 'good', text: '▲ Better than EU', why: `${d > 0 ? '+' : ''}${d.toFixed(1)} pts` }
    : { cls: 'bad', text: '▼ Worse than EU', why: `${d > 0 ? '+' : ''}${d.toFixed(1)} pts` };
}

export function ComparisonTable({ ids }: { ids?: string[] }) {
  const { compare } = useCompare();
  const list = ids ? indicators.filter((i) => ids.includes(i.id)) : indicators;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Indicator</th>
            <th className="num"><span className="swatch" style={{ background: 'var(--series-ie)' }} />Ireland</th>
            <th className="num"><span className="swatch" style={{ background: 'var(--series-eu)' }} />EU-27</th>
            <th className="num"><span className="swatch" style={{ background: 'var(--series-cmp)' }} />{countryName(compare, true)}</th>
            <th>Ireland vs EU</th>
          </tr>
        </thead>
        <tbody>
          {list.map((ind) => {
            const y = latestCommonYear(ind)!;
            const ie = value(ind, IE, y)!;
            const eu = value(ind, EU, y)!;
            const cv = value(ind, compare, y);
            const cl = cv === undefined ? latest(ind, compare) : { year: y, value: cv };
            const a = assess(ind, ie, eu);
            return (
              <tr key={ind.id}>
                <td>
                  <Link to={`${ROUTE[ind.section] ?? '/'}`}>{ind.shortName}</Link>
                  <div className="xsmall muted">{ind.unit}</div>
                </td>
                <td className="num"><b>{fmtInd(ind, ie)}</b><YearTag year={y} /></td>
                <td className="num">{fmtInd(ind, eu)}<YearTag year={y} /></td>
                <td className="num">{cl ? fmtInd(ind, cl.value) : 'n/a'}<YearTag year={cl?.year} /></td>
                <td>
                  <span className={`badge ${a.cls}`}>{a.text}</span>
                  <div className="xsmall muted">{a.why}</div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
