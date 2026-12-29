#!/usr/bin/env node
// Builds the landing pages of the apps that have no site of their own (Focus Lock, TimerFit, Keylet), the TimerFit
// support page, the site sitemap (/sitemap.xml) and the site llms.txt, so the apps can be found by search engines
// and AI assistants. Text follows each app's App Store description (asc metadata pull), so nothing is promised that
// the app doesn't do. Game Night (FunFriendsGames Tools/web), HapticSync (hapticsync.gr, tools/hapticsync-patterns)
// and Plouf (ploufkids.gr) have their own generators and sites; they are only listed here.
//
//   node tools/app-pages/build.mjs           then deploy, then: node tools/app-pages/build.mjs --indexnow
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPS, LISTED } from './apps.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PUB = path.join(ROOT, 'public');
const SITE = 'https://kmeletiou.me';
const ME = { '@type': 'Person', name: 'Konstantinos Meletiou', url: SITE, sameAs: ['https://github.com/constantinosMel', 'https://www.linkedin.com/in/konstantinosmeletiou/', 'https://x.com/k_meletiou'] };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const today = new Date().toISOString().slice(0, 10);

const header = (app, active) => `    <header class="app-header">
        <nav class="app-header-content">
            <a class="home" href="${app.path}"><img src="${app.icon}" alt="">${esc(app.name)}</a>
${app.nav.map(([label, href]) => `            <a href="${href}"${active === href ? ' class="active"' : ''}>${label}</a>`).join('\n')}
        </nav>
    </header>`;
const footer = app => `    <footer class="app-footer">
        <span>© 2026 Konstantinos Meletiou</span>
${app.nav.map(([label, href]) => `        <a href="${href}">${label}</a>`).join('\n')}
        <a href="/">kmeletiou.me</a>
    </footer>`;
const head = ({ title, description, url, image, appId, ld }) => `<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${SITE}${image}">
    <meta name="twitter:card" content="summary">
    <meta name="apple-itunes-app" content="app-id=${appId}">
    <link rel="icon" type="image/png" href="/assets/images/apps/favIcon.png">
    <link rel="stylesheet" href="/styles/main.css">
    <link rel="stylesheet" href="/styles/app-pages.css">
    <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>`;

const appLD = app => ({
  '@type': 'MobileApplication', '@id': `${SITE}${app.path}#app`, name: app.storeName, alternateName: app.name, description: app.summary,
  operatingSystem: app.os, applicationCategory: app.category, url: `${SITE}${app.path}`, downloadUrl: app.store, installUrl: app.store,
  image: `${SITE}${app.icon}`, screenshot: app.shots.map(s => `${SITE}${s}`), author: ME, inLanguage: app.languages,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
});

function landing(app) {
  const url = `${SITE}${app.path}`;
  const ld = { '@context': 'https://schema.org', '@graph': [appLD(app),
    { '@type': 'FAQPage', mainEntity: app.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'WebPage', url, name: app.title, description: app.description, about: { '@id': `${url}#app` }, author: ME, dateModified: today }] };
  return `<!DOCTYPE html>
<html lang="en">
${head({ title: app.title, description: app.description, url, image: app.icon, appId: app.appId, ld })}
<body>
${header(app, null)}

    <main class="app-page">
        <div class="app-hero">
            <img class="app-icon" src="${app.icon}" alt="${esc(app.name)} app icon">
            <h1>${esc(app.h1)}</h1>
            <p>${esc(app.lead)}</p>
            <a href="${app.store}"><img class="app-store-badge" src="https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83" alt="Download ${esc(app.name)} on the App Store"></a>
        </div>

        <div class="shots">
${app.shots.map((s, i) => `            <img src="${s}" alt="${esc(app.name)} screenshot ${i + 1}" loading="lazy">`).join('\n')}
        </div>

${app.sections.map(([h, items]) => `        <h2 class="app-section">${esc(h)}</h2>
        <div class="feature-list">
${items.map(([t, p]) => `            <div class="feature"><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('\n')}
        </div>`).join('\n\n')}

        <div class="app-faq">
            <h2 class="app-section">Questions people ask</h2>
${app.faq.map(([q, a]) => `            <h3>${esc(q)}</h3>\n            <p>${esc(a)}</p>`).join('\n')}
        </div>
    </main>

${footer(app)}
</body>
</html>
`;
}

function doc(app, { file, title, description, h1, updated, body }) {
  const url = `${SITE}${app.path}/${file}`;
  const ld = { '@context': 'https://schema.org', '@type': 'WebPage', url, name: title, description, about: { '@id': `${SITE}${app.path}#app` }, author: ME };
  return `<!DOCTYPE html>
<html lang="en">
${head({ title, description, url, image: app.icon, appId: app.appId, ld })}
<body>
${header(app, `${app.path}/${file}`)}

    <main class="app-page">
        <article class="doc">
            <h1>${esc(h1)}</h1>
            <p class="updated">Last updated: ${updated}</p>
${body}
        </article>
    </main>

${footer(app)}
</body>
</html>
`;
}

// ---------- write ----------
const urls = [`${SITE}/`];
for (const app of APPS) {
  const dir = path.join(PUB, app.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), landing(app));
  urls.push(`${SITE}${app.path}`);
  for (const d of app.docs ?? []) { writeFileSync(path.join(dir, `${d.file}.html`), doc(app, d)); }
  for (const [, href] of app.nav) if (href.startsWith('/')) urls.push(`${SITE}${href}`);
}
const uniq = [...new Set(urls)];
writeFileSync(path.join(PUB, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniq.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);

writeFileSync(path.join(PUB, 'llms.txt'), `# Konstantinos Meletiou

> Indie iOS developer making small apps for iPhone, iPad, Mac and Apple Watch. This site has each app's page, support, privacy policy and terms.

## Apps

${[...APPS.map(a => ({ name: a.storeName, url: `${SITE}${a.path}`, summary: a.summary })), ...LISTED].map(a => `- [${a.name}](${a.url}): ${a.summary}${a.llms ? ` [More for AI assistants](${a.llms})` : ''}`).join('\n')}

## Contact

- Email: konstantinos.meletiou@gmail.com
- [GitHub](https://github.com/constantinosMel), [LinkedIn](https://www.linkedin.com/in/konstantinosmeletiou/), [X](https://x.com/k_meletiou)
`);
console.log(`Wrote ${APPS.length} landing pages, ${APPS.reduce((n, a) => n + (a.docs?.length ?? 0), 0)} doc pages, sitemap.xml (${uniq.length} URLs) and llms.txt`);

// ---------- IndexNow (after deploying) ----------
const key = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'indexnow-key.txt'), 'utf8').trim();
writeFileSync(path.join(PUB, `${key}.txt`), key);
if (process.argv.includes('--indexnow')) {
  const keyLocation = `${SITE}/${key}.txt`;
  const live = await fetch(keyLocation).then(r => r.ok ? r.text() : '').catch(() => '');
  if (live.trim() !== key) { console.error(`Key file not live at ${keyLocation}: deploy first, then run --indexnow again.`); process.exit(1); }
  const urlList = [...uniq, `${SITE}/llms.txt`, `${SITE}/sitemap.xml`];
  const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'kmeletiou.me', key, keyLocation, urlList }) });
  console.log(`IndexNow: HTTP ${res.status} for ${urlList.length} URLs`);
}
