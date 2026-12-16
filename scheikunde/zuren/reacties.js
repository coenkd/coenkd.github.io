/* Zuren en basen: reactievergelijkingen.
   1. Sterke en zwakke zuren en basen in water (oplossen / reactie met water).
   2. Zuur-basereacties: welke deeltjes zijn er, sterkste zuur + sterkste base, vergelijking.
   Wordt geladen na zuren.js en vult window.Oefenset aan. H⁺ en H₃O⁺ worden allebei goedgekeurd;
   toestandsaanduidingen mogen, maar hoeven niet. */
(function () {
  'use strict';
  const Z = window.Zouten, O = window.Oefenset;
  const { kies, canon, telAtomen, ionHTML } = Z;

  // ---------------------------------------------------------------------------
  // Deeltjes
  // ---------------------------------------------------------------------------
  const d = (f, q, coef) => ({ coef: coef || 1, f, q: q || 0 });
  const H2O = d('H2O'), H3O = d('H3O', 1), H = d('H', 1), OH = d('OH', -1);
  const NA = d('Na', 1), K = d('K', 1), CL = d('Cl', -1), NO3 = d('NO3', -1);
  const NH3 = d('NH3'), NH4 = d('NH4', 1), CO2 = d('CO2');
  const n = (x, c) => ({ ...x, coef: c });
  const sleutelFQ = x => canon(x.f) + '|' + x.q;
  const zelfde = (a, b) => sleutelFQ(a) === sleutelFQ(b);
  const dHTML = x => ionHTML(x.f, x.q);
  const kantHTML = k => k.map(x => (x.coef > 1 ? x.coef + '&nbsp;' : '') + dHTML(x)).join(' + ');
  const vglHTML = (v, evw) => `${kantHTML(v.L)} ${evw ? '⇌' : '→'} ${kantHTML(v.R)}`;
  const lijstHTML = ds => ds.map(dHTML).join(', ');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const schud = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Zwakke zuren met hun geconjugeerde base (volgorde: K_z uit Binas tabel 49).
  const ZWAKKE_ZUREN = [
    { naam: 'fosforzuur', ha: d('H3PO4'), a: d('H2PO4', -1), Kz: 6.9e-3 },
    { naam: 'waterstoffluoride', ha: d('HF'), a: d('F', -1), Kz: 6.3e-4 },
    { naam: 'salpeterigzuur', ha: d('HNO2'), a: d('NO2', -1), Kz: 5.6e-4 },
    { naam: 'methaanzuur', ha: d('HCOOH'), a: d('HCOO', -1), Kz: 1.8e-4 },
    { naam: 'azijnzuur', ha: d('CH3COOH'), a: d('CH3COO', -1), Kz: 1.7e-5 },
    { naam: 'onderchlorigzuur', ha: d('HClO'), a: d('ClO', -1), Kz: 4.0e-8 },
    { naam: 'waterstofcyanide', ha: d('HCN'), a: d('CN', -1), Kz: 6.1e-10 },
  ];
  const ZUUR_VAN = {};   // zuur bij een base (sleutel van de base) → K_z van dat zuur
  for (const z of ZWAKKE_ZUREN) ZUUR_VAN[sleutelFQ(z.a)] = z;

  // ---------------------------------------------------------------------------
  // Vergelijkingen lezen en controleren
  // ---------------------------------------------------------------------------
  const EVW_TEST = /<=+>|<-+>|⇌|⇄|↔|⟷|⇆/;
  const EVW_ALLE = /<=+>|<-+>|⇌|⇄|↔|⟷|⇆/g;

  function lees(inv) {
    const t = String(inv);
    const evenwicht = EVW_TEST.test(t);
    const p = Z.parseVergelijking(t.replace(EVW_ALLE, ' -> '));
    return { ...p, evenwicht };
  }

  const kantSleutels = k => k.map(x => x.coef + '|' + sleutelFQ(x)).sort().join('#');
  const zelfdeKant = (a, b) => kantSleutels(a) === kantSleutels(b);
  const zelfdeDeeltjes = (a, b) => a.map(sleutelFQ).sort().join('#') === b.map(sleutelFQ).sort().join('#');

  // Variant met H⁺ in plaats van H₃O⁺: H₃O⁺ → H⁺ en evenveel H₂O minder aan de andere kant
  // (of evenveel H₂O meer aan dezelfde kant).
  function metHplus(v) {
    const L = v.L.map(x => ({ ...x })), R = v.R.map(x => ({ ...x }));
    let veranderd = false;
    for (const [kant, ander] of [[L, R], [R, L]]) {
      const i = kant.findIndex(x => zelfde(x, H3O));
      if (i < 0) continue;
      const c = kant[i].coef;
      kant[i] = n(H, c);
      veranderd = true;
      const w = ander.findIndex(x => zelfde(x, H2O));
      if (w >= 0) {
        ander[w].coef -= c;
        if (ander[w].coef === 0) ander.splice(w, 1);
        else if (ander[w].coef < 0) return null;
      } else {
        kant.push(n(H2O, c));
      }
    }
    return veranderd ? { L, R } : null;
  }

  // Tel atomen en lading van een kant; null als een formule niet te lezen is.
  function telKant(kant) {
    const m = {};
    let q = 0;
    for (const x of kant) {
      const a = telAtomen(canon(x.f));
      if (!a) return null;
      for (const k in a) m[k] = (m[k] || 0) + a[k] * x.coef;
      q += x.q * x.coef;
    }
    return { m, q };
  }
  const ladingTekst = q => q === 0 ? '0' : Math.abs(q) + (q > 0 ? '+' : '−');
  function balansFout(L, R) {
    const l = telKant(L), r = telKant(R);
    if (!l || !r) return 'Ik herken niet alle formules. Let op hoofdletters en kleine letters (Cl, niet CL) en op de lading (bijvoorbeeld CO3 2-).';
    for (const el of new Set([...Object.keys(l.m), ...Object.keys(r.m)])) {
      const x = l.m[el] || 0, y = r.m[el] || 0;
      if (x !== y) return `Het aantal ${el}-atomen links (${x}) is niet gelijk aan rechts (${y}).`;
    }
    if (l.q !== r.q) return `De totale lading links (${ladingTekst(l.q)}) is niet gelijk aan rechts (${ladingTekst(r.q)}).`;
    return null;
  }

  // Kies de lezing die het best past bij de verwachte deeltjes en de bekende deeltjes.
  function besteLezing(lezingen, bekend) {
    let best = null, bs = -Infinity;
    for (const l of lezingen) {
      let sc = 0;
      for (const x of l) {
        if (bekend.has(sleutelFQ(x))) sc += 3;
        else if (telAtomen(canon(x.f))) sc += x.q === 0 ? 1 : -1;
        else sc -= 4;
      }
      if (sc > bs) { bs = sc; best = l; }
    }
    return best;
  }

  /* o: { goed: [{L, R}], pijl: 'af' | 'evw' | 'beide', pijlFout: tekst, tribune: [deeltjes],
          heel: [{ f, msg }], extra(L, R, alle) → tekst of null } */
  function controleer(inv, o) {
    if (!String(inv).trim()) return { ok: false, msg: 'Typ eerst een vergelijking.' };
    const p = lees(inv);
    if (p.fout === 'pijl') return { ok: false, msg: 'Ik zie geen pijl. Typ <b>-&gt;</b> voor een aflopende reactie of <b>&lt;=&gt;</b> voor een evenwicht.' };
    if (p.fout === 'pijlen') return { ok: false, msg: 'Gebruik maar één pijl.' };
    if (p.fout) return { ok: false, msg: 'Ik kan de vergelijking niet lezen. Voorbeeld van de schrijfwijze: <b>HF + H2O &lt;=&gt; H3O+ + F-</b>' };

    const goed = o.goed.flatMap(v => [v, metHplus(v)]).filter(Boolean);
    for (const l of p.L) for (const r of p.R) {
      if (!goed.some(v => zelfdeKant(l, v.L) && zelfdeKant(r, v.R))) continue;
      if (o.pijl === 'evw' && !p.evenwicht) return { ok: false, msg: o.pijlFout || 'De deeltjes kloppen, maar dit is een evenwicht: gebruik de evenwichtspijl ⇌ (typ <b>&lt;=&gt;</b>).' };
      if (o.pijl === 'af' && p.evenwicht) return { ok: false, msg: o.pijlFout || 'De deeltjes kloppen, maar deze reactie is aflopend: gebruik een gewone pijl → (typ <b>-&gt;</b>).' };
      return { ok: true };
    }

    const bekend = new Set([...goed.flatMap(v => v.L.concat(v.R)), ...(o.tribune || []), H, H3O, OH, H2O, d('H2CO3'), d('HCO3', -1)].map(sleutelFQ));
    const L = besteLezing(p.L, bekend), R = besteLezing(p.R, bekend);
    const alle = L.concat(R);

    if (goed.some(v => zelfdeDeeltjes(L, v.R) && zelfdeDeeltjes(R, v.L))) {
      return { ok: false, msg: 'Je hebt links en rechts omgedraaid. Links staan de deeltjes die reageren, rechts wat er ontstaat.' };
    }
    const trib = (o.tribune || []).filter(t => alle.some(x => zelfde(x, t)));
    if (trib.length) {
      return { ok: false, msg: `${lijstHTML(trib)} ${trib.length > 1 ? 'doen' : 'doet'} niet mee aan de reactie (tribune-ion). Laat ${trib.length > 1 ? 'ze' : 'het'} weg uit de vergelijking.` };
    }
    for (const h of o.heel || []) {
      if (L.some(x => x.q === 0 && canon(x.f) === canon(h.f))) return { ok: false, msg: h.msg };
    }
    const extra = o.extra ? o.extra(L, R, alle) : null;
    if (extra) return { ok: false, msg: extra };
    for (const v of goed) {
      if (zelfdeDeeltjes(L, v.L) && zelfdeDeeltjes(R, v.R)) {
        const r = L.concat(R).map(x => x.coef / v.L.concat(v.R).find(y => zelfde(x, y)).coef);
        if (r.every(x => x === r[0]) && Number.isInteger(r[0]) && r[0] > 1) return { ok: false, msg: 'Klopt, maar gebruik de kleinste gehele getallen als coëfficiënten.' };
        return { ok: false, msg: 'De goede deeltjes staan er, maar de coëfficiënten kloppen nog niet. Tel de atomen en de lading links en rechts.' };
      }
    }
    // Zelfde atomen en lading, andere schrijfwijze (bijvoorbeeld C2H4O2 voor CH3COOH).
    const verwachtAlle = goed[0].L.concat(goed[0].R);
    for (const x of alle) {
      if (verwachtAlle.some(y => zelfde(x, y))) continue;
      const ax = telAtomen(canon(x.f));
      const y = ax && verwachtAlle.find(y => y.q === x.q && JSON.stringify(telAtomen(canon(y.f))) === JSON.stringify(ax));
      if (y) return { ok: false, msg: `Schrijf ${dHTML(x)} als ${dHTML(y)}.` };
    }
    const b = balansFout(L, R);
    if (b) return { ok: false, msg: b };
    return { ok: false, msg: 'Nog niet goed. Gebruik de hint of bekijk de uitwerking.' };
  }

  // Waarschuwingen die bij veel opgaven passen.
  function algemeen(L, R, alle) {
    if (alle.some(x => canon(x.f) === 'H2CO3' && x.q === 0)) return 'Koolzuur (H<sub>2</sub>CO<sub>3</sub>) is niet stabiel: het valt uiteen in CO<sub>2</sub> en H<sub>2</sub>O. Schrijf dat meteen op.';
    if (alle.some(x => x.f === 'H' && x.q === 0)) return 'Bedoel je H<sup>+</sup>? Vergeet de lading niet.';
    if (alle.some(x => canon(x.f) === 'OH' && x.q === 0)) return 'Bedoel je het hydroxide-ion OH<sup>−</sup>? Vergeet de lading niet.';
    return null;
  }

  function vglStap(vraag, o, uitleg, verwacht, evw) {
    const st = {
      invoer: 'vergelijking', vraag, placeholder: 'typ -> (aflopend) of <=> (evenwicht)',
      hint: o.hint, kort: vglHTML(verwacht, evw),
      uitwerking: `${uitleg}<p><b>${vglHTML(verwacht, evw)}</b></p>${metHplus(verwacht) ? `<p class="herken">Met H<sup>+</sup> in plaats van H<sub>3</sub>O<sup>+</sup> mag ook: ${vglHTML(metHplus(verwacht), evw)}</p>` : ''}`,
      directTekst: 'Geef meteen de reactievergelijking. Lastig? Kies <b>Stap voor stap</b>.',
      controleer: inv => controleer(inv, o),
    };
    st.direct = st;
    return st;
  }

  function keuzeStap(vraag, opties, kort, hint, uitwerking) {
    // opties: [{ html, goed, msg }]; volgorde wordt geschud.
    const lijst = schud(opties);
    return {
      invoer: 'keuze', vraag, keuzes: lijst.map(x => x.html), kort, hint, uitwerking,
      controleer(i) { return lijst[i].goed ? { ok: true, noot: lijst[i].noot } : { ok: false, msg: lijst[i].msg }; },
    };
  }

  // ---------------------------------------------------------------------------
  // 1. Zuren en basen in water
  // ---------------------------------------------------------------------------
  const TYPES = ['een sterk zuur', 'een zwak zuur', 'een sterke base', 'een zwakke base'];
  function typeStap(wie, juist, waarom) {
    const fout = {
      'een sterk zuur': `${cap(wie)} is geen sterk zuur. De sterke zuren staan in Binas tabel 49 boven H<sub>3</sub>O<sup>+</sup>: onder andere HCl, HNO<sub>3</sub> en H<sub>2</sub>SO<sub>4</sub>.`,
      'een zwak zuur': juist === 'een sterk zuur' ? `${cap(wie)} staat in Binas tabel 49 boven H<sub>3</sub>O<sup>+</sup>: het is een sterk zuur.` : `Kan ${wie} een H<sup>+</sup> afstaan, of juist opnemen?`,
      'een sterke base': juist === 'een zwakke base' ? `${cap(wie)} staat in Binas tabel 49 boven OH<sup>−</sup>: het is een zwakke base.` : `Kan ${wie} een H<sup>+</sup> opnemen, of juist afstaan?`,
      'een zwakke base': juist === 'een sterke base' ? `${cap(wie)} staat in Binas tabel 49 onder OH<sup>−</sup> (of het is een hydroxide): het is een sterke base.` : `Kan ${wie} een H<sup>+</sup> opnemen, of juist afstaan?`,
    };
    return keuzeStap(`Wat is ${wie}?`, TYPES.map(t => ({ html: cap(t), goed: t === juist, msg: fout[t], noot: waarom })), cap(juist),
      'Zoek het deeltje op in Binas tabel 49. Zuren staan links, basen rechts. Sterke zuren staan boven H<sub>3</sub>O<sup>+</sup>, sterke basen onder OH<sup>−</sup>.',
      `<b>${cap(juist)}.</b> ${waarom}`);
  }

  const STERKE_ZUREN = [
    { naam: 'waterstofchloride', ha: d('HCl'), a: CL, toen: 'Je leidt waterstofchloride (HCl) in water: zo ontstaat zoutzuur.' },
    { naam: 'waterstofbromide', ha: d('HBr'), a: d('Br', -1), toen: 'Je leidt waterstofbromide (HBr) in water.' },
    { naam: 'salpeterzuur', ha: d('HNO3'), a: NO3, toen: 'Je lost salpeterzuur (HNO<sub>3</sub>) op in water.' },
    { naam: 'zwavelzuur', ha: d('H2SO4'), a: d('SO4', -2), n: 2, toen: 'Je lost zwavelzuur (H<sub>2</sub>SO<sub>4</sub>) op in water.' },
  ];

  function maakSterkZuurWater() {
    const z = kies(STERKE_ZUREN), c = z.n || 1;
    const v = { L: [z.ha, n(H2O, c)], R: [n(H3O, c), z.a] };
    const o = {
      goed: [v], pijl: 'af',
      pijlFout: `De deeltjes kloppen, maar ${z.naam} is een sterk zuur: het reageert volledig met water. Gebruik een gewone pijl → (typ <b>-&gt;</b>).`,
      hint: `${cap(z.naam)} is een sterk zuur: het staat al zijn H<sup>+</sup> af aan water. Welk negatief ion blijft over?`,
      extra(L, R, alle) {
        if (c === 2 && alle.some(x => canon(x.f) === 'HSO4')) return 'In verdund zwavelzuur staat H<sub>2</sub>SO<sub>4</sub> beide H<sup>+</sup>-ionen af: er ontstaat SO<sub>4</sub><sup>2−</sup>.';
        return algemeen(L, R, alle);
      },
    };
    return {
      soort: 'water', intro: `${z.toen}`,
      stappen: [
        typeStap(`${z.naam} (${dHTML(z.ha)})`, 'een sterk zuur', `${cap(z.naam)} staat in Binas tabel 49 boven H<sub>3</sub>O<sup>+</sup>: het splitst volledig, dus een aflopende reactie (→).`),
        vglStap(`Geef de reactievergelijking van ${z.naam} met water.`, o,
          `<p>Een sterk zuur staat al zijn H<sup>+</sup> af aan water: aflopend, dus →.${c === 2 ? ' Zwavelzuur heeft twee H<sup>+</sup> om af te staan.' : ''}</p>`, v, false),
      ],
    };
  }

  // Sterke basen: hydroxiden lossen op (water doet niet mee); oxiden en sulfiden reageren met water.
  const STERKE_BASEN = [
    { naam: 'natriumhydroxide', f: 'NaOH', v: { L: [d('NaOH')], R: [NA, OH] }, hydroxide: true },
    { naam: 'kaliumhydroxide', f: 'KOH', v: { L: [d('KOH')], R: [K, OH] }, hydroxide: true },
    { naam: 'bariumhydroxide', f: 'Ba(OH)2', v: { L: [d('Ba(OH)2')], R: [d('Ba', 2), n(OH, 2)] }, hydroxide: true },
    { naam: 'natriumoxide', f: 'Na2O', v: { L: [d('Na2O'), H2O], R: [n(NA, 2), n(OH, 2)] }, ion: d('O', -2) },
    { naam: 'calciumoxide', f: 'CaO', v: { L: [d('CaO'), H2O], R: [d('Ca', 2), n(OH, 2)] }, ion: d('O', -2) },
    { naam: 'natriumsulfide', f: 'Na2S', v: { L: [d('Na2S'), H2O], R: [n(NA, 2), d('HS', -1), OH] }, ion: d('S', -2) },
  ];

  function maakSterkeBaseWater() {
    const b = kies(STERKE_BASEN);
    const fh = Z.fHTML(b.f);
    const o = {
      goed: [b.v], pijl: 'af',
      pijlFout: `De deeltjes kloppen, maar ${b.hydroxide ? 'een hydroxide splitst volledig in ionen' : `${dHTML(b.ion)} is een sterke base en reageert volledig met water`}. Gebruik een gewone pijl → (typ <b>-&gt;</b>).`,
      hint: b.hydroxide
        ? `${cap(b.naam)} is een zout dat al OH<sup>−</sup>-ionen bevat. Bij oplossen valt het uiteen in losse ionen; water reageert niet mee.`
        : `In ${b.naam} zit het ion ${dHTML(b.ion)}: een sterke base (in Binas tabel 49 onder OH<sup>−</sup>). Het neemt een H<sup>+</sup> op van water. Het positieve ion doet niets.`,
      extra(L, R, alle) {
        if (b.hydroxide && L.some(x => zelfde(x, H2O))) return `${cap(b.naam)} bevat de OH<sup>−</sup>-ionen al. Bij oplossen valt het zout alleen uiteen in ionen: water reageert niet mee.`;
        if (!b.hydroxide && L.some(x => (x.f === b.ion.f && x.q === -2) || (x.f === b.ion.f + '2' && x.q === -1))) return `${cap(b.naam)} is een vaste stof: er zijn nog geen losse ${dHTML(b.ion)}-ionen. Schrijf links ${Z.fHTML(b.f)}.`;
        if (!b.hydroxide && !L.some(x => zelfde(x, H2O))) return `Het ${b.ion.f === 'O' ? 'oxide' : 'sulfide'}-ion neemt een H<sup>+</sup> op van water: H<sub>2</sub>O staat links.`;
        if (b.ion && b.ion.f === 'S' && R.some(x => canon(x.f) === 'H2S')) return 'Het sulfide-ion neemt maar één H<sup>+</sup> op: er ontstaat HS<sup>−</sup> (HS<sup>−</sup> is een zwakke base).';
        if (b.ion && R.some(x => zelfde(x, b.ion))) return `${dHTML(b.ion)} is een sterke base: het reageert volledig met water en komt in de oplossing niet meer voor.`;
        return algemeen(L, R, alle);
      },
    };
    const wie = b.hydroxide ? `${b.naam} (${fh})` : `het ${b.ion.f === 'O' ? 'oxide-ion' : 'sulfide-ion'} (${dHTML(b.ion)}) in ${b.naam}`;
    return {
      soort: 'water', intro: `Je lost ${b.naam} (${fh}) op in water.`,
      stappen: [
        typeStap(wie, 'een sterke base', b.hydroxide
          ? `${cap(b.naam)} is een hydroxide: het OH<sup>−</sup>-ion is een sterke base. Het zout splitst volledig in ionen (→).`
          : `${dHTML(b.ion)} staat in Binas tabel 49 onder OH<sup>−</sup>: het neemt volledig een H<sup>+</sup> op van water (→).`),
        vglStap(`Geef de reactievergelijking van het oplossen van ${b.naam} in water.`, o,
          b.hydroxide
            ? '<p>Het hydroxide valt uiteen in losse ionen. Water reageert niet mee. Aflopend, dus →.</p>'
            : `<p>${dHTML(b.ion)} neemt een H<sup>+</sup> op van water; daarbij ontstaat OH<sup>−</sup>. De positieve ionen doen niets. Aflopend, dus →.</p>`,
          b.v, false),
      ],
    };
  }

  function maakZwakZuurWater() {
    const zout = Math.random() < 0.25;
    const z = zout ? { naam: 'het ammoniumion', ha: NH4, a: NH3 } : kies(ZWAKKE_ZUREN);
    const v = { L: [z.ha, H2O], R: [H3O, z.a] };
    const o = {
      goed: [v], pijl: 'evw', tribune: zout ? [CL] : [],
      heel: zout ? [{ f: 'NH4Cl', msg: 'Ammoniumchloride is in de oplossing gesplitst in NH<sub>4</sub><sup>+</sup> en Cl<sup>−</sup>. Alleen NH<sub>4</sub><sup>+</sup> reageert met water.' }] : [],
      pijlFout: `De deeltjes kloppen, maar ${zout ? 'NH<sub>4</sub><sup>+</sup>' : z.naam} is een zwak zuur: maar een klein deel reageert met water. Gebruik de evenwichtspijl ⇌ (typ <b>&lt;=&gt;</b>).`,
      hint: `${zout ? 'NH<sub>4</sub><sup>+</sup>' : cap(z.naam)} is een zwak zuur: het staat een H<sup>+</sup> af aan water, maar maar voor een klein deel (evenwicht). Wat is de geconjugeerde base?`,
      extra(L, R, alle) {
        if (!L.some(x => zelfde(x, H2O)) && !alle.some(x => zelfde(x, H))) return 'Het zuur staat een H<sup>+</sup> af aan water: H<sub>2</sub>O staat links (of schrijf H<sup>+</sup> rechts).';
        if (z.ha.f === 'H3PO4' && alle.some(x => ['HPO4', 'PO4'].includes(canon(x.f)))) return 'Fosforzuur staat in water maar één H<sup>+</sup> af: er ontstaat H<sub>2</sub>PO<sub>4</sub><sup>−</sup>.';
        return algemeen(L, R, alle);
      },
    };
    return {
      soort: 'water',
      intro: zout ? 'Je lost ammoniumchloride (NH<sub>4</sub>Cl) op in water. De oplossing wordt een beetje zuur.' : `Je lost ${z.naam} (${dHTML(z.ha)}) op in water.`,
      stappen: [
        typeStap(zout ? 'het ammoniumion (NH<sub>4</sub><sup>+</sup>) in ammoniumchloride' : `${z.naam} (${dHTML(z.ha)})`, 'een zwak zuur',
          `${zout ? 'NH<sub>4</sub><sup>+</sup>' : dHTML(z.ha)} staat in Binas tabel 49 onder H<sub>3</sub>O<sup>+</sup> en boven H<sub>2</sub>O: een zwak zuur. Maar een klein deel reageert: evenwicht (⇌).${zout ? ' Cl<sup>−</sup> doet niets.' : ''}`),
        vglStap(zout ? 'Geef de vergelijking van het evenwicht van het zwakke zuur in deze oplossing met water.' : `Geef de reactievergelijking van ${z.naam} met water.`, o,
          `<p>Een zwak zuur staat een H<sup>+</sup> af aan water, maar maar voor een klein deel: evenwicht, dus ⇌.${zout ? ' Cl<sup>−</sup> is een tribune-ion.' : ''}</p>`, v, true),
      ],
    };
  }

  const ZOUT_BASEN = [
    { zout: 'natriumacetaat', f: 'CH3COONa', rest: NA, b: d('CH3COO', -1), bh: d('CH3COOH'), ion: 'het acetaation' },
    { zout: 'kaliumcyanide', f: 'KCN', rest: K, b: d('CN', -1), bh: d('HCN'), ion: 'het cyanide-ion' },
    { zout: 'natriumfluoride', f: 'NaF', rest: NA, b: d('F', -1), bh: d('HF'), ion: 'het fluoride-ion' },
    { zout: 'natriumcarbonaat', f: 'Na2CO3', rest: NA, b: d('CO3', -2), bh: d('HCO3', -1), ion: 'het carbonaation' },
    { zout: 'natriumhypochloriet', f: 'NaClO', rest: NA, b: d('ClO', -1), bh: d('HClO'), ion: 'het hypochlorietion' },
  ];

  function maakZwakkeBaseWater() {
    const zb = Math.random() < 0.4 ? null : kies(ZOUT_BASEN);
    const b = zb ? zb.b : NH3, bh = zb ? zb.bh : NH4;
    const v = { L: [b, H2O], R: [bh, OH] };
    const naamB = zb ? `${zb.ion} (${dHTML(b)})` : 'ammoniak (NH<sub>3</sub>)';
    const o = {
      goed: [v], pijl: 'evw', tribune: zb ? [zb.rest] : [],
      heel: zb ? [{ f: zb.f, msg: `${cap(zb.zout)} is in de oplossing gesplitst in losse ionen. Alleen ${dHTML(b)} reageert met water.` }] : [],
      pijlFout: `De deeltjes kloppen, maar ${zb ? dHTML(b) : 'ammoniak'} is een zwakke base: maar een klein deel reageert met water. Gebruik de evenwichtspijl ⇌ (typ <b>&lt;=&gt;</b>).`,
      hint: `${cap(naamB)} is een zwakke base: het neemt een H<sup>+</sup> op van water, maar maar voor een klein deel (evenwicht). Wat ontstaat er uit water als het een H<sup>+</sup> afstaat?`,
      extra(L, R, alle) {
        if (!L.some(x => zelfde(x, H2O))) return 'De base neemt een H<sup>+</sup> op van water: H<sub>2</sub>O staat links, en rechts ontstaat OH<sup>−</sup>.';
        if (zb && zb.b.f === 'CO3' && alle.some(x => canon(x.f) === 'H2CO3' || canon(x.f) === 'CO2')) return 'Het carbonaation neemt in water maar één H<sup>+</sup> op: er ontstaat HCO<sub>3</sub><sup>−</sup>.';
        if (R.some(x => zelfde(x, H3O))) return 'Een base neemt een H<sup>+</sup> op van water. Wat blijft er van H<sub>2</sub>O over? Dat is OH<sup>−</sup>, niet H<sub>3</sub>O<sup>+</sup>.';
        return algemeen(L, R, alle);
      },
    };
    return {
      soort: 'water',
      intro: zb ? `Je lost ${zb.zout} (${Z.fHTML(zb.f)}) op in water. De oplossing wordt basisch.` : 'Je leidt ammoniak (NH<sub>3</sub>) in water: zo ontstaat ammonia.',
      stappen: [
        typeStap(zb ? `${naamB} in ${zb.zout}` : naamB, 'een zwakke base',
          `${dHTML(b)} staat in Binas tabel 49 boven OH<sup>−</sup> en onder H<sub>2</sub>O: een zwakke base. Maar een klein deel reageert: evenwicht (⇌).${zb ? ` ${dHTML(zb.rest)} doet niets.` : ''}`),
        vglStap(zb ? 'Geef de vergelijking van het evenwicht van de zwakke base in deze oplossing met water.' : 'Geef de reactievergelijking van ammoniak met water.', o,
          `<p>Een zwakke base neemt een H<sup>+</sup> op van water, maar maar voor een klein deel: evenwicht, dus ⇌. Uit H<sub>2</sub>O ontstaat OH<sup>−</sup>.${zb ? ` ${dHTML(zb.rest)} is een tribune-ion.` : ''}</p>`, v, true),
      ],
    };
  }

  function maakWater() {
    return kies([maakSterkZuurWater, maakSterkZuurWater, maakSterkeBaseWater, maakSterkeBaseWater, maakZwakZuurWater, maakZwakZuurWater, maakZwakkeBaseWater, maakZwakkeBaseWater])();
  }

  // ---------------------------------------------------------------------------
  // 2. Zuur-basereacties
  // ---------------------------------------------------------------------------
  // Plaats in Binas tabel 49 als getal: hoe groter, hoe sterker het zuur (of hoe zwakker de base).
  // Voor een base gebruiken we de K_z van het geconjugeerde zuur.
  const KZ = {};
  const zetKZ = (x, k) => { KZ[sleutelFQ(x)] = k; };
  zetKZ(H3O, 1); zetKZ(H2O, 1e-14);
  for (const z of ZWAKKE_ZUREN) zetKZ(z.ha, z.Kz);
  zetKZ(NH4, 5.6e-10); zetKZ(d('HCO3', -1), 4.7e-11);
  const KZ_BASE = {};
  const zetKB = (x, kzZuur) => { KZ_BASE[sleutelFQ(x)] = kzZuur; };
  zetKB(OH, 1e-14); zetKB(H2O, 1); zetKB(NH3, 5.6e-10); zetKB(d('CO3', -2), 4.7e-11);
  for (const z of ZWAKKE_ZUREN) zetKB(z.a, z.Kz);

  // Oplossingen en vaste stoffen. d: deeltjes (naast water); fout: verkeerde beschrijvingen van de deeltjes.
  const ZUREN = [
    { naam: 'zoutzuur', d: [H3O, CL], zuur: H3O, sterk: true,
      fout: [{ ds: [d('HCl')], msg: 'Zoutzuur is een oplossing van een sterk zuur: alle HCl heeft met water gereageerd. Er zijn geen HCl-moleculen meer.' },
        { ds: [d('HCl'), H3O, CL], msg: 'Een sterk zuur splitst volledig: er zijn geen HCl-moleculen meer.' }],
      heel: [{ f: 'HCl', msg: 'In zoutzuur zitten geen HCl-moleculen meer: alleen H<sub>3</sub>O<sup>+</sup> (of H<sup>+</sup>) en Cl<sup>−</sup>.' }] },
    { naam: 'salpeterzuur', d: [H3O, NO3], zuur: H3O, sterk: true,
      fout: [{ ds: [d('HNO3')], msg: 'Salpeterzuur is een sterk zuur: het heeft volledig met water gereageerd.' },
        { ds: [d('HNO3'), H3O, NO3], msg: 'Een sterk zuur splitst volledig: er zijn geen HNO<sub>3</sub>-moleculen meer.' }],
      heel: [{ f: 'HNO3', msg: 'In salpeterzuur (de oplossing) zitten geen HNO<sub>3</sub>-moleculen meer: alleen H<sub>3</sub>O<sup>+</sup> en NO<sub>3</sub><sup>−</sup>.' }] },
    ...['azijnzuur', 'methaanzuur', 'waterstoffluoride'].map(nm => {
      const z = ZWAKKE_ZUREN.find(x => x.naam === nm);
      return { naam: nm === 'waterstoffluoride' ? 'een oplossing van waterstoffluoride' : nm, kort: nm, d: [z.ha], zuur: z.ha, conj: z.a,
        fout: [{ ds: [H3O, z.a], msg: `${cap(nm)} is een zwak zuur: maar een heel klein deel is geïoniseerd. De oplossing bevat vooral ${dHTML(z.ha)}-moleculen.` }],
        extra: (L) => L.some(x => zelfde(x, H3O) || zelfde(x, H)) ? `${cap(nm)} is een zwak zuur: er is bijna geen H<sub>3</sub>O<sup>+</sup>. Het zuur dat reageert is ${dHTML(z.ha)} zelf.` : null };
    }),
    { naam: 'een ammoniumchloride-oplossing', kort: 'ammoniumchloride', d: [NH4, CL], zuur: NH4, conj: NH3,
      fout: [{ ds: [d('NH4Cl')], msg: 'Ammoniumchloride is een zout: in oplossing is het gesplitst in losse ionen.' },
        { ds: [NH3, H3O, CL], msg: 'NH<sub>4</sub><sup>+</sup> is een zwak zuur: het staat maar heel weinig H<sup>+</sup> af. De oplossing bevat vooral NH<sub>4</sub><sup>+</sup> en Cl<sup>−</sup>.' }],
      heel: [{ f: 'NH4Cl', msg: 'Ammoniumchloride is in de oplossing gesplitst in NH<sub>4</sub><sup>+</sup> en Cl<sup>−</sup>. Schrijf de losse ionen.' }] },
  ];
  const BASEN = [
    { naam: 'natronloog', d: [NA, OH], base: OH, sterk: true,
      fout: [{ ds: [d('NaOH')], msg: 'Natronloog is een oplossing van het zout natriumhydroxide: dat is gesplitst in losse ionen.' }],
      heel: [{ f: 'NaOH', msg: 'Natronloog bevat losse Na<sup>+</sup>- en OH<sup>−</sup>-ionen, geen NaOH.' }] },
    { naam: 'kaliloog', d: [K, OH], base: OH, sterk: true,
      fout: [{ ds: [d('KOH')], msg: 'Kaliloog is een oplossing van het zout kaliumhydroxide: dat is gesplitst in losse ionen.' }],
      heel: [{ f: 'KOH', msg: 'Kaliloog bevat losse K<sup>+</sup>- en OH<sup>−</sup>-ionen, geen KOH.' }] },
    { naam: 'ammonia', d: [NH3], base: NH3, conj: NH4,
      fout: [{ ds: [NH4, OH], msg: 'Ammoniak is een zwakke base: maar een heel klein deel heeft met water gereageerd. Ammonia bevat vooral NH<sub>3</sub>-moleculen.' }],
      extra: (L) => L.some(x => zelfde(x, OH)) ? 'Ammoniak is een zwakke base: in ammonia is bijna geen OH<sup>−</sup>. De base die reageert is NH<sub>3</sub> zelf.' : null },
    ...ZOUT_BASEN.filter(x => x.b.f !== 'ClO').map(zb => ({
      naam: `een ${zb.zout}-oplossing`, kort: zb.zout, d: [zb.rest, zb.b], base: zb.b, conj: zb.bh, carbonaat: zb.b.f === 'CO3',
      fout: [{ ds: [d(zb.f)], msg: `${cap(zb.zout)} is een zout: in oplossing is het gesplitst in losse ionen.` },
        { ds: [zb.rest, zb.bh, OH], msg: `${dHTML(zb.b)} is een zwakke base: maar een heel klein deel heeft met water gereageerd. De oplossing bevat vooral ${dHTML(zb.rest)} en ${dHTML(zb.b)}.` }],
      heel: [{ f: zb.f, msg: `${cap(zb.zout)} is in de oplossing gesplitst in ${dHTML(zb.rest)} en ${dHTML(zb.b)}. Schrijf de losse ionen.` }],
      extra: (L) => L.some(x => zelfde(x, OH)) ? `${dHTML(zb.b)} is een zwakke base: er is bijna geen OH<sup>−</sup>. De base die reageert is ${dHTML(zb.b)} zelf.` : null,
    })),
  ];
  // Slecht oplosbare stoffen die oplossen in zoutzuur (maagzuurremmers).
  const VAST = [
    { naam: 'calciumcarbonaat', f: 'CaCO3', v: { L: [d('CaCO3'), n(H3O, 2)], R: [d('Ca', 2), CO2, n(H2O, 3)] }, base: d('CO3', -2), pos: d('Ca', 2) },
    { naam: 'magnesiumhydroxide', f: 'Mg(OH)2', v: { L: [d('Mg(OH)2'), n(H3O, 2)], R: [d('Mg', 2), n(H2O, 4)] }, base: OH, pos: d('Mg', 2) },
    { naam: 'aluminiumhydroxide', f: 'Al(OH)3', v: { L: [d('Al(OH)3'), n(H3O, 3)], R: [d('Al', 3), n(H2O, 6)] }, base: OH, pos: d('Al', 3) },
    { naam: 'koper(II)oxide', f: 'CuO', v: { L: [d('CuO'), n(H3O, 2)], R: [d('Cu', 2), n(H2O, 3)] }, base: d('O', -2), pos: d('Cu', 2) },
  ];

  function deeltjesStap(opl) {
    const goed = { html: lijstHTML(opl.d), goed: true };
    const fout = opl.fout.map(f => ({ html: lijstHTML(f.ds), goed: false, msg: f.msg }));
    return keuzeStap(`Welke deeltjes zitten er (naast water) in ${opl.naam}?`, [goed, ...fout], lijstHTML(opl.d),
      'Sterke zuren en zouten zijn in water volledig gesplitst in ionen. Zwakke zuren en zwakke basen zijn maar voor een heel klein deel geïoniseerd: schrijf ze als moleculen.',
      `${cap(opl.naam)} bevat <b>${lijstHTML(opl.d)}</b>.`);
  }

  function sterksteStap(wat, deeltjes, juist, zuren, basen) {
    const isZuur = wat === 'zuur';
    const opties = deeltjes.map(x => {
      if (zelfde(x, juist)) return { html: dHTML(x), goed: true };
      let msg;
      if (zelfde(x, H2O)) msg = `Water is een heel zwak${isZuur ? ' zuur' : 'ke base'}. Er zit een sterker${isZuur ? ' zuur' : 'e base'} in het mengsel.`;
      else if (isZuur && basen.some(b => zelfde(b, x))) msg = `${dHTML(x)} is een base: die neemt juist een H<sup>+</sup> op.`;
      else if (!isZuur && zuren.some(z => zelfde(z, x))) msg = `${dHTML(x)} is een zuur: dat staat juist een H<sup>+</sup> af.`;
      else msg = `${dHTML(x)} is geen zuur en geen base die hier meedoet: het is een tribune-ion.`;
      return { html: dHTML(x), goed: false, msg };
    });
    return keuzeStap(`Welk deeltje is het sterkste ${isZuur ? 'zuur' : 'base'} in het mengsel?`, opties, dHTML(juist),
      `Zoek de deeltjes op in Binas tabel 49. ${isZuur ? 'Hoe hoger een zuur in de linkerkolom staat, hoe sterker.' : 'Hoe lager een base in de rechterkolom staat, hoe sterker.'} Vergeet water niet: H<sub>2</sub>O is zowel een (heel zwak) zuur als een (heel zwakke) base.`,
      `Het sterkste ${isZuur ? 'zuur' : 'base'} is <b>${dHTML(juist)}</b>.`);
  }

  function reactieMet(zuur, base, opl) {
    // Verwachte vergelijking bij zuur + base.
    if (zelfde(zuur, H3O) && zelfde(base, OH)) return { L: [H3O, OH], R: [n(H2O, 2)] };
    if (zelfde(zuur, H3O) && opl && opl.carbonaat) return { L: [n(H3O, 2), base], R: [CO2, n(H2O, 3)] };
    const zuurConj = zelfde(zuur, H3O) ? H2O : (ZUREN.find(z => zelfde(z.zuur, zuur)) || {}).conj;
    const baseConj = zelfde(base, OH) ? H2O : (BASEN.find(b => zelfde(b.base, base)) || {}).conj;
    return { L: [zuur, base], R: [baseConj, zuurConj] };
  }

  function maakZuurBase() {
    if (Math.random() < 0.2) return maakVastMetZuur();
    let za, ba, reageert;
    const geenKans = Math.random() < 0.15;
    for (let i = 0; i < 200; i++) {
      za = kies(ZUREN); ba = kies(BASEN);
      if (ba.carbonaat && !za.sterk) continue;            // zwak zuur + carbonaat: liever niet
      reageert = KZ[sleutelFQ(za.zuur)] > KZ_BASE[sleutelFQ(ba.base)];
      if (geenKans ? !reageert : reageert) break;
    }
    const mengsel = [...za.d, ...ba.d.filter(x => !za.d.some(y => zelfde(x, y))), H2O];
    const zuren = [za.zuur, H2O], basen = [ba.base, H2O];
    const tribune = mengsel.filter(x => !zelfde(x, za.zuur) && !zelfde(x, ba.base) && !zelfde(x, H2O));
    const intro = `Je voegt ${za.naam} bij ${ba.naam}${ba.carbonaat ? ' (zoutzuur in overmaat)' : ''}.`;
    const stappen = [deeltjesStap(za), deeltjesStap(ba), sterksteStap('zuur', mengsel, za.zuur, zuren, basen), sterksteStap('base', mengsel, ba.base, zuren, basen)];

    const geenTekst = 'Typ <i>geen reactie</i> of klik op <i>Geen reactie</i> als het zuur en de base niet met elkaar reageren.';
    if (!reageert) {
      stappen.push({
        invoer: 'vergelijking', vraag: `Geef de vergelijking van de zuur-basereactie. ${geenTekst}`, geenKnop: true, geenTekst: 'Geen reactie',
        placeholder: 'typ -> (aflopend) of <=> (evenwicht)', kort: 'geen reactie',
        directTekst: 'Geef meteen de reactievergelijking. Lastig? Kies <b>Stap voor stap</b>.',
        hint: 'Een zuur reageert alleen met een base als het zuur in Binas tabel 49 hoger staat dan de base.',
        uitwerking: `<p>Het sterkste zuur is ${dHTML(za.zuur)}, de sterkste base is ${dHTML(ba.base)}. In Binas tabel 49 staat ${dHTML(za.zuur)} <b>lager</b> dan ${dHTML(ba.base)}: <b>er treedt geen reactie op</b>.</p>`,
        controleer(inv) {
          if (geenReactie(inv)) return { ok: true };
          return { ok: false, msg: `Zoek ${dHTML(za.zuur)} en ${dHTML(ba.base)} op in Binas tabel 49. Staat het zuur hoger dan de base?` };
        },
      });
      stappen[stappen.length - 1].direct = stappen[stappen.length - 1];
      return { soort: 'zuurbase', intro, stappen };
    }

    const v = reactieMet(za.zuur, ba.base, ba);
    const sterk = za.sterk || ba.sterk;
    const o = {
      goed: [v], pijl: sterk ? 'af' : 'beide', tribune,
      heel: [...(za.heel || []), ...(ba.heel || [])],
      pijlFout: 'De deeltjes kloppen, maar er doet een sterk zuur of een sterke base mee: de reactie is aflopend. Gebruik een gewone pijl → (typ <b>-&gt;</b>).',
      hint: `Het sterkste zuur geeft een H<sup>+</sup> aan de sterkste base. Welke deeltjes ontstaan er dan?${ba.carbonaat ? ' Het zuur is in overmaat: het carbonaation neemt twee H<sup>+</sup> op, en H<sub>2</sub>CO<sub>3</sub> valt uiteen.' : ''}`,
      extra(L, R, alle) {
        const e = (za.extra && za.extra(L)) || (ba.extra && ba.extra(L));
        if (e) return e;
        if (ba.carbonaat && alle.some(x => canon(x.f) === 'HCO3' && x.q === -1)) return 'Het zuur is in overmaat: HCO<sub>3</sub><sup>−</sup> is ook een base en reageert verder met H<sub>3</sub>O<sup>+</sup>. Er ontstaat H<sub>2</sub>CO<sub>3</sub>, dat uiteenvalt in CO<sub>2</sub> en H<sub>2</sub>O.';
        if (!zelfde(za.zuur, H3O) && !zelfde(ba.base, OH) && L.some(x => zelfde(x, H2O))) return 'Water doet hier niet mee: het sterkste zuur reageert met de sterkste base.';
        return algemeen(L, R, alle);
      },
    };
    stappen.push(vglStap(`Geef de vergelijking van de zuur-basereactie. ${geenTekst}`, o,
      `<p>Het sterkste zuur (${dHTML(za.zuur)}) staat in Binas tabel 49 hoger dan de sterkste base (${dHTML(ba.base)}): ze reageren. Het zuur geeft een H<sup>+</sup> aan de base.${ba.carbonaat ? ' Bij overmaat zuur neemt CO<sub>3</sub><sup>2−</sup> twee H<sup>+</sup> op; het ontstane H<sub>2</sub>CO<sub>3</sub> valt uiteen in CO<sub>2</sub> en H<sub>2</sub>O.' : ''} ${tribune.length ? lijstHTML(tribune) + ' doen niet mee (tribune-ionen).' : ''} ${sterk ? 'Er doet een sterk zuur of sterke base mee: aflopend (→).' : 'Twee zwakke deeltjes: je mag → of ⇌ gebruiken.'}</p>`, v, false));
    const laatste = stappen[stappen.length - 1];
    laatste.geenKnop = true;
    laatste.geenTekst = 'Geen reactie';
    const oud = laatste.controleer;
    laatste.controleer = inv => geenReactie(inv) ? { ok: false, msg: `Er treedt wel een reactie op: ${dHTML(za.zuur)} staat in Binas tabel 49 hoger dan ${dHTML(ba.base)}.` } : oud(inv);
    return { soort: 'zuurbase', intro, stappen };
  }

  function geenReactie(inv) {
    if (inv === true) return true;
    const t = Z.normTekens(String(inv)).toLowerCase().replace(/[.!]/g, ' ').replace(/\s+/g, ' ').trim();
    return /^(er (treedt|is|vindt|ontstaat) )?(geen|nee)( (zuur-?base)?reactie)?( (op|plaats))?$/.test(t);
  }

  function maakVastMetZuur() {
    const s = kies(VAST);
    const fh = Z.fHTML(s.f);
    const o = {
      goed: [s.v], pijl: 'af', tribune: [CL],
      heel: [{ f: 'HCl', msg: 'In zoutzuur zitten geen HCl-moleculen meer: alleen H<sub>3</sub>O<sup>+</sup> (of H<sup>+</sup>) en Cl<sup>−</sup>.' }],
      hint: `${cap(s.naam)} lost slecht op (Binas tabel 45A): schrijf het als vaste stof ${fh}. Het bevat de base ${dHTML(s.base)}, die met H<sub>3</sub>O<sup>+</sup> reageert. Het ${dHTML(s.pos)}-ion komt in oplossing.`,
      extra(L, R, alle) {
        if (L.some(x => zelfde(x, s.base))) return `${cap(s.naam)} is slecht oplosbaar (Binas tabel 45A): er zijn geen losse ${dHTML(s.base)}-ionen. Schrijf de vaste stof ${fh} links.`;
        if (!R.some(x => zelfde(x, s.pos))) return `Als de base reageert, komt het ${dHTML(s.pos)}-ion vrij in de oplossing: dat staat rechts.`;
        return algemeen(L, R, alle);
      },
    };
    return {
      soort: 'zuurbase', intro: `Je voegt ${s.naam} (${fh}) toe aan overmaat zoutzuur.`,
      stappen: [
        keuzeStap(`Hoe schrijf je ${s.naam} in de reactievergelijking?`, [
          { html: `${fh} (vaste stof)`, goed: true, noot: 'Het zout lost slecht op in water (Binas tabel 45A).' },
          { html: lijstHTML([s.pos, s.base]), goed: false, msg: `Zoek ${s.naam} op in Binas tabel 45A: lost het goed op in water?` },
        ], `${fh}`, 'Kijk in Binas tabel 45A of het zout goed oplost in water.', `${cap(s.naam)} lost slecht op: je schrijft <b>${fh}</b>.`),
        deeltjesStap(ZUREN[0]),
        vglStap('Geef de vergelijking van de reactie.', o,
          `<p>${cap(s.naam)} lost niet op in water, maar wel in zoutzuur: de base ${dHTML(s.base)} in de vaste stof reageert met H<sub>3</sub>O<sup>+</sup>. ${dHTML(s.pos)} komt in oplossing; Cl<sup>−</sup> is een tribune-ion.${s.base.f === 'CO3' ? ' Het ontstane H<sub>2</sub>CO<sub>3</sub> valt uiteen in CO<sub>2</sub> en H<sub>2</sub>O.' : ''} Aflopend (→).</p>`, s.v, false),
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // Registratie: de groep Reacties komt vóór het rekenen.
  // ---------------------------------------------------------------------------
  O.MAKERS.water = maakWater;
  O.MAKERS.zuurbase = maakZuurBase;
  O.SOORTEN = Object.assign({
    water: { titel: 'Reactie met water: sterke en zwakke zuren en basen', kort: 'Met water', groep: 'Reacties' },
    zuurbase: { titel: 'Zuur-basereactie', kort: 'Zuur + base', groep: 'Reacties' },
  }, O.SOORTEN);

  // Voorbeeldweergave ook met een evenwichtspijl.
  O.voorbeeld = (inv, soort) => {
    if (soort !== 'vergelijking') return Z.voorbeeld(inv, soort);
    const evw = EVW_TEST.test(inv);
    const h = Z.voorbeeld(String(inv).replace(EVW_ALLE, ' -> '), soort);
    return evw ? h.replace(' → ', ' ⇌ ') : h;
  };

  // Voor tests.
  O._reacties = { controleer, lees, metHplus, maakWater, maakZuurBase, maakVastMetZuur, geenReactie };
})();
