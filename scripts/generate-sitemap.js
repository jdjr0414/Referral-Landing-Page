#!/usr/bin/env node
/**
 * Generates sitemap.xml from all HTML files in the project.
 * Run: node scripts/generate-sitemap.js
 */
const fs = require('fs');
const path = require('path');

const BASE = 'https://commercialfinancereferrals.com';
const OUTPUT = path.join(__dirname, '..', 'sitemap.xml');

const priorityMap = {
  'index.html': 1.0,
  'declined-business-loans.html': 0.9,
  'equipment-financing.html': 0.9,
  'send-declined-business-loans.html': 0.9,
  'referral-agreement.html': 0.9,
  'construction-business-loans.html': 0.9,
  'commercial-lending-iso-program.html': 0.9,
  'average-business-loan-referral-fee.html': 0.85,
  'referral-partner-earnings.html': 0.85,
  'making-money-financing-referral-partner.html': 0.85,
  'blog/index.html': 0.8,
  'glossary.html': 0.8,
  'referral-form.html': 0.7,
};

const changefreqMap = {
  'index.html': 'weekly',
  'blog/index.html': 'weekly',
};

const EXCLUDE_DIRS = new Set([
  'node_modules', 'scripts', 'templates', 'assets',
  'dist', 'build', '.git', 'tmp', 'temp', '.cache', 'out',
]);

function walk(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory() && !EXCLUDE_DIRS.has(e.name)) {
      walk(full, files);
    } else if (e.isFile() && e.name.endsWith('.html')) {
      const rel = path.relative(path.join(__dirname, '..'), full).replace(/\\/g, '/');
      files.push(rel);
    }
  }
  return files;
}

function getPriority(file) {
  return priorityMap[file] ?? 0.8;
}

function getChangefreq(file) {
  return changefreqMap[file] ?? 'monthly';
}

// Only list indexable, self-canonical pages (CFR-S001, 2026-12-11): skip any page whose
// canonical points at another URL or that carries a robots noindex.
function isIndexable(f) {
  const html = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  if (/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html)) return false;
  const m = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)/i);
  if (!m) return true;
  const clean = f === 'index.html' ? '' : f.replace(/\.html$/, '').replace(/\/index$/, '');
  const self = clean ? `${BASE}/${clean}` : BASE + '/';
  return m[1].replace(/\/$/, '') === self.replace(/\/$/, '');
}

const files = walk(path.join(__dirname, '..')).filter(isIndexable);
const lastmod = '2026-03-11';
// Real content-change dates (CFR-S002). Add a page here only when its visible content changes.
const LASTMOD_BY_FILE = {
  // CFR-LEGAL1 new legal pages (Axiant Privacy Policy + Terms)
  'privacy-policy.html': '2026-12-22',
  'terms-and-conditions.html': '2026-12-22',
  'average-business-loan-referral-fee.html': '2026-12-13',
  'business-loan-broker-earnings.html': '2026-12-13',
  'business-loan-broker-network.html': '2026-12-13',
  'commercial-lending-referral-fees.html': '2026-12-13',
  'commercial-real-estate-financing-explained.html': '2026-12-13',
  'cpa-referral-program.html': '2026-12-13',
  'where-brokers-send-declined-deals.html': '2026-12-13',
  // CFR-Q002 quality standard pass (test arm)
  'accounts-receivable-financing-for-small-business.html': '2026-12-15',
  'accounts-receivable-financing-vs-factoring.html': '2026-12-15',
  'alternative-lenders-for-declined-borrowers.html': '2026-12-15',
  'blanket-lien-business-financing.html': '2026-12-15',
  'blog/equipment-financing-vs-in-house-vendor-programs.html': '2026-12-15',
  'broker-partnership-opportunities.html': '2026-12-15',
  'business-attorney-referral-program.html': '2026-12-15',
  'business-debt-consolidation-options.html': '2026-12-15',
  'business-owner-exit-financing.html': '2026-12-15',
  'commercial-finance-referrals-florida.html': '2026-12-15',
  'commercial-finance-referrals-ohio.html': '2026-12-15',
  'commercial-lending-iso-program.html': '2026-12-15',
  'commercial-mortgage-referral-fees.html': '2026-12-15',
  'dental-practice-financing.html': '2026-12-15',
  'distribution-company-financing.html': '2026-12-15',
  'e-commerce-business-financing.html': '2026-12-15',
  'equipment-lease-vs-equipment-loan.html': '2026-12-15',
  'franchise-lending-clients.html': '2026-12-15',
  'how-accounts-receivable-financing-works.html': '2026-12-15',
  'how-asset-based-lending-works.html': '2026-12-15',
  'inventory-financing-explained.html': '2026-12-15',
  'invoice-factoring-for-trucking.html': '2026-12-15',
  'invoice-factoring-rates.html': '2026-12-15',
  'landscaping-company-financing.html': '2026-12-15',
  'merchant-cash-advance-consolidation.html': '2026-12-15',
  'merchant-cash-advance-for-small-business.html': '2026-12-15',
  'optometry-practice-financing.html': '2026-12-15',
  'personal-guarantee-business-loans.html': '2026-12-15',
  'practice-acquisition-financing.html': '2026-12-15',
  'purchase-order-financing-explained.html': '2026-12-15',
  'refer-stacked-mca-clients.html': '2026-12-15',
  'referral-fee-structures-commercial-finance.html': '2026-12-15',
  'veterinary-practice-financing.html': '2026-12-15',
  'what-is-invoice-factoring.html': '2026-12-15',
  'working-capital-for-restaurants.html': '2026-12-15',
};

const urls = files
  .sort((a, b) => {
    if (a === 'index.html') return -1;
    if (b === 'index.html') return 1;
    if (a.startsWith('blog/') && !b.startsWith('blog/')) return 1;
    if (!a.startsWith('blog/') && b.startsWith('blog/')) return -1;
    return a.localeCompare(b);
  })
  .map((f) => {
    // Clean URLs (no .html): index.html -> /, blog/index.html -> /blog, page.html -> /page
    const cleanPath = f === 'index.html' ? '' : f.replace(/\.html$/, '').replace(/\/index$/, '');
    const loc = cleanPath ? `${BASE}/${cleanPath}` : BASE + '/';
    const priority = getPriority(f);
    const changefreq = getChangefreq(f);
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${LASTMOD_BY_FILE[f] || lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  });

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;

fs.writeFileSync(OUTPUT, xml, 'utf8');
console.log(`Generated sitemap.xml with ${files.length} URLs`);
