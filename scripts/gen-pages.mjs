// One-off generator for new long-tail + money pages. Emits full HTML matching the site template.
// Run: node scripts/gen-pages.mjs   (writes each <slug>.html to project root)
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://commercialfinancereferrals.com';
const esc = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

const NAV = `  <header class="site-header">
    <div class="container nav">
      <a href="/" class="brand">
        <img src="assets/axiant-logo.png" alt="Axiant Partners logo" />
        <span class="brand-text">
          <span class="brand-name">Commercial Finance Referrals</span>
          <span class="brand-tagline">powered by axiant</span>
        </span>
      </a>
      <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="primary-nav" aria-label="Open menu">
        <span class="nav-toggle-bar" aria-hidden="true"></span>
        <span class="nav-toggle-bar" aria-hidden="true"></span>
        <span class="nav-toggle-bar" aria-hidden="true"></span>
      </button>
      <div class="nav-backdrop" id="nav-backdrop" hidden></div>
      <nav id="primary-nav" class="site-nav">
        <a href="/">Home</a>
        <a href="/alternative-lenders-for-declined-borrowers">Declined</a>
        <a href="/alternative-equipment-financing">Equipment</a>
        <a href="/referral-agreement">Referral</a>
        <a href="/blog">Articles</a>
        <a href="https://axiantpartners.com/contact" rel="noopener noreferrer">Contact</a>
        <a href="/referral-form" class="btn btn-cta-nav">Send a Deal</a>
      </nav>
    </div>
  </header>`;

const FOOTER = `  <footer class="site-footer">
        <div class="footer-cta">
      <div class="container">
        <a href="/referral-form" class="btn btn-primary">Send a Deal</a>
        <p>Ready to submit? Review the agreement and email us.</p>
      </div>
    </div>
    <div class="container footer-row">
      <div>
        <p>© 2026 Axiant Partners.</p>
        <p class="footer-contact">Call <a href="tel:+19199072611">(919) 907-2611</a> or <a href="https://axiantpartners.com/contact" rel="noopener noreferrer">email us</a></p>
      </div>
      <div class="footer-links">
        <a href="/about">About</a>
        <a href="/">Referral Partners</a>
        <a href="/where-brokers-send-declined-deals">Send Declined Deals</a>
        <a href="/where-brokers-send-declined-deals">Declined Deals</a>
        <a href="/referral-agreement">Referral Agreement</a>
        <a href="/blog">Articles</a>
        <a href="https://axiantpartners.com/contact" rel="noopener noreferrer">Contact</a>
      </div>
    </div>
    <div class="container footer-disclaimer">
      <p>Axiant Partners facilitates financing introductions and is not a direct lender. No funding outcome, rate, or term is guaranteed; every deal is evaluated on its merits. Content on this site is educational and is not financial, legal, tax, or bankruptcy advice.</p>
    </div>

  </footer>`;

function faqSchema(faqs) {
  return JSON.stringify({
    '@context':'https://schema.org','@type':'FAQPage',
    mainEntity: faqs.map(f => ({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))
  });
}
function faqGrid(faqs) {
  return faqs.map(f => `          <article class="card"><h3>${esc(f.q)}</h3><p>${f.aHtml || esc(f.a)}</p></article>`).join('\n');
}

function render(p) {
  const url = `${BASE}/${p.slug}`;
  const heroPoints = p.heroPoints.map(x => `            <li>${x}</li>`).join('\n');
  const heroCardList = p.heroCard.list.map(x => `            <li>${x}</li>`).join('\n');
  const cta = p.cta || { eyebrow:'Have a deal to place?', h2:'Submit for evaluation', text:'Review the referral agreement, sign it, and submit opportunities for evaluation.' };
  const related = p.related.map(r => `            <li><a href="${r.href}">${esc(r.label)}</a></li>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-H53CPWQ9TC"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());

    gtag('config', 'G-H53CPWQ9TC');
  </script>

  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="index, follow" />
  <link rel="icon" type="image/png" href="assets/favicon.png" />
  <link rel="canonical" href="${url}" />
  <meta property="og:url" content="${url}" />
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.description)}" />
  <meta name="keywords" content="${esc(p.keywords)}" />
  <meta property="og:title" content="${esc(p.title)}" />
  <meta property="og:description" content="${esc(p.description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${BASE}/assets/axiant-logo.png" />
  <meta name="twitter:card" content="summary" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css" />
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"WebPage","name":"${esc(p.title)}","description":"${esc(p.description)}","url":"${url}"}
  </script>
  <script type="application/ld+json">
  ${faqSchema(p.faqs)}
  </script>
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"${BASE}/"},{"@type":"ListItem","position":2,"name":"${esc(p.breadcrumb)}","item":"${url}"}]}
  </script>
</head>
<body>
${NAV}

  <main>
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-main">
          <div class="quick-answer" role="complementary" aria-label="Quick answer">
            <p><strong>Quick answer:</strong> ${p.quickAnswer}</p>
          </div>
          <p class="eyebrow">${esc(p.eyebrow)}</p>
          <h1>${esc(p.h1)}</h1>
          <p class="lead">
            ${p.lead}
          </p>
          <div class="hero-actions">
            <a href="/referral-form" class="btn btn-primary">Send a Deal</a>
            <a href="/referral-agreement" class="btn btn-secondary">Review the Referral Agreement</a>
            <a href="mailto:jerry@axiantpartners.com?subject=Become%20a%20Referral%20Partner" class="btn btn-secondary">Become a Referral Partner</a>
          </div>
          <ul class="hero-points">
${heroPoints}
          </ul>
        </div>
        <aside class="hero-card">
          <h2>${esc(p.heroCard.title)}</h2>
          <p class="hero-card-intro">${esc(p.heroCard.intro)}</p>
          <ul class="hero-card-list">
${heroCardList}
          </ul>
        </aside>
      </div>
    </section>

${p.sectionsHtml}

    <section class="section faq${p.faqAlt ? ' alt' : ''}">
      <div class="container">
        <div class="section-heading">
          <p class="eyebrow">FAQ</p>
          <h2>${esc(p.faqHeading)}</h2>
        </div>
        <div class="faq-grid faq-grid-eight">
${faqGrid(p.faqs)}
        </div>
      </div>
    </section>

    <section class="section" id="related-guides">
      <div class="container">
        <div class="section-heading">
          <h2>Related guides</h2>
        </div>
        <div class="list-card">
          <ul class="check-list">
${related}
          </ul>
        </div>
      </div>
    </section>

<section class="section cta-band">
      <div class="container cta-band-inner">
        <div>
          <p class="eyebrow">${esc(cta.eyebrow)}</p>
          <h2>${esc(cta.h2)}</h2>
          <p>${cta.text}</p>
        </div>
        <div class="cta-stack">
          <a href="/referral-form" class="btn btn-primary">Send a Deal</a>
          <a href="/referral-agreement" class="btn btn-secondary">Review the Referral Agreement</a>
        </div>
      </div>
    </section>
  </main>

${FOOTER}

  <script src="script.js"></script>
</body>
</html>
`;
}

// ---- helper builders for section HTML ----
const sec = (h2, desc, inner, alt=false) => `    <section class="section${alt?' alt':''}">
      <div class="container">
        <div class="section-heading">
          <h2>${esc(h2)}</h2>${desc?`\n          <p class="section-desc">${desc}</p>`:''}
        </div>
${inner}
      </div>
    </section>`;
const prose = (...ps) => `        <div class="info-content">\n${ps.map(x=>`          <p>${x}</p>`).join('\n')}\n        </div>`;
const checks = (items) => `        <ul class="check-list">\n${items.map(i=>`          <li>${i}</li>`).join('\n')}\n        </ul>`;
const steps = (arr) => `        <div class="steps">\n${arr.map((s,i)=>`          <div class="step"><span>${i+1}</span><h3>${esc(s.h)}</h3><p>${s.p}</p></div>`).join('\n')}\n        </div>`;

import { PAGES } from './gen-pages-content.mjs';
let n=0;
for (const p of PAGES) {
  const html = render({ ...p, sectionsHtml: p.sections(sec, prose, checks, steps) });
  writeFileSync(join(ROOT, `${p.slug}.html`), html, 'utf8');
  console.log('wrote', p.slug + '.html');
  n++;
}
console.log(`\nGenerated ${n} pages.`);
