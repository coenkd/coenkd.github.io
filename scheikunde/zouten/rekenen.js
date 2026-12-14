/* Oefenen met zouten – blok Rekenen: molariteit, ionconcentraties en massa neerslag. */
(function (Z) {
  'use strict';
  const { fHTML, ionHTML, vglHTML, kies, normTekens, telAtomen, canon } = Z;

  // Atoommassa's (vgl. Binas tabel 99), afgerond.
  const ATOOMMASSA = {
    H: 1.008, Li: 6.94, C: 12.01, N: 14.01, O: 16.00, F: 19.00, Na: 22.99, Mg: 24.31, Al: 26.98,
    P: 30.97, S: 32.06, Cl: 35.45, K: 39.10, Ca: 40.08, Cr: 52.00, Mn: 54.94, Fe: 55.85, Ni: 58.69,
    Cu: 63.55, Zn: 65.38, Br: 79.90, Ag: 107.87, Sn: 118.71, I: 126.90, Ba: 137.33, Hg: 200.59, Pb: 207.2,
  };

  function molMassa(f) {
    const t = telAtomen(canon(f));
    let m = 0;
    for (const el in t) m += ATOOMMASSA[el] * t[el];
    return m;
  }

  // Gegeven waarden, steeds in 3 significante cijfers.
  const VOLUMES = [10, 20, 25, 50, 75, 100, 150, 200, 250, 500].map(v => ({ v, t: v < 100 ? v + ',0' : String(v) }));
  const CONC = [0.0200, 0.0500, 0.100, 0.125, 0.150, 0.200, 0.250, 0.300, 0.400, 0.500].map(v => ({ v, t: v.toPrecision(3).replace('.', ',') }));
  const SIG = 3;

  // ---- getallen tonen en lezen ----
  // Formules in LaTeX; app.js laat KaTeX alles tussen \( en \) opmaken.
  const tex = s => '\\(' + s + '\\)';
  const tx = h => String(h).replace(/·10<sup>([^<]*)<\/sup>/g, ' \\cdot 10^{$1}').replace(/−/g, '-').replace(/,/g, '{,}');
  const TG = (x, sig) => tx(getal(x, sig));
  // Ion of formule in HTML (NO<sub>3</sub><sup>−</sup>) naar LaTeX.
  const chemT = h => '\\mathrm{' + String(h).replace(/<sub>(.*?)<\/sub>/g, '_{$1}').replace(/<sup>(.*?)<\/sup>/g, '^{$1}').replace(/−/g, '-').replace(/<[^>]*>/g, '') + '}';
  const cT = ion => '[' + chemT(ionHTML(ion)) + ']';

  function getal(x, sig) {
    sig = sig || SIG;
    x = x * (1 + 1e-12);   // 0,009375 afronden naar 0,00938 (niet 0,00937 door een afrondingsfoutje)
    // Kleine getallen als macht van 10: 7,5·10⁻⁶
    if (x !== 0 && Math.abs(x) < 0.001) {
      let e = Math.floor(Math.log10(Math.abs(x)));
      let m = (x / Math.pow(10, e)).toPrecision(sig);
      if (parseFloat(m) >= 10) { e++; m = (x / Math.pow(10, e)).toPrecision(sig); }
      return m.replace('.', ',') + '·10<sup>' + e + '</sup>';
    }
    let t = x.toPrecision(sig);
    if (/e/.test(t)) {
      const [m, e] = t.split('e');
      const exp = parseInt(e, 10);
      if (exp >= 0 && exp < 7) t = String(Number(t));
      else return m.replace('.', ',') + '·10<sup>' + exp + '</sup>';
    }
    return t.replace('.', ',');
  }
  const mm = f => molMassa(f).toFixed(2).replace('.', ',');

  function sigCijfers(t) {
    const d = t.replace(/[+-]/, '').replace(/[.,]/, '').replace(/^0+/, '');
    return d.length || 1;
  }

  function leesGetal(inv) {
    const s = normTekens(inv).replace(/\s+/g, ' ').trim();
    const m = /^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))\s*(?:(?:[x×*·]\s*10\s*\^?\s*([+-]?\d+))|(?:e\s*([+-]?\d+)))?/i.exec(s);
    if (!m) return null;
    let v = parseFloat(m[1].replace(',', '.'));
    const e = m[2] != null ? m[2] : m[3];
    if (e != null) v *= Math.pow(10, parseInt(e, 10));
    return { v, sig: sigCijfers(m[1]) };
  }

  const dichtbij = (a, b) => Math.abs(a - b) <= 0.02 * Math.abs(b);

  // Een rekenstap met een getal als antwoord.
  function getalStap(o) {
    return {
      invoer: 'getal', eenheid: o.eenheid, vraag: o.vraag, hint: o.hint, placeholder: 'getal',
      uitwerking: o.uitwerking,
      kort: `${getal(o.waarde, o.sig)} ${o.eenheid}`.trim(),
      controleer(inv) {
        const g = leesGetal(inv);
        if (!g) return { ok: false, msg: 'Typ een getal, bijvoorbeeld 0,25 of 2,5·10^-3.' };
        const tol = o.tol || 0.02;
        // Goed binnen de marge, of precies de juiste waarde afgerond op het aantal cijfers van de leerling.
        const bij = (a, b) => Math.abs(a - b) <= tol * Math.abs(b)
          || Math.abs(a - Number(b.toPrecision(Math.max(2, g.sig)))) <= 1e-9 * Math.abs(b);
        const sig = o.sig || SIG;
        if (bij(g.v, o.waarde) || (o.ook || []).some(w => bij(g.v, w))) {
          if (o.eind && g.sig !== sig) {
            return { ok: true, noot: `Let op de significantie: de gegevens hebben ${sig} significante cijfers, dus antwoord ${getal(o.waarde, sig)} ${o.eenheid}.` };
          }
          return { ok: true };
        }
        for (const f of o.fouten || []) {
          if (f && !bij(f.waarde, o.waarde) && bij(g.v, f.waarde)) return { ok: false, msg: f.msg };
        }
        if (dichtbij(g.v, o.waarde * 1000) || dichtbij(g.v, o.waarde / 1000)) {
          return { ok: false, msg: 'Je zit er een factor 1000 naast. Let op mL en L, of mmol en mol.' };
        }
        return { ok: false, msg: 'Nog niet goed. Gebruik de hint of bekijk de uitwerking.' };
      },
    };
  }

  function oplosVerwacht(z) {
    return {
      L: [{ coef: 1, f: z.formule, q: 0, fase: 's' }],
      R: [{ coef: z.nc, f: z.c.f, q: z.c.q, fase: 'aq' }, { coef: z.na, f: z.a.f, q: z.a.q, fase: 'aq' }],
    };
  }

  function vergelijkingStap(vraag, verwacht, controleer, hint) {
    return {
      invoer: 'vergelijking', vraag, hint,
      placeholder: 'bijv. Ag+(aq) + Cl-(aq) -> AgCl(s)',
      uitwerking: `<b>${vglHTML(verwacht.L, verwacht.R)}</b>`,
      kort: vglHTML(verwacht.L, verwacht.R),
      controleer: controleer || (inv => Z.controleerVergelijking(inv, verwacht, null)),
    };
  }

  function neerslagVglStap(m) {
    const chk = Z.neerslagCheck(m);
    return vergelijkingStap('Geef de vergelijking van de neerslagreactie.', chk.verwacht, chk.controleer,
      'Welke ionen zitten er in de twee oplossingen? Zoek in Binas tabel 45A welke combinatie slecht oplosbaar is. Tribune-ionen laat je weg.');
  }

  const oplosbareZouten = () => Z.TABEL_ZOUTEN.filter(t => t.opl === 'g').map(t => t.z);
  const ionIn = (zout, ion) => (ion === zout.c ? zout.nc : zout.na); // aantal van dit ion per formule-eenheid
  const meer = (k, ion, zout) => `In 1 ${fHTML(zout.formule)} zitten ${k} ${ionHTML(ion)}-ionen.`;

  // ---------------------------------------------------------------------------
  // Opgaven
  // ---------------------------------------------------------------------------

  function maakMolariteit() {
    const z = kies(oplosbareZouten());
    const M = molMassa(z.formule);
    const V = kies(VOLUMES.filter(v => v.v >= 100)), c0 = kies(CONC);
    const massa = Number((c0.v * V.v / 1000 * M).toPrecision(SIG));
    const n = massa / M, mv = n / (V.v / 1000);
    const stappen = [
      getalStap({
        vraag: `Bereken het aantal mol ${z.naam}.`, eenheid: 'mol', waarde: n,
        hint: `${tex('n = \\dfrac{m}{M}')}. Bereken de molaire massa met de atoommassa’s uit Binas tabel 99.`,
        uitwerking: `M(${fHTML(z.formule)}) = ${mm(z.formule)} g/mol<br>${tex(`n = \\dfrac{m}{M} = \\dfrac{${TG(massa)}\\ \\mathrm{g}}{${tx(mm(z.formule))}\\ \\mathrm{g/mol}}`)} = <b>${getal(n)} mol</b>`,
        fouten: [
          { waarde: massa, msg: 'Dit is de massa. Deel door de molaire massa om het aantal mol te krijgen.' },
          { waarde: massa * M, msg: 'Je moet door de molaire massa delen, niet ermee vermenigvuldigen.' },
        ],
      }),
      getalStap({
        vraag: 'Bereken de molariteit van de oplossing.', eenheid: 'M', waarde: mv,
        hint: `${tex('c = \\dfrac{n}{V}')}, met V het volume van de oplossing in liter.`,
        uitwerking: `${tex(`c = \\dfrac{n}{V} = \\dfrac{${TG(n)}\\ \\mathrm{mol}}{${TG(V.v / 1000)}\\ \\mathrm{L}}`)} = <b>${getal(mv)} M</b>`,
        fouten: [
          { waarde: n / V.v, msg: 'Reken het volume eerst om van mL naar L.' },
          { waarde: n * V.v / 1000, msg: 'Molariteit is n gedeeld door het volume, niet keer het volume.' },
        ],
        eind: Math.max(z.nc, z.na) === 1,
      }),
    ];
    if (Math.max(z.nc, z.na) > 1) {
      const ion = z.na > z.nc ? z.a : z.c, k = Math.max(z.nc, z.na);
      stappen.push(getalStap({
        vraag: `Bereken [${ionHTML(ion)}] in deze oplossing.`, eenheid: 'M', waarde: mv * k,
        hint: `Schrijf de oplosvergelijking op. Hoeveel ${ionHTML(ion)}-ionen komen er vrij uit één ${fHTML(z.formule)}?`,
        uitwerking: `${vglHTML(oplosVerwacht(z).L, oplosVerwacht(z).R)}<br>${tex(`${cT(ion)} = ${k} \\times ${TG(mv)}`)} = <b>${getal(mv * k)} M</b>`,
        fouten: [{ waarde: mv, msg: `Dit is de molariteit van het zout. ${meer(k, ion, z)}` }],
        eind: true,
      }));
    }
    return {
      soort: 'molariteit',
      intro: `Je lost ${getal(massa)} g ${z.naam} (${fHTML(z.formule)}) op in water en vult aan tot ${V.t} mL oplossing.`,
      stappen,
    };
  }

  // ---- tabellen, zoals op het bord ----

  // Een stap waarin de leerling cellen van een tabel invult.
  // rijen: [{ label, cellen: [{ tekst } | { chk, naam } | null] }]; chk is een getalStap.
  const celAttr = cel => (cel && cel.rowspan ? ` rowspan="${cel.rowspan}"` : '') + (cel && cel.klasse ? ` class="${cel.klasse}"` : '');
  // De tabel van een tabelstap, helemaal ingevuld (voor de uitwerking). Ingevulde antwoorden vet.
  function ingevuldeTabel(t) {
    const metLabels = t.rijen.some(r => r.label);
    let html = (t.boven || '') + `<table class="rekentabel ${t.klasse || ''}"><thead><tr>`;
    if (metLabels) html += `<th class="rijlabel">${t.kolomKop || ''}</th>`;
    html += t.kolommen.map(k => `<th>${k}</th>`).join('') + '</tr></thead><tbody>';
    for (const rij of t.rijen) {
      html += '<tr>' + (metLabels ? `<td class="rijlabel">${rij.label || ''}</td>` : '');
      for (const cel of rij.cellen) html += `<td${celAttr(cel)}>${!cel ? '' : cel.chk ? `<b>${cel.toon}</b>` : cel.tekst}</td>`;
      html += '</tr>';
    }
    return html + '</tbody></table>';
  }
  // Kleine verhoudingstabel voor in een uitwerking: [[a, b], [c, d]] onder twee kolomkoppen.
  function verhTabel(kop1, kop2, rijen) {
    return ingevuldeTabel({ klasse: 'verhouding', kolommen: [kop1, kop2],
      rijen: rijen.map(r => ({ label: '', cellen: r.map(x => ({ tekst: x })) })) });
  }

  function tabelStap(o) {
    const tabel = { boven: o.boven || '', kolommen: o.kolommen, rijen: o.rijen, kolomKop: o.kolomKop || '', klasse: o.klasse || '' };
    return {
      invoer: 'tabel', vraag: o.vraag, hint: o.hint, kort: o.kort, direct: o.direct, tabel,
      uitwerking: ingevuldeTabel(tabel) + (o.uitwerking || ''),
      controleer(waarden) {
        let i = 0, msg = null, noot = null;
        const fout = [];
        for (const rij of o.rijen) for (const cel of rij.cellen) {
          if (!cel || !cel.chk) continue;
          const r = cel.chk.controleer(waarden[i] || '');
          if (!r.ok) { fout.push(i); msg = msg || `<b>${cel.naam}:</b> ${r.msg}`; }
          else if (r.noot) noot = r.noot;
          i++;
        }
        if (fout.length) return { ok: false, msg, fout };
        return { ok: true, noot };
      },
    };
  }

  const vast = tekst => ({ tekst });
  const invul = (naam, o) => ({ naam, toon: getal(o.waarde, o.sig), chk: getalStap(Object.assign({ vraag: '', eenheid: '' }, o)) });
  const heel = (naam, waarde) => invul(naam, { waarde, sig: 1, fouten: [] });

  // Verhoudingstabel: c mol per 1000 mL → ? mol per V mL.
  function verhoudingsStap(zout, V, c, extraVraag) {
    const n = c.v * V.v / 1000;
    return tabelStap({
      vraag: `Hoeveel mol ${zout.naam} zit er in ${V.t} mL ${c.t} M oplossing? Vul de verhoudingstabel in.${extraVraag || ''}`,
      klasse: 'verhouding',
      kolommen: [`mol ${fHTML(zout.formule)}`, 'mL oplossing'],
      rijen: [
        { label: '', cellen: [vast(c.t), vast('1000')] },
        { label: '', cellen: [invul('Aantal mol', { waarde: n, eenheid: 'mol', fouten: [
          { waarde: c.v * V.v, msg: 'Deel nog door 1000: de molariteit geldt per 1000 mL.' },
          { waarde: c.v / V.v, msg: 'Kijk naar de tabel: ? = ' + c.t + ' × ' + V.t + ' / 1000.' }] }), vast(V.t)] },
      ],
      hint: `${c.t} M betekent ${c.t} mol ${fHTML(zout.formule)} per 1000 mL oplossing. Hoeveel mol is dat in ${V.t} mL? Je mag ook ${tex('c = \\dfrac{n}{V}')} gebruiken: ${tex('n = c \\cdot V')} (V in liter).`,
      uitwerking: `${tex(`? = \\dfrac{${tx(c.t)} \\times ${tx(V.t)}}{1000}`)} = <b>${getal(n)} mol ${fHTML(zout.formule)}</b><br>Of met ${tex('c = \\dfrac{n}{V}')}: ${tex(`n = c \\cdot V = ${tx(c.t)} \\times ${TG(V.v / 1000)}\\ \\mathrm{L}`)} = ${getal(n)} mol`,
      kort: `${getal(n)} mol ${fHTML(zout.formule)}`,
    });
  }

  // Reactietabel onder de neerslagvergelijking: kolommen kation, anion, neerslag.
  // Kop van de reactietabel = de neerslagvergelijking zelf; elke stof een eigen kolom.
  // Extra kolommen voor de rekenroute: onder de reactiepijl en rechts van het neerslag.
  function kolommenVan(z) {
    return [`${z.nc} ${ionHTML(z.c)}(aq)`, `+ ${z.na} ${ionHTML(z.a)}(aq)`, '→', `1 ${fHTML(z.formule)}(s)`, ''];
  }
  const pijlRechts = (onder) => ({ tekst: `<span class="pijl">→</span><small>${onder}</small>`, klasse: 'route' });
  const pijlOmhoog = () => ({ tekst: '<span class="pijl">↑</span><small>× molmassa</small>', klasse: 'route', rowspan: 3 });
  const LEEG = () => [null, null, null, null];

  // ---------------------------------------------------------------------------
  // Opgaven in mol
  // ---------------------------------------------------------------------------

  function maakAfwegen() {
    const z = kies(oplosbareZouten());
    const M = molMassa(z.formule);
    const V = kies(VOLUMES.filter(v => v.v >= 50)), c = kies(CONC);
    const n = V.v * c.v / 1000;
    const g = n * M;
    return {
      soort: 'afwegen',
      intro: `Je wilt ${V.t} mL van een ${c.t} M ${z.naam}-oplossing maken.`,
      stappen: [
        verhoudingsStap(z, V, c),
        getalStap({
          vraag: `Hoeveel gram ${z.naam} moet je afwegen?`, eenheid: 'g', waarde: g, eind: true,
          hint: `${tex('m = n \\cdot M')}. Bereken de molaire massa met Binas tabel 99.`,
          uitwerking: `M(${fHTML(z.formule)}) = ${mm(z.formule)} g/mol<br>${tex(`m = n \\cdot M = ${TG(n)}\\ \\mathrm{mol} \\times ${tx(mm(z.formule))}\\ \\mathrm{g/mol}`)} = <b>${getal(g)} g</b>`,
          fouten: [
            { waarde: n, msg: 'Dit is het aantal mol. Vermenigvuldig met de molaire massa om grammen te krijgen.' },
            { waarde: n / M, msg: 'Vermenigvuldig met de molaire massa, niet delen.' },
          ],
        }),
      ],
    };
  }

  function maakIonconc() {
    const pool = oplosbareZouten().filter(z => Math.max(z.nc, z.na) > 1);
    const z = kies(pool);
    const c = kies(CONC), V = kies(VOLUMES);
    const v = oplosVerwacht(z);
    const n = V.v / 1000 * c.v * z.na;
    return {
      soort: 'ionconc',
      intro: `Je hebt een ${c.t} M ${z.naam}-oplossing.`,
      stappen: [
        vergelijkingStap(`Geef de oplosvergelijking van ${z.naam}.`, v, null,
          'Het vaste zout (s) valt uiteen in losse ionen (aq). De indexen worden coëfficiënten.'),
        getalStap({
          vraag: `Bereken [${ionHTML(z.c)}].`, eenheid: 'M', waarde: c.v * z.nc,
          hint: 'Gebruik de verhouding uit de oplosvergelijking.',
          uitwerking: `${tex(`${cT(z.c)} = ${z.nc} \\times ${tx(c.t)}`)} = <b>${getal(c.v * z.nc)} M</b>`,
          fouten: [{ waarde: c.v, msg: meer(z.nc, z.c, z) }],
        }),
        getalStap({
          vraag: `Bereken [${ionHTML(z.a)}].`, eenheid: 'M', waarde: c.v * z.na,
          hint: 'Gebruik de verhouding uit de oplosvergelijking.',
          uitwerking: `${tex(`${cT(z.a)} = ${z.na} \\times ${tx(c.t)}`)} = <b>${getal(c.v * z.na)} M</b>`,
          fouten: [{ waarde: c.v, msg: meer(z.na, z.a, z) }],
        }),
        getalStap({
          vraag: `Hoeveel mol ${ionHTML(z.a)} zit er in ${V.t} mL van deze oplossing?`, eenheid: 'mol', waarde: n, eind: true,
          hint: `Verhoudingstabel: ${getal(c.v * z.na)} mol ${ionHTML(z.a)} per 1000 mL. Hoeveel in ${V.t} mL?`,
          uitwerking: `${verhTabel(`mol ${ionHTML(z.a)}`, 'mL oplossing', [[getal(c.v * z.na), '1000'], [`<b>${getal(n)}</b>`, V.t]])}${tex(`? = \\dfrac{${TG(c.v * z.na)} \\times ${tx(V.t)}}{1000}`)} = <b>${getal(n)} mol</b><br>Of met ${tex('n = c \\cdot V')}: ${tex(`${TG(c.v * z.na)} \\times ${TG(V.v / 1000)}\\ \\mathrm{L}`)} = ${getal(n)} mol`,
          fouten: [{ waarde: V.v / 1000 * c.v, msg: `Gebruik [${ionHTML(z.a)}], niet de molariteit van het zout.` }],
        }),
      ],
    };
  }

  // Gedeelde opbouw van de neerslagopgaven met tabellen.
  function neerslagStappen(m, oplossingen, beperkendVraag) {
    const z = m.neerslag;
    const Mn = molMassa(z.formule);
    const stappen = [];
    for (const { zout } of oplossingen) {
      stappen.push(vergelijkingStap(`Geef de oplosvergelijking van ${zout.naam}.`, oplosVerwacht(zout), null,
        'Het vaste zout (s) valt uiteen in losse ionen (aq). De indexen worden coëfficiënten.'));
    }
    stappen.push(neerslagVglStap(m));
    for (const { zout, V, c } of oplossingen) stappen.push(verhoudingsStap(zout, V, c));

    // mol van de ionen uit de gegeven oplossingen
    const molIon = ion => {
      const o = oplossingen.find(x => x.zout.c === ion || x.zout.a === ion);
      if (!o) return null;
      return { n: o.c.v * o.V.v / 1000 * ionIn(o.zout, ion), nZout: o.c.v * o.V.v / 1000, k: ionIn(o.zout, ion), zout: o.zout };
    };
    const iC = molIon(z.c), iA = molIon(z.a);
    const molCel = (ion, info) => info
      ? invul(`Mol ${ionHTML(ion)}`, { waarde: info.n, eenheid: 'mol',
        fouten: [info.k > 1 && { waarde: info.nZout, msg: `${meer(info.k, ion, info.zout)} Zie je oplosvergelijking.` }] })
      : vast('overmaat');
    // Wie is beperkend?
    let katBep;
    if (iC && iA) katBep = iC.n / z.nc < iA.n / z.na;
    else katBep = !!iC;
    const bep = katBep ? iC : iA, kBep = katBep ? z.nc : z.na;
    const nN = bep.n / kBep;
    const nOver = iC && iA ? (katBep ? iA.n / z.na : iC.n / z.nc) : null;
    const g = nN * Mn;

    stappen.push(tabelStap({
      vraag: 'Zet de neerslagvergelijking in de tabel en vul het aantal mol ionen in.',
      kolommen: kolommenVan(z), klasse: 'reactie',
      rijen: [
        { label: 'massa (g)', cellen: [...LEEG(), null] },
        { label: 'molmassa (g/mol)', cellen: LEEG().concat([null]) },
        { label: 'mol', cellen: [molCel(z.c, iC), molCel(z.a, iA), null, null, null] },
      ],
      hint: 'Het aantal mol van een ion haal je uit de verhoudingstabel en de oplosvergelijking: hoeveel van dat ion zit er in één eenheid zout?',
      uitwerking: `Verhouding in de vergelijking: ${z.nc} : ${z.na} : 1.` +
        (iC ? `<br>${getal(iC.nZout)} mol ${fHTML(iC.zout.formule)} geeft ${iC.k > 1 ? tex(`${iC.k} \\times ${TG(iC.nZout)}`) + ' = ' : ''}<b>${getal(iC.n)} mol ${ionHTML(z.c)}</b>` : '') +
        (iA ? `<br>${getal(iA.nZout)} mol ${fHTML(iA.zout.formule)} geeft ${iA.k > 1 ? tex(`${iA.k} \\times ${TG(iA.nZout)}`) + ' = ' : ''}<b>${getal(iA.n)} mol ${ionHTML(z.a)}</b>` : ''),
      kort: `mol` + (iC ? `: ${getal(iC.n)} mol ${ionHTML(z.c)}` : '') + (iA ? `; ${getal(iA.n)} mol ${ionHTML(z.a)}` : ''),
    }));

    if (beperkendVraag) {
      const nodigA = iC.n * z.na / z.nc;
      stappen.push({
        invoer: 'keuze', vraag: 'Welk ion is de beperkende stof (raakt als eerste op)?',
        keuzes: [ionHTML(z.c), ionHTML(z.a)],
        kort: `${ionHTML(bep === iC ? z.c : z.a)} is beperkend`,
        hint: `Reken met de verhouding: hoeveel mol ${ionHTML(z.a)} heb je nodig voor ${getal(iC.n)} mol ${ionHTML(z.c)}?`,
        uitwerking: `Voor ${getal(iC.n)} mol ${ionHTML(z.c)} is ${z.na === z.nc ? `(verhouding 1 : 1) ${getal(nodigA)}` : tex(`\\dfrac{${z.na}}{${z.nc}} \\times ${TG(iC.n)} = ${TG(nodigA)}`)} mol ${ionHTML(z.a)} nodig. Er is ${getal(iA.n)} mol, dus ` +
          (katBep ? `genoeg: <b>${ionHTML(z.c)} is beperkend</b>.` : `te weinig: <b>${ionHTML(z.a)} is beperkend</b>.`),
        controleer(i) {
          if ((i === 0) === katBep) return { ok: true };
          return { ok: false, msg: `Niet het kleinste aantal mol beslist, maar de verhouding ${z.nc} : ${z.na}. Hoeveel mol ${ionHTML(z.a)} heb je nodig voor ${getal(iC.n)} mol ${ionHTML(z.c)}?` };
        },
      });
    }

    const molVast = (ion, info) => {
      if (!info) return vast('overmaat');
      const t = getal(info.n);
      return vast(info === bep ? `<u>${t}</u>` : t);
    };
    stappen.push(tabelStap({
      vraag: 'Volg de rekenroute in de tabel: hoeveel mol neerslag ontstaat er, en hoeveel gram is dat?',
      kolommen: kolommenVan(z), klasse: 'reactie',
      rijen: [
        { label: 'massa (g)', cellen: [null, null, null, invul('Massa neerslag', { waarde: g, eenheid: 'g', eind: true, fouten: [
          { waarde: nN, msg: 'Dit is het aantal mol. Vermenigvuldig met de molmassa.' },
          nOver !== null && { waarde: nOver * Mn, msg: 'Je rekent met het ion dat in overmaat is. Reken met de beperkende stof.' },
          { waarde: nN / Mn, msg: 'Vermenigvuldig met de molmassa, niet delen.' },
        ] }), pijlOmhoog()] },
        { label: 'molmassa (g/mol)', cellen: [null, null, null, invul('Molmassa', { waarde: Mn, eenheid: 'g/mol', tol: 0.01, fouten: [] })] },
        { label: 'mol', cellen: [molVast(z.c, iC), molVast(z.a, iA), pijlRechts(kBep > 1 ? `× 1/${kBep}` : '× 1'), invul('Mol neerslag', { waarde: nN, eenheid: 'mol', fouten: [
          nOver !== null && { waarde: nOver, msg: 'Je rekent met het ion dat in overmaat is. Reken met de beperkende stof (onderstreept).' },
          kBep > 1 && { waarde: bep.n, msg: `Gebruik de verhouding: ${kBep} ${ionHTML(katBep ? z.c : z.a)} geeft 1 ${fHTML(z.formule)}.` },
          kBep > 1 && { waarde: bep.n * kBep, msg: `Andersom: ${kBep} ${ionHTML(katBep ? z.c : z.a)} geeft samen 1 ${fHTML(z.formule)}. Delen dus.` },
        ] })] },
      ],
      hint: `Rekenroute: van mol beperkende stof${nOver === null ? ' (het andere ion is in overmaat)' : ' (onderstreept)'} via de verhouding naar mol neerslag, dan × molmassa naar massa. Molmassa: Binas tabel 99.`,
      uitwerking: `${kBep > 1 ? tex(`\\dfrac{${TG(bep.n)}}{${kBep}} = ${TG(nN)}`) : getal(nN)} mol ${fHTML(z.formule)} (uit ${getal(bep.n)} mol ${ionHTML(katBep ? z.c : z.a)}, de beperkende stof)<br>` +
        `M(${fHTML(z.formule)}) = ${mm(z.formule)} g/mol<br>${tex(`m = n \\cdot M = ${TG(nN)} \\times ${tx(mm(z.formule))}`)} = <b>${getal(g)} g</b>`,
      kort: `${getal(nN)} mol = ${getal(g)} g ${fHTML(z.formule)}`,
      // Voor wie de hele som in één keer maakt: alleen het eindantwoord.
      direct: getalStap({ vraag: `Hoeveel gram ${z.naam} slaat er neer?`, eenheid: 'g', waarde: g, eind: true, fouten: [
        { waarde: nN, msg: 'Dit is het aantal mol neerslag. Vermenigvuldig nog met de molaire massa.' },
        nOver !== null && { waarde: nOver * Mn, msg: 'Je rekent met het ion dat in overmaat is. Welk ion raakt als eerste op?' },
        kBep > 1 && { waarde: bep.n * Mn, msg: `Let op de verhouding in de neerslagvergelijking: ${kBep} ${ionHTML(katBep ? z.c : z.a)} geeft 1 ${fHTML(z.formule)}.` },
      ] }),
    }));
    return stappen;
  }

  function maakOvermaat() {
    const m = Z.kiesMengsel(true);
    const { z1, z2 } = m;
    const V = kies(VOLUMES), c = kies(CONC);
    return {
      soort: 'overmaat',
      intro: `Je voegt ${V.t} mL ${c.t} M ${z1.naam}-oplossing bij een overmaat ${z2.naam}-oplossing.`,
      stappen: neerslagStappen(m, [{ zout: z1, V, c }], false),
    };
  }

  function maakBeperkend() {
    let m, V1, c1, V2, c2;
    for (let i = 0; i < 500; i++) {
      m = Z.kiesMengsel(true);
      const z = m.neerslag;
      V1 = kies(VOLUMES); c1 = kies(CONC); V2 = kies(VOLUMES); c2 = kies(CONC);
      const n = (zout, ion, V, c) => (zout.c === ion || zout.a === ion) ? V.v * c.v * ionIn(zout, ion) : 0;
      const nC = n(m.z1, z.c, V1, c1) + n(m.z2, z.c, V2, c2);
      const nA = n(m.z1, z.a, V1, c1) + n(m.z2, z.a, V2, c2);
      const r = (nC / z.nc) / (nA / z.na);
      if (r > 1.25 || r < 0.8) break;
    }
    const { z1, z2 } = m;
    return {
      soort: 'beperkend',
      intro: `Je voegt ${V1.t} mL ${c1.t} M ${z1.naam}-oplossing bij ${V2.t} mL ${c2.t} M ${z2.naam}-oplossing.`,
      stappen: neerslagStappen(m, [{ zout: z1, V: V1, c: c1 }, { zout: z2, V: V2, c: c2 }], true),
    };
  }

  function maakBepaling() {
    const m = Z.kiesMengsel(true);
    const z = m.neerslag;
    const { z1, z2 } = m; // z1: onbekende oplossing, z2: toegevoegde oplossing
    const X = z1.c === z.c ? z.c : z.a;
    const Y = X === z.c ? z.a : z.c;
    const kY2 = ionIn(z2, Y), kX1 = ionIn(z1, X);
    const kXN = ionIn(z, X), kYN = ionIn(z, Y);
    // Kies getallen zodat de onbekende concentratie realistisch is (0,01 – 1 M).
    let V1, V2, c2, nY, nX, cX;
    for (let i = 0; i < 200; i++) {
      V1 = kies(VOLUMES.filter(v => v.v >= 10 && v.v <= 100)); V2 = kies(VOLUMES.filter(v => v.v <= 50)); c2 = kies(CONC);
      nY = V2.v / 1000 * c2.v * kY2; nX = nY * kXN / kYN; cX = nX / (V1.v / 1000);
      if (cX >= 0.01 && cX <= 1) break;
    }
    const nZ2 = V2.v / 1000 * c2.v;
    const stappen = [
      neerslagVglStap(m),
      verhoudingsStap(z2, V2, c2),
      getalStap({
        vraag: `Hoeveel mol ${ionHTML(Y)} heb je toegevoegd?`, eenheid: 'mol', waarde: nY,
        hint: `Hoeveel ${ionHTML(Y)}-ionen zitten er in één ${fHTML(z2.formule)}? Kijk naar de oplosvergelijking.`,
        uitwerking: kY2 > 1 ? `${tex(`${kY2} \\times ${TG(nZ2)}`)} = <b>${getal(nY)} mol ${ionHTML(Y)}</b>` : `<b>${getal(nY)} mol ${ionHTML(Y)}</b>`,
        fouten: [kY2 > 1 && { waarde: nZ2, msg: meer(kY2, Y, z2) }],
      }),
      getalStap({
        vraag: `Hoeveel mol ${ionHTML(X)} zat er in de oplossing?`, eenheid: 'mol', waarde: nX,
        hint: `Alle ${ionHTML(X)} is precies neergeslagen. Gebruik de verhouding ${ionHTML(X)} : ${ionHTML(Y)} uit de neerslagvergelijking.`,
        uitwerking: `${ionHTML(X)} : ${ionHTML(Y)} = ${kXN} : ${kYN}, dus ${tex(`${TG(nY)} \\times \\dfrac{${kXN}}{${kYN}}`)} = <b>${getal(nX)} mol ${ionHTML(X)}</b>`,
        fouten: [
          kXN !== kYN && { waarde: nY, msg: `Kijk naar de verhouding in de neerslagvergelijking: ${kXN} ${ionHTML(X)} reageert met ${kYN} ${ionHTML(Y)}.` },
          kXN !== kYN && { waarde: nY * kYN / kXN, msg: `De verhouding is omgedraaid: ${kXN} ${ionHTML(X)} reageert met ${kYN} ${ionHTML(Y)}.` },
        ],
      }),
      getalStap({
        vraag: `Bereken [${ionHTML(X)}] in de oorspronkelijke oplossing.`, eenheid: 'M', waarde: cX, eind: kX1 === 1,
        hint: `Verhoudingstabel: ${getal(nX)} mol in ${V1.t} mL. Hoeveel mol is dat per 1000 mL?`,
        uitwerking: `${verhTabel(`mol ${ionHTML(X)}`, 'mL oplossing', [[getal(nX), V1.t], [`<b>${getal(cX)}</b>`, '1000']])}${tex(`${cT(X)} = \\dfrac{${TG(nX)} \\times 1000}{${tx(V1.t)}}`)} = <b>${getal(cX)} M</b><br>Of met ${tex('c = \\dfrac{n}{V}')}: ${tex(`\\dfrac{${TG(nX)}}{${TG(V1.v / 1000)}\\ \\mathrm{L}}`)} = ${getal(cX)} M`,
        fouten: [
          { waarde: nX / ((V1.v + V2.v) / 1000), msg: 'Gebruik het volume van de oorspronkelijke oplossing, niet het totale volume na het toevoegen.' },
          { waarde: nX, msg: `Dit is het aantal mol in ${V1.t} mL. Molariteit is per 1000 mL.` },
        ],
      }),
    ];
    if (kX1 > 1) {
      stappen.push(getalStap({
        vraag: `De oplossing is gemaakt van ${z1.naam}. Bereken de molariteit van deze ${z1.naam}-oplossing.`,
        eenheid: 'M', waarde: cX / kX1, eind: true,
        hint: `Schrijf de oplosvergelijking van ${z1.naam} op. Hoeveel ${ionHTML(X)} geeft één ${fHTML(z1.formule)}?`,
        uitwerking: `${meer(kX1, X, z1)} ${tex(`c = \\dfrac{${TG(cX)}}{${kX1}}`)} = <b>${getal(cX / kX1)} M</b>`,
        fouten: [
          { waarde: cX, msg: `Dit is [${ionHTML(X)}]. ${meer(kX1, X, z1)}` },
          { waarde: cX * kX1, msg: `Andersom: ${meer(kX1, X, z1)} Het zout is dus minder geconcentreerd dan het ion.` },
        ],
      }));
    }
    return {
      soort: 'bepaling',
      intro: `Een ${z1.naam}-oplossing heeft een onbekende concentratie. Je voegt aan ${V1.t} mL van deze oplossing druppelsgewijs ${c2.t} M ${z2.naam}-oplossing toe. Na ${V2.t} mL is alle ${ionHTML(X)} precies neergeslagen.`,
      stappen,
    };
  }

  const nieuw = {
    molariteit: [maakMolariteit, 'Molariteit berekenen', 'Molariteit'],
    afwegen: [maakAfwegen, 'Oplossing maken', 'Oplossing maken'],
    ionconc: [maakIonconc, 'Ionconcentraties', 'Ionconcentraties'],
    overmaat: [maakOvermaat, 'Massa neerslag (overmaat)', 'Neerslag: overmaat'],
    beperkend: [maakBeperkend, 'Massa neerslag (beperkende stof)', 'Neerslag: beperkende stof'],
    bepaling: [maakBepaling, 'Concentratie bepalen met een neerslag', 'Concentratie bepalen'],
  };
  if (!window.ALLEEN_REKENHULP) for (const [k, [maker, titel, kort]] of Object.entries(nieuw)) {
    Z.MAKERS[k] = maker;
    Z.SOORTEN[k] = { titel, kort, groep: 'Rekenen' };
  }
  Z.reken = { getalStap, getal, leesGetal, molMassa, sigCijfers };
  Z.leesGetal = leesGetal;
  Z.getal = getal;
  Z.molMassa = molMassa;
})(window.Zouten);
