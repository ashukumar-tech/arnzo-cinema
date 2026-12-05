import { Link } from 'react-router-dom';
import { ExternalLink, Rss, Ticket } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const SECTION_LINKS = [
  { label: 'Cinema', to: '/' },
  { label: 'OTT Releases', to: '/ott-releases' },
  { label: 'Ending Explained', to: '/ending-explained' },
  { label: 'Box Office', to: '/box-office' },
  { label: 'Coming Soon', to: '/coming-soon' },
] as const;

const PUBLICATION_LINKS = [
  { label: 'About', to: '/about' },
  { label: 'Editorial Standards', to: '/editorial-standards' },
  { label: 'Contact', to: '/contact' },
] as const;

const LEGAL_LINKS = [
  { label: 'Privacy (DPDP Act)', to: '/privacy-policy' },
  { label: 'Copyright & IT Rules 2021', to: '/grievance-redressal' },
] as const;

export function Footer() {
  const { setSearchQuery } = useSite();

  return (
    <footer className="mt-16 bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-3">
            <Link
              to="/"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] rounded-md"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#DC2626] text-white">
                <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-poster text-xl font-extrabold tracking-tight text-white">
                ARNZO <span className="text-[#EF4444]">CINEMA</span>
              </span>
            </Link>
            <p className="text-xs font-mono-tabular text-slate-400">cinema.arnzo.com</p>
            <p className="text-sm text-slate-400 leading-relaxed">
              India theatrical &amp; OTT release dates, CBFC certifications, and spoiler-aware ending
              breakdowns across Hindi, Bhojpuri, Tamil, Telugu, and Malayalam.
            </p>
          </div>

          {/* Sections Column */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Sections
            </h2>
            <ul className="space-y-2 text-sm text-slate-400">
              {SECTION_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={() => setSearchQuery('')}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Publication Column */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Publication
            </h2>
            <ul className="space-y-2 text-sm text-slate-400">
              {PUBLICATION_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Parent Network */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Legal &amp; Network
            </h2>
            <ul className="space-y-2 text-sm text-slate-400">
              {LEGAL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="/rss.xml"
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <Rss className="w-3.5 h-3.5 text-[#EF4444]" aria-hidden="true" />
                  <span>RSS Feed</span>
                </a>
              </li>
              <li>
                <a
                  href="https://arnzo.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#EF4444] transition-colors"
                >
                  <span>ARNZO.com</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} ARNZO Media Network. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>IT Rules 2021 &amp; DPDP Act 2023 Compliant · Official OTT &amp; CBFC Guides (Zero Piracy).</p>
            <Link to="/admin" className="text-slate-500 hover:text-slate-300 transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
