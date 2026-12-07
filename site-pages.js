import { readFileSync } from 'node:fs';
import { homeTitle, servicePages, siteOrigin } from './service-pages.js';

const homeDescription = 'Consult Dr. Dewansh Mishra, interventional neuroradiologist at Apollomedics Lucknow, for stroke, brain aneurysm, AVM and spinal vascular care.';
const apolloProfile = 'https://www.apollohospitals.com/doctors/interventional-neuroradiology/lucknow/dr-dewansh-mishra';
const escapeHtml = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const serviceLinks = pages => pages.map(page => `<li><a href="/${page.slug}">${escapeHtml(page.label)}</a></li>`).join('\n');
const readIndex = () => readFileSync(new URL('./index.html', import.meta.url), 'utf8');

const styles = `
  :root { color-scheme: dark; font-family: system-ui, sans-serif; background:#08111d; color:#e4edf5; }
  * { box-sizing:border-box; }
  body { margin:0; line-height:1.6; }
  .wrap { width:min(100% - 2.5rem, 68rem); margin-inline:auto; }
  header, footer { background:#0c1826; padding:1rem 0; }
  header .wrap { display:flex; flex-wrap:wrap; gap:1rem; justify-content:space-between; align-items:center; }
  a { color:#8be9f5; text-underline-offset:.2em; }
  a:focus-visible { outline:2px solid #fff; outline-offset:4px; }
  header a:first-child { color:#eef6fd; font-weight:750; text-decoration:none; }
  main { padding:clamp(2rem, 6vw, 4.5rem) 0; }
  article { max-width:49rem; }
  h1,h2 { color:#f7fbff; line-height:1.18; }
  h1 { font-size:clamp(2rem, 5vw, 3.45rem); margin:.75rem 0 1.2rem; }
  h2 { font-size:1.4rem; margin:0 0 .75rem; }
  p { margin:0 0 1rem; }
  .intro { font-size:1.13rem; color:#c9dceb; }
  .contact { margin:1.7rem 0 2.25rem; display:flex; flex-wrap:wrap; gap:.8rem 1.2rem; align-items:center; }
  .cta { display:inline-block; border-radius:.65rem; background:#8be9f5; padding:.7rem 1.1rem; color:#08202a; font-weight:750; }
  .notice { border-left:4px solid #ffd178; background:#2b2218; padding:1rem; }
  section { padding:1.6rem 0; border-top:1px solid #2a4053; }
  section > :last-child { margin-bottom:0; }
  ul { padding-left:1.3rem; }
  footer p { margin:0; color:#c9dceb; }
`;

function serviceHtml(page, analytics) {
  const url = `${siteOrigin}/${page.slug}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  ${analytics}
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${url}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <style>${styles}</style>
</head>
<body>
  <header><nav class="wrap" aria-label="Main navigation"><a href="/">Dr. Dewansh Mishra</a><a href="/lucknow-opd">Apollomedics Lucknow OPD</a></nav></header>
  <main class="wrap">
    <article>
      <a href="/">Home</a>
      <h1>${escapeHtml(page.heading)}</h1>
      <p class="intro">${escapeHtml(page.intro)}</p>
      ${page.emergency ? `<p class="notice"><strong>${escapeHtml(page.emergency)}</strong></p>` : ''}
      <div class="contact"><a class="cta" href="${page.action[1]}">${escapeHtml(page.action[0])}</a><a href="${apolloProfile}">Official Apollo profile</a></div>
      ${page.sections.map(([heading, content]) => `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(content)}</p></section>`).join('\n')}
      <section><h2>Related consultations and services</h2><ul>${serviceLinks(servicePages.filter(service => service !== page))}</ul></section>
    </article>
  </main>
  <footer><div class="wrap"><p>Dr. Dewansh Mishra · Interventional neuroradiology · Apollomedics, Lucknow</p></div></footer>
</body>
</html>
`;
}

const notFoundHtml = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found | Dr. Dewansh Mishra</title><style>${styles}</style></head>
<body><main class="wrap"><h1>Page not found</h1><p><a href="/">Go to the homepage</a></p>
<h2>Consultations and services</h2><ul>${serviceLinks(servicePages)}</ul></main></body></html>`;

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...servicePages.map(page => `/${page.slug}`)].map(path => `  <url><loc>${siteOrigin}${path}</loc></url>`).join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${siteOrigin}/sitemap.xml
`;

export function sitePages() {
  const index = readIndex();
  const analytics = index.match(/<!-- Site analytics start -->([\s\S]+?)<!-- Site analytics end -->/)?.[1].trim();
  if (!analytics) throw new Error('Missing shared analytics block in index.html');

  return {
    name: 'public-service-pages',
    transformIndexHtml(html) {
      return html
        .replace('<!-- Home SEO metadata -->', `<title>${homeTitle}</title>
    <meta name="description" content="${homeDescription}">
    <link rel="canonical" href="${siteOrigin}/">`)
        .replace('<!-- Home service links -->', `<nav aria-label="Consultations and services"><ul>${serviceLinks(servicePages)}</ul></nav>`);
    },
    generateBundle() {
      for (const page of servicePages) {
        this.emitFile({ type: 'asset', fileName: `${page.slug}/index.html`, source: serviceHtml(page, analytics) });
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
      this.emitFile({ type: 'asset', fileName: '404.html', source: notFoundHtml });
    },
  };
}
