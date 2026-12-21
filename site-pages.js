import { researchConsultingContent } from './research-consulting.js';
import { readFileSync } from 'node:fs';
import { homeTitle, servicePages, siteOrigin } from './service-pages.js';

const homeDescription = 'Consult Dr. Dewansh Mishra, interventional neuroradiologist in Lucknow, for stroke, brain aneurysm, AVM and spinal vascular care.';
const escapeHtml = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const serviceLinks = pages => pages.map(page => `<li><a href="/${page.slug}">${escapeHtml(page.label)}</a></li>`).join('\n');
const indexSource = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const favicon = indexSource.match(/<link rel="icon"[^>]*>/)?.[0] ?? '';

const themeHead = `${favicon}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/service-design.css">`;

const serviceNavigation = `<header class="service-page__header">
  <nav class="service-page__wrap service-page__nav" aria-label="Main navigation">
    <a class="service-page__brand" href="/">
      <img src="/practice-portrait.jpg" width="44" height="44" alt="">
      <span><strong>Dr. Dewansh Mishra</strong><small>Brain &amp; Spine Vascular Specialist</small></span>
    </a>
    <div class="service-page__nav-links">
      <a href="/#services">Services</a>
      <a href="/research-consulting">Research &amp; Consulting</a>
      <a href="/#contact">Contact</a>
      <a class="service-page__button" href="/#booking">Book Appointment</a>
    </div>
  </nav>
</header>`;

const serviceFooter = `<footer class="service-page__footer"><div class="service-page__wrap">
  <p>Dr. Dewansh Mishra · Neurovascular consultations and scan review · Lucknow</p>
</div></footer>`;

const relatedCards = pages => pages.map(page => `<li>
  <a class="service-card" href="/${page.slug}">
    <span class="service-card__label">${escapeHtml(page.label)}</span><span class="service-card__arrow" aria-hidden="true">→</span>
  </a>
</li>`).join('\n');

function publicPageHtml(page, analytics, content) {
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
  ${themeHead}
</head>
<body class="service-page">
  ${serviceNavigation}
  <main class="service-page__wrap service-page__main">
    ${content}
  </main>
  ${serviceFooter}
</body>
</html>
`;
}

function serviceHtml(page, analytics) {
  return publicPageHtml(page, analytics, `<nav class="service-page__crumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><a href="/#services">Services</a><span aria-hidden="true">›</span><span aria-current="page">${escapeHtml(page.label)}</span></nav>
    <article>
      <div class="service-page__hero">
        <h1>${escapeHtml(page.heading)}</h1>
        <p class="service-page__intro">${escapeHtml(page.intro)}</p>
        ${page.emergency ? `<p class="service-page__notice"><strong>${escapeHtml(page.emergency)}</strong></p>` : ''}
        <div class="service-page__actions">
          <a class="service-page__button" href="${page.action[1]}">${escapeHtml(page.action[0])}<span aria-hidden="true">→</span></a>
          <a href="/#contact">Contact the practice</a>
        </div>
      </div>
      <div class="service-page__details">
        ${page.sections.map(([heading, content]) => `<section class="service-page__detail"><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(content)}</p></section>`).join('\n')}
      </div>
      <section class="service-page__related"><h2>Explore other services</h2><ul class="service-directory__grid">${relatedCards(servicePages.filter(service => service !== page))}</ul></section>
    </article>`);
}

const notFoundHtml = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found | Dr. Dewansh Mishra</title>${themeHead}</head>
<body class="service-page">${serviceNavigation}
<main class="service-page__wrap service-page__main"><div class="service-page__hero"><h1>Page not found</h1><a href="/">Go to the homepage</a></div>
<section class="service-page__related"><h2>Explore services</h2><ul class="service-directory__grid">${relatedCards(servicePages)}</ul></section></main>${serviceFooter}</body></html>`;

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/research-consulting', ...servicePages.map(page => `/${page.slug}`)].map(path => `  <url><loc>${siteOrigin}${path}</loc></url>`).join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${siteOrigin}/sitemap.xml
`;

export function sitePages() {
  const analytics = indexSource.match(/<!-- Site analytics start -->([\s\S]+?)<!-- Site analytics end -->/)?.[1].trim();
  if (!analytics) throw new Error('Missing shared analytics block in index.html');

  return {
    name: 'public-service-pages',
    transformIndexHtml(html) {
      return html
        .replace('<!-- Home SEO metadata -->', `<title>${homeTitle}</title>
    <meta name="description" content="${homeDescription}">
    <link rel="canonical" href="${siteOrigin}/">`)
        .replace('<!-- Home service links -->', `<nav id="services" aria-label="Consultations and services"><ul>${serviceLinks(servicePages)}<li><a href="/research-consulting">Research &amp; Consulting</a></li></ul></nav>`);
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'research-consulting/index.html',
        source: publicPageHtml({
          slug: 'research-consulting',
          title: 'Neuroimaging Research & Consulting | Dr. Dewansh Mishra',
          description: 'Neuroimaging and neurovascular consulting for medical AI teams, device companies and clinical research organisations.',
        }, analytics, researchConsultingContent),
      });
      for (const page of servicePages) {
        this.emitFile({ type: 'asset', fileName: `${page.slug}/index.html`, source: serviceHtml(page, analytics) });
      }
      this.emitFile({ type: 'asset', fileName: 'service-design.css', source: readFileSync(new URL('./service-design.css', import.meta.url)) });
      this.emitFile({ type: 'asset', fileName: 'practice-portrait.jpg', source: readFileSync(new URL('./src/assets/dr.dewan.jpeg', import.meta.url)) });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
      this.emitFile({ type: 'asset', fileName: '404.html', source: notFoundHtml });
    },
  };
}
