/* Reactiewarmte met bindingsenergieën (vwo 4): structuurformules, bindingen verbreken en vormen
   (Binas tabel 58), ΔE en een energiediagram. Losstaand: gebruikt alleen de gedeelde opmaak. */
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Binas 7e editie, tabel 58: bindingsenergie in 10^5 J/mol (per mol binding), in de volgorde van Binas.
  // ---------------------------------------------------------------------------
  const BINAS = [
    ['H–H', -4.36], ['F–F', -1.53], ['Cl–Cl', -2.43], ['Br–Br', -1.93], ['I–I', -1.51], ['O=O', -4.98],
    ['O–O (H₂O₂)', -2.13], ['S–S', -2.64], ['N≡N', -9.45], ['N–N', -0.85], ['H–F', -5.63], ['H–Cl', -4.32],
    ['H–Br', -3.66], ['H–I', -2.99],
    ['H···O (H-brug)', -0.22], ['H–O (H₂O)', -4.635], ['H–O (alcohol)', -4.5], ['H–S (H₂S)', -3.44],
    ['H–Se (H₂Se)', -2.77], ['H–Te (H₂Te)', -2.44], ['N–H (NH₃)', -3.91], ['N–H (amine)', -3.9],
    ['P–H (PH₃)', -3.22], ['As–H (AsH₃)', -2.45], ['P–Cl (PCl₃)', -3.32], ['P–Br (PBr₃)', -2.78], ['P–I (PI₃)', -2.14],
    ['C–F', -4.4], ['C–Cl', -3.3], ['C–Br', -2.8], ['C–I', -2.4], ['C–O (fenol)', -3.7], ['C=O (CO₂)', -8.04],
    ['C=O (overige)', -8.0], ['C–O', -3.5], ['C–S', -2.6], ['C–N', -2.8], ['C–N (benzeenamine)', -4.5],
    ['C=N', -6.2], ['C≡N', -8.9],
    ['C–H (aldehyde)', -3.6], ['C–H (overige)', -4.1], ['C–C', -3.5], ['C=C', -6.1], ['C≡C', -8.3],
    ['C–C (benzeen)', -5.05], ['C–Si', -3.0],
  ];
  const E = Object.fromEntries(BINAS);
  const basis = k => k.replace(/ \(.*\)$/, '');
  const TEKEN = { 1: '–', 2: '=', 3: '≡' };

  // ---------------------------------------------------------------------------
  // Moleculen: atomen [element, x, y] en bindingen [i, j, bindingsgraad].
  // ---------------------------------------------------------------------------
  const twee = (a, b, o) => ({ atomen: [[a, 0, 0], [b, 1, 0]], bindingen: [[0, 1, o]] });
  const MOL = {
    H2: { naam: 'waterstof', ...twee('H', 'H', 1) },
    O2: { naam: 'zuurstof', ...twee('O', 'O', 2) },
    N2: { naam: 'stikstof', ...twee('N', 'N', 3) },
    F2: { naam: 'fluor', ...twee('F', 'F', 1) },
    Cl2: { naam: 'chloor', ...twee('Cl', 'Cl', 1) },
    Br2: { naam: 'broom', ...twee('Br', 'Br', 1) },
    I2: { naam: 'jood', ...twee('I', 'I', 1) },
    HF: { naam: 'waterstoffluoride', ...twee('H', 'F', 1) },
    HCl: { naam: 'waterstofchloride', ...twee('H', 'Cl', 1) },
    HBr: { naam: 'waterstofbromide', ...twee('H', 'Br', 1) },
    HI: { naam: 'waterstofjodide', ...twee('H', 'I', 1) },
    H2O: { naam: 'water', atomen: [['H', 0, 0], ['O', 1, 0], ['H', 2, 0]], bindingen: [[0, 1, 1], [1, 2, 1]] },
    CO2: { naam: 'koolstofdioxide', atomen: [['O', 0, 0], ['C', 1, 0], ['O', 2, 0]], bindingen: [[0, 1, 2], [1, 2, 2]] },
    NH3: { naam: 'ammoniak', atomen: [['H', 0, 0], ['N', 1, 0], ['H', 2, 0], ['H', 1, 1]], bindingen: [[1, 0, 1], [1, 2, 1], [1, 3, 1]] },
    CH4: { naam: 'methaan', atomen: [['C', 1, 1], ['H', 1, 0], ['H', 0, 1], ['H', 2, 1], ['H', 1, 2]], bindingen: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
    C2H6: { naam: 'ethaan', atomen: [['C', 1, 1], ['C', 2, 1], ['H', 0, 1], ['H', 1, 0], ['H', 1, 2], ['H', 2, 0], ['H', 2, 2], ['H', 3, 1]],
      bindingen: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]] },
    C3H8: { naam: 'propaan', atomen: [['C', 1, 1], ['C', 2, 1], ['C', 3, 1], ['H', 0, 1], ['H', 1, 0], ['H', 1, 2], ['H', 2, 0], ['H', 2, 2], ['H', 3, 0], ['H', 3, 2], ['H', 4, 1]],
      bindingen: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1], [2, 9, 1], [2, 10, 1]] },
    C2H4: { naam: 'etheen', atomen: [['C', 1, 1], ['C', 2, 1], ['H', 0.3, 0.35], ['H', 0.3, 1.65], ['H', 2.7, 0.35], ['H', 2.7, 1.65]],
      bindingen: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] },
    C2H2: { naam: 'ethyn', atomen: [['H', 0, 0], ['C', 1, 0], ['C', 2, 0], ['H', 3, 0]], bindingen: [[0, 1, 1], [1, 2, 3], [2, 3, 1]] },
    CH3OH: { naam: 'methanol', atomen: [['C', 1, 1], ['O', 2, 1], ['H', 3, 1], ['H', 1, 0], ['H', 0, 1], ['H', 1, 2]],
      bindingen: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1]] },
    C2H5OH: { naam: 'ethanol', atomen: [['C', 1, 1], ['C', 2, 1], ['O', 3, 1], ['H', 4, 1], ['H', 0, 1], ['H', 1, 0], ['H', 1, 2], ['H', 2, 0], ['H', 2, 2]],
      bindingen: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]] },
    C4H10: { naam: '2-methylpropaan', atomen: [['C', 1, 1], ['C', 2, 1], ['C', 3, 1], ['C', 2, 2], ['H', 0, 1], ['H', 1, 0], ['H', 1, 2], ['H', 2, 0], ['H', 4, 1], ['H', 3, 0], ['H', 3, 2], ['H', 1.3, 2.7], ['H', 2, 3], ['H', 2.7, 2.7]],
      bindingen: [[0, 1, 1], [1, 2, 1], [1, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [2, 8, 1], [2, 9, 1], [2, 10, 1], [3, 11, 1], [3, 12, 1], [3, 13, 1]] },
    C4H8: { naam: '2-methylpropeen', atomen: [['C', 1, 1], ['C', 2, 1], ['C', 3, 1], ['C', 2, 2], ['H', 0.3, 0.35], ['H', 0.3, 1.65], ['H', 4, 1], ['H', 3, 0], ['H', 3, 2], ['H', 1.3, 2.7], ['H', 2, 3], ['H', 2.7, 2.7]],
      bindingen: [[0, 1, 2], [1, 2, 1], [1, 3, 1], [0, 4, 1], [0, 5, 1], [2, 6, 1], [2, 7, 1], [2, 8, 1], [3, 9, 1], [3, 10, 1], [3, 11, 1]] },
    C3H6: { naam: 'propeen', atomen: [['C', 1, 1], ['C', 2, 1], ['C', 3, 1], ['H', 0.3, 0.35], ['H', 0.3, 1.65], ['H', 2, 0], ['H', 4, 1], ['H', 3, 0], ['H', 3, 2]],
      bindingen: [[0, 1, 2], [1, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [2, 6, 1], [2, 7, 1], [2, 8, 1]] },
    C3H7OH: { naam: 'propaan-2-ol', atomen: [['C', 1, 1], ['C', 2, 1], ['C', 3, 1], ['O', 2, 2], ['H', 2, 3], ['H', 0, 1], ['H', 1, 0], ['H', 1, 2], ['H', 2, 0], ['H', 4, 1], ['H', 3, 0], ['H', 3, 2]],
      bindingen: [[0, 1, 1], [1, 2, 1], [1, 3, 1], [3, 4, 1], [0, 5, 1], [0, 6, 1], [0, 7, 1], [1, 8, 1], [2, 9, 1], [2, 10, 1], [2, 11, 1]] },
    CH3COOH: { naam: 'ethaanzuur', atomen: [['C', 1, 1], ['C', 2, 1], ['O', 2, 0], ['O', 3, 1], ['H', 4, 1], ['H', 0, 1], ['H', 1, 0], ['H', 1, 2]],
      bindingen: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1], [0, 5, 1], [0, 6, 1], [0, 7, 1]] },
    CH3NH2: { naam: 'methaanamine', atomen: [['C', 1, 1], ['N', 2, 1], ['H', 3, 1], ['H', 2, 2], ['H', 1, 0], ['H', 0, 1], ['H', 1, 2]],
      bindingen: [[0, 1, 1], [1, 2, 1], [1, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1]] },
    CH2O: { naam: 'methanal', atomen: [['C', 1, 1], ['O', 2, 1], ['H', 0.3, 0.35], ['H', 0.3, 1.65]], bindingen: [[0, 1, 2], [0, 2, 1], [0, 3, 1]] },
    CH3Cl: { naam: 'chloormethaan', atomen: [['C', 1, 1], ['Cl', 2, 1], ['H', 1, 0], ['H', 0, 1], ['H', 1, 2]], bindingen: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
    C2H5Cl: { naam: 'chloorethaan', atomen: [['C', 1, 1], ['C', 2, 1], ['Cl', 3, 1], ['H', 0, 1], ['H', 1, 0], ['H', 1, 2], ['H', 2, 0], ['H', 2, 2]],
      bindingen: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1]] },
    C2H4Br2: { naam: '1,2-dibroomethaan', atomen: [['C', 1, 1], ['C', 2, 1], ['Br', 0, 1], ['Br', 3, 1], ['H', 1, 0], ['H', 1, 2], ['H', 2, 0], ['H', 2, 2]],
      bindingen: [[0, 1, 1], [0, 2, 1], [1, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1]] },
  };
  for (const [f, m] of Object.entries(MOL)) m.f = f;

  // Welke regel van Binas 58 hoort bij deze binding in dit molecuul?
  function bindingSleutel(m, [i, j, o]) {
    const a = m.atomen[i][0], b = m.atomen[j][0], t = TEKEN[o];
    const opties = BINAS.map(r => r[0]).filter(k => { const s = basis(k); return s === a + t + b || s === b + t + a; })
      .filter(k => !/fenol|benzeen|H-brug/.test(k));
    if (opties.length === 1) return opties[0];
    const s = basis(opties[0] || '');
    if (s === 'H–O' || s === 'O–H') return m.f === 'H2O' ? 'H–O (H₂O)' : 'H–O (alcohol)';
    if (s === 'C=O') return m.f === 'CO2' ? 'C=O (CO₂)' : 'C=O (overige)';
    if (s === 'N–H' || s === 'H–N') return m.f === 'NH3' ? 'N–H (NH₃)' : 'N–H (amine)';
    if (s === 'C–H' || s === 'H–C') {
      const c = a === 'C' ? i : j;
      const aldehyde = m.bindingen.some(([p, q, g]) => g === 2 && (p === c || q === c) && m.atomen[p === c ? q : p][0] === 'O');
      return aldehyde ? 'C–H (aldehyde)' : 'C–H (overige)';
    }
    throw new Error('Geen Binas-regel voor ' + a + t + b);
  }
  function bindingenVan(m) {
    const n = new Map();
    for (const b of m.bindingen) { const k = bindingSleutel(m, b); n.set(k, (n.get(k) || 0) + 1); }
    return n;
  }

  // ---------------------------------------------------------------------------
  // Reacties. Alle stoffen gasvormig: daarvoor gelden de bindingsenergieën.
  // ---------------------------------------------------------------------------
  const REACTIES = [
    { soort: 'verbranding', naam: 'de volledige verbranding van methaan', links: [[1, 'CH4'], [2, 'O2']], rechts: [[1, 'CO2'], [2, 'H2O']] },
    { soort: 'verbranding', naam: 'de volledige verbranding van etheen', links: [[1, 'C2H4'], [3, 'O2']], rechts: [[2, 'CO2'], [2, 'H2O']] },
    { soort: 'verbranding', naam: 'de volledige verbranding van ethanol', links: [[1, 'C2H5OH'], [3, 'O2']], rechts: [[2, 'CO2'], [3, 'H2O']] },
    { soort: 'verbranding', naam: 'de volledige verbranding van methanal', links: [[1, 'CH2O'], [1, 'O2']], rechts: [[1, 'CO2'], [1, 'H2O']] },
    { soort: 'verbranding', naam: 'de volledige verbranding van ethaanzuur', links: [[1, 'CH3COOH'], [2, 'O2']], rechts: [[2, 'CO2'], [2, 'H2O']] },
    { soort: 'verbranding', naam: 'de verbranding van waterstof', links: [[2, 'H2'], [1, 'O2']], rechts: [[2, 'H2O']] },
    { soort: 'vorming', naam: 'de vorming van waterstofchloride uit de elementen', links: [[1, 'H2'], [1, 'Cl2']], rechts: [[2, 'HCl']] },
    { soort: 'vorming', naam: 'de vorming van waterstofbromide uit de elementen', links: [[1, 'H2'], [1, 'Br2']], rechts: [[2, 'HBr']] },
    { soort: 'vorming', naam: 'de vorming van waterstoffluoride uit de elementen', links: [[1, 'H2'], [1, 'F2']], rechts: [[2, 'HF']] },
    { soort: 'vorming', naam: 'de vorming van ammoniak uit stikstof en waterstof', links: [[1, 'N2'], [3, 'H2']], rechts: [[2, 'NH3']] },
    { soort: 'vorming', naam: 'de ontleding van ammoniak', links: [[2, 'NH3']], rechts: [[1, 'N2'], [3, 'H2']] },
    { soort: 'vorming', naam: 'de ontleding van water', links: [[2, 'H2O']], rechts: [[2, 'H2'], [1, 'O2']] },
    { soort: 'vorming', naam: 'de ontleding van waterstofjodide', links: [[2, 'HI']], rechts: [[1, 'H2'], [1, 'I2']] },
    { soort: 'organisch', naam: 'de reactie van etheen met waterstof', links: [[1, 'C2H4'], [1, 'H2']], rechts: [[1, 'C2H6']] },
    { soort: 'organisch', naam: 'de reactie van etheen met broom', links: [[1, 'C2H4'], [1, 'Br2']], rechts: [[1, 'C2H4Br2']] },
    { soort: 'organisch', naam: 'de reactie van etheen met water', links: [[1, 'C2H4'], [1, 'H2O']], rechts: [[1, 'C2H5OH']] },
    { soort: 'organisch', naam: 'de reactie van etheen met waterstofchloride', links: [[1, 'C2H4'], [1, 'HCl']], rechts: [[1, 'C2H5Cl']] },
    { soort: 'organisch', naam: 'de reactie van propeen met waterstof', links: [[1, 'C3H6'], [1, 'H2']], rechts: [[1, 'C3H8']] },
    { soort: 'organisch', naam: 'de reactie van propeen met water tot propaan-2-ol', links: [[1, 'C3H6'], [1, 'H2O']], rechts: [[1, 'C3H7OH']] },
    { soort: 'organisch', naam: 'de vorming van methaanamine uit methanol en ammoniak', links: [[1, 'CH3OH'], [1, 'NH3']], rechts: [[1, 'CH3NH2'], [1, 'H2O']] },
    { soort: 'organisch', naam: 'de reactie van methaan met chloor', links: [[1, 'CH4'], [1, 'Cl2']], rechts: [[1, 'CH3Cl'], [1, 'HCl']] },
    { soort: 'organisch', naam: 'het kraken van ethaan tot etheen en waterstof', links: [[1, 'C2H6']], rechts: [[1, 'C2H4'], [1, 'H2']] },
  ];
  // Niet te veel tellen: hoogstens zoveel bindingen per reactie (verbreken + vormen samen).
  const MAX_BINDINGEN = 21;
  const SOORTEN = [
    { id: 'verbranding', naam: 'Verbrandingen' },
    { id: 'vorming', naam: 'Vormen en ontleden' },
    { id: 'organisch', naam: 'Additie en kraken' },
  ];
  const METHODEN = [
    { id: 'alles', naam: 'Alle bindingen breken en vormen' },
    { id: 'netto', naam: 'Snel: alleen wat netto verandert' },
  ];
  const STAPPEN = [
    { id: 'structuur', naam: 'Structuurformules kiezen' },
    { id: 'diagram', naam: 'Energiediagram tekenen' },
  ];

  // ---------------------------------------------------------------------------
  // Hulpjes
  // ---------------------------------------------------------------------------
  const r3 = x => Math.round(x * 1000) / 1000;
  function fmt(x, plus) {
    const v = r3(x);
    const s = String(Math.abs(v)).replace('.', ',');
    return (v < 0 ? '−' : plus && v > 0 ? '+' : '') + s;
  }
  // Getal lezen; machten van 10 mogen: 4,98e5, 4,98·10^5, 4,98*10^5, 4,98 x 10⁵.
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
  // Volledig genoteerd, met de macht van 10: in HTML met <sup>, in invulvakken en de tekening met ⁵.
  const T5 = (x, plus) => fmt(x, plus) + '·10<sup>5</sup>';
  const U5 = (x, plus) => fmt(x, plus) + '·10⁵';
  function lees(s) {
    s = String(s || '').trim().replace(/\s/g, '').replace(/[−–]/g, '-').replace(',', '.')
      .replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g, (m, e) => '10^' + [...e].map(c => SUP[c]).join(''))
      .replace(/(\d)[*·x×]10\^/g, '$1e').replace(/[Jj]\/?mol$|J$/, '');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return null;
    return parseFloat(s);
  }
  // Tussenwaarden in 10^5 J/mol: de 10^5 mag weggelaten worden, maar mag ook.
  const lees5 = s => { const v = lees(s); return v !== null && Math.abs(v) >= 1000 ? v / 1e5 : v; };
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const fH = f => f.replace(/(\d+)/g, '<sub>$1</sub>');
  const fU = f => f.replace(/\d/g, d => SUB[d]);
  const term = ([c, f], u) => (c > 1 ? c + ' ' : '') + (u ? fU(f) : fH(f));
  const kant = (t, u) => t.map(x => term(x, u)).join(' + ');
  const vglHTML = r => `${kant(r.links)} → ${kant(r.rechts)}`;
  const kies = a => a[Math.floor(Math.random() * a.length)];
  const schud = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const lijst = a => a.length === 1 ? a[0] : '<ul>' + a.map(x => `<li>${x}</li>`).join('') + '</ul>';

  function atomenTellen(t, metCoef) {
    const n = {};
    for (const [c, f] of t) for (const [, el, k] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) n[el] = (n[el] || 0) + (metCoef ? c : 1) * (k ? +k : 1);
    return n;
  }
  const VOLGORDE = ['C', 'H', 'O', 'N', 'F', 'Cl', 'Br', 'I'];
  const atomenTekst = n => VOLGORDE.filter(e => n[e]).map(e => (n[e] > 1 ? n[e] + ' ' : '') + e).join(' + ');

  // ---------------------------------------------------------------------------
  // Structuurformule als SVG
  // ---------------------------------------------------------------------------
  const U = 32;
  function svgMol(m, bindingen, label) {
    bindingen = bindingen || m.bindingen;
    const xs = m.atomen.map(a => a[1] * U), ys = m.atomen.map(a => a[2] * U);
    const x0 = Math.min(...xs) - 16, y0 = Math.min(...ys) - 14;
    const w = Math.max(...xs) - x0 + 16, h = Math.max(...ys) - y0 + 14;
    let s = `<svg class="mol" viewBox="${x0} ${y0} ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label || 'structuurformule van ' + m.naam)}">`;
    const straal = (el, ux, uy) => Math.abs(ux) * (el.length > 1 ? 13 : 8.5) + Math.abs(uy) * 9.5;
    for (const [i, j, o] of bindingen) {
      const [a, ax, ay] = m.atomen[i], [b, bx, by] = m.atomen[j];
      const x1 = ax * U, y1 = ay * U, x2 = bx * U, y2 = by * U;
      const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
      const r1 = straal(a, ux, uy), r2 = straal(b, ux, uy);
      const offs = o === 1 ? [0] : o === 2 ? [-2.6, 2.6] : [-4.6, 0, 4.6];
      for (const d of offs) {
        const px = -uy * d, py = ux * d;
        s += `<line x1="${(x1 + ux * r1 + px).toFixed(1)}" y1="${(y1 + uy * r1 + py).toFixed(1)}" x2="${(x2 - ux * r2 + px).toFixed(1)}" y2="${(y2 - uy * r2 + py).toFixed(1)}" stroke="currentColor" stroke-width="1.6"/>`;
      }
    }
    for (const [el, x, y] of m.atomen) s += `<text x="${x * U}" y="${y * U}" text-anchor="middle" dominant-baseline="central" font-size="17" fill="currentColor">${el}</text>`;
    return s + '</svg>';
  }
  function structuurVgl(r) {
    const deel = t => t.map(([c, f]) => `<span class="sterm">${c > 1 ? `<span class="coef">${c}</span>` : ''}${svgMol(MOL[f])}</span>`).join('<span class="steken">+</span>');
    return `<div class="structvgl">${deel(r.links)}<span class="steken pijl">→</span>${deel(r.rechts)}</div>`;
  }

  // Foute structuurformules: één binding met een verkeerde bindingsgraad.
  function afleiders(m) {
    const zwaar = m.bindingen.map((b, i) => i).filter(i => { const [p, q] = m.bindingen[i]; return m.atomen[p][0] !== 'H' && m.atomen[q][0] !== 'H'; });
    const kandidaten = [];
    const pool = zwaar.length ? zwaar : m.bindingen.map((b, i) => i);
    for (const i of pool) for (const o of [1, 2, 3]) if (o !== m.bindingen[i][2]) kandidaten.push(m.bindingen.map((b, k) => k === i ? [b[0], b[1], o] : b));
    const uit = [];
    // Veelgemaakte fout bij dubbele en drievoudige bindingen: alles enkel.
    if (m.bindingen.some(b => b[2] > 1)) uit.push(m.bindingen.map(b => [b[0], b[1], 1]));
    for (const k of schud(kandidaten)) {
      if (uit.length >= 2) break;
      if (!uit.some(u => JSON.stringify(u) === JSON.stringify(k))) uit.push(k);
    }
    return uit;
  }

  // ---------------------------------------------------------------------------
  // Berekening per reactie
  // ---------------------------------------------------------------------------
  function bereken(r, netto) {
    const zijde = t => {
      const m = new Map();
      for (const [c, f] of t) {
        for (const [k, n] of bindingenVan(MOL[f])) {
          const e = m.get(k) || { n: 0, zonder: 0, mols: [] };
          e.n += c * n; e.zonder += n; e.mols.push({ c, f, n });
          m.set(k, e);
        }
      }
      return m;
    };
    const alleL = zijde(r.links), alleR = zijde(r.rechts);
    let breek = alleL, vorm = alleR;
    if (netto) {
      // Netto: per regel van Binas het verschil tussen links en rechts.
      breek = new Map(); vorm = new Map();
      for (const k of new Set([...alleL.keys(), ...alleR.keys()])) {
        const l = alleL.get(k), rr = alleR.get(k), d = (l ? l.n : 0) - (rr ? rr.n : 0);
        if (d > 0) breek.set(k, { ...l, n: d, alle: l.n, ander: rr ? rr.n : 0 });
        if (d < 0) vorm.set(k, { ...rr, n: -d, alle: rr.n, ander: l ? l.n : 0 });
      }
    }
    breek.alle = alleL; vorm.alle = alleR;
    const som = m => r3([...m].reduce((s, [k, e]) => s + e.n * Math.abs(E[k]), 0));
    const Eb = som(breek), Ev = -som(vorm);
    return { breek, vorm, Eb, Ev, dE: r3(Eb + Ev), netto: !!netto };
  }

  // ---------------------------------------------------------------------------
  // Opslag (instellingen en score)
  // ---------------------------------------------------------------------------
  const OPSLAG = 'reactiewarmte-v1';
  let opslag;
  try { opslag = JSON.parse(localStorage.getItem(OPSLAG)) || {}; } catch (e) { opslag = {}; }
  opslag.aan = opslag.aan || {};
  for (const x of [...SOORTEN, ...STAPPEN]) if (opslag.aan[x.id] === undefined) opslag.aan[x.id] = true;
  opslag.af = opslag.af || 0; opslag.zelf = opslag.zelf || 0;
  const bewaar = () => { try { localStorage.setItem(OPSLAG, JSON.stringify(opslag)); } catch (e) { /* privémodus */ } };

  // ---------------------------------------------------------------------------
  // Opbouw van de pagina
  // ---------------------------------------------------------------------------
  const $ = s => document.querySelector(s);
  const kaart = $('#opgave');

  function kiezer() {
    const groep = (kop, lijst) => `<div class="groep"><span class="groepkop">${kop}</span><div class="chips">${lijst.map(x =>
      `<label class="chip"><input type="checkbox" data-id="${x.id}" ${opslag.aan[x.id] ? 'checked' : ''}><span>${x.naam}</span></label>`).join('')}</div></div>`;
    $('#kiezer').innerHTML = groep('Reacties', SOORTEN) + groep('Stappen', STAPPEN);
    $('#kiezer').addEventListener('change', e => {
      const id = e.target.dataset.id;
      opslag.aan[id] = e.target.checked;
      for (const g of [SOORTEN]) if (g.some(x => x.id === id) && g.every(x => !opslag.aan[x.id])) { opslag.aan[id] = true; e.target.checked = true; }
      bewaar();
      nieuweOpgave();
    });
  }

  function toonScore() {
    $('#score').innerHTML = `Reacties af: <b>${opslag.af}</b> · helemaal zelf (zonder uitwerking): <b>${opslag.zelf}</b>`;
  }

  // Eén stap van de opgave: eigen knoppen, feedback en uitleg.
  let st;
  function maakFase(o) {
    const s = document.createElement('section');
    s.className = 'fase';
    s.innerHTML = `<h3><span class="nr">Stap ${o.nr}</span> ${o.titel}</h3>${o.tekst ? `<p class="fasetekst">${o.tekst}</p>` : ''}
      <div class="inhoud"></div>
      <div class="knoppen"><button class="hoofd" type="button" data-k="c">Controleer</button><button type="button" data-k="h">Hint</button><button type="button" data-k="u">Uitwerking</button></div>
      <div class="feedback"></div><div class="uitleg"></div>`;
    const fb = s.querySelector('.feedback'), ui = s.querySelector('.uitleg');
    const klaar = () => {
      s.classList.add('klaar');
      s.querySelector('.knoppen').hidden = true;
      s.querySelectorAll('.inhoud input, .inhoud select, .inhoud button').forEach(x => { x.disabled = true; });
      o.klaar();
    };
    s.querySelector('[data-k=c]').onclick = () => {
      const r = o.check();
      fb.className = 'feedback ' + (r.ok ? 'goed' : 'fout');
      fb.innerHTML = r.ok ? (r.msg || 'Goed!') : lijst([].concat(r.msg));
      if (r.ok) klaar();
    };
    s.querySelector('[data-k=h]').onclick = () => {
      ui.className = 'uitleg zichtbaar';
      ui.innerHTML = `<span class="kop">Hint</span><div>${o.hint}</div>`;
    };
    s.querySelector('[data-k=u]').onclick = () => {
      st.uitwerking = true;
      const html = o.toon();
      fb.className = 'feedback'; fb.innerHTML = '';
      ui.className = 'uitleg zichtbaar';
      ui.innerHTML = `<span class="kop">Uitwerking</span><div>${html}</div>`;
      klaar();
    };
    kaart.append(s);
    s.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return s.querySelector('.inhoud');
  }

  // ---------------------------------------------------------------------------
  // Nieuwe opgave
  // ---------------------------------------------------------------------------
  let vorige = null;
  function nieuweOpgave() {
    const pool = REACTIES.filter(r => opslag.aan[r.soort] && r !== vorige);
    const r = kies(pool.length ? pool : REACTIES);
    vorige = r;
    st = { r, c: bereken(r, false), uitwerking: false, nr: 0, netto: false };
    kaart.innerHTML = `<div class="soort">${SOORTEN.find(s => s.id === r.soort).naam}</div>
      <div class="intro-opgave">Bereken met bindingsenergieën (Binas tabel 58) de reactiewarmte ΔE van ${r.naam}${opslag.aan.diagram ? ' en teken het energiediagram' : ''}. Alle stoffen zijn gasvormig.</div>
      <p class="vgl">${vglHTML(r)}</p>`;
    if (opslag.aan.structuur) faseStructuur(); else { toonStructuurVgl(); kiesMethode(); }
  }
  const volgendNr = () => ++st.nr;

  // De leerling kiest zelf de rekenstrategie; beide leveren dezelfde ΔE.
  function kiesMethode() {
    const d = document.createElement('section');
    d.className = 'fase methodekeuze';
    d.innerHTML = `<h3>Hoe ga je rekenen?</h3>
      <p class="fasetekst">Kies je rekenstrategie. Allebei goed: ΔE komt hetzelfde uit.</p>
      <div class="keuzes rij">${METHODEN.map(m => `<button type="button" data-m="${m.id}">${m.naam}</button>`).join('')}</div>`;
    d.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        st.netto = b.dataset.m === 'netto';
        st.c = bereken(st.r, st.netto);
        b.classList.add('gekozen');
        d.querySelectorAll('button').forEach(x => { x.disabled = true; });
        faseBreken();
      };
    });
    kaart.append(d);
    d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function toonStructuurVgl() {
    const d = document.createElement('div');
    d.className = 'structblok';
    d.innerHTML = `<div class="kop">De reactievergelijking in structuurformules</div>${structuurVgl(st.r)}`;
    kaart.append(d);
  }

  // Stap: structuurformules
  function faseStructuur() {
    const r = st.r;
    const mols = [...new Set([...r.links, ...r.rechts].map(t => t[1]))].map(f => MOL[f]);
    const rijen = [];
    const inh = maakFase({
      nr: volgendNr(), titel: 'Structuurformules',
      tekst: 'Teken eerst zelf de structuurformule van elk molecuul op papier. Kies daarna hieronder de juiste.',
      hint: 'Tel bij elk atoom het aantal bindingen (streepjes). Een dubbele binding telt als twee, een drievoudige als drie. H, F, Cl, Br en I: 1 binding; O: 2; N: 3; C: 4.',
      check() {
        const fout = [], leeg = [];
        for (const x of rijen) {
          x.opties.forEach(b => b.classList.remove('fout'));
          if (x.gekozen === null) leeg.push(x.m.naam);
          else if (x.gekozen !== x.goed) { fout.push(x.m.naam); x.opties[x.gekozen].classList.add('fout'); }
        }
        if (leeg.length) return { ok: false, msg: 'Kies bij elk molecuul een structuurformule. Nog niet gekozen: ' + leeg.join(', ') + '.' };
        if (fout.length) return { ok: false, msg: `Niet goed bij: ${fout.join(', ')}. Tel bij elk atoom het aantal bindingen: H 1, O 2, N 3, C 4, halogenen 1.` };
        return { ok: true, msg: 'Goed! Hieronder staat de reactievergelijking in structuurformules. Daarmee tel je de bindingen.' };
      },
      toon() {
        for (const x of rijen) { x.opties.forEach(b => b.classList.remove('gekozen', 'fout')); x.opties[x.goed].classList.add('gekozen'); }
        return 'De juiste structuurformules zijn gemarkeerd. Controleer bij elk atoom het aantal bindingen: H 1, O 2, N 3, C 4, halogenen 1.';
      },
      klaar() { toonStructuurVgl(); kiesMethode(); },
    });
    for (const m of mols) {
      const varianten = schud([m.bindingen, ...afleiders(m)]);
      const rij = document.createElement('div');
      rij.className = 'molrij';
      rij.innerHTML = `<div class="molnaam">${m.naam}<br><span class="formule">${fH(m.f)}</span></div>` +
        varianten.map((b, i) => `<button type="button" class="optie" aria-label="optie ${i + 1} voor ${m.naam}">${svgMol(m, b, 'optie ' + (i + 1))}</button>`).join('');
      const x = { m, gekozen: null, goed: varianten.indexOf(m.bindingen), opties: [...rij.querySelectorAll('.optie')] };
      x.opties.forEach((b, i) => { b.onclick = () => { x.opties.forEach(o => o.classList.remove('gekozen', 'fout')); b.classList.add('gekozen'); x.gekozen = i; }; });
      rijen.push(x);
      inh.append(rij);
    }
  }

  // Tabel voor bindingen verbreken (teken +1) of vormen (teken −1)
  const OPTIES = '<option value="">kies…</option>' + BINAS.map(([k]) => `<option>${k}</option>`).join('');
  function bindTabel(teken) {
    const w = document.createElement('div');
    w.className = 'tabelblok';
    w.innerHTML = `<table class="rekentabel bindtabel"><thead><tr><th>binding (Binas 58)</th><th>aantal</th><th>energie per binding<br><small>(J/mol)</small></th><th>aantal × energie<br><small>(J/mol)</small></th><th></th></tr></thead><tbody></tbody></table>
      <button type="button" class="plus">+ binding</button>
      <p class="totaalrij">Totaal ${teken > 0 ? 'verbreken' : 'vormen'}: <input class="totaal" inputmode="decimal" aria-label="totaal"> J/mol</p>`;
    const tb = w.querySelector('tbody');
    const rij = () => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><select aria-label="binding">${OPTIES}</select></td><td><input class="aantal" inputmode="numeric" aria-label="aantal"></td>
        <td><input class="waarde" inputmode="decimal" aria-label="energie per binding"></td><td><input class="rijtot" inputmode="decimal" aria-label="aantal maal energie"></td><td><button type="button" class="weg" aria-label="rij weghalen">×</button></td>`;
      tr.querySelector('.weg').onclick = () => { if (tb.rows.length > 1) tr.remove(); };
      tb.append(tr);
      return tr;
    };
    rij(); rij();
    w.querySelector('.plus').onclick = () => rij().querySelector('select').focus();
    return {
      el: w,
      rijen: () => [...tb.rows].map(tr => ({ tr, key: tr.querySelector('select').value, aantal: tr.querySelector('.aantal').value, waarde: tr.querySelector('.waarde').value, rijtot: tr.querySelector('.rijtot').value })),
      totaal: () => w.querySelector('.totaal'),
      wis() { w.querySelectorAll('.fout').forEach(x => x.classList.remove('fout')); },
      vul(exp, T) {
        tb.innerHTML = '';
        for (const [k, e] of exp) {
          const tr = rij();
          tr.querySelector('select').value = k;
          tr.querySelector('.aantal').value = e.n;
          tr.querySelector('.waarde').value = U5(teken * Math.abs(E[k]), true);
          tr.querySelector('.rijtot').value = U5(teken * e.n * Math.abs(E[k]), true);
        }
        w.querySelector('.totaal').value = U5(T, true);
      },
    };
  }

  const dicht = (a, b, tol) => Math.abs(a - b) <= (tol || Math.max(0.011, 0.001 * Math.abs(b)));

  function checkTabel(t, exp, teken, T) {
    t.wis();
    const msgs = [], som = new Map();
    const zijde = teken > 0 ? 'links van de pijl (in de beginstoffen)' : 'rechts van de pijl (in de reactieproducten)';
    let ingevuld = 0;
    for (const r of t.rijen()) {
      if (!r.key && !r.aantal.trim() && !r.waarde.trim() && !r.rijtot.trim()) continue;
      ingevuld++;
      const sel = r.tr.querySelector('select'), ia = r.tr.querySelector('.aantal'), iw = r.tr.querySelector('.waarde');
      if (!r.key) { msgs.push('Kies in elke rij een binding.'); sel.classList.add('fout'); continue; }
      const n = lees(r.aantal);
      if (!(n > 0 && Number.isInteger(n))) { msgs.push(`Vul bij ${r.key} het aantal bindingen in (een heel getal).`); ia.classList.add('fout'); }
      else som.set(r.key, (som.get(r.key) || 0) + n);
      const v = lees5(r.waarde), goed = teken * Math.abs(E[r.key]);
      if (v === null) { msgs.push(`Vul bij ${r.key} de energie per binding in (Binas tabel 58).`); iw.classList.add('fout'); }
      else if (dicht(v, goed, 0.006)) { /* goed */ }
      else if (dicht(v, -goed, 0.006)) {
        msgs.push(teken > 0 ? `Bij ${r.key}: een binding verbreken kost energie, dus de waarde is positief. Draai het teken uit Binas om.`
          : `Bij ${r.key}: bij het vormen van een binding komt energie vrij, dus de waarde is negatief (zoals in Binas).`);
        iw.classList.add('fout');
      } else { msgs.push(`Bij ${r.key}: zoek de energie per binding nog eens op in Binas tabel 58.`); iw.classList.add('fout'); }
      // Per rij: aantal × energie per binding (gecontroleerd met de eigen getallen van de leerling).
      const it = r.tr.querySelector('.rijtot'), rt = lees5(r.rijtot);
      if (rt === null) { msgs.push(`Reken bij ${r.key} uit: aantal × energie per binding.`); it.classList.add('fout'); }
      else if (n > 0 && v !== null && !dicht(rt, n * v)) {
        msgs.push(dicht(rt, -n * v) ? `Bij ${r.key}: let op het teken van aantal × energie.` : `Bij ${r.key}: aantal × energie per binding klopt nog niet.`);
        it.classList.add('fout');
      }
    }
    if (!ingevuld) return { ok: false, msg: 'Vul de tabel in: welke bindingen zitten er ' + zijde + ', en hoeveel?' };
    let mist = 0;
    for (const [k, e] of exp) {
      if (!som.has(k)) {
        const alt = [...som.keys()].find(s => !exp.has(s) && basis(s) === basis(k));
        if (alt) msgs.push(`Bij ${alt}: in Binas staan meerdere regels voor ${basis(k)}. Welke hoort bij ${e.mols.map(x => MOL[x.f].naam).join(' en ')}?`);
        else mist++;
      } else if (som.get(k) !== e.n && e.alle !== undefined && som.get(k) === e.alle) {
        msgs.push(`Bij ${k}: ${e.ander} van deze bindingen ${e.ander === 1 ? 'zit' : 'zitten'} ook ${teken > 0 ? 'rechts' : 'links'} van de pijl en ${e.ander === 1 ? 'blijft' : 'blijven'} bestaan. Tel alleen het verschil.`);
      } else if (som.get(k) !== e.n) {
        const mols = e.mols.map(x => MOL[x.f].naam).join(' en ');
        msgs.push(som.get(k) === e.zonder && e.zonder !== e.n
          ? `Het aantal ${k} klopt niet: vergeet de coëfficiënten niet. Twee moleculen hebben twee keer zoveel bindingen.`
          : `Het aantal ${k} klopt niet. Tel nog eens in ${mols} en let op de coëfficiënt.`);
      }
    }
    for (const k of som.keys()) {
      if (exp.has(k) || [...exp.keys()].some(s => basis(s) === basis(k))) continue;
      const andere = teken > 0 ? st.c.vorm : st.c.breek;
      if (st.netto && andere.has(k)) msgs.push(`${k} komt ${teken > 0 ? 'rechts' : 'links'} van de pijl vaker voor: die wordt netto ${teken > 0 ? 'gevormd, niet verbroken' : 'verbroken, niet gevormd'}.`);
      else if (st.netto && exp.alle.has(k)) msgs.push(`${k} zit links en rechts van de pijl even vaak en blijft dus bestaan. Die hoef je niet te ${teken > 0 ? 'verbreken' : 'vormen'}.`);
      else msgs.push(`De binding ${k} zit niet ${zijde}.`);
    }
    if (mist) msgs.push(`Je mist nog ${mist === 1 ? 'een soort binding' : mist + ' soorten bindingen'}. Kijk ${zijde}.`);
    if (msgs.length) return { ok: false, msg: [...new Set(msgs)] };
    const it = t.totaal(), tv = lees5(it.value);
    if (tv === null) { it.classList.add('fout'); return { ok: false, msg: 'De tabel klopt. Tel nu de laatste kolom op: dat is het totaal.' }; }
    if (dicht(tv, T)) return { ok: true };
    it.classList.add('fout');
    if (dicht(tv, -T)) return { ok: false, msg: teken > 0 ? 'Let op het teken: verbreken kost energie, dus het totaal is positief.' : 'Let op het teken: bij vormen komt energie vrij, dus het totaal is negatief.' };
    return { ok: false, msg: 'De tabel klopt, maar het totaal nog niet. Tel de getallen in de laatste kolom op.' };
  }

  function uitwerkingNetto(r, exp, teken, T) {
    const c = st.c, L = c.breek.alle, R = c.vorm.alle;
    const tel = m => [...m].map(([k, e]) => `${e.n} × ${k}`).join(', ');
    const rijen = [...exp].map(([k, e]) => `<li>${e.n} × ${k} (${e.alle} ${teken > 0 ? 'links' : 'rechts'}, ${e.ander} ${teken > 0 ? 'rechts' : 'links'}): ${e.n} × ${T5(teken * Math.abs(E[k]), true)} J/mol = ${T5(teken * e.n * Math.abs(E[k]), true)} J/mol</li>`).join('');
    const blijft = [...L].filter(([k]) => R.has(k)).map(([k, e]) => `${Math.min(e.n, R.get(k).n)} × ${k}`);
    return `<p>Links van de pijl: ${tel(L)}.<br>Rechts van de pijl: ${tel(R)}.</p>
      ${blijft.length ? `<p>Deze bindingen blijven bestaan: ${blijft.join(', ')}. Die tel je niet mee.</p>` : '<p>Er blijft geen enkele binding bestaan: netto worden alle bindingen verbroken en gevormd.</p>'}
      <p>Netto ${teken > 0 ? 'verbroken (positief)' : 'gevormd (negatief)'}:</p><ul>${rijen}</ul>
      <p>Totaal ${teken > 0 ? 'verbreken' : 'vormen'}: <b>${T5(T, true)} J/mol</b></p>`;
  }

  function uitwerkingTabel(r, exp, teken, T) {
    if (st.netto) return uitwerkingNetto(r, exp, teken, T);
    const t = teken > 0 ? r.links : r.rechts;
    const perMol = t.map(([c, f]) => {
      const b = [...bindingenVan(MOL[f])].map(([k, n]) => `${n} × ${k}`).join(', ');
      return `<li>${c > 1 ? c + ' × ' : ''}${fH(f)}: ${b}${c > 1 ? ` (en dat ${c} keer)` : ''}</li>`;
    }).join('');
    const rijen = [...exp].map(([k, e]) => `<li>${e.n} × ${k}: ${e.n} × ${T5(teken * Math.abs(E[k]), true)} J/mol = ${T5(teken * e.n * Math.abs(E[k]), true)} J/mol</li>`).join('');
    return `<p>Bindingen per molecuul:</p><ul>${perMol}</ul><p>Met de coëfficiënten erbij${teken > 0 ? ' (verbreken kost energie: positief)' : ' (vormen levert energie: negatief)'}:</p><ul>${rijen}</ul>
      <p>Totaal ${teken > 0 ? 'verbreken' : 'vormen'}: <b>${T5(T, true)} J/mol</b></p>`;
  }

  function faseBreken() {
    const { c } = st;
    let t;
    const inh = maakFase({
      nr: volgendNr(), titel: st.netto ? 'Bindingen die netto verbroken worden' : 'Bindingen verbreken (voor de pijl)',
      tekst: st.netto ? 'Vergelijk links en rechts van de pijl. Welke bindingen zijn er na de reactie niet meer (of minder)? Alleen die worden netto verbroken. Vul het aantal en de waarde uit Binas tabel 58 in, reken per rij de energie uit en tel op. Verbreken kost energie.'
        : 'Bekijk welke bindingen je allemaal moet breken: alle bindingen in de beginstoffen. Vul per soort binding het aantal in (met de coëfficiënten) en de waarde uit Binas tabel 58, reken per rij de energie uit en tel op. Verbreken kost energie.',
      hint: st.netto ? 'Tel per soort binding hoe vaak hij links en hoe vaak rechts van de pijl voorkomt (mét coëfficiënten). Is het links vaker, dan wordt het verschil netto verbroken. Bindingen die links en rechts even vaak voorkomen, blijven bestaan: die tel je niet mee. Let op: een H–O in water en een H–O in een alcohol zijn verschillende regels in Binas, dus die tellen als verbroken en gevormd. Verbreken kost energie: positief.' : 'Kijk alleen links van de pijl. Tel per molecuul de streepjes van elke soort binding en vermenigvuldig met de coëfficiënt. Binas geeft negatieve waarden: die gelden voor het <i>vormen</i>. Verbreken kost energie, dus de waarde wordt positief. Let op: voor sommige bindingen staan meerdere regels in Binas (bijvoorbeeld H–O in water of in een alcohol). Voor de O–H in een carbonzuur gebruik je H–O (alcohol), voor N–H in een amine de regel N–H (amine).',
      check: () => checkTabel(t, c.breek, 1, c.Eb),
      toon() { t.vul(c.breek, c.Eb); return uitwerkingTabel(st.r, c.breek, 1, c.Eb); },
      klaar: faseVormen,
    });
    t = bindTabel(1);
    inh.append(t.el);
  }

  function faseVormen() {
    const { c } = st;
    let t;
    const inh = maakFase({
      nr: volgendNr(), titel: st.netto ? 'Bindingen die netto gevormd worden' : 'Bindingen vormen (na de pijl)',
      tekst: st.netto ? 'Welke bindingen zijn er na de reactie bijgekomen (of meer)? Alleen die worden netto gevormd. Reken per rij de energie uit en tel op. Bij vormen komt energie vrij.'
        : 'Bekijk welke bindingen je allemaal moet vormen: alle bindingen in de reactieproducten. Reken per rij de energie uit en tel op. Bij vormen komt energie vrij.',
      hint: st.netto ? 'Tel per soort binding hoe vaak hij rechts en hoe vaak links van de pijl voorkomt. Is het rechts vaker, dan wordt het verschil netto gevormd. Bij vormen komt energie vrij: negatief, zoals in Binas.' : 'Kijk alleen rechts van de pijl. Tel per molecuul de bindingen en vermenigvuldig met de coëfficiënt. Bij vormen komt energie vrij: de waarde is negatief, zoals in Binas. Let op: in CO<sub>2</sub> en in H<sub>2</sub>O hebben de bindingen een eigen regel in Binas.',
      check: () => checkTabel(t, c.vorm, -1, c.Ev),
      toon() { t.vul(c.vorm, c.Ev); return uitwerkingTabel(st.r, c.vorm, -1, c.Ev); },
      klaar: faseDeltaE,
    });
    t = bindTabel(-1);
    inh.append(t.el);
  }

  function faseDeltaE() {
    const { c } = st;
    let keuze = null;
    const exo = c.dE < 0;
    const inh = maakFase({
      nr: volgendNr(), titel: 'Reactiewarmte ΔE',
      tekst: `Totaal verbreken: ${fmt(c.Eb, true)}. Totaal vormen: ${fmt(c.Ev, true)}.`,
      hint: 'ΔE = E(verbreken) + E(vormen). Komt er bij het vormen meer energie vrij dan het verbreken kost, dan is ΔE negatief: de reactie is exotherm.',
      check() {
        const inp = inh.querySelector('input'), ruw = lees(inp.value);
        const v = ruw !== null && Math.abs(ruw) >= 1000 ? ruw / 1e5 : ruw;
        inp.classList.remove('fout');
        if (v === null) { inp.classList.add('fout'); return { ok: false, msg: 'Vul ΔE in.' }; }
        if (Math.abs(ruw) < 1000 && dicht(v, c.dE)) { inp.classList.add('fout'); return { ok: false, msg: `Het getal klopt, maar dit is je eindantwoord: neem de 10<sup>5</sup> op. ΔE = ${T5(c.dE, true)} J/mol (typ bijvoorbeeld ${fmt(c.dE).replace('−', '-')}*10^5; dat wordt vanzelf ·10⁵).` }; }
        if (!dicht(v, c.dE)) {
          inp.classList.add('fout');
          if (dicht(v, -c.dE)) return { ok: false, msg: 'Let op het teken. ΔE = E(verbreken) + E(vormen), met verbreken positief en vormen negatief.' };
          if (dicht(v, c.Eb - c.Ev) || dicht(v, c.Ev - c.Eb)) return { ok: false, msg: 'Je hebt de twee getallen bij elkaar opgeteld zonder op het teken te letten. Verbreken is positief, vormen negatief: ΔE = E(verbreken) + E(vormen).' };
          return { ok: false, msg: 'ΔE klopt nog niet. ΔE = E(verbreken) + E(vormen).' };
        }
        if (keuze === null) return { ok: false, msg: 'ΔE klopt. Kies nu: is de reactie exotherm of endotherm?' };
        if (keuze !== exo) return { ok: false, msg: exo ? 'ΔE is negatief: er komt energie vrij. Is dat exotherm of endotherm?' : 'ΔE is positief: de reactie neemt energie op. Is dat exotherm of endotherm?' };
        return { ok: true, msg: `Goed! ΔE = ${T5(c.dE, true)} J per mol reactie (zoals de vergelijking er staat): ${exo ? 'exotherm' : 'endotherm'}.` };
      },
      toon() {
        inh.querySelector('input').value = U5(c.dE, true);
        inh.querySelectorAll('.keuzes button').forEach(b => b.classList.toggle('gekozen', (b.dataset.exo === '1') === exo));
        return `ΔE = E(verbreken) + E(vormen) = ${T5(c.Eb, true)} + (${T5(c.Ev)}) = <b>${T5(c.dE, true)} J/mol</b><br>
          ΔE is ${exo ? 'negatief: bij het vormen komt meer energie vrij dan het verbreken kost. De reactie is <b>exotherm</b>.' : 'positief: het verbreken kost meer energie dan er bij het vormen vrijkomt. De reactie is <b>endotherm</b>.'}`;
      },
      klaar() { if (opslag.aan.diagram) faseDiagram(); else afronden(); },
    });
    inh.innerHTML = `<div class="invoerrij"><label for="de">ΔE =</label><input id="de" class="kort"><span class="eenheid">J/mol</span></div>
      <p class="keuzevraag">Is de reactie exotherm of endotherm?</p>
      <div class="keuzes rij"><button type="button" data-exo="1">exotherm</button><button type="button" data-exo="0">endotherm</button></div>`;
    inh.querySelectorAll('.keuzes button').forEach(b => {
      b.onclick = () => { inh.querySelectorAll('.keuzes button').forEach(x => x.classList.remove('gekozen')); b.classList.add('gekozen'); keuze = b.dataset.exo === '1'; };
    });
  }

  // ---------------------------------------------------------------------------
  // Energiediagram: drie niveaus (beginstoffen op 0, losse atomen, reactieproducten)
  // ---------------------------------------------------------------------------
  function mooiStap(bereik) {
    const ruw = bereik / 8, p = Math.pow(10, Math.floor(Math.log10(ruw)));
    for (const f of [1, 2, 5, 10]) if (f * p >= ruw) return f * p;
    return 10 * p;
  }

  function faseDiagram() {
    const { r, c } = st;
    const W = 900, H = 430, TOP = 28, BOT = 400;
    let stap = mooiStap(c.Eb * 1.6);
    const ymax = Math.ceil(c.Eb * 1.2 / stap) * stap;
    const ymin = -Math.ceil(Math.max(0.5 * ymax, Math.abs(c.dE) * 1.3) / stap) * stap;
    stap = mooiStap(ymax - ymin);
    const Y = v => BOT - (v - ymin) / (ymax - ymin) * (BOT - TOP);
    const V = y => ymin + (BOT - y) / (BOT - TOP) * (ymax - ymin);
    const SLOTS = [[110, 230], [330, 450], [550, 670]];

    const begin = kant(r.links, true), eind = kant(r.rechts, true);
    const atomen = atomenTekst(atomenTellen(r.links, true));
    let fout = atomenTekst(atomenTellen(r.links, false));
    if (fout === atomen) fout = atomenTekst(atomenTellen(r.rechts, false));
    const NA = 'na netto verbreken';
    const labels = schud([...new Set(st.netto ? [begin, eind] : [begin, eind, atomen, fout])]);
    const GOED = [begin, st.netto ? NA : atomen, eind];
    const midNaam = st.netto ? 'het niveau na het (netto) verbreken' : 'de losse atomen';
    const hoogte = [0, null, null];
    const tol = 0.03 * (ymax - ymin);
    let af = false;

    const inh = maakFase({
      nr: volgendNr(), titel: 'Energiediagram',
      tekst: 'Het niveau van de beginstoffen ligt op 0. Kies bij elk niveau wat er staat, en zet het middelste en rechter niveau op de goede hoogte: sleep het streepje of typ de waarde.',
      hint: st.netto ? `Eerst worden de bindingen verbroken die netto verdwijnen. Dat kost ${T5(c.Eb, true)} J/mol, dus dat niveau ligt hoger dan de beginstoffen. Daarna worden de nieuwe bindingen gevormd (${T5(c.Ev, true)} J/mol): de reactieproducten liggen op ΔE ten opzichte van de beginstoffen.`
        : `Eerst worden alle bindingen verbroken: dan heb je losse atomen. Dat kost ${T5(c.Eb, true)} J/mol, dus dat niveau ligt hoger. Daarna worden de nieuwe bindingen gevormd (${T5(c.Ev, true)} J/mol): de reactieproducten liggen op ΔE ten opzichte van de beginstoffen. Bij de losse atomen tel je alle atomen links van de pijl, mét coëfficiënten.`,
      check() {
        const msgs = [];
        const sel = selects.map(s => s.value);
        inh.querySelectorAll('.fout').forEach(x => x.classList.remove('fout'));
        const markeer = (i, wat) => { const x = inh.querySelectorAll('.niveau')[i].querySelector(wat); if (x) x.classList.add('fout'); };
        if (sel.some(s => !s)) msgs.push('Kies bij elk niveau wat er staat.');
        else {
          if (sel[0] !== begin) { msgs.push('Links (op 0) staan de beginstoffen.'); markeer(0, 'select'); }
          if (!st.netto && sel[1] !== atomen) {
            msgs.push(sel[1] === fout ? 'In het midden staan de losse atomen. Tel ze nog eens: alle atomen links van de pijl, mét de coëfficiënten.' : 'Wat heb je als alle bindingen van de beginstoffen verbroken zijn? Dat staat in het midden.');
            markeer(1, 'select');
          }
          if (sel[2] !== eind) { msgs.push('Rechts staan de reactieproducten.'); markeer(2, 'select'); }
        }
        if (hoogte[1] === null || hoogte[2] === null) msgs.push('Zet het middelste en het rechter niveau op hoogte.');
        else {
          if (!dicht(hoogte[1], c.Eb, tol)) {
            msgs.push(dicht(hoogte[1], -c.Eb, tol) ? `Bindingen verbreken kost energie: ${midNaam} ligt hoger dan de beginstoffen.`
              : `Het niveau van ${midNaam} klopt nog niet. Hoeveel energie kost het verbreken van de bindingen?`);
            markeer(1, 'input');
          }
          if (!dicht(hoogte[2], c.dE, tol)) {
            let m = 'Het niveau van de reactieproducten klopt nog niet. Het ligt op ΔE ten opzichte van de beginstoffen.';
            if (dicht(hoogte[2], c.Ev, tol)) m = `Het vormen van de bindingen begint bij ${midNaam}, niet bij 0. De reactieproducten liggen op E(verbreken) + E(vormen) = ΔE.`;
            else if (dicht(hoogte[2], -c.dE, tol)) m = c.dE < 0 ? 'De reactie is exotherm: de reactieproducten liggen lager dan de beginstoffen.' : 'De reactie is endotherm: de reactieproducten liggen hoger dan de beginstoffen.';
            msgs.push(m);
            markeer(2, 'input');
          }
        }
        if (msgs.length) return { ok: false, msg: msgs };
        hoogte[1] = c.Eb; hoogte[2] = c.dE; af = true; teken();
        return { ok: true, msg: 'Goed! De pijlen en de precieze waarden staan er nu bij.' };
      },
      toon() {
        hoogte[1] = c.Eb; hoogte[2] = c.dE;
        GOED.forEach((g, i) => { if (selects[i].tagName) selects[i].value = g; });
        const inp = inh.querySelectorAll('.niveau input');
        inp[0].value = U5(c.Eb, true); inp[1].value = U5(c.dE, true);
        af = true; teken();
        if (st.netto) return `Links de beginstoffen (${begin}) op 0. Netto bindingen verbreken kost ${T5(c.Eb, true)} J/mol: daar ligt het middelste niveau. Bij het netto vormen komt ${T5(-c.Ev)} J/mol vrij: de reactieproducten (${eind}) liggen op ${T5(c.Eb, true)} J/mol + (${T5(c.Ev)} J/mol) = ${T5(c.dE, true)} J/mol.`;
        return `Links de beginstoffen (${begin}) op 0. Alle bindingen verbreken kost ${T5(c.Eb, true)} J/mol: de losse atomen (${atomen}) liggen daar. Bij het vormen komt ${T5(-c.Ev)} J/mol vrij: de reactieproducten (${eind}) liggen op ${T5(c.Eb, true)} J/mol + (${T5(c.Ev)} J/mol) = ${T5(c.dE, true)} J/mol.`;
      },
      klaar: afronden,
    });

    inh.innerHTML = `<div class="diagram"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="energiediagram"></svg></div>
      <div class="niveaus">${['Links', 'Midden', 'Rechts'].map((n, i) => `<div class="niveau"><div class="nkop">${n}</div>
        ${i === 1 && st.netto ? `<div class="nul">${NA}</div>` : `<select aria-label="${n}: wat staat er op dit niveau"><option value="">kies…</option>${labels.map(l => `<option>${l}</option>`).join('')}</select>`}
        ${i === 0 ? '<div class="nul">op 0</div>' : `<label>hoogte <input inputmode="decimal" aria-label="${n}: hoogte"> J/mol</label>`}</div>`).join('')}</div>`;
    const svg = inh.querySelector('svg');
    const selects = [...inh.querySelectorAll('select')];
    if (st.netto) selects.splice(1, 0, { value: NA });
    const invoer = [...inh.querySelectorAll('.niveau input')];
    selects.forEach(s => { if (s.tagName) s.onchange = teken; });
    invoer.forEach((inp, k) => { inp.oninput = () => { hoogte[k + 1] = lees5(inp.value); teken(); }; });

    // Slepen
    let sleep = null;
    const svgY = e => { const b = svg.getBoundingClientRect(); return (e.clientY - b.top) * H / b.height; };
    const svgX = e => { const b = svg.getBoundingClientRect(); return (e.clientX - b.left) * W / b.width; };
    svg.addEventListener('pointerdown', e => {
      if (af) return;
      const x = svgX(e);
      const i = SLOTS.findIndex(([a, b]) => x >= a - 10 && x <= b + 10);
      if (i < 1) return;
      sleep = i; svg.setPointerCapture(e.pointerId); beweeg(e);
    });
    const beweeg = e => {
      if (sleep === null) return;
      const v = Math.max(ymin, Math.min(ymax, V(svgY(e))));
      hoogte[sleep] = Math.round(v * 10) / 10;
      invoer[sleep - 1].value = fmt(hoogte[sleep], true);
      teken();
    };
    svg.addEventListener('pointermove', beweeg);
    svg.addEventListener('pointerup', () => { sleep = null; });
    svg.addEventListener('pointercancel', () => { sleep = null; });

    function pijl(x, v1, v2, tekst, links) {
      const y1 = Y(v1), y2 = Y(v2), d = y2 < y1 ? 1 : -1;
      const tx = links ? x - 8 : x + 8, ta = links ? 'end' : 'start';
      return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 + d * 2}" stroke="var(--accent)" stroke-width="2"/>
        <path d="M${x - 6} ${y2 + d * 11} L${x} ${y2} L${x + 6} ${y2 + d * 11} Z" fill="var(--accent)"/>
        <text x="${tx}" y="${(y1 + y2) / 2}" text-anchor="${ta}" dominant-baseline="central" font-size="13" fill="var(--accent)">${tekst}</text>`;
    }

    function teken() {
      let s = '';
      // Raster en as
      for (let v = Math.ceil(ymin / stap) * stap; v <= ymax + 1e-9; v += stap) {
        const y = Y(v);
        s += `<line x1="60" x2="${W - 20}" y1="${y}" y2="${y}" stroke="var(--border)" stroke-width="1"/>
          <text x="52" y="${y}" text-anchor="end" dominant-baseline="central" font-size="12" fill="var(--muted)">${fmt(r3(v))}</text>`;
      }
      s += `<line x1="60" y1="${BOT + 8}" x2="60" y2="${TOP - 18}" stroke="currentColor" stroke-width="1.5"/>
        <path d="M54 ${TOP - 8} L60 ${TOP - 22} L66 ${TOP - 8} Z" fill="currentColor"/>
        <text x="72" y="${TOP - 14}" font-size="13" fill="currentColor">E (10⁵ J/mol)</text>`;
      // Niveaus
      SLOTS.forEach(([a, b], i) => {
        const geplaatst = hoogte[i] !== null;
        const v = geplaatst ? hoogte[i] : (i === 1 ? ymax * 0.55 : ymax * 0.15);
        const y = Y(v);
        s += `<rect x="${a - 10}" y="${TOP - 10}" width="${b - a + 20}" height="${BOT - TOP + 20}" fill="transparent" ${i > 0 && !af ? 'style="cursor:ns-resize"' : ''}/>`;
        s += `<line x1="${a}" x2="${b}" y1="${y}" y2="${y}" stroke="currentColor" stroke-width="${geplaatst ? 3 : 2}" ${geplaatst ? '' : 'stroke-dasharray="6 5" opacity=".5"'}/>`;
        const lab = selects[i].value;
        s += `<text x="${(a + b) / 2}" y="${y - 9}" text-anchor="middle" font-size="14" fill="currentColor">${esc(lab || (geplaatst || i === 0 ? '?' : 'sleep mij'))}</text>`;
        if (geplaatst && i > 0) s += `<text x="${(a + b) / 2}" y="${y + 15}" text-anchor="middle" font-size="11" fill="var(--muted)">${fmt(v, true)}</text>`;
      });
      if (af) {
        const [l, m, rr] = SLOTS;
        s += `<line x1="${l[1]}" x2="${m[0]}" y1="${Y(c.Eb)}" y2="${Y(c.Eb)}" stroke="var(--muted)" stroke-dasharray="4 4"/>
          <line x1="${l[1]}" x2="${W - 30}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--muted)" stroke-dasharray="4 4"/>
          <line x1="${rr[1]}" x2="${W - 30}" y1="${Y(c.dE)}" y2="${Y(c.dE)}" stroke="var(--muted)" stroke-dasharray="4 4"/>`;
        s += pijl(285, 0, c.Eb, `verbreken ${U5(c.Eb, true)} J/mol`, true);
        s += pijl(505, c.Eb, c.dE, `vormen ${U5(c.Ev, true)} J/mol`, true);
        if (Math.abs(Y(c.dE) - Y(0)) > 14) s += pijl(W - 40, 0, c.dE, `ΔE = ${U5(c.dE, true)} J/mol`, true);
        else s += `<text x="${W - 30}" y="${Y(0) - 12}" text-anchor="end" font-size="13" fill="var(--accent)">ΔE = ${U5(c.dE, true)} J/mol</text>`;
      }
      svg.innerHTML = s;
    }
    teken();
  }

  function afronden() {
    opslag.af++;
    if (!st.uitwerking) opslag.zelf++;
    bewaar(); toonScore();
    const d = document.createElement('div');
    d.className = 'einde';
    d.innerHTML = `<p><b>Klaar!</b> ΔE van ${st.r.naam} = ${T5(st.c.dE, true)} J/mol (${st.c.dE < 0 ? 'exotherm' : 'endotherm'}).</p>
      <button type="button" class="hoofd">Volgende reactie →</button>`;
    d.querySelector('button').onclick = () => { nieuweOpgave(); kaart.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    kaart.append(d);
    d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    d.querySelector('button').focus({ preventScroll: true });
  }

  // Tijdens het typen: * wordt · en ^5 wordt ⁵, zodat een antwoord als −8,26·10⁵ er netjes staat.
  const SUPER = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '−': '⁻', '+': '⁺' };
  kaart.addEventListener('input', e => {
    const inp = e.target;
    if (inp.tagName !== 'INPUT' || inp.classList.contains('aantal')) return;
    const oud = inp.value;
    const nieuw = oud.replace(/\s*[*×xX]\s*10/g, '·10').replace(/\^([-−+]?\d+)/g, (m, x) => [...x].map(c => SUPER[c]).join(''));
    if (nieuw !== oud) {
      const eind = inp.selectionStart === oud.length;
      inp.value = nieuw;
      if (eind) inp.setSelectionRange(nieuw.length, nieuw.length);
    }
  }, true);

  $('#reset').onclick = () => { opslag.af = 0; opslag.zelf = 0; bewaar(); toonScore(); };
  $('#nieuw').onclick = nieuweOpgave;

  // Zelftest bij het laden: elke reactie is kloppend en elke binding heeft een Binas-regel.
  for (const r of REACTIES) {
    const a = atomenTellen(r.links, true), b = atomenTellen(r.rechts, true);
    if (JSON.stringify(atomenTekst(a)) !== JSON.stringify(atomenTekst(b))) console.error('Niet kloppend:', r.naam);
    const c = bereken(r), tel = m => [...m.values()].reduce((s, e) => s + e.n, 0);
    if (tel(c.breek) + tel(c.vorm) > MAX_BINDINGEN) console.error('Te veel bindingen:', r.naam);
  }

  kiezer(); toonScore(); nieuweOpgave();
  window.ReactieWarmte = { REACTIES, MOL, bereken, bindingenVan };
})();
