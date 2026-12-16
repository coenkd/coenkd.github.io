/* Oefenen met zouten – bediening van de pagina. */
(function () {
  'use strict';
  // Een pagina kan een eigen set opgaven aanbieden (window.Oefenset); anders de zoutenset.
  const Z = window.Oefenset || window.Zouten;
  const $ = id => document.getElementById(id);
  const OPSLAG = document.body.dataset.opslag || 'zouten-oefenen-v1';

  const el = {
    kiezer: $('kiezer'), soort: $('soort'), intro: $('intro'), gedaan: $('gedaan'), vraag: $('vraag'),
    invoerblok: $('invoerblok'), invoer: $('invoer'), eenheid: $('eenheid'), hulp: $('hulp'),
    voorbeeld: $('voorbeeld'), keuzes: $('keuzes'), tabel: $('tabel'),
    controleer: $('controleer'), geen: $('geen'), hint: $('hint'), toon: $('toon'), stapvoorstap: $('stapvoorstap'),
    volgende: $('volgende'), feedback: $('feedback'), uitleg: $('uitleg'), score: $('score'), reset: $('reset'),
  };

  // ---- opgeslagen voortgang ----
  let opslag;
  try { opslag = JSON.parse(localStorage.getItem(OPSLAG)) || {}; } catch (e) { opslag = {}; }
  opslag.stats = opslag.stats || {};
  opslag.reeks = opslag.reeks || 0;
  // Nieuwe soorten opgaven staan meteen aan, ook bij wie al eerder oefende.
  const alleSoorten = Object.keys(Z.SOORTEN);
  const LATER_TOEGEVOEGD = Z.laterToegevoegd || ['indamp', 'molariteit', 'afwegen', 'ionconc', 'overmaat', 'beperkend', 'bepaling'];
  const bekend = opslag.bekend || alleSoorten.filter(s => !LATER_TOEGEVOEGD.includes(s));
  opslag.aan = (opslag.aan || alleSoorten).filter(s => alleSoorten.includes(s));
  for (const s of alleSoorten) if (!bekend.includes(s) && !opslag.aan.includes(s)) opslag.aan.push(s);
  if (!opslag.aan.length) opslag.aan = alleSoorten;
  opslag.bekend = alleSoorten;
  function bewaar() { try { localStorage.setItem(OPSLAG, JSON.stringify(opslag)); } catch (e) { /* privémodus */ } }

  // ---- keuze van soorten opgaven, per groep ----
  // Staat niets aan, dan vraagt de kaart om een keuze; bij het herladen staat dan weer alles aan.
  function leesKeuze() {
    const aan = [...el.kiezer.querySelectorAll('input[type=checkbox]:checked')].map(i => i.value);
    opslag.aan = aan;
    bewaar();
    if (!aan.length) toonLeeg();
    else if (!huidig || !aan.includes(huidig.soort)) nieuweVraag();
    return true;
  }
  function zetAlles(aan) {
    el.kiezer.querySelectorAll('input[type=checkbox]').forEach(c => { c.checked = aan; });
    leesKeuze();
  }
  {
    const rij = document.createElement('div');
    rij.className = 'groep alles';
    rij.innerHTML = '<span class="groepkop">Alle opgaven</span><div class="chips">' +
      '<button type="button" class="allesknop" data-aan="1">Alles aan</button>' +
      '<button type="button" class="allesknop" data-aan="0">Alles uit</button></div>';
    rij.querySelectorAll('button').forEach(b => b.addEventListener('click', () => zetAlles(b.dataset.aan === '1')));
    el.kiezer.appendChild(rij);
  }
  const groepen = [...new Set(alleSoorten.map(s => Z.SOORTEN[s].groep))];
  for (const groep of groepen) {
    const rij = document.createElement('div');
    rij.className = 'groep';
    const kop = document.createElement('button');
    kop.type = 'button';
    kop.className = 'groepkop';
    kop.textContent = groep;
    kop.title = `Alle opgaven bij ${groep} aan of uit`;
    rij.appendChild(kop);
    const chips = document.createElement('div');
    chips.className = 'chips';
    for (const sleutel of alleSoorten.filter(s => Z.SOORTEN[s].groep === groep)) {
      const lab = document.createElement('label');
      lab.className = 'chip';
      lab.innerHTML = `<input type="checkbox" value="${sleutel}"><span>${Z.SOORTEN[sleutel].kort}</span>`;
      const cb = lab.querySelector('input');
      cb.checked = opslag.aan.includes(sleutel);
      cb.addEventListener('change', () => { if (!leesKeuze()) cb.checked = true; });
      chips.appendChild(lab);
    }
    kop.addEventListener('click', () => {
      const cbs = [...chips.querySelectorAll('input')];
      const zet = !cbs.every(c => c.checked);
      const oud = cbs.map(c => c.checked);
      cbs.forEach(c => { c.checked = zet; });
      if (!leesKeuze()) cbs.forEach((c, i) => { c.checked = oud[i]; });
    });
    rij.appendChild(chips);
    el.kiezer.appendChild(rij);
  }

  // ---- vragen ----
  let huidig = null;   // de opgave
  let stappen = [];    // stappen van de opgave (1 bij een gewone vraag)
  let staat = {};
  const recent = [];
  const LETTERS = 'abcdefghijkl';

  function toonLeeg() {
    huidig = null;
    stappen = [];
    staat = { wacht: true };
    el.soort.textContent = 'Geen opgaven gekozen';
    el.intro.hidden = true;
    el.gedaan.innerHTML = '';
    el.vraag.hidden = false;
    el.vraag.innerHTML = 'Alle soorten opgaven staan uit. Zet hierboven minstens één soort aan (of kies <b>Alles aan</b>).';
    for (const k of ['invoerblok', 'keuzes', 'tabel', 'controleer', 'geen', 'hint', 'stapvoorstap', 'toon', 'volgende']) if (el[k]) el[k].hidden = true;
    el.feedback.className = 'feedback';
    el.feedback.innerHTML = '';
    el.uitleg.className = 'uitleg';
    el.uitleg.innerHTML = '';
  }

  function nieuweVraag() {
    let v;
    for (let i = 0; i < 20; i++) {
      v = Z.maak(opslag.aan[Math.floor(Math.random() * opslag.aan.length)], opslag.aan);
      const sleutel = v.intro || v.vraag;
      if (!recent.includes(sleutel)) break;
    }
    recent.push(v.intro || v.vraag);
    if (recent.length > 8) recent.shift();
    huidig = v;
    stappen = v.stappen || [v];
    staat = { geteld: false, stap: 0, wacht: false, direct: false, stapsgewijs: false };
    // Rekenopgaven met meerdere stappen: eerst alleen het eindantwoord vragen.
    // Stappen met 'altijd' (zoals 'Welk type opgave is dit?') komen daar wel eerst.
    const laatste = stappen[stappen.length - 1];
    staat.vanaf = 0;
    while (staat.vanaf < stappen.length && stappen[staat.vanaf].altijd) staat.vanaf++;
    staat.eind = laatste.invoer === 'getal' ? laatste : laatste.direct || null;
    if (stappen.length - staat.vanaf < 2) staat.eind = null;
    el.soort.textContent = Z.SOORTEN[v.soort].titel;
    el.intro.innerHTML = v.intro || '';
    el.intro.hidden = !v.intro;
    el.gedaan.innerHTML = '';
    el.feedback.className = 'feedback';
    el.feedback.innerHTML = '';
    toonStap();
  }

  const huidigeStap = () => staat.direct ? staat.eind : stappen[staat.stap];

  function toonStap() {
    staat.direct = !!staat.eind && !staat.stapsgewijs && staat.stap === staat.vanaf;
    const s = huidigeStap();
    const meer = stappen.length > 1;
    staat.wacht = false;
    el.vraag.innerHTML = staat.direct
      ? `${s.vraag}<div class="direct-uitleg">${s.directTekst || 'Reken het zelf uit en geef het eindantwoord. Lastig? Kies <b>Stap voor stap</b>.'}</div>`
      : (meer ? `<span class="letter">${LETTERS[staat.stap]})</span> ` : '') + s.vraag;
    el.uitleg.className = 'uitleg';
    el.uitleg.innerHTML = '';
    el.volgende.hidden = true;
    el.hint.hidden = !s.hint || staat.direct;
    if (el.stapvoorstap) el.stapvoorstap.hidden = !staat.direct;
    el.toon.hidden = false;
    el.geen.hidden = !s.geenKnop;
    if (s.geenKnop) el.geen.textContent = s.geenTekst || 'Geen neerslag';

    const keuze = s.invoer === 'keuze';
    const tabel = s.invoer === 'tabel';
    el.vraag.hidden = false;
    el.keuzes.hidden = false;
    el.invoerblok.hidden = keuze || tabel;
    el.controleer.hidden = keuze;
    el.keuzes.innerHTML = '';
    if (el.tabel) { el.tabel.hidden = !tabel; el.tabel.innerHTML = ''; }
    if (tabel) {
      bouwTabel(s.tabel);
      const eerste = el.tabel.querySelector('input');
      if (eerste) eerste.focus();
    } else if (keuze) {
      s.keuzes.forEach((html, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = html;
        b.addEventListener('click', () => verwerk(i));
        el.keuzes.appendChild(b);
      });
      el.keuzes.querySelector('button').focus();
    } else {
      el.invoer.value = '';
      el.invoer.placeholder = s.placeholder || '';
      el.invoer.inputMode = s.invoer === 'getal' ? 'decimal' : 'text';
      el.eenheid.textContent = s.eenheid || '';
      el.eenheid.hidden = !s.eenheid;
      el.hulp.hidden = s.invoer !== 'vergelijking';
      el.voorbeeld.innerHTML = '';
      el.invoer.focus();
    }
  }

  // Tabel met invulvakjes (verhoudingstabel, tabel onder een reactievergelijking).
  function bouwTabel(t) {
    const metLabels = t.rijen.some(r => r.label);
    let html = t.boven || '';
    html += `<table class="rekentabel ${t.klasse || ''}"><thead><tr>`;
    if (metLabels) html += `<th class="rijlabel">${t.kolomKop || ''}</th>`;
    html += t.kolommen.map(k => `<th>${k}</th>`).join('') + '</tr></thead><tbody>';
    let i = 0;
    for (const rij of t.rijen) {
      html += '<tr>' + (metLabels ? `<td class="rijlabel">${rij.label || ''}</td>` : '');
      for (const cel of rij.cellen) {
        const attr = (cel && cel.rowspan ? ` rowspan="${cel.rowspan}"` : '') + (cel && cel.klasse ? ` class="${cel.klasse}"` : '');
        if (!cel) html += '<td></td>';
        else if (cel.chk) html += `<td><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-i="${i++}" aria-label="${cel.naam.replace(/<[^>]*>/g, '')}"></td>`;
        else html += `<td${attr}>${cel.tekst}</td>`;
      }
      html += '</tr>';
    }
    el.tabel.innerHTML = html + '</tbody></table>';
  }
  const tabelVakjes = () => [...el.tabel.querySelectorAll('input')];
  function controleerNu() {
    const s = huidigeStap();
    if (s.invoer === 'tabel') verwerk(tabelVakjes().map(v => v.value));
    else verwerk(el.invoer.value);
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

  // Een stap is af (goed of via de uitwerking): zet hem in het lijstje en ga door.
  function stapAf(s) {
    if (stappen.length > 1) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="letter">${staat.direct ? '→' : LETTERS[staat.stap] + ')'}</span> ${s.vraag} <span class="antw">${s.kort || ''}</span>`;
      el.gedaan.appendChild(li);
      // De stap staat nu in het lijstje: de open vraag en het invoervak kunnen weg.
      el.vraag.hidden = true;
      el.invoerblok.hidden = true;
      el.keuzes.hidden = true;
      if (el.tabel) el.tabel.hidden = true;
    }
    if (el.tabel) tabelVakjes().forEach(v => { v.disabled = true; });
    const laatste = staat.direct || staat.stap === stappen.length - 1;
    if (laatste) tel(true);
    if (el.stapvoorstap) el.stapvoorstap.hidden = true;
    staat.wacht = true;
    el.controleer.hidden = true;
    el.geen.hidden = true;
    el.hint.hidden = true;
    el.toon.hidden = true;
    el.keuzes.querySelectorAll('button').forEach(b => { b.disabled = true; });
    el.volgende.textContent = laatste ? 'Volgende vraag →' : 'Volgende stap →';
    el.volgende.hidden = false;
    el.volgende.focus();
  }

  function verwerk(antwoord) {
    if (staat.wacht || !huidig) return;
    const s = huidigeStap();
    const r = s.controleer(antwoord);
    if (r.ok) {
      el.feedback.className = 'feedback goed';
      el.feedback.innerHTML = (staat.direct ? 'Goed, in één keer het eindantwoord!' : 'Goed!') + (r.noot ? ' ' + r.noot : '');
      if (staat.direct) {
        stapAf(s);
        el.toon.hidden = false;   // de volledige uitwerking mag je dan nog bekijken
      } else if (stappen.length > 1 && staat.stap < stappen.length - 1) {
        // Meteen door naar de volgende stap.
        stapAfStil(s);
      } else {
        stapAf(s);
      }
    } else {
      tel(false);
      el.feedback.className = 'feedback fout';
      el.feedback.innerHTML = staat.direct
        ? r.msg.replace(' Gebruik de hint of bekijk de uitwerking.', '') + ' Lukt het niet? Kies <b>Stap voor stap</b>.'
        : r.msg;
      if (s.invoer === 'tabel') {
        const vakjes = tabelVakjes();
        vakjes.forEach((v, i) => v.classList.toggle('fout', (r.fout || []).includes(i)));
        const eerste = vakjes[(r.fout || [0])[0]];
        if (eerste) { eerste.focus(); eerste.select(); }
      } else if (s.invoer !== 'keuze') el.invoer.focus();
    }
  }

  function stapAfStil(s) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="letter">${LETTERS[staat.stap]})</span> ${s.vraag} <span class="antw">${s.kort || ''}</span>`;
    el.gedaan.appendChild(li);
    staat.stap++;
    toonStap();
  }

  function toonUitleg(kop, html) {
    el.uitleg.className = 'uitleg zichtbaar';
    el.uitleg.innerHTML = `<div class="kop">${kop}</div>${html}`;
  }

  el.controleer.addEventListener('click', controleerNu);
  if (el.tabel) {
    // Enter: naar het volgende lege vakje, of controleren als alles is ingevuld.
    el.tabel.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target.matches('input')) return;
      e.preventDefault();
      if (staat.wacht) { el.volgende.click(); return; }
      const vakjes = tabelVakjes();
      const i = vakjes.indexOf(e.target);
      const leeg = vakjes.slice(i + 1).concat(vakjes.slice(0, i + 1)).find(v => !v.value.trim());
      if (leeg) leeg.focus(); else controleerNu();
    });
    el.tabel.addEventListener('input', e => e.target.classList.remove('fout'));
  }
  el.geen.addEventListener('click', () => verwerk(true));
  el.hint.addEventListener('click', () => toonUitleg('Hint', huidigeStap().hint));
  // Volledige uitwerking van alle stappen vanaf de eindvraag.
  const heleUitwerking = () => stappen.slice(staat.vanaf).map((s, i) =>
    `<p><b>${LETTERS[staat.vanaf + i]})</b> ${s.vraag}<br>${s.uitwerking}</p>`).join('');
  if (el.stapvoorstap) el.stapvoorstap.addEventListener('click', () => {
    staat.stapsgewijs = true;
    el.feedback.className = 'feedback';
    el.feedback.innerHTML = '';
    toonStap();
  });
  el.toon.addEventListener('click', () => {
    if (staat.direct) {
      // Hele uitwerking; na een goed eindantwoord telt dat niet als fout.
      toonUitleg('Uitwerking', heleUitwerking());
      el.toon.hidden = true;
      if (staat.wacht) return;
      tel(false);
      el.feedback.className = 'feedback';
      stapAf(staat.eind);
      el.toon.hidden = true;
      return;
    }
    const s = stappen[staat.stap];
    tel(false);
    el.feedback.className = 'feedback';
    toonUitleg('Uitwerking', s.uitwerking);
    stapAf(s);
  });
  el.volgende.addEventListener('click', () => {
    if (!staat.direct && staat.stap < stappen.length - 1) {
      staat.stap++;
      el.feedback.className = 'feedback';
      toonStap();
    } else {
      nieuweVraag();
    }
  });

  el.invoer.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (!huidig) return;
    if (staat.wacht) el.volgende.click(); else verwerk(el.invoer.value);
  });
  el.invoer.addEventListener('input', () => {
    const s = huidigeStap();
    if (s.invoer === 'getal') {
      const g = Z.leesGetal(el.invoer.value);
      el.voorbeeld.innerHTML = g && /[eE×x*·^]|10[-+]/.test(el.invoer.value) ? Z.getal(g.v, Math.max(g.sig, 1)) + ' ' + (s.eenheid || '') : '';
    } else {
      el.voorbeeld.innerHTML = Z.voorbeeld(el.invoer.value, s.invoer);
    }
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

  // Formules tussen \( … \) netjes opmaken met KaTeX (als die op de pagina is geladen).
  function wiskunde(root) {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(root, {
      delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }],
      throwOnError: false,
    });
  }
  const kaart = el.vraag.closest('section') || document.body;
  const kijker = new MutationObserver(() => {
    kijker.disconnect();
    wiskunde(kaart);
    kijker.observe(kaart, { childList: true, subtree: true });
  });
  wiskunde(document.body);
  kijker.observe(kaart, { childList: true, subtree: true });

  toonScore();
  nieuweVraag();
})();
