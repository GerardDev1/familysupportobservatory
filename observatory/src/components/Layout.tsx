import { useState, type ReactNode } from 'react';
import { Link, usePath } from '../lib/router';
import { dataBuiltAt } from '../lib/data';

export const NAV = [
  { to: '/', label: 'Overview' },
  { to: '/spending', label: 'Spending' },
  { to: '/supports', label: 'Supports' },
  { to: '/receive', label: 'What families receive' },
  { to: '/costs', label: 'Costs' },
  { to: '/poverty', label: 'Poverty' },
  { to: '/employment', label: 'Mothers & work' },
  { to: '/insights', label: 'What the data tell us' },
  { to: '/compare', label: 'Compare' },
  { to: '/sources', label: 'Sources' },
];

function Mark() {
  // abstract mark: three bars of differing height inside a rounded square
  return (
    <svg className="brand-mark" viewBox="0 0 30 30" aria-hidden>
      <rect width="30" height="30" rx="7" fill="#0d5c4c" />
      <rect x="7" y="13" width="4" height="10" rx="1.5" fill="#cfe6de" />
      <rect x="13" y="8" width="4" height="15" rx="1.5" fill="#ffffff" />
      <rect x="19" y="16" width="4" height="7" rx="1.5" fill="#cfe6de" />
    </svg>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePath();
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap">
          <Link to="/" className="brand" aria-label="Ireland & Europe Family Support Observatory — home">
            <Mark />
            <span className="brand-name">
              Family Support Observatory
              <small>Ireland &amp; Europe</small>
            </span>
          </Link>
          <button className="nav-toggle" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
            Menu
          </button>
          <nav id="nav" className={`nav ${open ? 'open' : ''}`} aria-label="Main" onClick={() => setOpen(false)}>
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} aria-current={path === n.to ? 'page' : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="wrap cols">
          <div>
            <h4>Ireland &amp; Europe Family Support Observatory</h4>
            <p>
              An independent, evidence-led comparison of how governments support pregnancy, parenthood, children and families. Figures are drawn from
              official statistical sources; every statistic links to its source, reference year and retrieval date. Illustrative calculations and research
              estimates are labelled as such.
            </p>
            <p className="xsmall">Data bundle built {dataBuiltAt}. Not affiliated with any government body.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              {NAV.slice(1, 7).map((n) => (
                <li key={n.to}><Link to={n.to}>{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>About the data</h4>
            <ul>
              <li><Link to="/insights">What the data tell us</Link></li>
              <li><Link to="/sources">Sources &amp; methodology</Link></li>
              <li><a href="https://ec.europa.eu/eurostat/web/main/data/database" target="_blank" rel="noreferrer">Eurostat database</a></li>
              <li><a href="https://www.cso.ie/en/releasesandpublications/ep/p-silc/surveyonincomeandlivingconditionssilc2025" target="_blank" rel="noreferrer">CSO SILC 2025</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
