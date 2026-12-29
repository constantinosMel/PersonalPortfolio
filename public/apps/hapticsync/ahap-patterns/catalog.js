// Search, categories and QR codes on the pattern catalog. Without it the page still lists everything.
const filter = document.querySelector('.pattern-filter');
const search = filter.querySelector('.pattern-search');
const chips = [...filter.querySelectorAll('.pattern-chips button')];
const count = filter.querySelector('.pattern-count');
const sections = [...document.querySelectorAll('.pattern-section')];
const cards = [...document.querySelectorAll('.pattern-section .pattern-card')].map(card => {
    const section = card.closest('.pattern-section');
    const text = [card.querySelector('h3'), card.querySelector('p'), section.querySelector('h2')].map(e => e.textContent).join(' ');
    return { card, category: section.id, text: text.toLowerCase() };
});
let category = '';

function update() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const item of cards) {
        const match = (!category || item.category === category) && words.every(word => item.text.includes(word));
        item.card.hidden = !match;
        if (match) shown++;
    }
    for (const section of sections) section.hidden = !section.querySelector('.pattern-card:not([hidden])');
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.value === category));
    count.textContent = shown === 0 ? 'No patterns match. Try another word or category.'
        : shown === cards.length ? `${shown} patterns` : `${shown} of ${cards.length} patterns`;
}

search.addEventListener('input', update);
for (const chip of chips) chip.addEventListener('click', () => { category = chip.value; update(); });
filter.hidden = false;
update();

const dialog = document.querySelector('.pattern-qr-dialog');
if (dialog.showModal) {
    for (const link of document.querySelectorAll('.pattern-qr')) {
        link.setAttribute('role', 'button');
        const open = event => {
            event.preventDefault();
            const name = link.closest('.pattern-card').querySelector('h3').textContent;
            dialog.querySelector('h2').textContent = name;
            const image = dialog.querySelector('img');
            image.src = link.getAttribute('href');
            image.alt = `QR code that opens ${name} on an iPhone`;
            dialog.showModal();
        };
        link.addEventListener('click', event => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey) open(event);
        });
        link.addEventListener('keydown', event => { if (event.key === ' ') open(event); });
    }
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
