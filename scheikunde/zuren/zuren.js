/* Rekenen met zuren en basen (vwo 5): opgaven per "smaak". Gebruikt de rekenhulp van de zoutenapp. */
(function () {
  'use strict';
  const Z = window.Zouten, R = Z.reken;
  const { getal, leesGetal, getalStap, molMassa } = R;
  const { kies, fHTML } = Z;
  const lg = Math.log10;
  const KW = 1.0e-14;

  const H3O = 'H<sub>3</sub>O<sup>+</sup>', OH = 'OH<sup>−</sup>';
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const ph2 = x => (Math.round(x * 100) / 100).toFixed(2).replace('.', ',');
  const rnd = (lo, hi) => Math.round((lo + Math.random() * (hi - lo)) * 100) / 100;

  // Getal in wetenschappelijke notatie als het klein of groot is: 1,34·10⁻³
  function sci(x, sig) {
    sig = sig || 3;
    if (!x) return '0';
    let e = Math.floor(lg(Math.abs(x)));
    if (e >= -2 && e < 4) return getal(x, sig);
    let m = (x / Math.pow(10, e)).toPrecision(sig);
    if (parseFloat(m) >= 10) { e++; m = (x / Math.pow(10, e)).toPrecision(sig); }
    return m.replace('.', ',') + '·10<sup>' + e + '</sup>';
  }

  // Zwak deeltje: K = x² / (c − x). Leerlingen benaderen (x ≪ c, want c ≥ 0,10 M): x = √(K·c).
  // De exacte oplossing wordt ook goedgekeurd, maar staat nergens in hints of uitwerkingen.
  const losExact = (K, c) => (-K + Math.sqrt(K * K + 4 * c * K)) / 2;
  const losBenaderd = (K, c) => Math.sqrt(K * c);

  // ---------------------------------------------------------------------------
  // Gegevens
  // ---------------------------------------------------------------------------

  const STERKE_ZUREN = [{ naam: 'zoutzuur', f: 'HCl' }, { naam: 'salpeterzuuroplossing', f: 'HNO3' }];
  const STERKE_BASEN = [
    { naam: 'natronloog', stof: 'natriumhydroxide', f: 'NaOH', n: 1 },
    { naam: 'kaliloog', stof: 'kaliumhydroxide', f: 'KOH', n: 1 },
    { naam: 'bariumhydroxide-oplossing', stof: 'bariumhydroxide', f: 'Ba(OH)2', n: 2 },
    { naam: 'calciumhydroxide-oplossing', stof: 'calciumhydroxide', f: 'Ca(OH)2', n: 2, max: 0.020 },
  ];
  const C2 = [0.10, 0.050, 0.020, 0.010, 0.0050, 0.0020, 0.025, 0.15, 0.20, 0.030];

  // Zwakke zuren. binas: Kz staat in Binas tabel 49; anders wordt Kz gegeven.
  const AZIJN = { naam: 'azijnzuur', ha: 'CH<sub>3</sub>COOH', a: 'CH<sub>3</sub>COO<sup>−</sup>', Kz: 1.8e-5, binas: true, zout: 'natriumacetaat', M: 60.05 };
  function zwakZuur() {
    return kies([
      AZIJN,
      AZIJN,
      { naam: 'melkzuur', ha: 'HL', a: 'L<sup>−</sup>', Kz: 1.4e-4, binas: false, zout: 'natriumlactaat', noot: ' (notatie HL)' },
      { naam: 'een zwak zuur HA', ha: 'HA', a: 'A<sup>−</sup>', Kz: kies([1.0e-5, 2.5e-6, 6.3e-5, 1.3e-4, 4.0e-6, 1.0e-6]), binas: false, zout: 'het zout NaA' },
    ]);
  }
  const AMMONIAK = { naam: 'ammoniak', b: 'NH<sub>3</sub>', bh: 'NH<sub>4</sub><sup>+</sup>', Kb: 1.8e-5, binas: true, zout: 'ammoniumchloride', M: 17.03 };

  const kzTekst = z => z.binas ? `K<sub>z</sub>(${z.naam}) = ${sci(z.Kz, 2)} (Binas tabel 49)` : `K<sub>z</sub> = ${sci(z.Kz, 2)} (gegeven)`;
  const gegevenKz = z => z.binas ? '' : ` Gegeven: K<sub>z</sub> = ${sci(z.Kz, 2)}.`;

  // ---------------------------------------------------------------------------
  // Stappen
  // ---------------------------------------------------------------------------

  const SMAKEN = [
    { id: 'sterk', naam: 'Sterk zuur of sterke base' },
    { id: 'zwak', naam: 'Alleen een zwak zuur of alleen een zwakke base' },
    { id: 'buffer', naam: 'Zwak zuur én geconjugeerde base (buffer, verhouding)' },
    { id: 'reactie', naam: 'Eerst een reactie (mengen of titreren)' },
  ];
  const SMAAK_FOUT = {
    sterk: 'Is het zuur of de base hier echt sterk? Zwakke zuren en basen hebben een K<sub>z</sub> of K<sub>b</sub> (Binas tabel 49).',
    zwak: 'Zit er maar één zwak deeltje in? Kijk of het geconjugeerde deeltje er ook al in zit, of dat er eerst een zuur en een base reageren.',
    buffer: 'Bij deze smaak zitten een zwak zuur én zijn geconjugeerde base er allebei al in (of je rekent aan hun verhouding).',
    reactie: 'Worden hier een zuur en een base bij elkaar gevoegd? Zo niet, dan is er geen reactie vooraf.',
  };
  function smaakStap(id, waarom) {
    const idx = SMAKEN.findIndex(s => s.id === id);
    return {
      invoer: 'keuze', vraag: 'Welke smaak heeft deze opgave?', keuzes: SMAKEN.map(s => s.naam),
      kort: SMAKEN[idx].naam,
      hint: 'Welke deeltjes zitten er in de oplossing? Is het zuur of de base sterk of zwak (Binas tabel 49)? Zit het geconjugeerde deeltje er ook in? Voeg je een zuur en een base bij elkaar?',
      uitwerking: `<b>${SMAKEN[idx].naam}.</b> ${waarom}`,
      controleer(i) {
        if (i === idx) return { ok: true, noot: waarom };
        return { ok: false, msg: SMAAK_FOUT[SMAKEN[i].id] };
      },
    };
  }

  // pH of pOH: marge 0,03 en significantie in decimalen.
  function phStap(o) {
    const naam = o.naam || 'pH';
    return {
      invoer: 'getal', eenheid: '', vraag: o.vraag || `Bereken de ${naam}.`, hint: o.hint, uitwerking: o.uitwerking,
      placeholder: 'bijv. 4,75', kort: `${naam} = ${ph2(o.waarde)}`,
      controleer(inv) {
        const g = leesGetal(inv);
        if (!g) return { ok: false, msg: 'Typ een getal, bijvoorbeeld 4,75.' };
        const dicht = w => Math.abs(g.v - w) <= 0.03;
        if (dicht(o.waarde) || (o.ook || []).some(dicht)) {
          const m = /[.,](\d+)/.exec(Z.normTekens(inv));
          const dec = m ? m[1].length : 0;
          if (o.eind && o.dec && dec !== o.dec) {
            return { ok: true, noot: `Let op de significantie: geef de ${naam} in ${o.dec} decimalen (${ph2(o.waarde)}), evenveel als de significante cijfers van de concentratie.` };
          }
          return { ok: true };
        }
        for (const f of o.fouten || []) {
          if (f && Math.abs(f.waarde - o.waarde) > 0.03 && dicht(f.waarde)) return { ok: false, msg: f.msg };
        }
        if (dicht(14 - o.waarde)) return { ok: false, msg: naam === 'pH' ? 'Dat is de pOH. Bij 25 °C geldt pH = 14,00 − pOH.' : 'Dat is de pH. pOH = 14,00 − pH.' };
        if (dicht(-o.waarde)) return { ok: false, msg: `Let op het minteken: ${naam} = −log[…].` };
        return { ok: false, msg: 'Nog niet goed. Gebruik de hint of bekijk de uitwerking.' };
      },
    };
  }

  function keuzeStap(vraag, keuzes, goed, kort, hint, uitwerking, fout) {
    return {
      invoer: 'keuze', vraag, keuzes, kort, hint, uitwerking,
      controleer(i) { return i === goed ? { ok: true } : { ok: false, msg: fout }; },
    };
  }

  function boe(kop, begin) {
    return `<table class="boe"><tr><th></th>${kop.map(k => `<th>${k}</th>`).join('')}</tr>
      <tr><td>Begin</td><td>${begin}</td><td>0</td><td>0</td></tr>
      <tr><td>Omgezet</td><td>−x</td><td>+x</td><td>+x</td></tr>
      <tr><td>Eind</td><td>${begin} − x</td><td>x</td><td>x</td></tr></table>`;
  }

  // ---------------------------------------------------------------------------
  // Smaak 1: sterk
  // ---------------------------------------------------------------------------

  function maakSterkPH() {
    if (Math.random() < 0.4) {
      const z = kies(STERKE_ZUREN), c = kies(C2), ph = -lg(c);
      return {
        soort: 'sterkph', intro: `Bereken de pH van ${getal(c, 2)} M ${z.naam}.`,
        stappen: [
          smaakStap('sterk', `${cap(z.naam)} is een sterk zuur: volledig geïoniseerd, dus [${H3O}] = c.`),
          getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: c, sig: 2,
            hint: `Een sterk zuur reageert volledig met water: ${fHTML(z.f)} + H<sub>2</sub>O → ${H3O} + …`,
            uitwerking: `[${H3O}] = c = <b>${getal(c, 2)} M</b>` }),
          phStap({ waarde: ph, dec: 2, eind: true, hint: `pH = −log[${H3O}].`,
            uitwerking: `pH = −log(${getal(c, 2)}) = <b>${ph2(ph)}</b>` }),
        ],
      };
    }
    const b = kies(STERKE_BASEN);
    const cs = C2.filter(x => !b.max || x <= b.max);
    const stappen = [smaakStap('sterk', `${cap(b.stof)} is een sterke base: volledig gesplitst in ionen, dus [${OH}] volgt direct uit de concentratie.`)];
    let c, intro;
    if (Math.random() < 0.5) {
      c = kies(cs);
      intro = `Bereken de pH van ${getal(c, 2)} M ${b.naam}.`;
    } else {
      const M = molMassa(b.f), V = kies([100, 200, 250, 500]);
      const massa = Number((kies(cs) * V / 1000 * M).toPrecision(2));
      c = massa / M / (V / 1000);
      intro = `Je lost ${getal(massa, 2)} g ${b.stof} (${fHTML(b.f)}) op in water en vult aan tot ${V} mL oplossing.`;
      stappen.push(getalStap({
        vraag: `Bereken de molariteit van de ${b.stof}-oplossing.`, eenheid: 'M', waarde: c, sig: 2,
        hint: 'n = m / M, daarna M<sub>v</sub> = n / V (V in liter).',
        uitwerking: `M(${fHTML(b.f)}) = ${M.toFixed(2).replace('.', ',')} g/mol; n = ${getal(massa, 2)} / ${M.toFixed(2).replace('.', ',')} = ${sci(massa / M)} mol<br>M<sub>v</sub> = ${sci(massa / M)} / ${getal(V / 1000, 3)} = <b>${sci(c, 2)} M</b>`,
        fouten: [{ waarde: massa / M, msg: 'Dit is het aantal mol. Deel nog door het volume in liter.' }],
      }));
    }
    const oh = c * b.n, poh = -lg(oh), ph = 14 - poh;
    stappen.push(getalStap({
      vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: oh, sig: 2,
      hint: b.n > 1 ? `${fHTML(b.f)} → ${fHTML(b.f.slice(0, 2))}<sup>2+</sup> + 2 ${OH}` : 'Een sterke base is volledig gesplitst.',
      uitwerking: `[${OH}] = ${b.n > 1 ? '2 × ' : ''}${sci(c, 2)} = <b>${sci(oh, 2)} M</b>`,
      fouten: b.n > 1 ? [{ waarde: c, msg: `Uit 1 ${fHTML(b.f)} komen 2 ${OH}-ionen.` }] : [],
    }));
    stappen.push(phStap({ naam: 'pOH', waarde: poh, hint: `pOH = −log[${OH}].`, uitwerking: `pOH = −log(${sci(oh, 2)}) = <b>${ph2(poh)}</b>` }));
    stappen.push(phStap({ waarde: ph, dec: 2, eind: true, hint: 'pH = 14,00 − pOH (bij 25 °C).', uitwerking: `pH = 14,00 − ${ph2(poh)} = <b>${ph2(ph)}</b>` }));
    return { soort: 'sterkph', intro, stappen };
  }

  function maakPhNaarC() {
    if (Math.random() < 0.4) {
      const z = kies(STERKE_ZUREN), p = rnd(1.3, 3.7), h = Math.pow(10, -p);
      return {
        soort: 'phnaarc', intro: `Een ${z.naam} heeft pH = ${ph2(p)}. Bereken de molariteit van de ${z.naam}.`,
        stappen: [
          smaakStap('sterk', `${cap(z.naam)} is een sterk zuur: c = [${H3O}].`),
          getalStap({ vraag: `Bereken [${H3O}] en daarmee de molariteit.`, eenheid: 'M', waarde: h, sig: 2, eind: true,
            hint: `[${H3O}] = 10<sup>−pH</sup>. Een sterk zuur is volledig geïoniseerd.`,
            uitwerking: `[${H3O}] = 10<sup>−${ph2(p)}</sup> = <b>${sci(h, 2)} M</b> = c(${fHTML(z.f)})`,
            fouten: [{ waarde: Math.pow(10, p), msg: 'Let op het minteken: [H<sub>3</sub>O<sup>+</sup>] = 10<sup>−pH</sup>.' }] }),
        ],
      };
    }
    const b = kies(STERKE_BASEN), p = rnd(10.3, b.max ? 12.2 : 12.6);
    const poh = 14 - p, oh = Math.pow(10, -poh), c = oh / b.n;
    return {
      soort: 'phnaarc', intro: `Een ${b.naam} heeft pH = ${ph2(p)}. Bereken de molariteit van de ${b.naam}. Ga uit van volledige splitsing.`,
      stappen: [
        smaakStap('sterk', `${cap(b.stof)} is een sterke base: volledig gesplitst, dus c volgt uit [${OH}].`),
        phStap({ naam: 'pOH', waarde: poh, hint: 'pOH = 14,00 − pH.', uitwerking: `pOH = 14,00 − ${ph2(p)} = <b>${ph2(poh)}</b>` }),
        getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: oh, sig: 2, hint: `[${OH}] = 10<sup>−pOH</sup>.`,
          uitwerking: `[${OH}] = 10<sup>−${ph2(poh)}</sup> = <b>${sci(oh, 2)} M</b>`,
          fouten: [{ waarde: Math.pow(10, -p), msg: `Dat is [${H3O}]. Gebruik de pOH: [${OH}] = 10<sup>−pOH</sup>.` }] }),
        getalStap({ vraag: `Bereken de molariteit van de ${b.naam}.`, eenheid: 'M', waarde: c, sig: 2, eind: true,
          hint: b.n > 1 ? `Hoeveel ${OH}-ionen geeft één ${fHTML(b.f)}?` : `1 ${fHTML(b.f)} geeft 1 ${OH}.`,
          uitwerking: b.n > 1 ? `${fHTML(b.f)} → … + 2 ${OH}, dus c = ${sci(oh, 2)} / 2 = <b>${sci(c, 2)} M</b>` : `c = [${OH}] = <b>${sci(c, 2)} M</b>`,
          fouten: b.n > 1 ? [{ waarde: oh, msg: `Uit 1 ${fHTML(b.f)} komen 2 ${OH}-ionen, dus de molariteit is de helft van [${OH}].` }, { waarde: oh * 2, msg: 'Delen door 2, niet vermenigvuldigen.' }] : [] }),
      ],
    };
  }

  function maakVerdunnen() {
    const zuur = Math.random() < 0.5;
    const V1 = kies([10, 20, 25, 50, 100, 200, 250]);
    let f, p, nieuw;
    for (let i = 0; i < 100; i++) {
      f = kies([2, 4, 5, 8, 10, 20, 25, 50, 100]);
      p = zuur ? rnd(1.2, 3.5) : rnd(10.5, 12.8);
      nieuw = zuur ? p + lg(f) : p - lg(f);
      if (zuur ? nieuw < 6 : nieuw > 8) break;
    }
    const V2 = V1 * (f - 1);
    const water = V2 >= 1000 ? `${getal(V2 / 1000, 3)} L` : `${V2} mL`;
    const naam = zuur ? kies(STERKE_ZUREN).naam : kies(STERKE_BASEN.slice(0, 3)).naam;
    return {
      soort: 'verdunnen', intro: `Je hebt ${V1} mL ${naam} met pH = ${ph2(p)}. Je voegt er ${water} water aan toe.`,
      stappen: [
        smaakStap('sterk', `Je verdunt een sterk${zuur ? ' zuur' : 'e base'}: [${zuur ? H3O : OH}] wordt even vaak kleiner als het volume groter wordt.`),
        getalStap({ vraag: 'Hoeveel keer is de oplossing verdund?', eenheid: '×', waarde: f, sig: 3,
          hint: 'Verdunningsfactor = volume na verdunnen / volume ervoor.',
          uitwerking: `(${V1} + ${V2}) / ${V1} = <b>${f}</b>`,
          fouten: [{ waarde: V2 / V1, msg: `Het volume na verdunnen is ${V1} mL + het toegevoegde water.` }] }),
        phStap({ vraag: 'Bereken de pH na verdunnen.', waarde: nieuw, dec: 2, eind: true,
          hint: zuur ? `[${H3O}] wordt ${f} keer zo klein. Reken [${H3O}] uit, deel door ${f} en neem weer −log.` : `[${OH}] wordt ${f} keer zo klein. Reken via de pOH.`,
          uitwerking: zuur
            ? `[${H3O}] = 10<sup>−${ph2(p)}</sup> = ${sci(Math.pow(10, -p))} → / ${f} = ${sci(Math.pow(10, -p) / f)}<br>pH = <b>${ph2(nieuw)}</b>`
            : `pOH = ${ph2(14 - p)}; [${OH}] = ${sci(Math.pow(10, p - 14))} → / ${f} = ${sci(Math.pow(10, p - 14) / f)}<br>pOH = ${ph2(14 - nieuw)}, pH = <b>${ph2(nieuw)}</b>`,
          fouten: [
            { waarde: p, msg: 'Verdunnen verandert de pH wel: de concentratie wordt kleiner.' },
            { waarde: zuur ? p - lg(f) : p + lg(f), msg: `Verdunnen brengt de pH dichter bij 7, niet verder ervan af.` },
            { waarde: zuur ? p * f : p / f, msg: 'Je mag de pH niet zelf door de factor delen of ermee vermenigvuldigen: reken via de concentratie.' },
          ] }),
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // Smaak 2: alleen zwak
  // ---------------------------------------------------------------------------

  function maakZwakPH() {
    const v = kies(['zuur', 'zuur', 'base', 'acetaat', 'ammonium']);
    if (v === 'zuur') {
      const z = zwakZuur();
      const c = kies([0.10, 0.15, 0.20, 0.25, 0.50]);
      const x = losBenaderd(z.Kz, c), xb = losExact(z.Kz, c);
      return {
        soort: 'zwakph', intro: `Bereken de pH van een ${getal(c, 2)} M oplossing van ${z.naam}.${gegevenKz(z)}`,
        stappen: [
          smaakStap('zwak', `${cap(z.naam)} is een zwak zuur: maar een klein deel reageert met water. Evenwicht, dus BOE-schema met K<sub>z</sub>.`),
          getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
            hint: `${z.ha} + H<sub>2</sub>O ⇌ ${H3O} + ${z.a}. Stel een BOE-schema op. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: K = x² / c, dus x = √(K · c).`,
            uitwerking: `${boe([z.ha, H3O, z.a], getal(c, 2))}${kzTekst(z)}<br>c ≥ 0,10 M, dus x verwaarlozen naast c: x² / ${getal(c, 2)} = ${sci(z.Kz, 2)}<br>x = √(${sci(z.Kz, 2)} × ${getal(c, 2)}) = <b>${sci(x)} M</b>`,
            fouten: [{ waarde: c, msg: `Een zwak zuur is niet volledig geïoniseerd: [${H3O}] is veel kleiner dan c. Gebruik K<sub>z</sub>.` },
              { waarde: z.Kz * c, msg: 'K<sub>z</sub> = x² / c: je moet nog de wortel nemen.' }] }),
          phStap({ waarde: -lg(x), ook: [-lg(xb)], dec: 2, eind: true, hint: `pH = −log[${H3O}].`,
            uitwerking: `pH = −log(${sci(x)}) = <b>${ph2(-lg(x))}</b>`,
            fouten: [{ waarde: -lg(c), msg: 'Dit is de pH alsof het een sterk zuur is. Een zwak zuur is maar voor een klein deel geïoniseerd.' }] }),
        ],
      };
    }
    if (v === 'base') {
      const b = AMMONIAK, c = kies([0.10, 0.15, 0.20, 0.25, 0.50]);
      const x = losBenaderd(b.Kb, c), xb = losExact(b.Kb, c);
      return {
        soort: 'zwakph', intro: `Bereken de pH van een ${getal(c, 2)} M oplossing van ammoniak.`,
        stappen: [
          smaakStap('zwak', 'Ammoniak is een zwakke base: maar een klein deel reageert met water. Evenwicht, dus BOE-schema met K<sub>b</sub>.'),
          getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
            hint: `NH<sub>3</sub> + H<sub>2</sub>O ⇌ NH<sub>4</sub><sup>+</sup> + ${OH}. BOE-schema met K<sub>b</sub> uit Binas tabel 49. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: K = x² / c, dus x = √(K · c).`,
            uitwerking: `${boe([b.b, b.bh, OH], getal(c, 2))}K<sub>b</sub>(NH<sub>3</sub>) = 1,8·10<sup>−5</sup> (Binas tabel 49)<br>c ≥ 0,10 M, dus x verwaarlozen: x = √(1,8·10<sup>−5</sup> × ${getal(c, 2)}) = <b>${sci(x)} M</b>`,
            fouten: [{ waarde: c, msg: `Een zwakke base reageert maar voor een klein deel: [${OH}] is veel kleiner dan c. Gebruik K<sub>b</sub>.` }] }),
          phStap({ waarde: 14 + lg(x), ook: [14 + lg(xb)], dec: 2, eind: true, hint: 'Eerst pOH = −log[OH⁻], dan pH = 14,00 − pOH.',
            uitwerking: `pOH = ${ph2(-lg(x))}, pH = 14,00 − ${ph2(-lg(x))} = <b>${ph2(14 + lg(x))}</b>`,
            fouten: [{ waarde: 14 + lg(c), msg: 'Dit is de pH alsof ammoniak een sterke base is.' }] }),
        ],
      };
    }
    // Zouten: natriumacetaat (zwakke base) of ammoniumchloride (zwak zuur)
    const acetaat = v === 'acetaat';
    const K = KW / 1.8e-5;
    let c, intro;
    const stof = acetaat ? 'natriumacetaat' : 'ammoniumchloride';
    const stappen = [smaakStap('zwak', acetaat
      ? `In natriumacetaat zit de zwakke base ${AZIJN.a} (Na<sup>+</sup> doet niets). Alleen een zwakke base: evenwicht met K<sub>b</sub>.`
      : `In ammoniumchloride zit het zwakke zuur NH<sub>4</sub><sup>+</sup> (Cl<sup>−</sup> doet niets). Alleen een zwak zuur: evenwicht met K<sub>z</sub>.`)];
    if (Math.random() < 0.5) {
      c = kies([0.10, 0.15, 0.20, 0.25, 0.30]);
      intro = `Een oplossing bevat alleen ${stof} met een concentratie van ${getal(c, 2)} M. Bereken de pH.`;
    } else {
      let n, V;
      do { n = kies([0.025, 0.030, 0.050, 0.10]); V = kies([100, 200, 250]); } while (n / (V / 1000) < 0.10);
      c = n / (V / 1000);
      intro = `Je lost ${getal(n, 2)} mol ${stof} op in water tot een totaal volume van ${V} mL. Bereken de pH.`;
      stappen.push(getalStap({ vraag: `Bereken de beginconcentratie ${acetaat ? AZIJN.a : 'NH<sub>4</sub><sup>+</sup>'}.`, eenheid: 'M', waarde: c, sig: 2,
        hint: 'c = n / V, met V in liter.', uitwerking: `c = ${getal(n, 2)} / ${getal(V / 1000, 3)} = <b>${getal(c, 2)} M</b>`,
        fouten: [{ waarde: n / V, msg: 'Reken het volume om naar liter.' }] }));
    }
    const x = losBenaderd(K, c), xb = losExact(K, c);
    stappen.push(getalStap({
      vraag: acetaat ? `Bereken K<sub>b</sub> van ${AZIJN.a}.` : 'Bereken K<sub>z</sub> van NH<sub>4</sub><sup>+</sup>.',
      eenheid: '', waarde: K, sig: 2,
      hint: acetaat ? 'K<sub>z</sub> · K<sub>b</sub> = K<sub>w</sub> voor een zuur-basepaar. K<sub>z</sub>(azijnzuur) staat in Binas tabel 49.' : 'K<sub>z</sub> · K<sub>b</sub> = K<sub>w</sub> voor een zuur-basepaar. K<sub>b</sub>(ammoniak) staat in Binas tabel 49.',
      uitwerking: `${acetaat ? 'K<sub>b</sub>' : 'K<sub>z</sub>'} = 1,0·10<sup>−14</sup> / 1,8·10<sup>−5</sup> = <b>${sci(K, 2)}</b> (staat ook in Binas tabel 49)`,
      fouten: [{ waarde: 1.8e-5, msg: acetaat ? 'Dat is K<sub>z</sub> van azijnzuur. Voor de base acetaat geldt K<sub>b</sub> = K<sub>w</sub> / K<sub>z</sub>.' : 'Dat is K<sub>b</sub> van ammoniak. Voor het zuur NH<sub>4</sub><sup>+</sup> geldt K<sub>z</sub> = K<sub>w</sub> / K<sub>b</sub>.' }],
    }));
    if (acetaat) {
      stappen.push(getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
        hint: `${AZIJN.a} + H<sub>2</sub>O ⇌ ${AZIJN.ha} + ${OH}. BOE-schema met K<sub>b</sub>. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: K = x² / c, dus x = √(K · c).`,
        uitwerking: `${boe([AZIJN.a, AZIJN.ha, OH], getal(c, 2))}c ≥ 0,10 M, dus x verwaarlozen: x = √(${sci(K, 2)} × ${getal(c, 2)}) = <b>${sci(x)} M</b>` }));
      stappen.push(phStap({ waarde: 14 + lg(x), ook: [14 + lg(xb)], dec: 2, eind: true, hint: 'pOH = −log[OH⁻], pH = 14,00 − pOH.',
        uitwerking: `pOH = ${ph2(-lg(x))}, pH = <b>${ph2(14 + lg(x))}</b>` }));
    } else {
      stappen.push(getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
        hint: `NH<sub>4</sub><sup>+</sup> + H<sub>2</sub>O ⇌ NH<sub>3</sub> + ${H3O}. BOE-schema met K<sub>z</sub>. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: K = x² / c, dus x = √(K · c).`,
        uitwerking: `${boe(['NH<sub>4</sub><sup>+</sup>', 'NH<sub>3</sub>', H3O], getal(c, 2))}c ≥ 0,10 M, dus x verwaarlozen: x = √(${sci(K, 2)} × ${getal(c, 2)}) = <b>${sci(x)} M</b>` }));
      stappen.push(phStap({ waarde: -lg(x), ook: [-lg(xb)], dec: 2, eind: true, hint: `pH = −log[${H3O}].`,
        uitwerking: `pH = −log(${sci(x)}) = <b>${ph2(-lg(x))}</b>` }));
    }
    return { soort: 'zwakph', intro, stappen };
  }

  function maakZwakC0() {
    if (Math.random() < 0.6) {
      const z = zwakZuur();
      const p = ph2(-lg(losBenaderd(z.Kz, kies([0.10, 0.15, 0.20, 0.25, 0.50])))).replace(',', '.') * 1;
      const x = Math.pow(10, -p), c0 = x * x / z.Kz;
      return {
        soort: 'zwakc0', intro: `Een oplossing van ${z.naam} heeft pH = ${ph2(p)}.${gegevenKz(z)} Bereken de beginconcentratie ${z.naam === 'een zwak zuur HA' ? 'HA' : z.naam}.`,
        stappen: [
          smaakStap('zwak', `Er zit alleen het zwakke zuur in: evenwicht met K<sub>z</sub>. Nu reken je terug van x = [${H3O}] naar de beginconcentratie.`),
          getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: x, sig: 2, hint: `[${H3O}] = 10<sup>−pH</sup>.`,
            uitwerking: `[${H3O}] = 10<sup>−${ph2(p)}</sup> = <b>${sci(x)} M</b> = x` }),
          getalStap({ vraag: 'Bereken de beginconcentratie c<sub>0</sub>.', eenheid: 'M', waarde: c0, ook: [x + c0], sig: 2, eind: true,
            hint: `In het BOE-schema is [${H3O}] = [${z.a}] = x. Verwaarloos x naast c<sub>0</sub>: K<sub>z</sub> = x² / c<sub>0</sub>, dus c<sub>0</sub> = x² / K<sub>z</sub>.`,
            uitwerking: `${kzTekst(z)}<br>x verwaarlozen naast c<sub>0</sub>: c<sub>0</sub> = x² / K<sub>z</sub> = (${sci(x)})² / ${sci(z.Kz, 2)} = <b>${sci(c0, 2)} M</b>`,
            fouten: [{ waarde: x, msg: `Dit is [${H3O}]. Een zwak zuur is maar voor een klein deel geïoniseerd, dus c<sub>0</sub> is veel groter: c<sub>0</sub> = x² / K<sub>z</sub>.` }] }),
        ],
      };
    }
    const b = AMMONIAK;
    const p = ph2(14 + lg(losBenaderd(b.Kb, kies([0.10, 0.15, 0.20, 0.25, 0.50])))).replace(',', '.') * 1;
    const poh = 14 - p, x = Math.pow(10, -poh), c0 = x * x / b.Kb;
    return {
      soort: 'zwakc0', intro: `Een ammoniakoplossing heeft pH = ${ph2(p)}. Bereken de beginconcentratie ammoniak.`,
      stappen: [
        smaakStap('zwak', 'Er zit alleen de zwakke base ammoniak in: evenwicht met K<sub>b</sub>. Je rekent terug van [OH⁻] naar de beginconcentratie.'),
        phStap({ naam: 'pOH', waarde: poh, hint: 'pOH = 14,00 − pH.', uitwerking: `pOH = <b>${ph2(poh)}</b>` }),
        getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: x, sig: 2, hint: `[${OH}] = 10<sup>−pOH</sup>.`, uitwerking: `[${OH}] = <b>${sci(x)} M</b> = x` }),
        getalStap({ vraag: 'Bereken de beginconcentratie ammoniak.', eenheid: 'M', waarde: c0, ook: [x + c0], sig: 2, eind: true,
          hint: 'Verwaarloos x naast c<sub>0</sub>: K<sub>b</sub> = x² / c<sub>0</sub>, dus c<sub>0</sub> = x² / K<sub>b</sub>. K<sub>b</sub>(NH<sub>3</sub>) staat in Binas tabel 49.',
          uitwerking: `K<sub>b</sub> = 1,8·10<sup>−5</sup>; c<sub>0</sub> = x² / K<sub>b</sub> = (${sci(x)})² / 1,8·10<sup>−5</sup> = <b>${sci(c0, 2)} M</b>`,
          fouten: [{ waarde: x, msg: `Dit is [${OH}]. Ammoniak reageert maar voor een klein deel: c<sub>0</sub> = x² / K<sub>b</sub>.` }] }),
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // Smaak 3: buffer / verhouding
  // ---------------------------------------------------------------------------

  function maakBufferPH() {
    const v = kies(['zuur', 'zuur', 'ammonia', 'verhouding']);
    if (v === 'ammonia') {
      let cB, cBH;
      do { cB = kies([0.010, 0.020, 0.030, 0.050, 0.10]); cBH = kies([0.010, 0.020, 0.030, 0.050, 0.10]); } while (cB === cBH);
      const oh = 1.8e-5 * cB / cBH, ph = 14 + lg(oh);
      return {
        soort: 'bufferph', intro: `Een oplossing bevat ${getal(cBH, 2)} M ammoniumionen en ${getal(cB, 2)} M ammoniak. Bereken de pH.`,
        stappen: [
          smaakStap('buffer', 'De zwakke base NH<sub>3</sub> én het geconjugeerde zuur NH<sub>4</sub><sup>+</sup> zitten er allebei in: een buffer. Gebruik K<sub>b</sub> met de verhouding.'),
          getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: oh, sig: 2,
            hint: `K<sub>b</sub> = [NH<sub>4</sub><sup>+</sup>][${OH}] / [NH<sub>3</sub>], dus [${OH}] = K<sub>b</sub> · [NH<sub>3</sub>] / [NH<sub>4</sub><sup>+</sup>].`,
            uitwerking: `[${OH}] = 1,8·10<sup>−5</sup> × ${getal(cB, 2)} / ${getal(cBH, 2)} = <b>${sci(oh, 2)} M</b>`,
            fouten: [{ waarde: 1.8e-5 * cBH / cB, msg: 'De verhouding is omgedraaid: [OH⁻] = K<sub>b</sub> · [NH<sub>3</sub>] / [NH<sub>4</sub><sup>+</sup>].' }] }),
          phStap({ waarde: ph, dec: 2, eind: true, hint: 'pOH = −log[OH⁻], pH = 14,00 − pOH.', uitwerking: `pOH = ${ph2(-lg(oh))}, pH = <b>${ph2(ph)}</b>` }),
        ],
      };
    }
    const z = zwakZuur();
    if (v === 'verhouding') {
      const r = kies([0.20, 0.25, 0.50, 2.0, 3.0, 4.0, 5.0]);
      const h = z.Kz / r;
      return {
        soort: 'bufferph', intro: `Een oplossing bevat ${z.naam} en ${z.zout}. De verhouding [${z.a}] / [${z.ha}] is ${getal(r, 2)}.${gegevenKz(z)} Bereken de pH.`,
        stappen: [
          smaakStap('buffer', 'Het zwakke zuur én zijn geconjugeerde base zitten er allebei in: [H₃O⁺] = K<sub>z</sub> · [HA] / [A⁻].'),
          getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: h, sig: 2,
            hint: `K<sub>z</sub> = [${H3O}][${z.a}] / [${z.ha}], dus [${H3O}] = K<sub>z</sub> · [${z.ha}] / [${z.a}]. Let op welke verhouding gegeven is.`,
            uitwerking: `${kzTekst(z)}<br>[${H3O}] = ${sci(z.Kz, 2)} / ${getal(r, 2)} = <b>${sci(h, 2)} M</b>`,
            fouten: [{ waarde: z.Kz * r, msg: `Gegeven is [${z.a}]/[${z.ha}]. In de formule staat [${z.ha}]/[${z.a}]: dat is 1 gedeeld door de gegeven verhouding.` }] }),
          phStap({ waarde: -lg(h), dec: 2, eind: true, hint: `pH = −log[${H3O}].`, uitwerking: `pH = <b>${ph2(-lg(h))}</b>`,
            fouten: [{ waarde: -lg(z.Kz * r), msg: 'De verhouding is omgedraaid.' }] }),
        ],
      };
    }
    let cHA, cA;
    do { cHA = kies([0.010, 0.020, 0.030, 0.050, 0.10, 0.20]); cA = kies([0.010, 0.020, 0.030, 0.050, 0.10, 0.20]); } while (cHA === cA);
    const h = z.Kz * cHA / cA;
    return {
      soort: 'bufferph', intro: `Een oplossing bevat ${getal(cHA, 2)} M ${z.naam === 'een zwak zuur HA' ? 'HA' : z.naam} en ${getal(cA, 2)} M ${z.zout}.${gegevenKz(z)} Bereken de pH.`,
      stappen: [
        smaakStap('buffer', `Het zwakke zuur én zijn geconjugeerde base (${z.a} uit ${z.zout}) zitten er allebei in: een buffer.`),
        getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: h, sig: 2,
          hint: `[${H3O}] = K<sub>z</sub> · [${z.ha}] / [${z.a}]. Een BOE-schema is hier niet nodig.`,
          uitwerking: `${kzTekst(z)}<br>[${H3O}] = ${sci(z.Kz, 2)} × ${getal(cHA, 2)} / ${getal(cA, 2)} = <b>${sci(h, 2)} M</b>`,
          fouten: [{ waarde: z.Kz * cA / cHA, msg: `De verhouding is omgedraaid: [${H3O}] = K<sub>z</sub> · [${z.ha}] / [${z.a}].` },
            { waarde: z.Kz, msg: 'Vergeet de verhouding [HA]/[A⁻] niet.' }] }),
        phStap({ waarde: -lg(h), dec: 2, eind: true, hint: `pH = −log[${H3O}].`, uitwerking: `pH = −log(${sci(h, 2)}) = <b>${ph2(-lg(h))}</b>`,
          fouten: [{ waarde: -lg(z.Kz * cA / cHA), msg: 'De verhouding is omgedraaid.' }] }),
      ],
    };
  }

  function maakVerhouding() {
    if (Math.random() < 0.7) {
      const z = zwakZuur();
      const p = Math.round((-lg(z.Kz) + (Math.random() * 3 - 1.5)) * 100) / 100;
      const h = Math.pow(10, -p), r = z.Kz / h, pA = 100 * r / (1 + r);
      return {
        soort: 'verhouding', intro: `${cap(z.naam)} komt voor in een oplossing met pH = ${ph2(p)}.${gegevenKz(z)} Bereken welk percentage van het zuur als ${z.a} (de geïoniseerde vorm) voorkomt.`,
        stappen: [
          smaakStap('buffer', `Het zuur ${z.ha} en de geconjugeerde base ${z.a} komen allebei voor. De pH ligt vast, dus de verhouding volgt uit K<sub>z</sub>.`),
          getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: h, sig: 2, hint: `[${H3O}] = 10<sup>−pH</sup>.`, uitwerking: `[${H3O}] = <b>${sci(h, 2)} M</b>` }),
          getalStap({ vraag: `Bereken de verhouding [${z.a}] / [${z.ha}].`, eenheid: '', waarde: r, sig: 2,
            hint: `K<sub>z</sub> = [${H3O}][${z.a}] / [${z.ha}], dus [${z.a}]/[${z.ha}] = K<sub>z</sub> / [${H3O}].`,
            uitwerking: `${kzTekst(z)}<br>[${z.a}]/[${z.ha}] = ${sci(z.Kz, 2)} / ${sci(h, 2)} = <b>${sci(r, 2)}</b>`,
            fouten: [{ waarde: 1 / r, msg: `Omgedraaid: dit is [${z.ha}]/[${z.a}].` }] }),
          getalStap({ vraag: `Welk percentage komt voor als ${z.a}?`, eenheid: '%', waarde: pA, sig: 2, eind: true,
            hint: `Percentage = [${z.a}] / ([${z.ha}] + [${z.a}]) × 100%. Neem [${z.ha}] = 1, dan is [${z.a}] de verhouding.`,
            uitwerking: `${sci(r, 2)} / (1 + ${sci(r, 2)}) × 100% = <b>${getal(pA, 2)}%</b>`,
            fouten: [{ waarde: r * 100, msg: 'Het percentage is niet de verhouding × 100: deel door het totaal, [HA] + [A⁻].' },
              { waarde: 100 - pA, msg: `Dit is het percentage ${z.ha}.` }] }),
        ],
      };
    }
    const Kb = kies([1.0e-5, 1.8e-5, 4.0e-5, 2.5e-6]);
    const binas = Kb === 1.8e-5;
    const naam = binas ? 'ammoniak' : 'een zwakke base B';
    const bS = binas ? 'NH<sub>3</sub>' : 'B', bhS = binas ? 'NH<sub>4</sub><sup>+</sup>' : 'BH<sup>+</sup>';
    const pOHm = -lg(Kb) + (Math.random() * 2.4 - 1.2), p = Math.round((14 - pOHm) * 100) / 100;
    const oh = Math.pow(10, p - 14), r = Kb / oh, pr = 100 * r / (1 + r);
    return {
      soort: 'verhouding', intro: `${cap(naam)} komt voor in een oplossing met pH = ${ph2(p)}.${binas ? '' : ` Gegeven: K<sub>b</sub> = ${sci(Kb, 2)}.`} Bereken welk percentage geprotoneerd is (als ${bhS}).`,
      stappen: [
        smaakStap('buffer', `De base ${bS} en het geconjugeerde zuur ${bhS} komen allebei voor; de verhouding volgt uit K<sub>b</sub>.`),
        phStap({ naam: 'pOH', waarde: 14 - p, hint: 'pOH = 14,00 − pH.', uitwerking: `pOH = <b>${ph2(14 - p)}</b>` }),
        getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: oh, sig: 2, hint: `[${OH}] = 10<sup>−pOH</sup>.`, uitwerking: `[${OH}] = <b>${sci(oh, 2)} M</b>` }),
        getalStap({ vraag: `Bereken de verhouding [${bhS}] / [${bS}].`, eenheid: '', waarde: r, sig: 2,
          hint: `K<sub>b</sub> = [${bhS}][${OH}] / [${bS}], dus [${bhS}]/[${bS}] = K<sub>b</sub> / [${OH}].`,
          uitwerking: `K<sub>b</sub> = ${sci(Kb, 2)}${binas ? ' (Binas tabel 49)' : ''}<br>[${bhS}]/[${bS}] = <b>${sci(r, 2)}</b>`,
          fouten: [{ waarde: 1 / r, msg: `Omgedraaid: dit is [${bS}]/[${bhS}].` }] }),
        getalStap({ vraag: 'Welk percentage is geprotoneerd?', eenheid: '%', waarde: pr, sig: 2, eind: true,
          hint: `Percentage = [${bhS}] / ([${bS}] + [${bhS}]) × 100%.`,
          uitwerking: `${sci(r, 2)} / (1 + ${sci(r, 2)}) × 100% = <b>${getal(pr, 2)}%</b>`,
          fouten: [{ waarde: r * 100, msg: 'Deel door het totaal, [B] + [BH⁺], niet alleen × 100.' }, { waarde: 100 - pr, msg: `Dit is het percentage ${bS}.` }] }),
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // Smaak 4: eerst een reactie
  // ---------------------------------------------------------------------------

  function maakMengen() {
    let V1, V2, p1, p2, nH, nOH;
    for (let i = 0; i < 200; i++) {
      V1 = kies([100, 150, 200, 250, 300, 400, 500]); V2 = kies([100, 150, 200, 250, 300, 400, 500]);
      p1 = rnd(1.8, 3.3); p2 = rnd(10.6, 12.3);
      nH = V1 * Math.pow(10, -p1); nOH = V2 * Math.pow(10, p2 - 14);
      const q = nH / nOH;
      if ((q > 1.4 || q < 0.7)) break;
    }
    const zuurOver = nH > nOH, over = Math.abs(nH - nOH), Vt = V1 + V2, c = over / Vt;
    const ph = zuurOver ? -lg(c) : 14 + lg(c);
    return {
      soort: 'mengen', intro: `Je voegt ${V1} mL ${kies(STERKE_ZUREN).naam} met pH = ${ph2(p1)} bij ${V2} mL ${kies(STERKE_BASEN.slice(0, 2)).naam} met pH = ${ph2(p2)}. Bereken de pH van het mengsel.`,
      stappen: [
        smaakStap('reactie', `Je voegt een zuur en een base bij elkaar: eerst de aflopende reactie ${H3O} + ${OH} → 2 H<sub>2</sub>O in mmol. Wat over blijft is een sterk zuur of sterke base.`),
        getalStap({ vraag: `Hoeveel mmol ${H3O} zit er in het zuur?`, eenheid: 'mmol', waarde: nH, sig: 2,
          hint: `[${H3O}] = 10<sup>−pH</sup>; n = V × [${H3O}]. mL × M = mmol.`,
          uitwerking: `[${H3O}] = 10<sup>−${ph2(p1)}</sup> = ${sci(Math.pow(10, -p1))} M; n = ${V1} × ${sci(Math.pow(10, -p1))} = <b>${sci(nH, 2)} mmol</b>` }),
        getalStap({ vraag: `Hoeveel mmol ${OH} zit er in de base?`, eenheid: 'mmol', waarde: nOH, sig: 2,
          hint: `Eerst de pOH = 14,00 − pH, dan [${OH}] = 10<sup>−pOH</sup>.`,
          uitwerking: `pOH = ${ph2(14 - p2)}; [${OH}] = ${sci(Math.pow(10, p2 - 14))} M; n = ${V2} × ${sci(Math.pow(10, p2 - 14))} = <b>${sci(nOH, 2)} mmol</b>`,
          fouten: [{ waarde: V2 * Math.pow(10, -p2), msg: `Dat is met [${H3O}] van de base. Je hebt [${OH}] nodig: gebruik de pOH.` }] }),
        keuzeStap('Wat blijft er over na de reactie?', [`${H3O} (zuur in overmaat)`, `${OH} (base in overmaat)`], zuurOver ? 0 : 1,
          zuurOver ? `${H3O} in overmaat` : `${OH} in overmaat`,
          'H₃O⁺ en OH⁻ reageren 1 : 1. Van welk deeltje is er meer?',
          `${sci(nH, 2)} mmol ${H3O} tegen ${sci(nOH, 2)} mmol ${OH}: <b>${zuurOver ? H3O : OH} in overmaat</b>.`,
          'Vergelijk de aantallen mmol: ze reageren 1 : 1, dus wat is er meer?'),
        getalStap({ vraag: `Bereken de concentratie ${zuurOver ? H3O : OH} na de reactie.`, eenheid: 'M', waarde: c, sig: 2,
          hint: 'Trek de aantallen mmol van elkaar af en deel door het totale volume (mmol / mL = M).',
          uitwerking: `${sci(Math.max(nH, nOH), 2)} − ${sci(Math.min(nH, nOH), 2)} = ${sci(over, 2)} mmol in ${Vt} mL → <b>${sci(c, 2)} M</b>`,
          fouten: [
            { waarde: over / (zuurOver ? V1 : V2), msg: `Deel door het totale volume: ${V1} + ${V2} = ${Vt} mL.` },
            { waarde: Math.max(nH, nOH) / Vt, msg: 'Trek eerst af wat er met elkaar gereageerd heeft.' },
          ] }),
        phStap({ waarde: ph, dec: 2, eind: true, hint: zuurOver ? `pH = −log[${H3O}].` : 'Via de pOH: pH = 14,00 − pOH.',
          uitwerking: zuurOver ? `pH = −log(${sci(c, 2)}) = <b>${ph2(ph)}</b>` : `pOH = ${ph2(-lg(c))}, pH = <b>${ph2(ph)}</b>` }),
      ],
    };
  }

  function maakDeelneutralisatie() {
    const v = kies(['acetaat', 'ammoniak', 'azijnzuur']);
    let intro, nZwak, nSterk, zuurNa, baseNa, h, ph, zuurS, baseS, sterkS, zwakS, rekenBase = false, waarom;
    for (let i = 0; i < 200; i++) {
      if (v === 'acetaat') {
        const nMol = kies([0.010, 0.015, 0.020, 0.025]), Vw = kies([100, 200, 250]);
        const Vh = kies([10.0, 15.0, 20.0, 25.0, 50.0]), ch = kies([0.10, 0.20, 0.25, 0.50]);
        nZwak = nMol * 1000; nSterk = Vh * ch;
        intro = `Je lost ${getal(nMol, 2)} mol natriumacetaat op in ${Vw} mL water en voegt daar ${getal(Vh, 3)} mL ${getal(ch, 2)} M zoutzuur aan toe. Bereken de pH na mengen.`;
        zwakS = AZIJN.a; sterkS = H3O; zuurS = AZIJN.ha; baseS = AZIJN.a;
        waarom = `Je voegt een sterk zuur bij de zwakke base ${AZIJN.a}: eerst de aflopende reactie ${AZIJN.a} + ${H3O} → ${AZIJN.ha} + H<sub>2</sub>O. Daarna heb je een buffer.`;
      } else if (v === 'ammoniak') {
        const Va = kies([50, 100, 150, 200]), ca = kies([0.10, 0.20, 0.050]);
        const Vh = kies([10.0, 20.0, 25.0, 50.0, 75.0]), ch = kies([0.10, 0.20, 0.050]);
        nZwak = Va * ca; nSterk = Vh * ch;
        intro = `Aan ${Va} mL ${getal(ca, 2)} M ammoniak wordt ${getal(Vh, 3)} mL ${getal(ch, 2)} M zoutzuur toegevoegd. Bereken de pH van de ontstane oplossing.`;
        zwakS = 'NH<sub>3</sub>'; sterkS = H3O; zuurS = 'NH<sub>4</sub><sup>+</sup>'; baseS = 'NH<sub>3</sub>'; rekenBase = true;
        waarom = `Je voegt een sterk zuur bij de zwakke base ammoniak: eerst de aflopende reactie NH<sub>3</sub> + ${H3O} → NH<sub>4</sub><sup>+</sup> + H<sub>2</sub>O. Daarna heb je een buffer.`;
      } else {
        const Va = kies([100, 200, 250, 500]), ca = kies([0.040, 0.050, 0.10, 0.20]);
        const M = molMassa('NaOH');
        nZwak = Va * ca;
        const frac = kies([0.20, 0.25, 0.30, 0.40, 0.60, 0.75]);
        const m = Number((nZwak * frac * M / 1000).toPrecision(2));
        nSterk = m / M * 1000;
        intro = `Aan ${Va} mL ${getal(ca, 2)} M azijnzuur wordt ${getal(m, 2)} g vast natriumhydroxide toegevoegd. Het volume verandert niet. Bereken de pH.`;
        zwakS = AZIJN.ha; sterkS = OH; zuurS = AZIJN.ha; baseS = AZIJN.a;
        waarom = `Je voegt een sterke base bij het zwakke zuur azijnzuur: eerst de aflopende reactie ${AZIJN.ha} + ${OH} → ${AZIJN.a} + H<sub>2</sub>O. Daarna heb je een buffer.`;
      }
      const q = nSterk / nZwak;
      if (q > 0.12 && q < 0.88) break;
    }
    if (v === 'azijnzuur') { zuurNa = nZwak - nSterk; baseNa = nSterk; } else { zuurNa = nSterk; baseNa = nZwak - nSterk; }
    if (rekenBase) { const oh = 1.8e-5 * baseNa / zuurNa; ph = 14 + lg(oh); h = oh; } else { h = 1.8e-5 * zuurNa / baseNa; ph = -lg(h); }
    const molStap = (vraag, n, hint, uit, fouten) => getalStap({ vraag, eenheid: 'mmol', waarde: n, sig: 2, hint, uitwerking: uit, fouten });
    const stappen = [
      smaakStap('reactie', waarom),
      molStap(`Hoeveel mmol ${zwakS} is er aan het begin?`, nZwak, v === 'acetaat' ? '1 mol = 1000 mmol.' : 'mL × M = mmol.', `<b>${sci(nZwak, 3)} mmol ${zwakS}</b>`),
      molStap(`Hoeveel mmol ${sterkS} voeg je toe?`, nSterk, v === 'azijnzuur' ? 'n = m / M (M(NaOH) = 40,00 g/mol), en reken om naar mmol.' : 'mL × M = mmol.', `<b>${sci(nSterk, 3)} mmol ${sterkS}</b>`),
      molStap(`Hoeveel mmol ${zuurS} is er na de reactie?`, zuurNa, 'De reactie verloopt 1 : 1 en is aflopend: het sterke deeltje is helemaal op.',
        v === 'azijnzuur' ? `${sci(nZwak, 3)} − ${sci(nSterk, 3)} = <b>${sci(zuurNa, 3)} mmol</b>` : `Er ontstaat evenveel ${zuurS} als er ${H3O} was: <b>${sci(zuurNa, 3)} mmol</b>`),
      molStap(`Hoeveel mmol ${baseS} is er na de reactie?`, baseNa, 'Wat er overblijft van het zwakke deeltje, of wat er ontstaat.',
        v === 'azijnzuur' ? `Er ontstaat evenveel ${baseS} als er ${OH} was: <b>${sci(baseNa, 3)} mmol</b>` : `${sci(nZwak, 3)} − ${sci(nSterk, 3)} = <b>${sci(baseNa, 3)} mmol</b>`,
        [{ waarde: nZwak, msg: 'Een deel heeft gereageerd met het sterke deeltje: trek dat eerst af.' }]),
      phStap({ waarde: ph, dec: 2, eind: true,
        hint: rekenBase
          ? 'Nu een buffer: [OH⁻] = K<sub>b</sub> · [NH<sub>3</sub>]/[NH<sub>4</sub><sup>+</sup>]. Het volume valt weg, dus je mag de mmol gebruiken.'
          : 'Nu een buffer: [H₃O⁺] = K<sub>z</sub> · [HA]/[A⁻]. Het volume valt weg, dus je mag de mmol gebruiken.',
        uitwerking: rekenBase
          ? `[${OH}] = 1,8·10<sup>−5</sup> × ${sci(baseNa, 3)} / ${sci(zuurNa, 3)} = ${sci(h)}; pOH = ${ph2(-lg(h))}; pH = <b>${ph2(ph)}</b>`
          : `[${H3O}] = 1,8·10<sup>−5</sup> × ${sci(zuurNa, 3)} / ${sci(baseNa, 3)} = ${sci(h)}; pH = <b>${ph2(ph)}</b>`,
        fouten: [{ waarde: rekenBase ? 14 + lg(1.8e-5 * zuurNa / baseNa) : -lg(1.8e-5 * baseNa / zuurNa), msg: 'De verhouding is omgedraaid.' }] }),
    ];
    return { soort: 'deelneutr', intro, stappen };
  }

  function maakEquivalentie() {
    const v = kies(['acetaat', 'ammoniak', 'azijnzuur']);
    // Getallen zo dat de concentratie bij het equivalentiepunt minstens 0,10 M is (x mag dan verwaarloosd worden).
    const Vm = kies([10.00, 20.00, 25.00]), ct = kies([0.200, 0.250, 0.500]);
    const Ve = Math.round(rnd(Vm, Math.min(2 * Vm, 45)) * 100) / 100;
    const n = Ve * ct, Vt = Vm + Ve, c = n / Vt;
    const zwakZuurOver = v !== 'azijnzuur';
    const K = v === 'acetaat' ? 1.8e-5 : v === 'ammoniak' ? KW / 1.8e-5 : KW / 1.8e-5;
    const x = losBenaderd(K, c), xb = losExact(K, c);
    const ph = zwakZuurOver ? -lg(x) : 14 + lg(x);
    const info = {
      acetaat: { stof: 'natriumacetaat', titrant: 'zoutzuur', ontstaat: AZIJN.ha, r: `${AZIJN.a} + ${H3O} → ${AZIJN.ha} + H<sub>2</sub>O` },
      ammoniak: { stof: 'ammoniak', titrant: 'zoutzuur', ontstaat: 'NH<sub>4</sub><sup>+</sup>', r: `NH<sub>3</sub> + ${H3O} → NH<sub>4</sub><sup>+</sup> + H<sub>2</sub>O` },
      azijnzuur: { stof: 'azijnzuur', titrant: 'natronloog', ontstaat: AZIJN.a, r: `${AZIJN.ha} + ${OH} → ${AZIJN.a} + H<sub>2</sub>O` },
    }[v];
    const stappen = [
      smaakStap('reactie', `Bij een titratie reageert ${info.stof} aflopend: ${info.r}. Bij het equivalentiepunt is alles omgezet en blijft alleen ${info.ontstaat} over: daarna een zwak-opgave.`),
      getalStap({ vraag: `Hoeveel mmol ${info.ontstaat} is er bij het equivalentiepunt ontstaan?`, eenheid: 'mmol', waarde: n, sig: 3,
        hint: `mL × M = mmol ${info.titrant}. De reactie verloopt 1 : 1.`, uitwerking: `${getal(Ve, 4)} × ${getal(ct, 3)} = <b>${getal(n, 3)} mmol ${info.ontstaat}</b>` }),
      getalStap({ vraag: `Bereken de concentratie ${info.ontstaat} bij het equivalentiepunt.`, eenheid: 'M', waarde: c, sig: 3,
        hint: 'Deel door het totale volume: monster + toegevoegde titrant.',
        uitwerking: `${getal(n, 3)} mmol / (${getal(Vm, 4)} + ${getal(Ve, 4)}) mL = <b>${sci(c, 3)} M</b>`,
        fouten: [{ waarde: n / Vm, msg: `Na de titratie is het volume groter: ${getal(Vm, 4)} + ${getal(Ve, 4)} mL.` }] }),
    ];
    if (v !== 'acetaat') {
      stappen.push(getalStap({ vraag: v === 'ammoniak' ? 'Bereken K<sub>z</sub> van NH<sub>4</sub><sup>+</sup>.' : `Bereken K<sub>b</sub> van ${AZIJN.a}.`, eenheid: '', waarde: K, sig: 2,
        hint: 'K<sub>z</sub> · K<sub>b</sub> = K<sub>w</sub> (of zoek op in Binas tabel 49).', uitwerking: `1,0·10<sup>−14</sup> / 1,8·10<sup>−5</sup> = <b>${sci(K, 2)}</b>`,
        fouten: [{ waarde: 1.8e-5, msg: 'Dat is K van het geconjugeerde deeltje. Gebruik K<sub>z</sub> · K<sub>b</sub> = K<sub>w</sub>.' }] }));
    }
    stappen.push(getalStap({ vraag: `Bereken [${zwakZuurOver ? H3O : OH}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
      hint: `BOE-schema met ${zwakZuurOver ? 'K<sub>z</sub>' : 'K<sub>b</sub>'}. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: K = x² / c, dus x = √(K · c).`,
      uitwerking: `${boe([info.ontstaat, zwakZuurOver ? (v === 'acetaat' ? AZIJN.a : 'NH<sub>3</sub>') : AZIJN.ha, zwakZuurOver ? H3O : OH], sci(c, 3))}K = ${sci(K, 2)}; c ≥ 0,10 M, dus x verwaarlozen: x = √(K · c) = <b>${sci(x)} M</b>` }));
    stappen.push(phStap({ waarde: ph, ook: [zwakZuurOver ? -lg(xb) : 14 + lg(xb)], dec: 2, eind: true,
      hint: zwakZuurOver ? `pH = −log[${H3O}].` : 'pOH = −log[OH⁻], pH = 14,00 − pOH.', uitwerking: `pH = <b>${ph2(ph)}</b>` }));
    return {
      soort: 'eqpunt',
      intro: `${getal(Vm, 4)} mL van een oplossing met alleen ${info.stof} wordt getitreerd met ${getal(ct, 3)} M ${info.titrant}. Het equivalentiepunt ligt bij ${getal(Ve, 4)} mL. Bereken de pH bij het equivalentiepunt.`,
      stappen,
    };
  }

  function maakTitratie() {
    const v = kies(['azijnzuur', 'azijnzuur', 'ammoniak', 'sterk']);
    const verdund = v !== 'sterk' && Math.random() < 0.5;
    const ct = kies([0.100, 0.0500, 0.200]);
    const Vt = Math.round(rnd(6, 24) * 100) / 100;
    const Vp = kies([10.00, 20.00, 25.00]);
    const info = {
      azijnzuur: { stof: 'azijnzuur', titrant: 'natronloog', f: 'CH3COOH', M: 60.05, t: OH, s: AZIJN.ha },
      ammoniak: { stof: 'ammoniak', titrant: 'zoutzuur', f: 'NH3', M: 17.03, t: H3O, s: 'NH<sub>3</sub>' },
      sterk: { stof: 'salpeterzuur', titrant: 'natronloog', f: 'HNO3', t: OH, s: H3O },
    }[v];
    const nT = Vt * ct, cPortie = nT / Vp;
    let intro, Va, Vk, factor;
    if (verdund) {
      Va = kies([10.00, 20.00, 25.00]); Vk = kies([100.0, 250.0]); factor = Vk / Va;
      intro = `Je pipetteert ${getal(Va, 4)} mL ${info.stof === 'azijnzuur' ? 'azijnzuuroplossing' : 'ammoniakoplossing'} in een maatkolf van ${getal(Vk, 4)} mL en vult aan met water. Hieruit pipetteer je ${getal(Vp, 4)} mL en titreert met ${getal(ct, 3)} M ${info.titrant}. Bij het equivalentiepunt is ${getal(Vt, 4)} mL toegevoegd. Bereken de concentratie ${info.stof} in de oorspronkelijke oplossing in g/L.`;
    } else if (v === 'sterk') {
      intro = `Een monster van ${getal(Vp, 4)} mL verdund salpeterzuur wordt getitreerd met ${getal(ct, 3)} M natronloog. Bij het equivalentiepunt is ${getal(Vt, 4)} mL toegevoegd. Bereken de pH van het monster.`;
    } else {
      intro = `${getal(Vp, 4)} mL van een oplossing met alleen ${info.stof} wordt getitreerd met ${getal(ct, 3)} M ${info.titrant}. Bij het equivalentiepunt is ${getal(Vt, 4)} mL toegevoegd. Bereken de concentratie ${info.stof} in g/L.`;
    }
    const stappen = [
      smaakStap('reactie', `Bij een titratie reageren het zuur en de base aflopend in een vaste verhouding (hier 1 : 1). Je rekent in mmol vanuit de buret.`),
      getalStap({ vraag: `Hoeveel mmol ${info.t} is er toegevoegd?`, eenheid: 'mmol', waarde: nT, sig: 3, hint: 'mL × M = mmol.',
        uitwerking: `${getal(Vt, 4)} × ${getal(ct, 3)} = <b>${getal(nT, 3)} mmol</b>` }),
      getalStap({ vraag: `Bereken de concentratie ${info.s} in de getitreerde ${getal(Vp, 4)} mL.`, eenheid: 'M', waarde: cPortie, sig: 3,
        hint: `De reactie verloopt 1 : 1, dus n(${info.s}) = n(${info.t}). Deel door het volume van de portie (mmol / mL = M).`,
        uitwerking: `${getal(nT, 3)} mmol / ${getal(Vp, 4)} mL = <b>${getal(cPortie, 3)} M</b>`,
        fouten: [{ waarde: nT / (Vp + Vt), msg: 'Gebruik het volume van de portie die je titreert, niet het volume na de titratie.' }] }),
    ];
    if (v === 'sterk') {
      stappen.push(phStap({ waarde: -lg(cPortie), dec: 3, eind: true, hint: `Salpeterzuur is sterk: [${H3O}] = c. pH = −log[${H3O}].`,
        uitwerking: `[${H3O}] = ${getal(cPortie, 3)} M; pH = <b>${(Math.round(-lg(cPortie) * 1000) / 1000).toFixed(3).replace('.', ',')}</b>` }));
      return { soort: 'titratie', intro, stappen };
    }
    let cOrig = cPortie;
    if (verdund) {
      cOrig = cPortie * factor;
      stappen.push(getalStap({ vraag: 'Hoeveel keer is de oorspronkelijke oplossing verdund?', eenheid: '×', waarde: factor, sig: 3,
        hint: 'Verdunningsfactor = volume maatkolf / gepipetteerd volume.', uitwerking: `${getal(Vk, 4)} / ${getal(Va, 4)} = <b>${getal(factor, 3)}</b>`,
        fouten: [{ waarde: 1 / factor, msg: 'Omgedraaid: groot volume gedeeld door klein volume.' }] }));
      stappen.push(getalStap({ vraag: `Bereken de concentratie ${info.stof} in de oorspronkelijke oplossing.`, eenheid: 'M', waarde: cOrig, sig: 3,
        hint: 'De oorspronkelijke oplossing is geconcentreerder: vermenigvuldig met de verdunningsfactor.',
        uitwerking: `${getal(cPortie, 3)} × ${getal(factor, 3)} = <b>${getal(cOrig, 3)} M</b>`,
        fouten: [{ waarde: cPortie / factor, msg: 'De oorspronkelijke oplossing is juist geconcentreerder dan de verdunde: vermenigvuldigen.' }] }));
    }
    stappen.push(getalStap({ vraag: `Bereken de concentratie ${info.stof} in g/L.`, eenheid: 'g/L', waarde: cOrig * info.M, sig: 3, eind: true,
      hint: `mol/L × g/mol = g/L. M(${fHTML(info.f)}) = ${String(info.M).replace('.', ',')} g/mol.`,
      uitwerking: `${getal(cOrig, 3)} × ${String(info.M).replace('.', ',')} = <b>${getal(cOrig * info.M, 3)} g/L</b>`,
      fouten: verdund ? [{ waarde: cPortie * info.M, msg: 'Vergeet de verdunning niet: de oorspronkelijke oplossing is geconcentreerder.' }] : [] }));
    return { soort: 'titratie', intro, stappen };
  }

  // ---------------------------------------------------------------------------
  // Registratie
  // ---------------------------------------------------------------------------

  const SOORTEN = {}, MAKERS = {};
  const lijst = [
    ['sterkph', maakSterkPH, 'pH van een sterk zuur of sterke base', 'pH berekenen', 'Sterk'],
    ['phnaarc', maakPhNaarC, 'Van pH naar concentratie', 'Van pH naar c', 'Sterk'],
    ['verdunnen', maakVerdunnen, 'Verdunnen', 'Verdunnen', 'Sterk'],
    ['zwakph', maakZwakPH, 'pH van een zwak zuur of zwakke base', 'pH berekenen', 'Zwak'],
    ['zwakc0', maakZwakC0, 'Beginconcentratie uit de pH', 'Van pH naar c₀', 'Zwak'],
    ['bufferph', maakBufferPH, 'pH van een buffer', 'pH berekenen', 'Buffer'],
    ['verhouding', maakVerhouding, 'Verhouding en percentage', 'Verhouding / %', 'Buffer'],
    ['mengen', maakMengen, 'Sterk zuur en sterke base mengen', 'Mengen sterk + sterk', 'Reactie eerst'],
    ['deelneutr', maakDeelneutralisatie, 'Gedeeltelijk neutraliseren (wordt buffer)', 'Wordt een buffer', 'Reactie eerst'],
    ['eqpunt', maakEquivalentie, 'pH bij het equivalentiepunt', 'Equivalentiepunt', 'Reactie eerst'],
    ['titratie', maakTitratie, 'Titratie: concentratie bepalen', 'Titratie', 'Reactie eerst'],
  ];
  for (const [k, maker, titel, kort, groep] of lijst) {
    MAKERS[k] = maker;
    SOORTEN[k] = { titel, kort, groep };
  }

  window.Oefenset = {
    SOORTEN, MAKERS, laterToegevoegd: [],
    maak(soort) { return MAKERS[soort](); },
    voorbeeld: Z.voorbeeld, leesGetal, getal,
  };
})();
