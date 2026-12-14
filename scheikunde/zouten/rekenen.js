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
  function getal(x, sig) {
    sig = sig || SIG;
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
      kort: `${getal(o.waarde)} ${o.eenheid}`,
      controleer(inv) {
        const g = leesGetal(inv);
        if (!g) return { ok: false, msg: 'Typ een getal, bijvoorbeeld 0,25 of 2,5·10^-3.' };
        if (dichtbij(g.v, o.waarde)) {
          if (o.eind && g.sig !== SIG) {
            return { ok: true, noot: `Let op de significantie: de gegevens hebben ${SIG} significante cijfers, dus antwoord ${getal(o.waarde)} ${o.eenheid}.` };
          }
          return { ok: true };
        }
        for (const f of o.fouten || []) {
          if (f && !dichtbij(f.waarde, o.waarde) && dichtbij(g.v, f.waarde)) return { ok: false, msg: f.msg };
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
        hint: 'n = m / M. Bereken de molaire massa met de atoommassa’s uit Binas tabel 99.',
        uitwerking: `M(${fHTML(z.formule)}) = ${mm(z.formule)} g/mol<br>n = ${getal(massa)} / ${mm(z.formule)} = <b>${getal(n)} mol</b>`,
        fouten: [
          { waarde: massa, msg: 'Dit is de massa. Deel door de molaire massa om het aantal mol te krijgen.' },
          { waarde: massa * M, msg: 'Je moet door de molaire massa delen, niet ermee vermenigvuldigen.' },
        ],
      }),
      getalStap({
        vraag: 'Bereken de molariteit van de oplossing.', eenheid: 'M', waarde: mv,
        hint: 'M<sub>v</sub> = n / V<sub>opl</sub>, met het volume in liter.',
        uitwerking: `M<sub>v</sub> = ${getal(n)} mol / ${getal(V.v / 1000)} L = <b>${getal(mv)} M</b>`,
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
        uitwerking: `${vglHTML(oplosVerwacht(z).L, oplosVerwacht(z).R)}<br>[${ionHTML(ion)}] = ${k} × ${getal(mv)} = <b>${getal(mv * k)} M</b>`,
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

  function maakAfwegen() {
    const z = kies(oplosbareZouten());
    const M = molMassa(z.formule);
    const V = kies(VOLUMES.filter(v => v.v >= 50)), c = kies(CONC);
    const nm = V.v * c.v; // mmol
    const g = nm / 1000 * M;
    return {
      soort: 'afwegen',
      intro: `Je wilt ${V.t} mL van een ${c.t} M ${z.naam}-oplossing maken.`,
      stappen: [
        getalStap({
          vraag: `Hoeveel mmol ${z.naam} heb je nodig?`, eenheid: 'mmol', waarde: nm,
          hint: 'n = V × M<sub>v</sub>. Handig: mL × M geeft direct mmol.',
          uitwerking: `n = ${V.t} mL × ${c.t} M = <b>${getal(nm)} mmol</b>`,
          fouten: [{ waarde: nm / 1000, msg: 'Dat is het aantal mol. Gevraagd is mmol: mL × M geeft direct mmol.' }],
        }),
        getalStap({
          vraag: `Hoeveel gram ${z.naam} moet je afwegen?`, eenheid: 'g', waarde: g, eind: true,
          hint: 'm = n × M. Let op: mmol × g/mol geeft mg.',
          uitwerking: `M(${fHTML(z.formule)}) = ${mm(z.formule)} g/mol<br>m = ${getal(nm)} mmol × ${mm(z.formule)} g/mol = ${getal(nm * M)} mg = <b>${getal(g)} g</b>`,
          fouten: [
            { waarde: nm * M, msg: 'mmol × g/mol geeft milligram. Reken nog om naar gram.' },
            { waarde: nm / 1000, msg: 'Dit is het aantal mol. Vermenigvuldig met de molaire massa om grammen te krijgen.' },
            { waarde: nm, msg: 'Dit is het aantal mmol. Reken om naar gram met de molaire massa.' },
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
    return {
      soort: 'ionconc',
      intro: `Je hebt een ${c.t} M ${z.naam}-oplossing.`,
      stappen: [
        vergelijkingStap(`Geef de oplosvergelijking van ${z.naam}.`, v, null,
          'Het vaste zout (s) valt uiteen in losse ionen (aq). De indexen worden coëfficiënten.'),
        getalStap({
          vraag: `Bereken [${ionHTML(z.c)}].`, eenheid: 'M', waarde: c.v * z.nc,
          hint: 'Gebruik de verhouding uit de oplosvergelijking.',
          uitwerking: `[${ionHTML(z.c)}] = ${z.nc} × ${c.t} = <b>${getal(c.v * z.nc)} M</b>`,
          fouten: [{ waarde: c.v, msg: meer(z.nc, z.c, z) }],
        }),
        getalStap({
          vraag: `Bereken [${ionHTML(z.a)}].`, eenheid: 'M', waarde: c.v * z.na,
          hint: 'Gebruik de verhouding uit de oplosvergelijking.',
          uitwerking: `[${ionHTML(z.a)}] = ${z.na} × ${c.t} = <b>${getal(c.v * z.na)} M</b>`,
          fouten: [{ waarde: c.v, msg: meer(z.na, z.a, z) }],
        }),
        getalStap({
          vraag: `Hoeveel mmol ${ionHTML(z.a)} zit er in ${V.t} mL van deze oplossing?`, eenheid: 'mmol',
          waarde: V.v * c.v * z.na, eind: true,
          hint: 'n = V × [ion]. mL × M geeft mmol.',
          uitwerking: `n = ${V.t} mL × ${getal(c.v * z.na)} M = <b>${getal(V.v * c.v * z.na)} mmol</b>`,
          fouten: [{ waarde: V.v * c.v, msg: `Gebruik [${ionHTML(z.a)}], niet de molariteit van het zout.` }],
        }),
      ],
    };
  }

  function maakOvermaat() {
    const m = Z.kiesMengsel(true);
    const z = m.neerslag;
    // De gegeven oplossing is z1; z2 is in overmaat.
    const { z1, z2 } = m;
    const X = z1.c === z.c ? z.c : z.a;
    const kZ1 = ionIn(z1, X), kN = ionIn(z, X);
    const V = kies(VOLUMES), c = kies(CONC);
    const nX = V.v * c.v * kZ1, nN = nX / kN, Mn = molMassa(z.formule), g = nN / 1000 * Mn;
    return {
      soort: 'overmaat',
      intro: `Je voegt ${V.t} mL ${c.t} M ${z1.naam}-oplossing bij een overmaat ${z2.naam}-oplossing. Er ontstaat een neerslag.`,
      stappen: [
        neerslagVglStap(m),
        getalStap({
          vraag: `Hoeveel mmol ${ionHTML(X)} voeg je toe?`, eenheid: 'mmol', waarde: nX,
          hint: `mL × M geeft mmol ${z1.naam}. Hoeveel ${ionHTML(X)}-ionen zitten er in één ${fHTML(z1.formule)}?`,
          uitwerking: `${V.t} mL × ${c.t} M = ${getal(V.v * c.v)} mmol ${fHTML(z1.formule)}` +
            (kZ1 > 1 ? `, dus ${kZ1} × ${getal(V.v * c.v)} = ` : ', dus ') + `<b>${getal(nX)} mmol ${ionHTML(X)}</b>`,
          fouten: [kZ1 > 1 && { waarde: V.v * c.v, msg: meer(kZ1, X, z1) }],
        }),
        getalStap({
          vraag: `Hoeveel mmol ${fHTML(z.formule)} ontstaat er?`, eenheid: 'mmol', waarde: nN,
          hint: `Het andere ion is in overmaat, dus alle ${ionHTML(X)} slaat neer. Gebruik de verhouding in de reactievergelijking.`,
          uitwerking: `${kN} ${ionHTML(X)} geeft 1 ${fHTML(z.formule)}, dus ${getal(nX)} / ${kN} = <b>${getal(nN)} mmol ${fHTML(z.formule)}</b>`,
          fouten: [
            kN > 1 && { waarde: nX, msg: `Kijk naar de reactievergelijking: voor 1 ${fHTML(z.formule)} zijn ${kN} ${ionHTML(X)}-ionen nodig.` },
            kN > 1 && { waarde: nX * kN, msg: `Andersom: ${kN} ${ionHTML(X)}-ionen geven samen 1 ${fHTML(z.formule)}. Delen dus.` },
          ],
        }),
        getalStap({
          vraag: 'Hoeveel gram neerslag ontstaat er?', eenheid: 'g', waarde: g, eind: true,
          hint: 'm = n × M. Let op: mmol × g/mol geeft mg.',
          uitwerking: `M(${fHTML(z.formule)}) = ${mm(z.formule)} g/mol<br>${getal(nN)} mmol × ${mm(z.formule)} g/mol = ${getal(nN * Mn)} mg = <b>${getal(g)} g</b>`,
          fouten: [
            { waarde: nN * Mn, msg: 'mmol × g/mol geeft milligram. Reken nog om naar gram.' },
            { waarde: nX / 1000 * Mn, msg: `Je rekent met het aantal mmol ${ionHTML(X)}. Gebruik het aantal mmol neerslag.` },
          ],
        }),
      ],
    };
  }

  function maakBeperkend() {
    let m, z, V1, c1, V2, c2, nC, nA;
    for (let i = 0; i < 500; i++) {
      m = Z.kiesMengsel(true);
      z = m.neerslag;
      V1 = kies(VOLUMES); c1 = kies(CONC); V2 = kies(VOLUMES); c2 = kies(CONC);
      const zc = m.z1.c === z.c ? m.z1 : m.z2;
      const za = m.z1.a === z.a ? m.z1 : m.z2;
      const [Vc, cc] = zc === m.z1 ? [V1, c1] : [V2, c2];
      const [Va, ca] = za === m.z1 ? [V1, c1] : [V2, c2];
      nC = Vc.v * cc.v * zc.nc;
      nA = Va.v * ca.v * za.na;
      const r = (nC / z.nc) / (nA / z.na);
      if (r > 1.25 || r < 0.8) break;
    }
    const { z1, z2 } = m;
    const katBep = nC / z.nc < nA / z.na;
    const nN = katBep ? nC / z.nc : nA / z.na;
    const nNover = katBep ? nA / z.na : nC / z.nc;
    const Mn = molMassa(z.formule), g = nN / 1000 * Mn;
    const nodigA = nC * z.na / z.nc;
    const bron = ion => (m.z1.c === ion || m.z1.a === ion) ? z1 : z2;
    const bronStap = (ion, n) => {
      const zout = bron(ion), k = ionIn(zout, ion);
      const [V, c] = zout === z1 ? [V1, c1] : [V2, c2];
      return getalStap({
        vraag: `Hoeveel mmol ${ionHTML(ion)} is er?`, eenheid: 'mmol', waarde: n,
        hint: `mL × M geeft mmol ${zout.naam}. Hoeveel ${ionHTML(ion)}-ionen zitten er in één ${fHTML(zout.formule)}?`,
        uitwerking: `${V.t} mL × ${c.t} M = ${getal(V.v * c.v)} mmol ${fHTML(zout.formule)}` +
          (k > 1 ? `, dus ${k} × ${getal(V.v * c.v)} = ` : ', dus ') + `<b>${getal(n)} mmol ${ionHTML(ion)}</b>`,
        fouten: [k > 1 && { waarde: V.v * c.v, msg: meer(k, ion, zout) }],
      });
    };
    const bep = katBep ? z.c : z.a, over = katBep ? z.a : z.c;
    const kBep = katBep ? z.nc : z.na;
    return {
      soort: 'beperkend',
      intro: `Je voegt ${V1.t} mL ${c1.t} M ${z1.naam}-oplossing bij ${V2.t} mL ${c2.t} M ${z2.naam}-oplossing. Er ontstaat een neerslag.`,
      stappen: [
        neerslagVglStap(m),
        bronStap(z.c, nC),
        bronStap(z.a, nA),
        {
          invoer: 'keuze', vraag: 'Welk ion is de beperkende stof (raakt als eerste op)?',
          keuzes: [ionHTML(z.c), ionHTML(z.a)],
          kort: `${ionHTML(bep)} is beperkend`,
          hint: `Volgens de reactievergelijking reageert ${z.nc} ${ionHTML(z.c)} met ${z.na} ${ionHTML(z.a)}. Reken uit hoeveel ${ionHTML(z.a)} je nodig hebt voor alle ${ionHTML(z.c)}.`,
          uitwerking: `Voor ${getal(nC)} mmol ${ionHTML(z.c)} is ${getal(nodigA)} mmol ${ionHTML(z.a)} nodig. Er is ${getal(nA)} mmol, dus ` +
            (katBep ? `genoeg: <b>${ionHTML(z.c)} is beperkend</b>.` : `te weinig: <b>${ionHTML(z.a)} is beperkend</b>.`),
          controleer(i) {
            if ((i === 0) === katBep) return { ok: true };
            return { ok: false, msg: `Niet de kleinste hoeveelheid is beslissend, maar de verhouding: ${z.nc} ${ionHTML(z.c)} reageert met ${z.na} ${ionHTML(z.a)}. Hoeveel ${ionHTML(z.a)} heb je nodig voor ${getal(nC)} mmol ${ionHTML(z.c)}?` };
          },
        },
        getalStap({
          vraag: `Hoeveel mmol ${fHTML(z.formule)} ontstaat er?`, eenheid: 'mmol', waarde: nN,
          hint: `Reken met de beperkende stof en de verhouding in de reactievergelijking.`,
          uitwerking: `${kBep} ${ionHTML(bep)} geeft 1 ${fHTML(z.formule)}, dus ${getal(katBep ? nC : nA)} / ${kBep} = <b>${getal(nN)} mmol ${fHTML(z.formule)}</b>`,
          fouten: [
            { waarde: nNover, msg: `Je rekent met ${ionHTML(over)}, maar dat is in overmaat. De beperkende stof bepaalt hoeveel neerslag er ontstaat.` },
            kBep > 1 && { waarde: katBep ? nC : nA, msg: `Kijk naar de reactievergelijking: voor 1 ${fHTML(z.formule)} zijn ${kBep} ${ionHTML(bep)}-ionen nodig.` },
          ],
        }),
        getalStap({
          vraag: 'Hoeveel gram neerslag ontstaat er?', eenheid: 'g', waarde: g, eind: true,
          hint: 'm = n × M. Let op: mmol × g/mol geeft mg.',
          uitwerking: `M(${fHTML(z.formule)}) = ${mm(z.formule)} g/mol<br>${getal(nN)} mmol × ${mm(z.formule)} g/mol = ${getal(nN * Mn)} mg = <b>${getal(g)} g</b>`,
          fouten: [
            { waarde: nN * Mn, msg: 'mmol × g/mol geeft milligram. Reken nog om naar gram.' },
            { waarde: nNover / 1000 * Mn, msg: `Je rekent met ${ionHTML(over)}, maar dat is in overmaat. Reken met de beperkende stof.` },
          ],
        }),
      ],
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
      nY = V2.v * c2.v * kY2; nX = nY * kXN / kYN; cX = nX / V1.v;
      if (cX >= 0.01 && cX <= 1) break;
    }
    const stappen = [
      neerslagVglStap(m),
      getalStap({
        vraag: `Hoeveel mmol ${ionHTML(Y)} heb je toegevoegd?`, eenheid: 'mmol', waarde: nY,
        hint: `mL × M geeft mmol ${z2.naam}. Hoeveel ${ionHTML(Y)}-ionen zitten er in één ${fHTML(z2.formule)}?`,
        uitwerking: `${V2.t} mL × ${c2.t} M = ${getal(V2.v * c2.v)} mmol ${fHTML(z2.formule)}` +
          (kY2 > 1 ? `, dus ${kY2} × ${getal(V2.v * c2.v)} = ` : ', dus ') + `<b>${getal(nY)} mmol ${ionHTML(Y)}</b>`,
        fouten: [kY2 > 1 && { waarde: V2.v * c2.v, msg: meer(kY2, Y, z2) }],
      }),
      getalStap({
        vraag: `Hoeveel mmol ${ionHTML(X)} zat er in de oplossing?`, eenheid: 'mmol', waarde: nX,
        hint: `Alle ${ionHTML(X)} is precies neergeslagen. Gebruik de verhouding ${ionHTML(X)} : ${ionHTML(Y)} uit de reactievergelijking.`,
        uitwerking: `${ionHTML(X)} : ${ionHTML(Y)} = ${kXN} : ${kYN}, dus ${getal(nY)} × ${kXN}/${kYN} = <b>${getal(nX)} mmol ${ionHTML(X)}</b>`,
        fouten: [
          kXN !== kYN && { waarde: nY, msg: `Kijk naar de verhouding in de reactievergelijking: ${kXN} ${ionHTML(X)} reageert met ${kYN} ${ionHTML(Y)}.` },
          kXN !== kYN && { waarde: nY * kYN / kXN, msg: `De verhouding is omgedraaid: ${kXN} ${ionHTML(X)} reageert met ${kYN} ${ionHTML(Y)}.` },
        ],
      }),
      getalStap({
        vraag: `Bereken [${ionHTML(X)}] in de oorspronkelijke oplossing.`, eenheid: 'M', waarde: cX, eind: kX1 === 1,
        hint: `[${ionHTML(X)}] = n / V. Gebruik het volume van de oorspronkelijke oplossing. mmol / mL geeft mol/L.`,
        uitwerking: `[${ionHTML(X)}] = ${getal(nX)} mmol / ${V1.t} mL = <b>${getal(cX)} M</b>`,
        fouten: [{ waarde: nX / (V1.v + V2.v), msg: 'Gebruik het volume van de oorspronkelijke oplossing, niet het totale volume na het toevoegen.' }],
      }),
    ];
    if (kX1 > 1) {
      stappen.push(getalStap({
        vraag: `De oplossing is gemaakt van ${z1.naam}. Bereken de molariteit van deze ${z1.naam}-oplossing.`,
        eenheid: 'M', waarde: cX / kX1, eind: true,
        hint: `Schrijf de oplosvergelijking van ${z1.naam} op. Hoeveel ${ionHTML(X)} geeft één ${fHTML(z1.formule)}?`,
        uitwerking: `${meer(kX1, X, z1)} M<sub>v</sub> = ${getal(cX)} / ${kX1} = <b>${getal(cX / kX1)} M</b>`,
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
  for (const [k, [maker, titel, kort]] of Object.entries(nieuw)) {
    Z.MAKERS[k] = maker;
    Z.SOORTEN[k] = { titel, kort, groep: 'Rekenen' };
  }
  Z.leesGetal = leesGetal;
  Z.getal = getal;
  Z.molMassa = molMassa;
})(window.Zouten);
