import { useState } from 'react';
import data from '../data/supports-ireland.json';
import { PageHead, Placeholder, StatusBadge } from '../components/UI';
import { longDate } from '../lib/format';

type Support = (typeof data.supports)[number] & { upcoming?: { label: string; text: string; sources: { name: string; url: string }[] }; notes?: string };

export default function Supports() {
  const [cat, setCat] = useState<string>('all');
  const [q, setQ] = useState('');
  const list = (data.supports as Support[]).filter(
    (s) => (cat === 'all' || s.category === cat) && (q === '' || `${s.name} ${s.kind} ${s.eligibility}`.toLowerCase().includes(q.toLowerCase())),
  );
  const counts = (data.supports as Support[]).reduce<Record<string, number>>((a, s) => ((a[s.status] = (a[s.status] ?? 0) + 1), a), {});
  return (
    <>
      <PageHead
        crumb="Supports available to families"
        title="Supports available to families in Ireland"
        intro="A practical guide to the main statutory leave entitlements, payments and childcare supports — with the amount, duration, eligibility, official source and the date each entry was last checked. Entries we have not yet verified are shown as gaps, not filled in."
      >
        <div className="status-line">
          <span><StatusBadge status="verified" /> <span className="xsmall muted">{counts['verified'] ?? 0} entries</span></span>
          <span><StatusBadge status="partly-verified" /> <span className="xsmall muted">{counts['partly-verified'] ?? 0}</span></span>
          <span><StatusBadge status="to-verify" /> <span className="xsmall muted">{counts['to-verify'] ?? 0}</span></span>
          <span className="xsmall muted">Last reviewed {longDate(data.lastReviewed)}</span>
        </div>
      </PageHead>
      <section className="block">
        <div className="wrap">
          <p className="small muted" style={{ maxWidth: '85ch' }}>{data.note}</p>
          <div className="controls">
            <div className="tabs" role="group" aria-label="Category">
              <button aria-pressed={cat === 'all'} onClick={() => setCat('all')}>All</button>
              {data.categories.map((c) => (
                <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</button>
              ))}
            </div>
          </div>
          <label className="control" style={{ marginBottom: 18 }}>
            Search
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. lone parent, childcare"
              style={{ font: 'inherit', fontSize: '0.88rem', padding: '7px 10px', border: '1px solid var(--line-strong)', borderRadius: 7, minWidth: 240 }}
            />
          </label>
          <div className="grid g3">
            {list.map((s) => (
              <article key={s.id} className="card support" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'start' }}>
                  <h3>{s.name}</h3>
                  <StatusBadge status={s.status} />
                </div>
                <div className="kind">{data.categories.find((c) => c.id === s.category)?.name} · {s.kind}</div>
                <div className="amount">{s.amount}</div>
                <dl>
                  <dt>Duration</dt>
                  <dd>{s.duration}</dd>
                  <dt>Eligibility</dt>
                  <dd>{s.eligibility}</dd>
                  <dt>Run by</dt>
                  <dd>{s.administeredBy}</dd>
                  <dt>Last checked</dt>
                  <dd>{s.verified ? longDate(s.verified) : 'Not yet verified'}</dd>
                </dl>
                {s.notes && <p className="xsmall muted">{s.notes}</p>}
                {s.upcoming && (
                  <div className="upcoming">
                    <b>{s.upcoming.label}:</b> {s.upcoming.text}{' '}
                    {s.upcoming.sources.map((u) => (
                      <a key={u.url} href={u.url} target="_blank" rel="noreferrer" className="xsmall" style={{ marginRight: 8 }}>[{u.name}]</a>
                    ))}
                  </div>
                )}
                <div className="srcs">
                  {s.sources.length ? (
                    s.sources.map((src) => (
                      <a key={src.url} href={src.url} target="_blank" rel="noreferrer">↗ {src.name}</a>
                    ))
                  ) : (
                    <span className="muted">No source recorded yet</span>
                  )}
                </div>
              </article>
            ))}
          </div>
          {list.length === 0 && <p className="muted">No supports match.</p>}

          <h2 style={{ marginTop: 48 }}>European comparison of supports</h2>
          <div className="grid g2">
            <Placeholder title="Paid leave available to mothers and fathers">
              <p className="small">
                Weeks of paid maternity, paternity and parental leave and their full-rate equivalent (weeks × average payment rate), from the OECD Family
                Database (indicator PF2.1). OECD figures are calculated for a stylised average earner, so a flat-rate system like Ireland's is compared fairly.
              </p>
            </Placeholder>
            <Placeholder title="Child benefit design across the EU">
              <p className="small">Universal vs means-tested, age limits and monthly amounts per child, from the European Commission's MISSOC comparative tables.</p>
            </Placeholder>
          </div>
        </div>
      </section>
    </>
  );
}
