/* Oefenen met zouten – kern: gegevens, opgaven maken en nakijken (zonder DOM). */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Gegevens
  // ---------------------------------------------------------------------------

  const ALKALI = ['Na', 'K', 'NH4'];
  const ALKALI_AARD = ['Na', 'K', 'NH4', 'Mg', 'Ca', 'Ba'];

  // n = geaccepteerde namen, de eerste is de standaardnaam.
  // alleen / nietMet = met welke negatieve ionen het zout in opgaven voorkomt.
  const KATIONEN = [
    { id: 'Na', f: 'Na', q: 1, n: ['natrium'] },
    { id: 'K', f: 'K', q: 1, n: ['kalium'] },
    { id: 'Li', f: 'Li', q: 1, n: ['lithium'] },
    { id: 'Ag', f: 'Ag', q: 1, n: ['zilver'], nietMet: ['OH', 'O'] },
    { id: 'NH4', f: 'NH4', q: 1, n: ['ammonium'], nietMet: ['O', 'OH'] },
    { id: 'Mg', f: 'Mg', q: 2, n: ['magnesium'] },
    { id: 'Ca', f: 'Ca', q: 2, n: ['calcium'] },
    { id: 'Ba', f: 'Ba', q: 2, n: ['barium'] },
    { id: 'Zn', f: 'Zn', q: 2, n: ['zink'] },
    { id: 'Al', f: 'Al', q: 3, n: ['aluminium'], nietMet: ['CO3', 'SO3'] },
    { id: 'Fe2', f: 'Fe', q: 2, n: ['ijzer(II)'] },
    { id: 'Fe3', f: 'Fe', q: 3, n: ['ijzer(III)'], nietMet: ['I', 'CO3', 'S', 'SO3'] },
    { id: 'Cu1', f: 'Cu', q: 1, n: ['koper(I)'], alleen: ['Cl', 'Br', 'I', 'O', 'S'] },
    { id: 'Cu2', f: 'Cu', q: 2, n: ['koper(II)'], nietMet: ['I', 'CN'] },
    { id: 'Pb', f: 'Pb', q: 2, n: ['lood(II)'] },
    { id: 'Sn', f: 'Sn', q: 2, n: ['tin(II)'], alleen: ['F', 'Cl', 'Br', 'I', 'O', 'S', 'SO4'] },
    { id: 'Hg', f: 'Hg', q: 2, n: ['kwik(II)'], alleen: ['Cl', 'Br', 'I', 'O', 'S', 'NO3', 'SO4'] },
    { id: 'Ni', f: 'Ni', q: 2, n: ['nikkel(II)', 'nikkel'] },
    { id: 'Mn', f: 'Mn', q: 2, n: ['mangaan(II)', 'mangaan'] },
    { id: 'Cr', f: 'Cr', q: 3, n: ['chroom(III)'], nietMet: ['I', 'CO3', 'S', 'SO3'] },
  ];

  // alt = andere geaccepteerde schrijfwijzen van de formule.
  const ANIONEN = [
    { id: 'F', f: 'F', q: -1, n: ['fluoride'] },
    { id: 'Cl', f: 'Cl', q: -1, n: ['chloride'] },
    { id: 'Br', f: 'Br', q: -1, n: ['bromide'] },
    { id: 'I', f: 'I', q: -1, n: ['jodide'] },
    { id: 'O', f: 'O', q: -2, n: ['oxide'] },
    { id: 'S', f: 'S', q: -2, n: ['sulfide'] },
    { id: 'OH', f: 'OH', q: -1, n: ['hydroxide'] },
    { id: 'NO3', f: 'NO3', q: -1, n: ['nitraat'] },
    { id: 'NO2', f: 'NO2', q: -1, n: ['nitriet'], alleenMet: ALKALI },
    { id: 'SO4', f: 'SO4', q: -2, n: ['sulfaat'] },
    { id: 'SO3', f: 'SO3', q: -2, n: ['sulfiet'], alleenMet: ALKALI_AARD },
    { id: 'HSO4', f: 'HSO4', q: -1, n: ['waterstofsulfaat'], alleenMet: ALKALI },
    { id: 'CO3', f: 'CO3', q: -2, n: ['carbonaat'] },
    { id: 'HCO3', f: 'HCO3', q: -1, n: ['waterstofcarbonaat'], alleenMet: ALKALI_AARD },
    { id: 'PO4', f: 'PO4', q: -3, n: ['fosfaat'] },
    { id: 'HPO4', f: 'HPO4', q: -2, n: ['monowaterstoffosfaat', 'waterstoffosfaat'], alleenMet: ALKALI_AARD },
    { id: 'H2PO4', f: 'H2PO4', q: -1, n: ['diwaterstoffosfaat'], alleenMet: ALKALI_AARD },
    { id: 'Ac', f: 'CH3COO', q: -1, n: ['acetaat', 'ethanoaat'], alt: ['C2H3O2', 'CH3CO2'] },
    { id: 'C2O4', f: 'C2O4', q: -2, n: ['oxalaat', 'ethaandioaat'], alleenMet: [...ALKALI_AARD, 'Fe2', 'Zn', 'Pb', 'Ag', 'Cu2'] },
    { id: 'MnO4', f: 'MnO4', q: -1, n: ['permanganaat'], alleenMet: [...ALKALI, 'Ca', 'Ba', 'Ag'] },
    { id: 'CrO4', f: 'CrO4', q: -2, n: ['chromaat'], alleenMet: [...ALKALI, 'Ag', 'Ba', 'Pb', 'Ca', 'Mg', 'Zn'] },
    { id: 'Cr2O7', f: 'Cr2O7', q: -2, n: ['dichromaat'], alleenMet: ALKALI },
    { id: 'S2O3', f: 'S2O3', q: -2, n: ['thiosulfaat'], alleenMet: [...ALKALI, 'Ba', 'Ca', 'Mg'] },
    { id: 'CN', f: 'CN', q: -1, n: ['cyanide'], alleenMet: [...ALKALI, 'Ag', 'Zn'] },
    { id: 'ClO4', f: 'ClO4', q: -1, n: ['perchloraat'], alleenMet: [...ALKALI, 'Mg', 'Ca', 'Ba'] },
    { id: 'ClO3', f: 'ClO3', q: -1, n: ['chloraat'], alleenMet: [...ALKALI, 'Mg', 'Ca', 'Ba'] },
    { id: 'ClO', f: 'ClO', q: -1, n: ['hypochloriet'], alleenMet: [...ALKALI, 'Ca'] },
  ];

  // Oplosbaarheid: overgenomen uit Binas 7e editie, tabel 45A (schematisch overzicht).
  // g = goed, m = matig, s = slecht, r = reageert met water, i = instabiel.
  // Alleen g en s worden gebruikt in oplosbaarheids- en neerslagopgaven; i bestaat niet als zout.
  const OPL_KOLOMMEN = ['Cl', 'Br', 'I', 'NO3', 'SO4', 'CO3', 'PO4', 'OH', 'S', 'Ac', 'F', 'SO3'];
  const OPL_RIJEN = {
    //   Cl Br I NO3 SO4 CO3 PO4 OH S Ac F SO3
    Na:  'g g g g g g g g r g g g',
    K:   'g g g g g g g g r g g g',
    NH4: 'g g g g g r r i r g g g',
    Mg:  'g g g g g m s s r g s m',
    Al:  'g g g g g r s s r g g r',
    Fe2: 'g g g g g s s s s g m s',
    Zn:  'g g g g g s s s s g g s',
    Fe3: 'g g r g g r s s r g m r',
    Cu2: 'g g r g g s s s s g g s',
    Ca:  'g g g g m s s m r g s s',
    Ba:  'g g g g s s s g r g m s',
    Hg:  'g m s g r s s i s g r r',
    Pb:  'm m s g s s s s s g m s',
    Ag:  's s s g m s s i s m g s',
  };

  const ELEMENTEN = new Set(('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn ' +
    'Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd ' +
    'Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U').split(' '));

  const ROMEINS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

  const kation = id => KATIONEN.find(k => k.id === id);
  const anion = id => ANIONEN.find(a => a.id === id);

  function oplosbaarheid(cid, aid) {
    const rij = OPL_RIJEN[cid];
    const k = OPL_KOLOMMEN.indexOf(aid);
    if (!rij || k < 0) return null;
    return rij.split(' ')[k];
  }

  function magSamen(c, a) {
    if (c.alleen && !c.alleen.includes(a.id)) return false;
    if (c.nietMet && c.nietMet.includes(a.id)) return false;
    if (a.alleenMet && !a.alleenMet.includes(c.id)) return false;
    if (oplosbaarheid(c.id, a.id) === 'i') return false;
    return true;
  }

  // ---------------------------------------------------------------------------
  // Formules
  // ---------------------------------------------------------------------------

  function ggd(a, b) { return b ? ggd(b, a % b) : a; }

  function isSamengesteld(f) {
    return (f.match(/[A-Z]/g) || []).length > 1 || /\d/.test(f);
  }

  // Samengestelde ionen die niet in Binas tabel 66B (7e editie) staan.
  const NIET_66B = ['CN', 'HSO4'];
  const in66B = a => isSamengesteld(a.f) && !NIET_66B.includes(a.id);

  function groep(f, n) {
    if (n === 1) return f;
    return isSamengesteld(f) ? '(' + f + ')' + n : f + n;
  }

  function maakZout(c, a) {
    const qc = c.q, qa = -a.q;
    const kgv = qc * qa / ggd(qc, qa);
    const nc = kgv / qc, na = kgv / qa;
    return { c, a, nc, na, formule: groep(c.f, nc) + groep(a.f, na), naam: c.n[0] + a.n[0] };
  }

  // Andere schrijfwijzen gelijk trekken (alleen voor acetaat).
  function canon(f) {
    return f.replace(/C2H3O2|CH3CO2(?!\d)/g, 'CH3COO');
  }

  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function normTekens(s) {
    let r = '';
    for (const ch of String(s)) {
      let i = SUB.indexOf(ch);
      if (i >= 0) { r += i; continue; }
      i = SUP.indexOf(ch);
      if (i >= 0) { r += i; continue; }
      if (ch === '⁺') r += '+';
      else if ('⁻−–—'.includes(ch)) r += '-';
      else if (ch === ' ') r += ' ';
      else r += ch;
    }
    return r;
  }

  function normFormule(s) {
    return normTekens(s).replace(/\s+/g, '').replace(/\((aq|s|l|g)\)$/i, '');
  }

  // Telt de atomen in een formule. Geeft null als de formule niet te lezen is.
  function telAtomen(f) {
    let i = 0;
    function lees() {
      const m = {};
      while (i < f.length && f[i] !== ')') {
        let deel;
        if (f[i] === '(') {
          i++;
          deel = lees();
          if (f[i] !== ')') throw new Error('haakje');
          i++;
        } else {
          const mm = /^[A-Z][a-z]?/.exec(f.slice(i));
          if (!mm || !ELEMENTEN.has(mm[0])) throw new Error('element');
          i += mm[0].length;
          deel = { [mm[0]]: 1 };
        }
        const d = /^\d+/.exec(f.slice(i));
        let n = 1;
        if (d) { n = parseInt(d[0], 10); i += d[0].length; if (n === 0) throw new Error('nul'); }
        for (const k in deel) m[k] = (m[k] || 0) + deel[k] * n;
      }
      return m;
    }
    try {
      if (!f) return null;
      const r = lees();
      return i === f.length ? r : null;
    } catch (e) {
      return null;
    }
  }

  function zelfdeTelling(a, b) {
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(k => a[k] === b[k]);
  }

  // Is a een veelvoud k (> 1) van b? Geeft k of 0.
  function veelvoud(a, b) {
    const ka = Object.keys(a);
    if (ka.length !== Object.keys(b).length) return 0;
    let k = 0;
    for (const el of ka) {
      if (!b[el] || a[el] % b[el]) return 0;
      const r = a[el] / b[el];
      if (k && r !== k) return 0;
      k = r;
    }
    return k > 1 ? k : 0;
  }

  // ---------------------------------------------------------------------------
  // Weergave (HTML)
  // ---------------------------------------------------------------------------

  function fHTML(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function ladingTekst(q) {
    const n = Math.abs(q);
    return (n > 1 ? n : '') + (q > 0 ? '+' : '−');
  }
  function ionHTML(f, q) {
    if (typeof f === 'object') { q = f.q; f = f.f; }
    return fHTML(f) + (q ? '<sup>' + ladingTekst(q) + '</sup>' : '');
  }
  function deeltjeHTML(d) {
    return (d.coef > 1 ? d.coef + '&nbsp;' : '') + ionHTML(d.f, d.q) + (d.fase ? '(' + d.fase + ')' : '');
  }
  function kantHTML(k) { return k.map(deeltjeHTML).join(' + '); }
  function vglHTML(L, R) { return kantHTML(L) + ' → ' + kantHTML(R); }
  function ionNaam(ion) { return ion.n[0] + '-ion'; }

  // ---------------------------------------------------------------------------
  // Vergelijkingen lezen
  // ---------------------------------------------------------------------------

  function lad(cijfers, teken) {
    return (cijfers ? parseInt(cijfers, 10) : 1) * (teken === '+' ? 1 : -1);
  }

  // Alle manieren om op positie pos één deeltje te lezen.
  function leesDeeltje(s, pos) {
    const uit = [];
    let p = pos;
    while (s[p] === ' ') p++;
    let coef = 1;
    const mc = /^(\d+)\s*/.exec(s.slice(p));
    if (mc) { coef = parseInt(mc[1], 10); p += mc[0].length; }
    const start = p;
    while (p < s.length) {
      const ch = s[p];
      if (/[A-Za-z0-9]/.test(ch)) { p++; continue; }
      if (ch === '(' && /[A-Z]/.test(s[p + 1] || '')) {
        const sluit = s.indexOf(')', p);
        if (sluit < 0) break;
        p = sluit + 1;
        continue;
      }
      break;
    }
    const lijf = s.slice(start, p);
    if (!/^[A-Z(]/.test(lijf) || coef === 0) return uit;
    const rest = s.slice(p);
    const kand = [{ f: lijf, q: 0, len: 0 }];
    let m;
    if ((m = /^\s*\^\s*(\d*)\s*([+-])/.exec(rest))) {
      kand.push({ f: lijf, q: lad(m[1], m[2]), len: m[0].length });
    } else if ((m = /^\s+(\d*)\s*([+-])/.exec(rest))) {
      kand.push({ f: lijf, q: lad(m[1], m[2]), len: m[0].length });
    } else if ((m = /^([+-])/.exec(rest))) {
      kand.push({ f: lijf, q: lad('', m[1]), len: 1 });
      // Het laatste cijfer kan ook de lading zijn: Ca2+ of SO42-.
      if (/[A-Za-z)]\d+$/.test(lijf)) {
        kand.push({ f: lijf.slice(0, -1), q: lad(lijf.slice(-1), m[1]), len: 1 });
      }
    }
    for (const k of kand) {
      let na = p + k.len;
      let fase = null;
      const mf = /^\s*\((aq|s|l|g)\)/.exec(s.slice(na));
      if (mf) { fase = mf[1]; na += mf[0].length; }
      uit.push({ d: { coef, f: k.f, q: k.q, fase }, pos: na });
    }
    return uit;
  }

  // Alle manieren om een kant van een vergelijking te lezen.
  function parseKant(s) {
    const res = [];
    (function verder(pos, acc) {
      if (res.length > 300) return;
      for (const opt of leesDeeltje(s, pos)) {
        let p = opt.pos;
        while (s[p] === ' ') p++;
        const acc2 = acc.concat([opt.d]);
        if (p >= s.length) res.push(acc2);
        else if (s[p] === '+') verder(p + 1, acc2);
      }
    })(0, []);
    return res;
  }

  function voorbereiden(invoer) {
    let s = normTekens(invoer).replace(/\s+/g, ' ').trim();
    s = s.replace(/\(\s*(aq|s|l|g)\s*\)/gi, m => m.toLowerCase().replace(/\s/g, ''));
    s = s.replace(/={1,2}>|-{1,2}>|⟶|⇒|➔|➝|⟹/g, '→');
    if (!s.includes('→') && (s.match(/=/g) || []).length === 1) s = s.replace('=', '→');
    return s;
  }

  function parseVergelijking(invoer) {
    const s = voorbereiden(invoer);
    const delen = s.split('→');
    if (delen.length < 2) return { fout: 'pijl' };
    if (delen.length > 2) return { fout: 'pijlen' };
    const L = parseKant(delen[0].trim()), R = parseKant(delen[1].trim());
    if (!L.length || !R.length) return { fout: 'lezen' };
    return { L, R };
  }

  const BEKENDE_IONEN = new Set([
    ...KATIONEN.map(k => k.f + '|' + k.q),
    ...ANIONEN.map(a => a.f + '|' + a.q),
    'H|1', 'H3O|1', 'Sr|2', 'Co|2', 'Au|3', 'Hg2|2', 'N|-3', 'P|-3', 'Pb|4', 'Sn|4',
  ]);

  function deeltjeScore(d) {
    const geldig = !!telAtomen(canon(d.f));
    if (d.q === 0) return geldig ? 1 : -3;
    if (BEKENDE_IONEN.has(canon(d.f) + '|' + d.q)) return 3;
    return geldig ? -1 : -4;
  }

  function beste(lezingen) {
    let best = null, bs = -Infinity;
    for (const l of lezingen) {
      const sc = l.reduce((t, d) => t + deeltjeScore(d), 0);
      if (sc > bs) { bs = sc; best = l; }
    }
    return best;
  }

  function sleutel(d, o) {
    return (o.coef === false ? '' : d.coef) + '|' + canon(d.f) + '|' + d.q + '|' + (o.fase === false ? '' : (d.fase || ''));
  }
  function zelfdeKant(a, b, o) {
    o = o || {};
    if (a.length !== b.length) return false;
    const x = a.map(d => sleutel(d, o)).sort(), y = b.map(d => sleutel(d, o)).sort();
    return x.every((k, i) => k === y[i]);
  }

  // Tel atomen en lading van een kant.
  function telKant(kant) {
    const m = {};
    let q = 0;
    for (const d of kant) {
      const a = telAtomen(canon(d.f));
      if (!a) return null;
      for (const k in a) m[k] = (m[k] || 0) + a[k] * d.coef;
      q += d.q * d.coef;
    }
    return { m, q };
  }

  function totaleLading(q) { return q === 0 ? '0' : Math.abs(q) + (q > 0 ? '+' : '−'); }

  function balansFout(L, R) {
    const l = telKant(L), r = telKant(R);
    if (!l || !r) return 'Ik herken niet alle formules. Let op hoofdletters en kleine letters (Cl, niet CL).';
    const els = new Set([...Object.keys(l.m), ...Object.keys(r.m)]);
    for (const el of els) {
      const x = l.m[el] || 0, y = r.m[el] || 0;
      if (x !== y) return `Het aantal ${el}-atomen links (${x}) is niet gelijk aan rechts (${y}).`;
    }
    if (l.q !== r.q) return `De totale lading links (${totaleLading(l.q)}) is niet gelijk aan rechts (${totaleLading(r.q)}).`;
    return null;
  }

  // Algemene diagnose; ctx.extra(L, R) geeft opgave-specifieke feedback.
  function controleerVergelijking(invoer, verwacht, extra) {
    if (!String(invoer).trim()) return { ok: false, msg: 'Typ eerst een vergelijking.' };
    const p = parseVergelijking(invoer);
    if (p.fout === 'pijl') return { ok: false, msg: 'Ik zie geen pijl. Typ <b>-&gt;</b> tussen de linker- en de rechterkant.' };
    if (p.fout === 'pijlen') return { ok: false, msg: 'Gebruik maar één pijl.' };
    if (p.fout) return { ok: false, msg: 'Ik kan de vergelijking niet lezen. Voorbeeld van de schrijfwijze: <b>CaCl2(s) -&gt; Ca2+(aq) + 2 Cl-(aq)</b>' };

    for (const l of p.L) for (const r of p.R) {
      if (zelfdeKant(l, verwacht.L) && zelfdeKant(r, verwacht.R)) return { ok: true };
    }
    const L = beste(p.L), R = beste(p.R);
    const alle = L.concat(R);

    if (L.some(d => canon(d.f) === 'H2O')) {
      return { ok: false, msg: 'Water schrijf je hier niet als stof in de vergelijking. Laat H<sub>2</sub>O weg (je mag het hooguit boven de pijl zetten).' };
    }
    if (zelfdeKant(L, verwacht.R, { fase: false, coef: false }) && zelfdeKant(R, verwacht.L, { fase: false, coef: false })) {
      return { ok: false, msg: 'Je hebt links en rechts omgedraaid. Links staan de stoffen vóór de reactie, rechts wat er ontstaat.' };
    }
    if (zelfdeKant(L, verwacht.L, { fase: false }) && zelfdeKant(R, verwacht.R, { fase: false })) {
      if (alle.some(d => !d.fase)) {
        return { ok: false, msg: 'Bijna! Zet achter elke stof de toestandsaanduiding: <b>(s)</b> voor een vaste stof, <b>(aq)</b> voor opgeloste ionen.' };
      }
      return { ok: false, msg: 'Bijna! Controleer de toestandsaanduidingen: opgeloste ionen krijgen (aq), een vast zout krijgt (s).' };
    }
    if (zelfdeKant(L, verwacht.L, { fase: false, coef: false }) && zelfdeKant(R, verwacht.R, { fase: false, coef: false })) {
      const paren = [];
      for (const [stud, verw] of [[L, verwacht.L], [R, verwacht.R]]) {
        for (const d of stud) {
          const v = verw.find(e => sleutel(e, { coef: false, fase: false }) === sleutel(d, { coef: false, fase: false }));
          paren.push(d.coef / v.coef);
        }
      }
      if (paren.every(x => x === paren[0]) && Number.isInteger(paren[0]) && paren[0] > 1) {
        return { ok: false, msg: 'Klopt, maar gebruik de kleinste gehele getallen als coëfficiënten.' };
      }
      return { ok: false, msg: 'De goede deeltjes staan er, maar de coëfficiënten kloppen nog niet. Tel de atomen en de lading links en rechts.' };
    }
    const specifiek = extra ? extra(L, R) : null;
    if (specifiek) return { ok: false, msg: specifiek };
    const b = balansFout(L, R);
    if (b) return { ok: false, msg: b };
    return { ok: false, msg: 'Nog niet goed. Gebruik de hint of bekijk de uitwerking.' };
  }

  // ---------------------------------------------------------------------------
  // Hulpfuncties voor opgaven
  // ---------------------------------------------------------------------------

  const kies = arr => arr[Math.floor(Math.random() * arr.length)];

  const PAREN = [];
  for (const c of KATIONEN) for (const a of ANIONEN) if (magSamen(c, a)) PAREN.push([c, a]);

  const TABEL_ZOUTEN = [];
  for (const cid in OPL_RIJEN) for (const aid of OPL_KOLOMMEN) {
    const o = oplosbaarheid(cid, aid);
    if (o === 'g' || o === 's') TABEL_ZOUTEN.push({ z: maakZout(kation(cid), anion(aid)), opl: o });
  }

  // Veelvoorkomende samengestelde ionen tellen dubbel; de rest (chromaat, permanganaat, …) komt af en toe.
  const VAAK = ['OH', 'NO3', 'SO4', 'CO3', 'PO4', 'Ac'];
  function kiesPaar() {
    // De helft van de keren een samengesteld negatief ion. Kies dan eerst het ion, daarna het positieve ion:
    // anders komen ionen die met weinig positieve ionen een zout vormen (zoals chromaat) bijna nooit voor.
    const samen = Math.random() < 0.5;
    if (!samen) return kies(PAREN.filter(([, a]) => !isSamengesteld(a.f)));
    const ionen = [...new Set(PAREN.filter(([, a]) => isSamengesteld(a.f)).map(([, a]) => a))];
    const gewogen = ionen.flatMap(a => VAAK.includes(a.id) ? [a, a] : [a]);
    const a = kies(gewogen);
    return kies(PAREN.filter(([, b]) => b === a));
  }

  function normNaam(s) {
    return normTekens(s).toLowerCase().replace(/[\s\-]/g, '').replace(/ĳ/g, 'ij');
  }

  function heeftRomein(c) { return c.n[0].includes('('); }
  function stamNaam(c) { return c.n[0].replace(/\(.*\)/, ''); }

  function ladingSom(n, q) { return `${n} × ${ladingTekst(q)} = ${totaleLading(n * q)}`; }

  function uitlegZout(z) {
    const { c, a } = z;
    const bron = in66B(a) ? ' (Binas tabel 66B)' : '';
    return `<ol>
      <li>Ionen: ${c.n[0]} = ${ionHTML(c)} en ${a.n[0]} = ${ionHTML(a)}${bron}.</li>
      <li>De totale lading moet 0 zijn: ${ladingSom(z.nc, c.q)} en ${ladingSom(z.na, a.q)}.</li>
      <li>Verhouding ${z.nc} : ${z.na}, dus de formule is <b>${fHTML(z.formule)}</b>.` +
      ((z.nc > 1 && isSamengesteld(c.f)) || (z.na > 1 && isSamengesteld(a.f))
        ? ' Om een samengesteld ion zet je haakjes als je er meer dan één van hebt.' : '') +
      `</li></ol>`;
  }

  // ---------------------------------------------------------------------------
  // Opgavesoorten
  // ---------------------------------------------------------------------------

  const SOORTEN = {
    ion: { titel: 'Samengestelde ionen', kort: 'Ionen (66B)', groep: 'Zouten' },
    naamformule: { titel: 'Naam → formule', kort: 'Naam → formule', groep: 'Zouten' },
    formulenaam: { titel: 'Formule → naam', kort: 'Formule → naam', groep: 'Zouten' },
    oplosbaar: { titel: 'Oplosbaarheid', kort: 'Oplosbaarheid (45A)', groep: 'Zouten' },
    oplos: { titel: 'Oplosvergelijking', kort: 'Oplosvergelijking', groep: 'Zouten' },
    indamp: { titel: 'Indampvergelijking', kort: 'Indampvergelijking', groep: 'Zouten' },
    neerslag: { titel: 'Neerslagreactie', kort: 'Neerslag', groep: 'Zouten' },
  };

  const SAMENGESTELD = [kation('NH4'), ...ANIONEN.filter(in66B)];

  function vindIon(f, q) {
    return [...KATIONEN, ...ANIONEN].find(i => canon(i.f) === canon(f) && i.q === q);
  }

  function maakIonVraag() {
    const ion = kies(SAMENGESTELD);
    const bron = 'Zoek het op in Binas tabel 66B.';
    if (Math.random() < 0.5) {
      return {
        soort: 'ion', invoer: 'ion',
        vraag: `Geef de formule (met lading) van het <b>${ionNaam(ion)}</b>.`,
        placeholder: 'bijv. NO3-',
        hint: bron + ' Vergeet de lading niet: die typ je achter de formule, bijvoorbeeld SO4 2-.',
        uitwerking: `Het ${ionNaam(ion)} is <b>${ionHTML(ion)}</b>.`,
        controleer(inv) {
          const s = normTekens(inv).trim();
          if (!s) return { ok: false, msg: 'Typ eerst een formule.' };
          const lez = parseKant(s.replace(/\((aq|s|l|g)\)/gi, ''));
          const geldig = lez.filter(l => l.length === 1 && l[0].coef === 1);
          if (geldig.some(l => canon(l[0].f) === canon(ion.f) && l[0].q === ion.q)) return { ok: true };
          if (!geldig.length) return { ok: false, msg: 'Ik kan dit niet lezen. Typ de formule met de lading erachter, bijvoorbeeld <b>PO4 3-</b> of <b>NH4+</b>.' };
          const d = beste(geldig)[0];
          if (canon(d.f) === canon(ion.f)) {
            if (d.q === 0) return { ok: false, msg: 'De formule klopt. Vergeet de lading niet!' };
            return { ok: false, msg: 'De formule klopt, maar de lading niet.' };
          }
          const ander = vindIon(d.f, d.q);
          if (ander) return { ok: false, msg: `${ionHTML(ander)} is het ${ionNaam(ander)}. ${bron}` };
          return { ok: false, msg: 'Nog niet goed. ' + bron };
        },
      };
    }
    return {
      soort: 'ion', invoer: 'naam',
      vraag: `Hoe heet het ion <b>${ionHTML(ion)}</b>?`,
      placeholder: 'naam van het ion',
      hint: bron,
      uitwerking: `${ionHTML(ion)} is het <b>${ionNaam(ion)}</b>.`,
      controleer(inv) {
        const s = normNaam(inv).replace(/ion$/, '');
        if (!s) return { ok: false, msg: 'Typ eerst een naam.' };
        if (ion.n.some(n => normNaam(n) === s)) return { ok: true };
        const ander = SAMENGESTELD.find(i => i.n.some(n => normNaam(n) === s));
        if (ander) return { ok: false, msg: `Het ${ionNaam(ander)} is ${ionHTML(ander)}. Let goed op de aantallen atomen en de lading.` };
        return { ok: false, msg: 'Nog niet goed. ' + bron };
      },
    };
  }

  function maakNaamFormuleVraag() {
    const [c, a] = kiesPaar();
    const z = maakZout(c, a);
    return {
      soort: 'naamformule', invoer: 'formule',
      vraag: `Geef de verhoudingsformule van <b>${z.naam}</b>.`,
      placeholder: 'bijv. CaCl2',
      hint: `Splits de naam in een positief ion (${c.n[0]}) en een negatief ion (${a.n[0]}). Zoek de ladingen op` +
        (in66B(a) ? ' (samengestelde ionen: Binas tabel 66B)' : '') + ' en zorg dat de totale lading 0 wordt.',
      uitwerking: uitlegZout(z),
      controleer(inv) {
        const s = normFormule(inv);
        if (!s) return { ok: false, msg: 'Typ eerst een formule.' };
        if (canon(s) === canon(z.formule)) return { ok: true };
        if (/[+\-^]/.test(s)) return { ok: false, msg: 'Een zout is als geheel neutraal. In de verhoudingsformule schrijf je geen ladingen.' };
        const t = telAtomen(canon(s));
        if (!t) return { ok: false, msg: 'Ik kan deze formule niet lezen. Let op hoofdletters en kleine letters: Co (kobalt) is iets anders dan CO.' };
        const tv = telAtomen(canon(z.formule));
        if (zelfdeTelling(t, tv)) {
          if (!s.startsWith(c.f) && !s.startsWith('(' + c.f)) return { ok: false, msg: 'Zet het positieve ion vooraan: eerst het metaal (of ammonium), dan het negatieve ion.' };
          return { ok: false, msg: `De atomen kloppen, maar schrijf het samengestelde ion ${ionHTML(a)} als één geheel, met haakjes als je er meer dan één van nodig hebt.` };
        }
        if (veelvoud(t, tv)) return { ok: false, msg: 'De verhouding klopt, maar in een verhoudingsformule gebruik je de kleinste gehele getallen.' };
        for (const [ion, n] of [[c, z.nc], [a, z.na]]) {
          if (n > 1 && isSamengesteld(ion.f) && s.includes(ion.f + n) && !s.includes('(' + ion.f + ')')) {
            return { ok: false, msg: `Je hebt meer dan één ${ionNaam(ion)} nodig. Zet dan haakjes om het samengestelde ion, anders lees je de formule verkeerd.` };
          }
        }
        for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) {
          if (canon(groep(c.f, x) + groep(a.f, y)) === canon(s)) {
            return { ok: false, msg: `Je gebruikt de goede ionen, maar de ladingen heffen elkaar nog niet op. ${c.n[0]} is ${ionHTML(c)} en ${a.n[0]} is ${ionHTML(a)}: de totale lading moet 0 zijn.` };
          }
        }
        for (const a2 of ANIONEN) {
          if (a2.f === a.f) continue;
          for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) {
            if (canon(groep(c.f, x) + groep(a2.f, y)) === canon(s)) {
              return { ok: false, msg: `Het negatieve ion klopt niet: ${ionHTML(a2)} is ${a2.n[0]}. Zoek ${a.n[0]} op` + (in66B(a) ? ' in Binas tabel 66B.' : '.') };
            }
          }
        }
        for (const c2 of KATIONEN) {
          if (c2.f === c.f) continue;
          for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) {
            if (canon(groep(c2.f, x) + groep(a.f, y)) === canon(s)) {
              return { ok: false, msg: `Het positieve ion klopt niet: ${fHTML(c2.f)} is ${stamNaam(c2)}.` };
            }
          }
        }
        return { ok: false, msg: 'Nog niet goed. Splits de naam in een positief en een negatief ion, zoek hun ladingen op en maak de totale lading 0.' };
      },
    };
  }

  function maakFormuleNaamVraag() {
    const [c, a] = kiesPaar();
    const z = maakZout(c, a);
    const goed = [];
    for (const cn of c.n) for (const an of a.n) goed.push(normNaam(cn + an));
    const overbodig = [];
    if (!heeftRomein(c) && c.id !== 'NH4') {
      for (const an of a.n) overbodig.push(normNaam(c.n[0] + '(' + ROMEINS[c.q] + ')' + an));
    }
    const totaalNeg = z.na * a.q;
    return {
      soort: 'formulenaam', invoer: 'naam',
      vraag: `Geef de naam van <b>${fHTML(z.formule)}</b>.`,
      placeholder: 'naam van het zout',
      hint: `Welke ionen zitten in ${fHTML(z.formule)}? Herken eerst het negatieve ion` +
        (in66B(a) ? ' (Binas tabel 66B)' : '') + '.' +
        (heeftRomein(c) ? ` ${stamNaam(c)[0].toUpperCase() + stamNaam(c).slice(1)} kan verschillende ladingen hebben: reken de lading uit en zet die als Romeins cijfer in de naam.` : ''),
      uitwerking: `<ol>
        <li>Het negatieve ion is ${ionHTML(a)}: ${a.n[0]}.</li>` +
        (heeftRomein(c)
          ? `<li>${ladingSom(z.na, a.q)}, dus de ${z.nc} ${stamNaam(c)}-ion${z.nc > 1 ? 'en' : ''} samen ${totaleLading(-totaalNeg)}: elk ${ionHTML(c)}, dus ${c.n[0]}.</li>`
          : `<li>Het positieve ion is ${ionHTML(c)}: ${c.n[0]}.</li>`) +
        `<li>Naam: <b>${z.naam}</b>. Aantallen zoals di- of tri- noem je niet.</li></ol>`,
      controleer(inv) {
        const s = normNaam(inv);
        if (!s) return { ok: false, msg: 'Typ eerst een naam.' };
        if (goed.includes(s)) return { ok: true };
        if (overbodig.includes(s)) return { ok: true, noot: `Het Romeinse cijfer is hier niet nodig: ${c.n[0]} heeft maar één mogelijke lading.` };
        if (/\d/.test(s)) {
          return { ok: false, msg: heeftRomein(c)
            ? 'Schrijf de lading van het metaalion als Romeins cijfer, bijvoorbeeld ijzer(III), niet als gewoon cijfer.'
            : 'In de naam van een zout staan geen cijfers.' };
        }
        for (const p of ['mono', 'di', 'tri', 'tetra']) {
          for (const cn of c.n) for (const an of a.n) {
            if (s === normNaam(p + cn + an) || s === normNaam(cn + p + an)) {
              return { ok: false, msg: 'Bij zouten gebruik je geen telwoorden als di- en tri-: de verhouding volgt al uit de ladingen.' };
            }
          }
        }
        if (heeftRomein(c)) {
          const stam = normNaam(stamNaam(c));
          for (const an of a.n.map(normNaam)) {
            if (s === stam + an) return { ok: false, msg: `Bij ${stamNaam(c)} moet je de lading van het metaalion aangeven met een Romeins cijfer, zoals ${stamNaam(c)}(II) of ${stamNaam(c)}(III).` };
            for (let k = 1; k <= 6; k++) {
              if (k !== c.q && s === stam + '(' + ROMEINS[k].toLowerCase() + ')' + an) {
                return { ok: false, msg: `Klopt de lading van het metaalion? ${a.n[0][0].toUpperCase() + a.n[0].slice(1)} is ${ionHTML(a)}; reken uit welke lading ${stamNaam(c)} dan moet hebben om de totale lading 0 te maken.` };
              }
            }
          }
        }
        const goedKation = c.n.some(cn => s.startsWith(normNaam(cn)));
        const goedAnion = a.n.some(an => s.endsWith(normNaam(an)));
        if (goedKation && !goedAnion) return { ok: false, msg: `Het positieve ion klopt. Kijk nog eens naar de naam van ${ionHTML(a)}` + (in66B(a) ? ' (Binas tabel 66B).' : '.') };
        if (goedAnion && !goedKation) return { ok: false, msg: `Het negatieve ion klopt. Kijk nog eens naar de naam van het positieve ion.` };
        return { ok: false, msg: 'Nog niet goed. Gebruik de hint of bekijk de uitwerking.' };
      },
    };
  }

  function maakOplosbaarVraag() {
    const wilGoed = Math.random() < 0.5;
    const { z, opl } = kies(TABEL_ZOUTEN.filter(t => (t.opl === 'g') === wilGoed));
    const goedIdx = opl === 'g' ? 0 : 1;
    const tekst = opl === 'g' ? 'goed oplosbaar (g)' : 'slecht oplosbaar (s)';
    return {
      soort: 'oplosbaar', invoer: 'keuze',
      vraag: `Is <b>${z.naam}</b> (${fHTML(z.formule)}) goed of slecht oplosbaar in water?`,
      keuzes: ['Goed oplosbaar', 'Slecht oplosbaar'],
      hint: `Binas tabel 45A: zoek de rij van ${ionHTML(z.c)} en de kolom van ${ionHTML(z.a)}.`,
      uitwerking: `In Binas tabel 45A staat bij ${ionHTML(z.c)} en ${ionHTML(z.a)} een <b>${opl}</b>: ${z.naam} is ${tekst}.`,
      controleer(i) {
        if (i === goedIdx) return { ok: true };
        return { ok: false, msg: `Kijk nog eens in Binas tabel 45A bij ${ionHTML(z.c)} en ${ionHTML(z.a)}.` };
      },
    };
  }

  // Oplosvergelijking, of bij indampen=true de indampvergelijking (omgekeerd).
  // Natrium-, kalium- en ammoniumzouten lossen altijd goed op: zo komen ook ionen die niet in
  // tabel 45A staan (permanganaat, dichromaat, …) af en toe in een oplos- of indampvergelijking.
  const BIJZONDER = ['MnO4', 'Cr2O7', 'CrO4', 'S2O3', 'C2O4', 'HCO3', 'HSO4', 'HPO4', 'H2PO4', 'SO3', 'NO2', 'CN'];
  function kiesOplosbaarZout() {
    if (Math.random() < 0.25) {
      const a = anion(kies(BIJZONDER));
      return maakZout(kation(kies(['Na', 'K', 'NH4'])), a);
    }
    return kies(TABEL_ZOUTEN.filter(t => t.opl === 'g')).z;
  }

  function maakOplosVraag(indampen) {
    const z = kiesOplosbaarZout();
    const { c, a } = z;
    const zout = [{ coef: 1, f: z.formule, q: 0, fase: 's' }];
    const ionen = [{ coef: z.nc, f: c.f, q: c.q, fase: 'aq' }, { coef: z.na, f: a.f, q: a.q, fase: 'aq' }];
    const verwacht = indampen ? { L: ionen, R: zout } : { L: zout, R: ionen };
    const kantIonen = indampen ? 'Links' : 'Rechts';
    function extra(L, R) {
      const metZout = indampen ? R : L, metIonen = indampen ? L : R;
      if (!metZout.some(d => d.q === 0 && canon(d.f) === canon(z.formule))) {
        return indampen
          ? `Bij indampen ontstaat het vaste zout. Rechts hoort ${z.naam} als vaste stof (s).`
          : `Links staat het vaste zout zelf: ${fHTML(z.formule)}(s).`;
      }
      for (const d of metIonen) {
        for (const [ion, n] of [[c, z.nc], [a, z.na]]) {
          if (n > 1 && (canon(d.f) === canon(groep(ion.f, n)) || canon(d.f) === canon(ion.f + n))) {
            return `In ${fHTML(z.formule)} betekent de ${n} dat er ${n} losse ${ionHTML(ion)}-ionen zijn. In de oplossing schrijf je dat als coëfficiënt: ${n}&nbsp;${ionHTML(ion)}(aq).`;
          }
        }
      }
      for (const ion of [c, a]) {
        const d = metIonen.find(e => canon(e.f) === canon(ion.f));
        if (!d) return `${kantIonen} ontbreekt het ${ionNaam(ion)}. In de oplossing zitten de positieve en negatieve ionen los.`;
        if (d.q !== ion.q) return `Controleer de lading van het ${ionNaam(ion)}.`;
      }
      return null;
    }
    if (indampen) {
      return {
        soort: 'indamp', invoer: 'vergelijking',
        vraag: `Je dampt een oplossing van <b>${z.naam}</b> in. Geef de indampvergelijking.`,
        placeholder: 'bijv. Na+(aq) + Cl-(aq) -> NaCl(s)',
        hint: `Bij indampen verdwijnt het water. De losse ionen (aq) vormen samen weer het vaste zout (s). Welke ionen zitten in de oplossing, en in welke verhouding?`,
        uitwerking: `<ol>
          <li>In de oplossing zitten ${ionHTML(c)}- en ${ionHTML(a)}-ionen, in de verhouding ${z.nc} : ${z.na} (${fHTML(z.formule)}).</li>
          <li>Bij indampen vormen die ionen samen het vaste zout; de coëfficiënten worden indexen.</li>
          <li><b>${vglHTML(verwacht.L, verwacht.R)}</b></li></ol>`,
        controleer(inv) { return controleerVergelijking(inv, verwacht, extra); },
      };
    }
    return {
      soort: 'oplos', invoer: 'vergelijking',
      vraag: `Geef de oplosvergelijking van <b>${z.naam}</b>.`,
      placeholder: 'bijv. NaCl(s) -> Na+(aq) + Cl-(aq)',
      hint: `Bij het oplossen valt het vaste zout (s) uiteen in losse ionen (aq). Welke ionen zitten in ${z.naam}, en hoeveel van elk?`,
      uitwerking: `<ol>
        <li>${z.naam} = ${fHTML(z.formule)}: ${z.nc} × ${ionHTML(c)} en ${z.na} × ${ionHTML(a)}.</li>
        <li>Het vaste zout valt uiteen in losse ionen; de indexen worden coëfficiënten.</li>
        <li><b>${vglHTML(verwacht.L, verwacht.R)}</b></li></ol>`,
      controleer(inv) { return controleerVergelijking(inv, verwacht, extra); },
    };
  }

  // Getypt "geen neerslag" (of iets vergelijkbaars) telt als de knop Geen neerslag.
  function isGeenNeerslag(inv) {
    if (inv === true) return true;
    const t = normTekens(inv).toLowerCase().replace(/[.!]/g, ' ').replace(/\s+/g, ' ').trim();
    return /^(er (ontstaat|komt|is|vormt zich|treedt) )?(geen|nee)( (neerslag|reactie|neerslagreactie))?( (op|ontstaat|op ?treedt))?$/.test(t)
      || /^geen neerslag/.test(t);
  }

  // Kies twee goed oplosbare zouten om te mengen. wilNeerslag: precies één neerslag, anders geen.
  function kiesMengsel(wilNeerslag) {
    const oplosbaar = TABEL_ZOUTEN.filter(t => t.opl === 'g').map(t => t.z);
    for (let i = 0; i < 5000; i++) {
      const z1 = kies(oplosbaar), z2 = kies(oplosbaar);
      if (z1.c.f === z2.c.f || z1.a.id === z2.a.id) continue;
      const o1 = oplosbaarheid(z1.c.id, z2.a.id), o2 = oplosbaarheid(z2.c.id, z1.a.id);
      if (!/^[gs]$/.test(o1) || !/^[gs]$/.test(o2)) continue;
      const n = (o1 === 's') + (o2 === 's');
      if (n === 2 || (n === 1) !== wilNeerslag) continue;
      const x1 = { z: maakZout(z1.c, z2.a), opl: o1 };
      const x2 = { z: maakZout(z2.c, z1.a), opl: o2 };
      const neerslag = [x1, x2].find(x => x.opl === 's');
      return {
        z1, z2, x1, x2,
        neerslag: neerslag ? neerslag.z : null,
        ander: [x1, x2].find(x => x.opl === 'g').z,
        ionen: [z1.c, z1.a, z2.c, z2.a],
      };
    }
    throw new Error('geen mengsel gevonden');
  }

  // Verwachte neerslagvergelijking en bijbehorende feedback voor een mengsel met neerslag.
  function neerslagCheck(m) {
    const { z1, z2, neerslag: z, ander, ionen } = m;
    const verwacht = {
      L: [{ coef: z.nc, f: z.c.f, q: z.c.q, fase: 'aq' }, { coef: z.na, f: z.a.f, q: z.a.q, fase: 'aq' }],
      R: [{ coef: 1, f: z.formule, q: 0, fase: 's' }],
    };
    const tribune = ionen.filter(i => i !== z.c && i !== z.a);
    function extra(L, R) {
      if (L.some(d => d.q === 0 && [z1, z2].some(o => canon(o.formule) === canon(d.f)))) {
        return 'In een oplossing is een zout gesplitst in losse ionen. Schrijf links alleen de ionen die met elkaar reageren, niet de hele zouten.';
      }
      const trib = tribune.filter(i => L.concat(R).some(d => canon(d.f) === canon(i.f) && d.q === i.q));
      if (trib.length) {
        return `${trib.map(i => ionHTML(i)).join(' en ')} ${trib.length > 1 ? 'reageren' : 'reageert'} niet mee: dat ${trib.length > 1 ? 'zijn tribune-ionen' : 'is een tribune-ion'}. Die laat je weg uit de vergelijking.`;
      }
      if (R.some(d => d.q === 0 && canon(d.f) === canon(ander.formule))) {
        return `${ander.naam} is goed oplosbaar en slaat dus niet neer. Welke andere combinatie van ionen is slecht oplosbaar (Binas 45A)?`;
      }
      if (!R.some(d => d.q === 0 && canon(d.f) === canon(z.formule))) {
        return 'Rechts staat het zout dat neerslaat, als vaste stof (s). Welke combinatie van ionen is slecht oplosbaar?';
      }
      return null;
    }
    const controleer = inv => {
      if (isGeenNeerslag(inv)) return { ok: false, msg: 'Er ontstaat wel een neerslag. Zoek in Binas tabel 45A welke nieuwe combinatie van ionen slecht oplosbaar is.' };
      return controleerVergelijking(inv, verwacht, extra);
    };
    return { verwacht, tribune, controleer };
  }

  function maakNeerslagVraag() {
    const m = kiesMengsel(Math.random() < 0.75);
    const { z1, z2, x1, x2, ionen } = m;
    const vraag = `Je voegt een oplossing van <b>${z1.naam}</b> bij een oplossing van <b>${z2.naam}</b>. ` +
      'Geef de vergelijking van de neerslagreactie. Ontstaat er geen neerslag? Klik dan op <i>Geen neerslag</i> of typ <i>geen neerslag</i>.';
    const ionLijst = ionen.map(i => ionHTML(i)).join(', ');
    const combi = [x1, x2].map(x => `${fHTML(x.z.formule)}: <b>${x.opl}</b>`).join(' en ');
    const hint = 'Schrijf op welke ionen er in de twee oplossingen zitten. Zoek in Binas tabel 45A of een van de nieuwe combinaties slecht oplosbaar (s) is.';

    if (!m.neerslag) {
      return {
        soort: 'neerslag', invoer: 'vergelijking', geenKnop: true, vraag, hint,
        placeholder: 'bijv. Ag+(aq) + Cl-(aq) -> AgCl(s)',
        uitwerking: `<ol><li>Ionen in de oplossingen: ${ionLijst}.</li>
          <li>Nieuwe combinaties (Binas 45A): ${combi}.</li>
          <li>Beide zijn goed oplosbaar, dus er ontstaat <b>geen neerslag</b>.</li></ol>`,
        controleer(inv) {
          if (isGeenNeerslag(inv)) return { ok: true };
          return { ok: false, msg: 'Kijk nog eens in Binas tabel 45A: is een van de nieuwe combinaties van ionen wel slecht oplosbaar?' };
        },
      };
    }
    const z = m.neerslag;
    const { verwacht, tribune, controleer } = neerslagCheck(m);
    return {
      soort: 'neerslag', invoer: 'vergelijking', geenKnop: true, vraag, hint,
      placeholder: 'bijv. Ag+(aq) + Cl-(aq) -> AgCl(s)',
      uitwerking: `<ol><li>Ionen in de oplossingen: ${ionLijst}.</li>
        <li>Nieuwe combinaties (Binas 45A): ${combi}.</li>
        <li>${fHTML(z.formule)} slaat neer. ${tribune.map(i => ionHTML(i)).join(' en ')} zijn tribune-ionen: die laat je weg.</li>
        <li><b>${vglHTML(verwacht.L, verwacht.R)}</b></li></ol>`,
      controleer,
    };
  }

  const MAKERS = {
    ion: maakIonVraag,
    naamformule: maakNaamFormuleVraag,
    formulenaam: maakFormuleNaamVraag,
    oplosbaar: maakOplosbaarVraag,
    oplos: () => maakOplosVraag(false),
    indamp: () => maakOplosVraag(true),
    neerslag: maakNeerslagVraag,
  };

  // Voorbeeldweergave van wat de leerling typt.
  function voorbeeld(invoer, soort) {
    const s = normTekens(invoer).trim();
    if (!s) return '';
    if (soort === 'formule') {
      const f = normFormule(s);
      return /^[A-Za-z0-9()]+$/.test(f) ? fHTML(f) : '';
    }
    if (soort === 'ion') {
      const lez = parseKant(s.replace(/\((aq|s|l|g)\)/gi, ''));
      return lez.length ? kantHTML(beste(lez)) : '';
    }
    if (soort === 'vergelijking') {
      const v = voorbereiden(s);
      const delen = v.split('→');
      const kanten = delen.map(d => { const l = parseKant(d.trim()); return l.length ? kantHTML(beste(l)) : (d.trim() ? '…' : ''); });
      return kanten.join(' → ');
    }
    return '';
  }

  const api = {
    KATIONEN, ANIONEN, OPL_RIJEN, OPL_KOLOMMEN, SOORTEN, MAKERS, TABEL_ZOUTEN, PAREN,
    kation, anion, maakZout, telAtomen, parseVergelijking, parseKant, controleerVergelijking,
    voorbeeld, normFormule, normTekens, fHTML, ionHTML, vglHTML, ladingTekst, ionNaam, canon, kies,
    kiesMengsel, neerslagCheck, isGeenNeerslag, isSamengesteld, oplosbaarheid,
    maak(soort) { return MAKERS[soort](); },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Zouten = api;
})(this);
