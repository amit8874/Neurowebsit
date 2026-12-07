import { useState } from 'react';
import { Activity, CalendarDays, ScanLine, Search, Video, Waypoints } from 'lucide-react';
import { servicePages } from '../service-pages.js';
import '../service-design.css';

const icons = {
  'lucknow-opd': CalendarDays,
  'online-consultation': Video,
  'neuroreview-second-opinion': ScanLine,
  'brain-aneurysm-treatment-lucknow': Waypoints,
  'stroke-intervention-lucknow': Activity,
  'brain-spine-avm-davf-lucknow': Waypoints,
};

export default function ServiceDirectory() {
  const [query, setQuery] = useState('');
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = servicePages.filter(page => {
    const text = `${page.label} ${page.cardDetail} ${page.search}`.toLowerCase();
    return terms.every(term => text.includes(term));
  });

  return (
    <section id="services" className="service-directory" aria-labelledby="service-directory-title">
      <div className="service-directory__top">
        <h2 id="service-directory-title" className="service-directory__heading">Find a service</h2>
        <label className="service-directory__search">
          <Search aria-hidden="true" size={19} />
          <input type="search" aria-label="Search services" placeholder="Search by condition or consultation" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      <p className="service-directory__count" role="status">{matches.length} {matches.length === 1 ? 'service' : 'services'} found</p>
      <ul className="service-directory__grid">
        {matches.map(({ slug, label, cardDetail }) => {
          const Icon = icons[slug] || Activity;
          return (
            <li key={slug}>
              <a href={`/${slug}`} className="service-card">
                <span className="service-card__badge"><Icon size={20} aria-hidden="true" /></span>
                <span><span className="service-card__label">{label}</span><span className="service-card__detail">{cardDetail}</span></span>
                <span className="service-card__arrow" aria-hidden="true">→</span>
              </a>
            </li>
          );
        })}
      </ul>
      {matches.length === 0 && <p className="service-directory__empty">No matching service. Try a term like stroke, MRI or video.</p>}
    </section>
  );
}
