// Renders window.DECK as A4 sheets of 9 cards. Groups can be switched on and off; Palermo deals roles for N players.
(() => {
  const D = window.DECK;
  const form = document.getElementById('pick');
  const sheets = document.getElementById('sheets');
  const summary = document.getElementById('summary');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const brand = '<div class="brand">Βραδιά Παρέας · kmeletiou.me</div>';

  function sizeClass(text) { return text.length > 90 ? ' xlong' : text.length > 38 ? ' long' : ''; }

  function cardHTML(c) {
    if (c.html) return c.html;
    if (c.list) {
      return `<div class="card list"><div class="top">${esc(c.top)}</div><div class="text">${esc(c.text)}</div>
        <ol class="${c.list.length > 16 ? 'three' : c.list.length > 10 ? 'two' : ''}">${c.list.map(a => `<li>${esc(a)}</li>`).join('')}</ol>${brand}</div>`;
    }
    return `<div class="card${c.kind ? ' ' + c.kind : ''}"><div class="top">${esc(c.top)}</div>
      <div class="text${sizeClass(c.text)}">${esc(c.text)}</div>${brand}</div>`;
  }

  function render(cards) {
    const pages = [];
    for (let i = 0; i < cards.length; i += 9) pages.push(`<section class="sheet">${cards.slice(i, i + 9).map(cardHTML).join('')}</section>`);
    sheets.innerHTML = pages.join('');
    summary.textContent = `${cards.length} κάρτες · ${pages.length} ${pages.length === 1 ? 'σελίδα' : 'σελίδες'}`;
  }

  if (D.palermo) {
    const P = D.palermo;
    form.innerHTML = `<label>Παίκτες <input type="number" id="n" min="6" max="16" value="10"></label>
      <label><input type="checkbox" id="doctor" checked> Γιατρός</label>
      <label><input type="checkbox" id="script" checked> Κάρτα αφηγητή</label>`;
    const role = (key, killer) => ({ html: `<div class="card role${killer ? ' killer' : ''}"><div class="top">Παλέρμο</div>
      <div class="emoji">${{ revealedKiller: '🔪', hiddenKiller: '🗡️', informant: '👀', doctor: '🩺', citizen: '🏠' }[key]}</div>
      <div class="text">${esc(P.names[key])}</div><div class="blurb">${esc(P.blurbs[key])}</div>${brand}</div>` });
    const update = () => {
      const n = Math.min(16, Math.max(6, +document.getElementById('n').value || 10));
      const killers = n >= 15 ? 4 : n >= 12 ? 3 : 2;
      const doctor = document.getElementById('doctor').checked;
      const cards = [role('revealedKiller', true)];
      for (let i = 1; i < killers; i++) cards.push(role('hiddenKiller', true));
      cards.push(role('informant'));
      if (doctor) cards.push(role('doctor'));
      while (cards.length < n) cards.push(role('citizen'));
      if (document.getElementById('script').checked) {
        cards.push({ html: `<div class="card script"><div class="top">Αφηγητής · η σειρά της νύχτας</div>
          <ol>${P.narrator.map(l => `<li>${esc(l)}</li>`).join('')}</ol>${brand}</div>` });
      }
      render(cards);
    };
    form.addEventListener('input', update);
    update();
  } else {
    form.innerHTML = D.groups.map((g, i) => `<label><input type="checkbox" data-i="${i}" checked> ${esc(g.name)} (${g.cards.length})</label>`).join('');
    const update = () => {
      const on = [...form.querySelectorAll('input:checked')].map(x => D.groups[+x.dataset.i]);
      render(on.flatMap(g => g.cards));
    };
    form.addEventListener('change', update);
    update();
  }
  document.getElementById('print').addEventListener('click', () => window.print());
})();
