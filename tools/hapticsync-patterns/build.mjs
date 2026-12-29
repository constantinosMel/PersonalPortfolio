// Builds HapticSync's pattern pages: the library, one page per topic, the featured cards on the app page and the sitemap.
//   node tools/hapticsync-patterns/build.mjs [YYYY-MM-DD]     (the date goes in the sitemap; default: today)
// Edit patterns.json, pages.mjs or swift/, never the generated HTML. The .ahap and QR files are made by hand.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pages } from './pages.mjs';

const root = new URL('../../', import.meta.url), here = new URL('./', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const write = (path, text) => writeFileSync(new URL(path, root), text);
const SITE = 'https://kmeletiou.me', LIBRARY = '/apps/hapticsync/ahap-patterns/', APP = '/apps/hapticsync';
const STORE = 'https://apps.apple.com/app/hapticsync-vibration-studio/id6743813963';
const BADGE = 'https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83';
const TOTAL = 62; // presets in the app's library (HapticPresets.swift)
const CATEGORIES = ['Interface', 'Notifications', 'Games', 'Impacts', 'Nature', 'Rhythm', 'Devices'];
const FEATURED = ['success', 'coin', 'explosion', 'thunder', 'four-on-the-floor', 'camera-shutter'];
const today = process.argv[2] ?? new Date().toLocaleDateString('sv-SE');

const escape = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The website's own link reader and timeline, drawn into text instead of a page
class Element {
    constructor(name) { this.name = name; this.attributes = []; this.children = []; this.textContent = ''; }
    setAttribute(key, value) { this.attributes.push(` ${key}="${escape(typeof value === 'number' ? +value.toFixed(2) : value)}"`); }
    append(...children) { this.children.push(...children); }
    toString() { return `<${this.name}${this.attributes.join('')}>${escape(this.textContent)}${this.children.join('')}</${this.name}>`; }
}
globalThis.document = { createElementNS: (_, name) => new Element(name) };
const load = path => import('data:text/javascript,' + encodeURIComponent(read(path)));
const { readHaptic } = await load('public/js/haptic-link.js');
const { LAYOUTS, measure, gradients, drawing } = await load('public/js/haptic-timeline.js');

const patterns = JSON.parse(readFileSync(new URL('patterns.json', here), 'utf8'));
for (const pattern of patterns) {
    pattern.haptic = await readHaptic(new URL(pattern.link).searchParams.get('h'));
    pattern.timeline = measure(pattern.haptic);
    pattern.page = pages.find(page => page.patterns.includes(pattern.id));
    const { taps, holds, single, words } = pattern.timeline;
    pattern.facts = [taps.length && words.taps, holds.length && words.holds, !single && words.length].filter(Boolean).join(', ');
}
const byId = Object.fromEntries(patterns.map(pattern => [pattern.id, pattern]));
const bySlug = Object.fromEntries(pages.map(page => [page.slug, page]));
const swift = name => readFileSync(new URL(`swift/${name}.swift`, here), 'utf8').trimEnd();
const free = patterns.filter(pattern => !pattern.madeForSite).length;

const colors = (...layouts) => `<svg class="timeline-colors" aria-hidden="true">${layouts.map(gradients).join('')}</svg>`;
const small = pattern => `<svg class="timeline-small" viewBox="0 0 260 ${LAYOUTS.small.height}" aria-hidden="true">${drawing(260, pattern.timeline, LAYOUTS.small).join('')}</svg>`;
const code = (text, label) => `<pre class="pattern-code" tabindex="0" role="region" aria-label="${label}"><code>${escape(text)}</code></pre>`;
const pageUrl = page => LIBRARY + page.slug;

const appPage = read('public/apps/hapticsync/index.html');
const header = appPage.slice(appPage.indexOf('    <header'), appPage.indexOf('    <main'));
const footer = appPage.slice(appPage.indexOf('    <footer'));

function head({ title, description, path, og = title, extra = '' }) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}">
    <link rel="canonical" href="${SITE}${path}">
    <meta property="og:title" content="${escape(og)}">
    <meta property="og:description" content="${escape(description)}">
    <meta property="og:url" content="${SITE}${path}">
    <meta property="og:image" content="${SITE}/assets/images/apps/hapticsync.png">
    <link rel="icon" type="image/png" href="/assets/images/apps/favIcon.png">
    <link rel="stylesheet" href="/styles/main.css">
    <link rel="stylesheet" href="/styles/app-pages.css">
    <link rel="stylesheet" href="/styles/haptic-timeline.css">
    <link rel="stylesheet" href="/apps/hapticsync/patterns.css?v=2">
${extra}</head>
`;
}

const feelIt = pattern => `<a class="cta-primary" href="${pattern.link}" aria-label="Feel it: ${escape(pattern.name)}">Feel it</a>`;
const download = pattern => `<a class="cta-secondary" href="${LIBRARY}${pattern.id}.ahap" download="${pattern.id}.ahap" aria-label="Get .ahap: ${escape(pattern.name)}">Get .ahap</a>`;

function card(pattern, inLibrary) {
    const buttons = [feelIt(pattern)];
    if (inLibrary) buttons.push(download(pattern), `<a class="cta-secondary pattern-qr" href="${LIBRARY}${pattern.id}-qr.svg" aria-label="QR code: ${escape(pattern.name)}">QR code</a>`);
    return `
                <div class="pattern-card"${inLibrary ? ` id="${pattern.id}"` : ''}>
                    ${small(pattern)}
                    <h3>${escape(pattern.name)}</h3>
                    <p>${escape(pattern.summary)}</p>
                    <p class="pattern-meta">${pattern.facts}${inLibrary && pattern.madeForSite ? ', made for this page' : ''}</p>
                    <p class="pattern-more"><a href="${pageUrl(pattern.page)}">${escape(pattern.page.link)}</a></p>
                    <div class="pattern-buttons">
                        ${buttons.join('\n                        ')}
                    </div>
                </div>`;
}

const safari = 'On your iPhone, use Safari: open the App Clip card if it appears, or tap Open in the HapticSync banner at the top. Then tap Feel It.';
const badge = `<a href="${STORE}"><img class="app-store-badge" src="${BADGE}" width="156" alt="Download on the App Store"></a>`;

// The library
function library() {
    const n = patterns.length;
    const description = `${n} free .ahap haptic patterns for iPhone apps and games: taps, success and error, coins, explosions, rain, drums and more. Feel each one on your iPhone and play it with Core Haptics.`;
    const sections = CATEGORIES.map(category => `
        <div class="pattern-section" id="${category.toLowerCase()}">
            <h2>${category}</h2>
            <div class="pattern-grid">${patterns.filter(pattern => pattern.category === category).map(pattern => card(pattern, true)).join('')}
            </div>
        </div>
`).join('');
    return `${head({ title: `${n} free AHAP haptic patterns for iOS, with Swift code – HapticSync`, og: `${n} free AHAP haptic patterns for iOS`, description, path: LIBRARY,
        extra: `    <script type="module" src="${LIBRARY}catalog.js"></script>\n` })}<body>
${header}    <main class="app-page">
        ${colors(LAYOUTS.small)}
        <div class="app-hero">
            <h1>Free AHAP patterns</h1>
            <p>${n} haptics for iPhone apps and games. Feel each one on your phone, download its .ahap file and play it with Core Haptics.</p>
        </div>

        <div class="patterns-head">
            <p>Feel it opens the pattern's HapticSync page. ${safari}<span class="on-computer"> On a computer, use a pattern's QR code instead.</span></p>
            <p>In the timelines, teal pins are taps and blue shapes are continuous vibrations with their fades. Taller is stronger.</p>
        </div>

        <div class="pattern-filter" role="search" hidden>
            <input class="pattern-search" type="search" placeholder="Search patterns" aria-label="Search patterns" autocomplete="off">
            <div class="pattern-chips" role="group" aria-label="Category">
                <button type="button" value="" aria-pressed="true">All</button>${CATEGORIES.map(category => `
                <button type="button" value="${category.toLowerCase()}" aria-pressed="false">${category}</button>`).join('')}
            </div>
            <p class="pattern-count" role="status"></p>
        </div>
${sections}
        <div class="patterns-text" id="swift">
            <h2>Play an .ahap file in Swift</h2>
            <p>Add the file to your Xcode project, check that it belongs to your app target, and use this player:</p>
            ${code(swift('HapticPlayer'), 'Swift code')}
            <p>Then call it where the moment happens:</p>
            ${code('HapticPlayer.shared.play("success")', 'Swift example call')}
        </div>

        <div class="patterns-text">
            <h2>If you don't feel anything</h2>
            <ul>
                <li>Use a real iPhone. The Simulator, iPad and Mac don't play haptics.</li>
                <li>Check that System Haptics are on in Settings › Sounds &amp; Haptics.</li>
            </ul>
        </div>

        <div class="patterns-text">
            <h2>Make your own</h2>
            <p>Open a pattern in <a href="${APP}">HapticSync</a> to change its timing, intensity and sharpness, or draw a new one on the timeline and export it as .ahap or Kotlin code. The app's library has ${TOTAL} patterns. ${free} of them are free and on this page, and the rest come with HapticSync Pro.</p>
            ${badge}
        </div>
    </main>

    <dialog class="pattern-qr-dialog" aria-labelledby="qr-name">
        <h2 id="qr-name"></h2>
        <img width="270" height="270" alt="">
        <p>Scan with your iPhone's camera</p>
        <button class="cta-secondary" type="button">Close</button>
    </dialog>

${footer}`;
}

// A topic page
const seconds = value => `${Number(value.toFixed(3))} s`;
const percent = value => `${Number((value * 100).toFixed(1))}%`;

function values(pattern) {
    const { events } = pattern.haptic, lasting = events.some(event => event.continuous);
    const fades = event => [event.fadeIn > 0.001 && `fades in for ${seconds(event.duration * event.fadeIn)}`, event.fadeOut > 0.001 && `fades out for ${seconds(event.duration * event.fadeOut)}`].filter(Boolean).join(', ');
    const rows = events.map(event => `
                        <tr><td>${seconds(event.time)}</td><td>${event.continuous ? 'Continuous' : 'Tap'}</td>${lasting ? `<td>${event.continuous ? [seconds(event.duration), fades(event)].filter(Boolean).join(', ') : '–'}</td>` : ''}<td>${percent(event.intensity)}</td><td>${percent(event.sharpness)}</td></tr>`).join('');
    const table = `<div class="pattern-table" tabindex="0" role="region" aria-label="Values of ${escape(pattern.name)}">
                <table>
                    <thead><tr><th scope="col">Starts</th><th scope="col">Event</th>${lasting ? '<th scope="col">Length</th>' : ''}<th scope="col">Intensity</th><th scope="col">Sharpness</th></tr></thead>
                    <tbody>${rows}
                    </tbody>
                </table>
            </div>`;
    return events.length > 12 ? `<details class="pattern-details">
            <summary>All ${events.length} events in ${escape(pattern.name)}</summary>
            ${table}
            </details>` : table;
}

function example(pattern, alone) {
    const { taps, holds, single, words } = pattern.timeline, name = escape(pattern.name);
    return `
        <div class="pattern-example" id="${pattern.id}">${alone ? '' : `
            <h2>${name}</h2>`}
            <figure class="haptic-timeline" aria-label="Timeline of ${name}: ${pattern.facts}. The exact values are in the table.">
                <div class="timeline-key" aria-hidden="true">${taps.length ? `<span class="key-tap">${words.taps}</span>` : ''}${holds.length ? `<span class="key-hold">${words.holds}</span>` : ''}${single ? '' : `<span class="timeline-length">${words.length}</span>`}</div>
                <svg class="timeline-static" viewBox="0 0 340 ${LAYOUTS.full.height}" aria-hidden="true">${drawing(340, pattern.timeline).join('')}</svg>
            </figure>
            <div class="pattern-buttons">
                ${feelIt(pattern)}
                ${download(pattern)}
            </div>
            <div class="pattern-scan on-computer">
                <img src="${LIBRARY}${pattern.id}-qr.svg" width="112" height="112" loading="lazy" alt="QR code that opens ${name} on an iPhone">
                <span>On a computer? Scan this with your iPhone's camera to feel ${name}.</span>
            </div>
            ${values(pattern)}
        </div>`;
}

function topic(page) {
    const items = page.patterns.map(id => byId[id]);
    const fill = html => html.replace(/\{([a-z-]+)\}/g, (_, slug) => { if (!bySlug[slug]) throw new Error(`${page.slug}: no page ${slug}`); return pageUrl(bySlug[slug]); });
    const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['HapticSync', APP], ['Free AHAP patterns', LIBRARY], [page.h1, pageUrl(page)]]
        .map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) };
    const files = items.map(item => `HapticPlayer.shared.play("${item.id}")`).join('\n');
    return `${head({ title: page.title, description: page.description, path: pageUrl(page),
        extra: `    <script type="application/ld+json">${JSON.stringify(crumbs).replace(/</g, '\\u003c')}</script>\n` })}<body>
${header}    <main class="app-page pattern-page">
        ${colors(LAYOUTS.full, LAYOUTS.small)}
        <nav class="pattern-crumbs" aria-label="Breadcrumb"><a href="${APP}">HapticSync</a> › <a href="${LIBRARY}">Free AHAP patterns</a></nav>
        <h1>${escape(page.h1)}</h1>
        <p class="pattern-intro">${fill(page.intro)}</p>
${items.map(item => example(item, items.length === 1)).join('\n')}
        <p class="pattern-hint">Feel it opens a page for the haptic. ${safari}</p>
        <p class="pattern-app">Get HapticSync to play, change and export haptics like this one.</p>
        ${badge}

        <div class="patterns-text">
            <h2>When to use it</h2>
            ${fill(page.use)}
        </div>

        <div class="patterns-text">
            <h2>Swift code</h2>
            <p>${fill(page.code)}</p>
            ${code(swift(page.slug), 'Swift code')}${page.call ? `
            ${code(page.call, 'Swift example call')}` : ''}
            <p>To play the ${items.length > 1 ? 'files' : 'file'} as ${items.length > 1 ? 'they are' : 'it is'}, add ${items.length > 1 ? 'them' : 'it'} to your app target and call:</p>
            ${code(files, 'Swift call for the file')}
            <details class="pattern-details">
                <summary>The HapticPlayer class</summary>
                ${code(swift('HapticPlayer'), 'HapticPlayer class')}
            </details>
        </div>

        <div class="patterns-text">
            <h2>Make it yours</h2>
            <ul>${page.change.map(tip => `
                <li>${fill(tip)}</li>`).join('')}
            </ul>
            <p>You can edit the .ahap file as text, or open the haptic in HapticSync and move it around on a timeline while you feel the changes. Creating and editing are free, and so are your first 3 exports.</p>
            ${badge}
        </div>

        <div class="patterns-text">
            <h2>Related haptics</h2>
            <div class="pattern-related">${page.related.map(slug => bySlug[slug]).map(other => `
                <a href="${pageUrl(other)}">${small(byId[other.patterns[0]])}<span>${escape(other.link)}</span></a>`).join('')}
            </div>
            <p class="patterns-more"><a class="cta-secondary" href="${LIBRARY}">Browse all ${patterns.length} free haptics</a></p>
        </div>
    </main>

${footer}`;
}

// Every pattern has a page, its files and a true description
for (const pattern of patterns) {
    if (!pattern.page) throw new Error(`${pattern.id} has no page`);
    if (pattern.haptic.name !== pattern.name) throw new Error(`${pattern.id}: the link says ${pattern.haptic.name}`);
    for (const file of [`${pattern.id}.ahap`, `${pattern.id}-qr.svg`]) if (!existsSync(new URL(`public${LIBRARY}${file}`, root))) throw new Error(`${file} is missing`);
}

const start = '        <!-- Pattern cards: built by tools/hapticsync-patterns -->\n', end = '        <!-- End of pattern cards -->\n';
if (!appPage.includes(start) || !appPage.includes(end)) throw new Error('The app page has lost its pattern card markers');
write('public/apps/hapticsync/index.html', appPage.slice(0, appPage.indexOf(start)) + start + `        ${colors(LAYOUTS.small)}
        <div class="patterns-head">
            <h2>Feel a few patterns</h2>
            <p>Tap Feel it on your iPhone to open a haptic in HapticSync, then play it there.</p>
        </div>
        <div class="pattern-grid">${FEATURED.map(id => card(byId[id], false)).join('')}
        </div>
        <p class="patterns-more"><a class="cta-secondary" href="${LIBRARY}">Browse all ${patterns.length} free haptics</a></p>
` + appPage.slice(appPage.indexOf(end)));
write(`public${LIBRARY}index.html`, library());
for (const page of pages) write(`public${pageUrl(page)}.html`, topic(page));
write('public/hapticsync-sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[APP, LIBRARY, ...pages.map(pageUrl)].map(path => `  <url><loc>${SITE}${path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log(`${patterns.length} patterns, ${pages.length} pages, ${pages.length + 2} addresses in the sitemap`);
