#!/usr/bin/env node
/**
 * Bilingual (TR / EN) Single-Canonical Sitemap & Static Route Generator
 *
 * Implements Steps 4 & 6 of the Scientific Reputation Roadmap:
 * - Indexes strictly Turkish (tr) and English (en) flagship works + open-source projects
 * - Emits clean reciprocal hreflang (tr, en, x-default) inside /public/sitemap.xml and /dist/sitemap.xml
 * - Emits clean /public/robots.txt and /dist/robots.txt (zero untranslated language sitemaps)
 * - Generates /dist/en/index.html static entry shell with English metadata
 * - Preserves Google Search Console verification file (/google5d3436c931b6024c.html)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const FLAGSHIP_SRC = path.join(ROOT, 'src', 'data', 'flagshipCorpus.ts');
const CANONICAL_ORIGIN = (
  process.env.VITE_CANONICAL_DOMAIN || 'https://emrepelit-sciphi.ai.studio'
).replace(/\/+$/, '');

function extractFlagshipSlugs() {
  if (!fs.existsSync(FLAGSHIP_SRC)) return [];
  const raw = fs.readFileSync(FLAGSHIP_SRC, 'utf-8');
  const slugs = [];
  const regex = /slug:\s*'([a-z0-9-]+)'/g;
  let match;
  while ((match = regex.exec(raw)) !== null) {
    if (!slugs.includes(match[1])) slugs.push(match[1]);
  }
  return slugs;
}

function buildSitemapXml(slugs) {
  const today = new Date().toISOString().slice(0, 10);
  const urlEntries = [];

  const addBilingualPair = (trPath, enPath, priority, changefreq = 'monthly') => {
    const trUrl = `${CANONICAL_ORIGIN}${trPath}`;
    const enUrl = `${CANONICAL_ORIGIN}${enPath}`;
    for (const loc of [trUrl, enUrl]) {
      urlEntries.push(
        `  <url>\n` +
          `    <loc>${loc}</loc>\n` +
          `    <lastmod>${today}</lastmod>\n` +
          `    <changefreq>${changefreq}</changefreq>\n` +
          `    <priority>${priority}</priority>\n` +
          `    <xhtml:link rel="alternate" hreflang="tr" href="${trUrl}" />\n` +
          `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />\n` +
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${trUrl}" />\n` +
          `  </url>`
      );
    }
  };

  // Primary bilingual hubs
  addBilingualPair('/', '/en/', '1.0', 'weekly');
  addBilingualPair('/projects/sciphi-clone', '/en/projects/sciphi-clone', '0.9', 'monthly');
  addBilingualPair('/projects/holo-kapu', '/en/projects/holo-kapu', '0.8', 'monthly');

  // 26 Curated Flagship Works (TR + EN reciprocal hreflang)
  for (const slug of slugs) {
    addBilingualPair(`/tr/makale/${slug}`, `/en/article/${slug}`, '0.85', 'monthly');
  }

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${urlEntries.join('\n')}\n` +
    `</urlset>\n`
  );
}

function buildRobotsTxt() {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /*?section=',
    'Disallow: /*?tab=',
    '',
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

function run() {
  const slugs = extractFlagshipSlugs();
  const sitemapXml = buildSitemapXml(slugs);
  const robotsTxt = buildRobotsTxt();

  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf-8');

  if (fs.existsSync(DIST_DIR)) {
    fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
    fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8');

    const distIndexPath = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(distIndexPath)) {
      const baseHtml = fs.readFileSync(distIndexPath, 'utf-8');
      const enHtml = baseHtml
        .replace('<html lang="tr">', '<html lang="en">')
        .replace(
          /<link rel="canonical" href="[^"]*"\s*\/>/,
          `<link rel="canonical" href="${CANONICAL_ORIGIN}/en/" />`
        )
        .replace(
          /<title>[^<]*<\/title>/,
          '<title>Emre Pelit Sci-Phil — Philosophy of Science, Kalam &amp; Technical Simulation Archive</title>'
        );
      const enDir = path.join(DIST_DIR, 'en');
      fs.mkdirSync(enDir, { recursive: true });
      fs.writeFileSync(path.join(enDir, 'index.html'), enHtml, 'utf-8');
    }
  }

  console.log(
    `[prerender] Clean TR/EN single-canonical sitemap generated (${slugs.length} flagship works × 2 languages + hubs, canonical=${CANONICAL_ORIGIN}).`
  );
}

run();
