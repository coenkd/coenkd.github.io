/* Oefenen met zouten – bediening van de pagina. */
(function () {
  'use strict';
  const Z = window.Zouten;
  const $ = id => document.getElementById(id);
  const OPSLAG = 'zouten-oefenen-v1';

  const el = {
    kiezer: $('kiezer'), soort: $('soort'), vraag: $('vraag'), invoerblok: $('invoerblok'),
    invoer: $('invoer'), hulp: $('hulp'), voorbeeld: $('voorbeeld'), keuzes: $('keuzes'),
    controleer: $('controleer'), geen: $('geen'), hint: $('hint'), toon: $('toon'),
    volgende: $('volgende'), feedback: $('feedback'), uitleg: $('uitleg'), score: $('score'), reset: $('reset'),
  };

  // ---- opgeslagen voortgang ----
  let opslag;
  try { opslag = JSON.parse(localStorage.getItem(OPSLAG)) || {}; } catch (e) { opslag = {}; }
  opslag.stats = opslag.stats || {};
  // Nieuwe soorten opgaven staan meteen aan, ook bij wie al eerder oefende.
  const alleSoorten = Object.keys(Z.SOORTEN);
  const bekend = opslag.bekend || alleSoorten.filter(s => s !== 'indamp');
  opslag.aan = (opslag.aan || alleSoorten).filter(s => alleSoorten.includes(s));
  for (const s of alleSoorten) if (!bekend.includes(s) && !opslag.aan.includes(s)) opslag.aan.push(s);
  if (!opslag.aan.length) opslag.aan = alleSoorten;
  opslag.bekend = alleSoorten;
  opslag.reeks = opslag.reeks || 0;
  function bewaar() { try { localStorage.setItem(OPSLAG, JSON.stringify(opslag)); } catch (e) { /* privémodus */ } }

  // ---- keuze van soorten opgaven ----
  for (const [sleutel, s] of Object.entries(Z.SOORTEN)) {
    const lab = document.createElement('label');
    lab.className = 'chip';
    lab.innerHTML = `<input type="checkbox" value="${sleutel}"><span>${s.kort}</span>`;
    const cb = lab.querySelector('input');
    cb.checked = opslag.aan.includes(sleutel);
    cb.addEventListener('change', () => {
      const aan = [...el.kiezer.querySelectorAll('input:checked')].map(i => i.value);
      if (!aan.length) { cb.checked = true; return; }
      opslag.aan = aan;
      bewaar();
      if (!aan.includes(huidig.soort)) nieuweVraag();
    });
    el.kiezer.appendChild(lab);
  }

  // ---- vragen ----
  let huidig = null;
  let staat = {};
  const recent = [];

  function nieuweVraag() {
    let v;
    for (let i = 0; i < 20; i++) {
      v = Z.maak(opslag.aan[Math.floor(Math.random() * opslag.aan.length)]);
      if (!recent.includes(v.vraag)) break;
    }
    recent.push(v.vraag);
    if (recent.length > 8) recent.shift();
    huidig = v;
    staat = { geteld: false, klaar: false };

    el.soort.textContent = Z.SOORTEN[v.soort].titel;
    el.vraag.innerHTML = v.vraag;
    el.feedback.className = 'feedback';
    el.feedback.innerHTML = '';
    el.uitleg.className = 'uitleg';
    el.uitleg.innerHTML = '';
    el.volgende.hidden = true;
    el.controleer.hidden = false;
    el.hint.hidden = false;
    el.toon.hidden = false;
    el.geen.hidden = !v.geenKnop;

    const keuze = v.invoer === 'keuze';
    el.invoerblok.hidden = keuze;
    el.controleer.hidden = keuze;
    el.keuzes.innerHTML = '';
    if (keuze) {
      v.keuzes.forEach((tekst, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = tekst;
        b.addEventListener('click', () => verwerk(i));
        el.keuzes.appendChild(b);
      });
      el.keuzes.querySelector('button').focus();
    } else {
      el.invoer.value = '';
      el.invoer.placeholder = v.placeholder || '';
      el.hulp.hidden = v.invoer !== 'vergelijking';
      el.voorbeeld.innerHTML = '';
      el.invoer.focus();
    }
  }

  function tel(goed) {
    if (staat.geteld) return;
    staat.geteld = true;
    const s = opslag.stats[huidig.soort] || (opslag.stats[huidig.soort] = { g: 0, t: 0 });
    s.t++;
    if (goed) { s.g++; opslag.reeks++; } else { opslag.reeks = 0; }
    bewaar();
    toonScore();
  }

  function verwerk(antwoord) {
    if (staat.klaar) return;
    const r = huidig.controleer(antwoord);
    tel(r.ok);
    if (r.ok) {
      staat.klaar = true;
      el.feedback.className = 'feedback goed';
      el.feedback.innerHTML = 'Goed!' + (r.noot ? ' ' + r.noot : '');
      el.controleer.hidden = true;
      el.geen.hidden = true;
      el.hint.hidden = true;
      el.volgende.hidden = false;
      el.volgende.focus();
    } else {
      el.feedback.className = 'feedback fout';
      el.feedback.innerHTML = r.msg;
      if (huidig.invoer !== 'keuze') el.invoer.focus();
    }
  }

  function toonUitleg(kop, html) {
    el.uitleg.className = 'uitleg zichtbaar';
    el.uitleg.innerHTML = `<div class="kop">${kop}</div>${html}`;
  }

  el.controleer.addEventListener('click', () => verwerk(el.invoer.value));
  el.geen.addEventListener('click', () => verwerk(true));
  el.hint.addEventListener('click', () => toonUitleg('Hint', huidig.hint));
  el.toon.addEventListener('click', () => {
    tel(false);
    toonUitleg('Uitwerking', huidig.uitwerking);
    staat.klaar = true;
    el.controleer.hidden = true;
    el.geen.hidden = true;
    el.hint.hidden = true;
    el.toon.hidden = true;
    el.keuzes.querySelectorAll('button').forEach(b => { b.disabled = true; });
    el.volgende.hidden = false;
    el.volgende.focus();
  });
  el.volgende.addEventListener('click', nieuweVraag);

  el.invoer.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (staat.klaar) nieuweVraag(); else verwerk(el.invoer.value);
  });
  el.invoer.addEventListener('input', () => {
    el.voorbeeld.innerHTML = Z.voorbeeld(el.invoer.value, huidig.invoer);
  });
  el.hulp.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const t = b.dataset.tekst;
    const i = el.invoer.selectionStart ?? el.invoer.value.length;
    const j = el.invoer.selectionEnd ?? i;
    el.invoer.value = el.invoer.value.slice(0, i) + t + el.invoer.value.slice(j);
    el.invoer.focus();
    el.invoer.setSelectionRange(i + t.length, i + t.length);
    el.invoer.dispatchEvent(new Event('input'));
  });

  // ---- score ----
  function toonScore() {
    let g = 0, t = 0;
    for (const s of Object.values(opslag.stats)) { g += s.g; t += s.t; }
    el.score.innerHTML = t
      ? `Goed in één keer: <b>${g}</b> van de <b>${t}</b>` + (opslag.reeks > 1 ? ` · <b>${opslag.reeks}</b> op rij goed` : '')
      : 'Nog geen vragen gemaakt.';
  }
  el.reset.addEventListener('click', () => {
    if (!confirm('Je score wissen?')) return;
    opslag.stats = {};
    opslag.reeks = 0;
    bewaar();
    toonScore();
  });

  toonScore();
  nieuweVraag();
})();
