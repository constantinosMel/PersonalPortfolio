// Renders window.DECK as A4 sheets of 9 cards. Groups can be switched on and off; Palermo deals roles for N players.
(() => {
  const D = window.DECK;
  const form = document.getElementById('pick');
  const sheets = document.getElementById('sheets');
  const summary = document.getElementById('summary');
  const U = D.ui;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const brand = `<div class="brand">${U.brand}</div>`;

  function sizeClass(text) { return text.length > 90 ? ' xlong' : text.length > 38 ? ' long' : ''; }

  function cardHTML(c) {
    if (c.html) return c.html;
    if (c.list) {
      return `<div class="card list ${c.kind ?? ''}"><div class="top">${esc(c.top)}</div><div class="text">${esc(c.text)}</div>
        <ol class="${c.list.length > 16 ? 'three' : c.list.length > 10 ? 'two' : ''}">${c.list.map(a => `<li>${esc(a)}</li>`).join('')}</ol>${brand}</div>`;
    }
    return `<div class="card${c.kind ? ' ' + c.kind : ''}"><div class="top">${esc(c.top)}</div>
      <div class="text${sizeClass(c.text)}">${esc(c.text)}</div>${brand}</div>`;
  }

  function render(cards) {
    const pages = [];
    for (let i = 0; i < cards.length; i += 9) pages.push(`<section class="sheet">${cards.slice(i, i + 9).map(cardHTML).join('')}</section>`);
    sheets.innerHTML = pages.join('');
    summary.textContent = `${cards.length} ${U.cards} · ${pages.length} ${pages.length === 1 ? U.page : U.pages}`;
  }

  if (D.palermo) {
    const P = D.palermo;
    form.innerHTML = `<label>${U.players} <input type="number" id="n" min="4" max="16" value="10"></label>
      <label><input type="checkbox" id="doctor" checked> ${U.doctor}</label>
      <label><input type="checkbox" id="script" checked> ${U.script}</label>`;
    const role = (key, killer) => ({ html: `<div class="card role${killer ? ' killer' : ''}"><div class="top">${U.game}</div>
      <div class="emoji">${{ revealedKiller: '🔪', killer: '🔪', hiddenKiller: '🗡️', informant: '👀', doctor: '🩺', citizen: '🏠' }[key]}</div>
      <div class="text">${esc(P.names[key])}</div><div class="blurb">${esc(P.blurbs[key])}</div>${brand}</div>` });
    const update = () => {
      const n = Math.min(16, Math.max(4, +document.getElementById('n').value || 10));
      // 4–5 players: a small game, one killer and always a Doctor (as in the app).
      const small = n <= 5;
      const killers = small ? 1 : n >= 15 ? 4 : n >= 12 ? 3 : 2;
      const doctorBox = document.getElementById('doctor');
      doctorBox.disabled = small;
      const doctor = small || doctorBox.checked;
      const cards = [role(small ? 'killer' : 'revealedKiller', true)];
      for (let i = 1; i < killers; i++) cards.push(role('hiddenKiller', true));
      if (!small) cards.push(role('informant'));
      if (doctor) cards.push(role('doctor'));
      while (cards.length < n) cards.push(role('citizen'));
      if (document.getElementById('script').checked) {
        const lines = small ? P.narratorSmall : P.narrator;
        cards.push({ html: `<div class="card script"><div class="top">${U.narrator}</div>
          <ol>${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ol>${brand}</div>` });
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
