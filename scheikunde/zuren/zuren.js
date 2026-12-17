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

  // Formules in LaTeX; app.js laat KaTeX alles tussen \( en \) opmaken.
  const tex = s => '\\(' + s + '\\)';
  const tx = h => String(h).replace(/·10<sup>([^<]*)<\/sup>/g, ' \\cdot 10^{$1}').replace(/−/g, '-').replace(/,/g, '{,}');
  const T = (x, sig) => tx(sci(x, sig));             // getal in LaTeX, met macht van 10 als het klein is
  const TG = (x, sig) => tx(getal(x, sig));
  const TL = (x, sig) => TG(x, sig) + '\\ \\mathrm{L}';
  const TP = x => tx(ph2(x));
  const chemT = h => '\\mathrm{' + h.replace(/<sub>(.*?)<\/sub>/g, '_{$1}').replace(/<sup>(.*?)<\/sup>/g, '^{$1}').replace(/−/g, '-') + '}';
  const HT = '[\\mathrm{H_3O^+}]', OHT = '[\\mathrm{OH^-}]';
  const F = {
    pH: tex('\\mathrm{pH} = -\\log' + HT), pOH: tex('\\mathrm{pOH} = -\\log' + OHT),
    pH14: tex('\\mathrm{pH} = 14{,}00 - \\mathrm{pOH}'), pOH14: tex('\\mathrm{pOH} = 14{,}00 - \\mathrm{pH}'),
    h10: tex(HT + ' = 10^{-\\mathrm{pH}}'), oh10: tex(OHT + ' = 10^{-\\mathrm{pOH}}'),
    cnV: tex('c = \\dfrac{n}{V}'), ncV: tex('n = c \\cdot V'), nmM: tex('n = \\dfrac{m}{M}'), mnM: tex('m = n \\cdot M'),
    benader: tex('K = \\dfrac{x^2}{c - x} \\approx \\dfrac{x^2}{c}'), wortel: tex('x = \\sqrt{K \\cdot c}'),
    KzKb: tex('K_\\mathrm{z} \\cdot K_\\mathrm{b} = K_\\mathrm{w}'),
  };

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
  const AZIJN = { naam: 'azijnzuur', ha: 'CH<sub>3</sub>COOH', a: 'CH<sub>3</sub>COO<sup>−</sup>', Kz: 1.7e-5, Kb: 5.8e-10, binas: true, zout: 'natriumacetaat', M: 60.05 };
  function zwakZuur() {
    return kies([
      AZIJN,
      AZIJN,
      { naam: 'methaanzuur', ha: 'HCOOH', a: 'HCOO<sup>−</sup>', Kz: 1.8e-4, Kb: 5.6e-11, binas: true, zout: 'natriummethanoaat' },
      { naam: 'waterstofcyanide', ha: 'HCN', a: 'CN<sup>−</sup>', Kz: 6.1e-10, Kb: 1.6e-5, binas: true, zout: 'kaliumcyanide' },
      { naam: 'waterstoffluoride', ha: 'HF', a: 'F<sup>−</sup>', Kz: 6.3e-4, Kb: 1.6e-11, binas: true, zout: 'natriumfluoride' },
      { naam: 'onderchlorigzuur', ha: 'HClO', a: 'ClO<sup>−</sup>', Kz: 4.0e-8, Kb: 2.5e-7, binas: true, zout: 'natriumhypochloriet' },
      kies([
        { naam: 'melkzuur', ha: 'CH<sub>3</sub>CHOHCOOH', a: 'CH<sub>3</sub>CHOHCOO<sup>−</sup>', Kz: 1.4e-4, Kb: 7.2e-11, binas: true, zout: 'natriumlactaat' },
        { naam: 'benzeencarbonzuur', ha: 'C<sub>6</sub>H<sub>5</sub>COOH', a: 'C<sub>6</sub>H<sub>5</sub>COO<sup>−</sup>', Kz: 6.3e-5, Kb: 1.6e-10, binas: true, zout: 'natriumbenzoaat' },
        { naam: 'propaanzuur', ha: 'CH<sub>3</sub>CH<sub>2</sub>COOH', a: 'CH<sub>3</sub>CH<sub>2</sub>COO<sup>−</sup>', Kz: 1.4e-5, Kb: 7.4e-10, binas: true, zout: 'natriumpropanoaat' },
        { naam: 'salpeterigzuur', ha: 'HNO<sub>2</sub>', a: 'NO<sub>2</sub><sup>−</sup>', Kz: 5.6e-4, Kb: 1.8e-11, binas: true, zout: 'natriumnitriet' },
      ]),
      // Af en toe een zuur dat niet in Binas staat (K_z gegeven).
      { naam: 'een zwak zuur HA', ha: 'HA', a: 'A<sup>−</sup>', Kz: kies([1.0e-5, 2.5e-6, 6.3e-5, 1.3e-4, 4.0e-6, 1.0e-6]), binas: false, zout: 'het zout NaA' },
    ]);
  }
  // Zouten met een zwakke base (het positieve ion doet niets). K_z en K_b uit Binas 7e editie, tabel 49.
  const ZOUT_BASEN = [
    { zout: 'natriumacetaat', ion: 'acetaation', b: AZIJN.a, bh: AZIJN.ha, zuur: 'azijnzuur', Kz: 1.7e-5, Kb: 5.8e-10, rest: 'Na<sup>+</sup>' },
    { zout: 'kaliumcyanide', ion: 'cyanide-ion', b: 'CN<sup>−</sup>', bh: 'HCN', zuur: 'waterstofcyanide', Kz: 6.1e-10, Kb: 1.6e-5, rest: 'K<sup>+</sup>' },
    { zout: 'natriumfluoride', ion: 'fluoride-ion', b: 'F<sup>−</sup>', bh: 'HF', zuur: 'waterstoffluoride', Kz: 6.3e-4, Kb: 1.6e-11, rest: 'Na<sup>+</sup>' },
    { zout: 'natriumcarbonaat', ion: 'carbonaation', b: 'CO<sub>3</sub><sup>2−</sup>', bh: 'HCO<sub>3</sub><sup>−</sup>', zuur: 'het waterstofcarbonaation', Kz: 4.7e-11, Kb: 2.1e-4, rest: 'Na<sup>+</sup>' },
    { zout: 'natriumhypochloriet', ion: 'hypochlorietion', b: 'ClO<sup>−</sup>', bh: 'HClO', zuur: 'onderchlorigzuur', Kz: 4.0e-8, Kb: 2.5e-7, rest: 'Na<sup>+</sup>' },
  ];
  const AMMONIAK = { naam: 'ammoniak', b: 'NH<sub>3</sub>', bh: 'NH<sub>4</sub><sup>+</sup>', Kb: 1.8e-5, Kz: 5.6e-10, binas: true, zout: 'ammoniumchloride', M: 17.03 };

  // Vaardig worden met Binas tabel 49: K_z of K_b eerst zelf opzoeken.
  const BINAS49 = 'In Binas tabel 49 staan de zuren met hun K<sub>z</sub>, en ernaast de geconjugeerde basen met hun K<sub>b</sub>.';
  function opzoekStap(naam, formule, soortK, waarde, andere) {
    const K = soortK === 'z' ? 'K<sub>z</sub>' : 'K<sub>b</sub>';
    return getalStap({ vraag: `Zoek ${K} van ${naam} (${formule}) op in Binas tabel 49.`, eenheid: '', waarde, ook: [KW / andere], sig: 2,
      hint: `${BINAS49} Zoek ${formule} op in de kolom met ${soortK === 'z' ? 'zuren' : 'basen'}.`,
      uitwerking: `Binas tabel 49: ${K}(${formule}) = <b>${sci(waarde, 2)}</b>`,
      fouten: [{ waarde: andere, msg: `Dat is ${soortK === 'z' ? 'K<sub>b</sub> van de geconjugeerde base' : 'K<sub>z</sub> van het geconjugeerde zuur'}. Je hebt ${K} van ${formule} nodig.` }] });
  }
  const kzOpzoeken = z => z.binas ? [opzoekStap(z.naam, z.ha, 'z', z.Kz, z.Kb)] : [];
  // Evenwichtsvoorwaarde als eerste regel van elke zwak-uitwerking.
  const evwZ = (zuur, base) => tex(`K_\\mathrm{z} = \\dfrac{${HT} \\cdot [${chemT(base)}]}{[${chemT(zuur)}]}`);
  const evwB = (base, zuur) => tex(`K_\\mathrm{b} = \\dfrac{[${chemT(zuur)}] \\cdot ${OHT}}{[${chemT(base)}]}`);
  // Invullen met het BOE-schema en x verwaarlozen naast c0.
  const invullen = (K, c) => tex(`${K} = \\dfrac{x \\cdot x}{${TG(c, 2)} - x} \\approx \\dfrac{x^2}{${TG(c, 2)}}`);
  const kzTekst = z => z.binas ? `K<sub>z</sub>(${z.naam}) = ${sci(z.Kz, 2)} (Binas tabel 49)` : `K<sub>z</sub> = ${sci(z.Kz, 2)} (gegeven)`;
  const gegevenKz = z => z.binas ? '' : ` Gegeven: K<sub>z</sub> = ${sci(z.Kz, 2)}.`;

  // ---------------------------------------------------------------------------
  // Stappen
  // ---------------------------------------------------------------------------

  const SMAKEN = [
    { id: 'sterk', naam: 'Sterk zuur of sterke base (ook verdunnen of neutraliseren)' },
    { id: 'zwakph', naam: 'Zwak 1: pH berekenen van een zwak zuur of zwakke base' },
    { id: 'zwakc0', naam: 'Zwak 2: beginhoeveelheid zwak zuur of zwakke base bij gegeven pH' },
    { id: 'zwakverh', naam: 'Zwak 3: verhouding zuur / geconjugeerde base (of % geïoniseerd) bij gegeven pH' },
    { id: 'titratie', naam: 'Titratie' },
  ];
  const SMAAK_FOUT = {
    sterk: 'Is het zuur of de base hier echt sterk? Zwakke zuren en basen hebben een K<sub>z</sub> of K<sub>b</sub> (Binas tabel 49).',
    zwakph: 'Bij deze smaak ken je de concentratie van het zwakke zuur of de zwakke base en wordt de pH gevraagd. Wat is hier gegeven en wat wordt gevraagd?',
    zwakc0: 'Bij deze smaak is de pH gegeven en wordt gevraagd hoeveel zwak zuur of zwakke base er is opgelost. Wat wordt hier gevraagd?',
    zwakverh: 'Bij deze smaak is de pH gegeven en wordt gevraagd naar de verhouding tussen zuur en geconjugeerde base, of het percentage geïoniseerd. Wordt dat hier gevraagd?',
    titratie: 'Is hier getitreerd (buret, equivalentiepunt)? Zo niet, dan is het geen titratie-opgave.',
  };
  // lijst: de smaken waaruit de leerling kiest (alleen de smaken die aan staan).
  function smaakStap(id, waarom, lijst = SMAKEN) {
    const idx = lijst.findIndex(s => s.id === id);
    return {
      invoer: 'keuze', vraag: 'Welk type opgave is dit?', keuzes: lijst.map(s => s.naam), altijd: true,
      smaakId: id, waarom, kort: lijst[idx].naam,
      hint: 'Is er getitreerd? Is het zuur of de base sterk of zwak (Binas tabel 49)? Bij zwak: wat is gegeven en wat wordt gevraagd: de pH, de beginhoeveelheid of de verhouding?',
      uitwerking: `<b>${lijst[idx].naam}.</b> ${waarom}`,
      controleer(i) {
        if (i === idx) return { ok: true, noot: waarom };
        return { ok: false, msg: SMAAK_FOUT[lijst[i].id] };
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
  // Sterk zuur of sterke base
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
          phStap({ waarde: ph, dec: 2, eind: true, hint: F.pH,
            uitwerking: `${tex(`\\mathrm{pH} = -\\log(${TG(c, 2)})`)} = <b>${ph2(ph)}</b>` }),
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
        hint: `${F.nmM}, daarna ${F.cnV} (V in liter).`,
        uitwerking: `M(${fHTML(b.f)}) = ${M.toFixed(2).replace('.', ',')} g/mol<br>${tex(`n = \\dfrac{m}{M} = \\dfrac{${TG(massa, 2)}}{${tx(M.toFixed(2).replace('.', ','))}} = ${T(massa / M)}\\ \\mathrm{mol}`)}<br>${tex(`c = \\dfrac{n}{V} = \\dfrac{${T(massa / M)}}{${TL(V / 1000, 3)}}`)} = <b>${sci(c, 2)} M</b>`,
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
    stappen.push(phStap({ naam: 'pOH', waarde: poh, hint: F.pOH, uitwerking: `${tex(`\\mathrm{pOH} = -\\log(${T(oh, 2)})`)} = <b>${ph2(poh)}</b>` }));
    stappen.push(phStap({ waarde: ph, dec: 2, eind: true, hint: `${F.pH14} (bij 25 °C).`, uitwerking: `${tex(`\\mathrm{pH} = 14{,}00 - ${TP(poh)}`)} = <b>${ph2(ph)}</b>` }));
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
            hint: `${F.h10}. Een sterk zuur is volledig geïoniseerd.`,
            uitwerking: `${tex(`${HT} = 10^{-${TP(p)}}`)} = <b>${sci(h, 2)} M</b> = c(${fHTML(z.f)})`,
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
        phStap({ naam: 'pOH', waarde: poh, hint: F.pOH14, uitwerking: `${tex(`\\mathrm{pOH} = 14{,}00 - ${TP(p)}`)} = <b>${ph2(poh)}</b>` }),
        getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: oh, sig: 2, hint: `${F.oh10}.`,
          uitwerking: `${tex(`${OHT} = 10^{-${TP(poh)}}`)} = <b>${sci(oh, 2)} M</b>`,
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
  // Zwak 1 en 2: pH berekenen, beginhoeveelheid bij gegeven pH
  // ---------------------------------------------------------------------------

  function maakZwakPH() {
    const v = kies(['zuur', 'zuur', 'base', 'zout', 'zout', 'ammonium']);
    if (v === 'zuur') {
      const z = zwakZuur();
      const c = kies([0.10, 0.15, 0.20, 0.25, 0.50]);
      const x = losBenaderd(z.Kz, c), xb = losExact(z.Kz, c);
      return {
        soort: 'zwakph', intro: `Bereken de pH van een ${getal(c, 2)} M oplossing van ${z.naam}.${gegevenKz(z)}`,
        stappen: [
          smaakStap('zwakph', `${cap(z.naam)} is een zwak zuur: maar een klein deel reageert met water. Evenwicht, dus BOE-schema met K<sub>z</sub>.`),
          ...kzOpzoeken(z),
          getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
            hint: `${z.ha} + H<sub>2</sub>O ⇌ ${H3O} + ${z.a}. Begin met de evenwichtsvoorwaarde ${evwZ(z.ha, z.a)} en stel een BOE-schema op. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: ${F.benader}, dus ${F.wortel}.`,
            uitwerking: `Evenwichtsvoorwaarde: ${evwZ(z.ha, z.a)}${boe([z.ha, H3O, z.a], getal(c, 2))}${kzTekst(z)}<br>Invullen, c ≥ 0,10 M dus x verwaarlozen naast c: ${invullen('K_\\mathrm{z}', c)}<br>${tex(`\\dfrac{x^2}{${TG(c, 2)}} = ${T(z.Kz, 2)}`)}<br>${tex(`x = \\sqrt{${T(z.Kz, 2)} \\times ${TG(c, 2)}}`)} = <b>${sci(x)} M</b>`,
            fouten: [{ waarde: c, msg: `Een zwak zuur is niet volledig geïoniseerd: [${H3O}] is veel kleiner dan c. Gebruik K<sub>z</sub>.` },
              { waarde: z.Kz * c, msg: `${tex('K_\\mathrm{z} = \\dfrac{x^2}{c}')}: je moet nog de wortel nemen.` }] }),
          phStap({ waarde: -lg(x), ook: [-lg(xb)], dec: 2, eind: true, hint: F.pH,
            uitwerking: `${tex(`\\mathrm{pH} = -\\log(${T(x)})`)} = <b>${ph2(-lg(x))}</b>`,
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
          smaakStap('zwakph', 'Ammoniak is een zwakke base: maar een klein deel reageert met water. Evenwicht, dus BOE-schema met K<sub>b</sub>.'),
          opzoekStap('ammoniak', 'NH<sub>3</sub>', 'b', AMMONIAK.Kb, AMMONIAK.Kz),
          getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
            hint: `NH<sub>3</sub> + H<sub>2</sub>O ⇌ NH<sub>4</sub><sup>+</sup> + ${OH}. Begin met de evenwichtsvoorwaarde ${evwB(b.b, b.bh)}, dan een BOE-schema met K<sub>b</sub> uit Binas tabel 49. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: ${F.benader}, dus ${F.wortel}.`,
            uitwerking: `Evenwichtsvoorwaarde: ${evwB(b.b, b.bh)}${boe([b.b, b.bh, OH], getal(c, 2))}K<sub>b</sub>(NH<sub>3</sub>) = 1,8·10<sup>−5</sup> (Binas tabel 49)<br>Invullen, c ≥ 0,10 M dus x verwaarlozen: ${invullen('K_\\mathrm{b}', c)}<br>${tex(`x = \\sqrt{1{,}8 \\cdot 10^{-5} \\times ${TG(c, 2)}}`)} = <b>${sci(x)} M</b>`,
            fouten: [{ waarde: c, msg: `Een zwakke base reageert maar voor een klein deel: [${OH}] is veel kleiner dan c. Gebruik K<sub>b</sub>.` }] }),
          phStap({ waarde: 14 + lg(x), ook: [14 + lg(xb)], dec: 2, eind: true, hint: `Eerst ${F.pOH}, dan ${F.pH14}.`,
            uitwerking: `${tex(`\\mathrm{pOH} = -\\log(${T(x)}) = ${TP(-lg(x))}`)}<br>${tex(`\\mathrm{pH} = 14{,}00 - ${TP(-lg(x))}`)} = <b>${ph2(14 + lg(x))}</b>`,
            fouten: [{ waarde: 14 + lg(c), msg: 'Dit is de pH alsof ammoniak een sterke base is.' }] }),
        ],
      };
    }
    // Zouten: een zout met een zwakke base (acetaat, cyanide, …) of ammoniumchloride (zwak zuur)
    const isBase = v === 'zout';
    const zb = isBase ? kies(ZOUT_BASEN) : null;
    const K = isBase ? zb.Kb : AMMONIAK.Kz;
    let c, intro;
    const stof = isBase ? zb.zout : 'ammoniumchloride';
    const deeltje = isBase ? zb.b : 'NH<sub>4</sub><sup>+</sup>';
    const stappen = [smaakStap('zwakph', isBase
      ? `In ${zb.zout} zit de zwakke base ${zb.b} (${zb.rest} doet niets). Alleen een zwakke base: evenwicht met K<sub>b</sub>.`
      : `In ammoniumchloride zit het zwakke zuur NH<sub>4</sub><sup>+</sup> (Cl<sup>−</sup> doet niets). Alleen een zwak zuur: evenwicht met K<sub>z</sub>.`)];
    if (Math.random() < 0.5) {
      c = kies([0.10, 0.15, 0.20, 0.25, 0.30]);
      intro = `Een oplossing bevat alleen ${stof} met een concentratie van ${getal(c, 2)} M. Bereken de pH.`;
    } else {
      let n, V;
      do { n = kies([0.025, 0.030, 0.050, 0.10]); V = kies([100, 200, 250]); } while (n / (V / 1000) < 0.10);
      c = n / (V / 1000);
      intro = `Je lost ${getal(n, 2)} mol ${stof} op in water tot een totaal volume van ${V} mL. Bereken de pH.`;
      stappen.push(getalStap({ vraag: `Bereken de beginconcentratie ${deeltje}.`, eenheid: 'M', waarde: c, sig: 2,
        hint: `${F.cnV}, met V in liter.`, uitwerking: `${tex(`c = \\dfrac{n}{V} = \\dfrac{${TG(n, 2)}}{${TL(V / 1000, 3)}}`)} = <b>${getal(c, 2)} M</b>`,
        fouten: [{ waarde: n / V, msg: 'Reken het volume om naar liter.' }] }));
    }
    const x = losBenaderd(K, c), xb = losExact(K, c);
    const Kgeg = isBase ? zb.Kz : AMMONIAK.Kb;
    stappen.push(getalStap({
      vraag: isBase ? `Zoek K<sub>b</sub> van het ${zb.ion} (${zb.b}) op in Binas tabel 49 (of bereken hem met K<sub>z</sub> · K<sub>b</sub> = K<sub>w</sub>).` : 'Zoek K<sub>z</sub> van NH<sub>4</sub><sup>+</sup> op in Binas tabel 49 (of bereken hem met K<sub>z</sub> · K<sub>b</sub> = K<sub>w</sub>).',
      eenheid: '', waarde: K, ook: [KW / Kgeg], sig: 2,
      hint: `${BINAS49} ${isBase ? `${zb.b} staat bij de basen, naast het zuur ${zb.bh}.` : 'NH<sub>4</sub><sup>+</sup> staat bij de zuren, naast de base NH<sub>3</sub>.'} Rekenen kan ook: ${F.KzKb}.`,
      uitwerking: `Binas tabel 49: K<sub>${isBase ? 'b' : 'z'}</sub>(${deeltje}) = <b>${sci(K, 2)}</b><br>Of berekenen: ${tex(`K_\\mathrm{${isBase ? 'b' : 'z'}} = \\dfrac{K_\\mathrm{w}}{K_\\mathrm{${isBase ? 'z' : 'b'}}} = \\dfrac{1{,}0 \\cdot 10^{-14}}{${T(Kgeg, 2)}}`)} = ${sci(KW / Kgeg, 2)}`,
      fouten: [{ waarde: Kgeg, msg: isBase ? `Dat is K<sub>z</sub> van ${zb.bh}. Voor de base ${zb.b} geldt K<sub>b</sub> = K<sub>w</sub> / K<sub>z</sub>.` : 'Dat is K<sub>b</sub> van ammoniak. Voor het zuur NH<sub>4</sub><sup>+</sup> geldt K<sub>z</sub> = K<sub>w</sub> / K<sub>b</sub>.' }],
    }));
    if (isBase) {
      stappen.push(getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
        hint: `${zb.b} + H<sub>2</sub>O ⇌ ${zb.bh} + ${OH}. Begin met de evenwichtsvoorwaarde ${evwB(zb.b, zb.bh)}, dan een BOE-schema. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: ${F.benader}, dus ${F.wortel}.`,
        uitwerking: `Evenwichtsvoorwaarde: ${evwB(zb.b, zb.bh)}${boe([zb.b, zb.bh, OH], getal(c, 2))}Invullen, c ≥ 0,10 M dus x verwaarlozen: ${invullen('K_\\mathrm{b}', c)}<br>${tex(`x = \\sqrt{${T(K, 2)} \\times ${TG(c, 2)}}`)} = <b>${sci(x)} M</b>`,
        fouten: [{ waarde: c, msg: `${zb.b} is een zwakke base: maar een klein deel reageert. Gebruik K<sub>b</sub>.` }] }));
      stappen.push(phStap({ waarde: 14 + lg(x), ook: [14 + lg(xb)], dec: 2, eind: true, hint: `${F.pOH}, ${F.pH14}.`,
        uitwerking: `${tex(`\\mathrm{pOH} = -\\log(${T(x)}) = ${TP(-lg(x))}`)}<br>${tex(`\\mathrm{pH} = 14{,}00 - ${TP(-lg(x))}`)} = <b>${ph2(14 + lg(x))}</b>` }));
    } else {
      stappen.push(getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: x, ook: [xb], sig: 2,
        hint: `NH<sub>4</sub><sup>+</sup> + H<sub>2</sub>O ⇌ NH<sub>3</sub> + ${H3O}. Begin met de evenwichtsvoorwaarde ${evwZ(AMMONIAK.bh, AMMONIAK.b)}, dan een BOE-schema. Omdat c ≥ 0,10 M mag je x verwaarlozen naast c: ${F.benader}, dus ${F.wortel}.`,
        uitwerking: `Evenwichtsvoorwaarde: ${evwZ(AMMONIAK.bh, AMMONIAK.b)}${boe(['NH<sub>4</sub><sup>+</sup>', 'NH<sub>3</sub>', H3O], getal(c, 2))}Invullen, c ≥ 0,10 M dus x verwaarlozen: ${invullen('K_\\mathrm{z}', c)}<br>${tex(`x = \\sqrt{${T(K, 2)} \\times ${TG(c, 2)}}`)} = <b>${sci(x)} M</b>` }));
      stappen.push(phStap({ waarde: -lg(x), ook: [-lg(xb)], dec: 2, eind: true, hint: F.pH,
        uitwerking: `${tex(`\\mathrm{pH} = -\\log(${T(x)})`)} = <b>${ph2(-lg(x))}</b>` }));
    }
    return { soort: 'zwakph', intro, stappen };
  }

  // Zwak 2, soms met de vraag hoeveel gram je moet oplossen (alleen bij stoffen uit Binas: azijnzuur, ammoniak).
  function maakZwakC0() {
    const v = maakZwakC0Basis();
    if (!v.stof || Math.random() < 0.5) return v;
    const { stof, c0 } = v;
    const V = kies([250, 500, 1000]);
    const n = c0 * V / 1000, m = n * stof.M;
    const Mt = String(stof.M).replace('.', ',');
    const laatste = v.stappen[v.stappen.length - 1];
    laatste.eind = false;
    v.intro = v.intro.replace(/Bereken de beginconcentratie.*$/, `Je wilt ${V} mL van deze oplossing maken. Bereken hoeveel gram ${stof.naam} je daarvoor moet oplossen.`);
    v.stappen.push(getalStap({ vraag: `Hoeveel mol ${stof.naam} heb je nodig voor ${V} mL?`, eenheid: 'mol', waarde: n, sig: 2,
      hint: `${tex('n = c_0 \\cdot V')}, met V in liter.`, uitwerking: `${tex(`n = c_0 \\cdot V = ${T(c0, 2)} \\times ${TL(V / 1000, 3)}`)} = <b>${sci(n, 2)} mol</b>`,
      fouten: [{ waarde: c0 * V, msg: 'Reken het volume om naar liter.' }] }));
    v.stappen.push(getalStap({ vraag: `Hoeveel gram ${stof.naam} moet je oplossen?`, eenheid: 'g', waarde: m, sig: 2, eind: true,
      hint: `${F.mnM}. M(${fHTML(stof.f)}) = ${Mt} g/mol.`, uitwerking: `${tex(`m = n \\cdot M = ${T(n, 2)} \\times ${tx(Mt)}`)} = <b>${getal(m, 2)} g</b>`,
      fouten: [{ waarde: c0 * stof.M, msg: `Dat is het aantal gram per liter. Je maakt ${V} mL.` }] }));
    return v;
  }

  // Zwak 2: x volgt uit de pH, dus er hoeft niets verwaarloosd te worden en c0 mag ook klein zijn.
  // Kleine c0 alleen als x ≥ 1,0·10⁻⁵ M blijft, zodat het waterevenwicht geen rol speelt.
  // Bij heel zwakke deeltjes (bijv. F⁻) kan dat niet: dan c0 ≥ 0,10 M, zoals bij Zwak 1.
  const C0_ZWAK2 = [0.0010, 0.0020, 0.0050, 0.010, 0.020, 0.050, 0.10, 0.15, 0.20, 0.25, 0.50];
  function xZwak2(K) {
    const kan = C0_ZWAK2.filter(c => losExact(K, c) >= 1e-5);
    return losExact(K, kies(kan.length ? kan : C0_ZWAK2.filter(c => c >= 0.10)));
  }

  function maakZwakC0Basis() {
    if (Math.random() < 0.6) {
      const z = zwakZuur();
      const p = ph2(-lg(xZwak2(z.Kz))).replace(',', '.') * 1;
      const x = Math.pow(10, -p), c0 = x * x / z.Kz + x;
      return {
        stof: z === AZIJN ? { naam: 'azijnzuur', f: 'CH3COOH', M: AZIJN.M } : null, c0,
        soort: 'zwakc0', intro: `Een oplossing van ${z.naam} heeft pH = ${ph2(p)}.${gegevenKz(z)} Bereken de beginconcentratie ${z.naam === 'een zwak zuur HA' ? 'HA' : z.naam}.`,
        stappen: [
          smaakStap('zwakc0', `Er zit alleen het zwakke zuur in: evenwicht met K<sub>z</sub>. Nu reken je terug van x = [${H3O}] naar de beginconcentratie.`),
          ...kzOpzoeken(z),
          getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: x, sig: 2, hint: `${F.h10}.`,
            uitwerking: `${tex(`${HT} = 10^{-${TP(p)}}`)} = <b>${sci(x)} M</b> = x` }),
          getalStap({ vraag: 'Bereken de beginconcentratie c<sub>0</sub>.', eenheid: 'M', waarde: c0, sig: 2, eind: true,
            hint: `Begin met de evenwichtsvoorwaarde ${evwZ(z.ha, z.a)}. In het BOE-schema is [${H3O}] = [${z.a}] = x en [${z.ha}] = c<sub>0</sub> − x. x ken je al uit de pH, dus je hoeft niets te verwaarlozen: ${tex('K_\\mathrm{z} = \\dfrac{x^2}{c_0 - x}')}, dus ${tex('c_0 = \\dfrac{x^2}{K_\\mathrm{z}} + x')}.`,
            uitwerking: `Evenwichtsvoorwaarde: ${evwZ(z.ha, z.a)}<br>${kzTekst(z)}<br>Invullen (x is bekend, niets verwaarlozen): ${tex('K_\\mathrm{z} = \\dfrac{x \\cdot x}{c_0 - x}')}, dus ${tex('c_0 - x = \\dfrac{x^2}{K_\\mathrm{z}}')}<br>${tex(`c_0 = \\dfrac{(${T(x)})^2}{${T(z.Kz, 2)}} + ${T(x)}`)} = <b>${sci(c0, 2)} M</b>`,
            fouten: [{ waarde: x, msg: `Dit is [${H3O}]. Een zwak zuur is maar voor een klein deel geïoniseerd, dus c<sub>0</sub> is veel groter: c<sub>0</sub> = x² / K<sub>z</sub> + x.` },
              { waarde: c0 - x, msg: `Dit is [${z.ha}] in het evenwicht (c<sub>0</sub> − x). Je kent x, dus verwaarloos niets: c<sub>0</sub> = x² / K<sub>z</sub> + x.` }] }),
        ],
      };
    }
    // Zwakke base: ammoniak, of een zout met een zwakke base (kaliumcyanide, natriumcarbonaat, …).
    const zb = Math.random() < 0.5 ? null : kies(ZOUT_BASEN);
    const b = zb
      ? { stof: zb.zout, deeltje: zb.b, bh: zb.bh, Kb: zb.Kb, Kz: zb.Kz, uitleg: `In ${zb.zout} zit de zwakke base ${zb.b} (${zb.rest} doet niets)` }
      : { stof: 'ammoniak', deeltje: 'NH<sub>3</sub>', bh: 'NH<sub>4</sub><sup>+</sup>', Kb: AMMONIAK.Kb, Kz: AMMONIAK.Kz, uitleg: 'Er zit alleen de zwakke base ammoniak in' };
    const p = ph2(14 + lg(xZwak2(b.Kb))).replace(',', '.') * 1;
    const poh = 14 - p, x = Math.pow(10, -poh), c0 = x * x / b.Kb + x;
    return {
      stof: zb ? null : { naam: 'ammoniak', f: 'NH3', M: AMMONIAK.M }, c0,
      soort: 'zwakc0', intro: `Een ${zb ? zb.zout + '-oplossing' : 'ammoniakoplossing'} heeft pH = ${ph2(p)}. Bereken de beginconcentratie ${b.stof}.`,
      stappen: [
        smaakStap('zwakc0', `${b.uitleg}: evenwicht met K<sub>b</sub>. Je rekent terug van [OH⁻] naar de beginconcentratie.`),
        opzoekStap(zb ? 'het ' + zb.ion : 'ammoniak', b.deeltje, 'b', b.Kb, b.Kz),
        phStap({ naam: 'pOH', waarde: poh, hint: F.pOH14, uitwerking: `${tex(`\\mathrm{pOH} = 14{,}00 - ${TP(p)}`)} = <b>${ph2(poh)}</b>` }),
        getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: x, sig: 2, hint: `${F.oh10}.`, uitwerking: `${tex(`${OHT} = 10^{-${TP(poh)}}`)} = <b>${sci(x)} M</b> = x` }),
        getalStap({ vraag: `Bereken de beginconcentratie ${b.stof}.`, eenheid: 'M', waarde: c0, sig: 2, eind: true,
          hint: `${b.deeltje} + H<sub>2</sub>O ⇌ ${b.bh} + ${OH}. Begin met de evenwichtsvoorwaarde ${evwB(b.deeltje, b.bh)}. In het BOE-schema is [${b.bh}] = [${OH}] = x. x ken je al uit de pH, dus je hoeft niets te verwaarlozen: ${tex('K_\\mathrm{b} = \\dfrac{x^2}{c_0 - x}')}, dus ${tex('c_0 = \\dfrac{x^2}{K_\\mathrm{b}} + x')}.`,
          uitwerking: `Evenwichtsvoorwaarde: ${evwB(b.deeltje, b.bh)}<br>K<sub>b</sub>(${b.deeltje}) = ${sci(b.Kb, 2)} (Binas tabel 49)<br>Invullen (x is bekend, niets verwaarlozen): ${tex('K_\\mathrm{b} = \\dfrac{x \\cdot x}{c_0 - x}')}, dus ${tex('c_0 - x = \\dfrac{x^2}{K_\\mathrm{b}}')}<br>${tex(`c_0 = \\dfrac{(${T(x)})^2}{${T(b.Kb, 2)}} + ${T(x)}`)} = <b>${sci(c0, 2)} M</b>`,
          fouten: [{ waarde: x, msg: `Dit is [${OH}]. Een zwakke base reageert maar voor een klein deel: c<sub>0</sub> = x² / K<sub>b</sub> + x.` },
            { waarde: c0 - x, msg: `Dit is [${b.deeltje}] in het evenwicht (c<sub>0</sub> − x). Je kent x, dus verwaarloos niets: c<sub>0</sub> = x² / K<sub>b</sub> + x.` }] }),
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // Zwak 3: verhouding zuur / geconjugeerde base bij gegeven pH
  // ---------------------------------------------------------------------------

  function maakVerhouding() {
    if (Math.random() < 0.7) {
      const z = zwakZuur();
      const p = Math.round((-lg(z.Kz) + (Math.random() * 3 - 1.5)) * 100) / 100;
      const h = Math.pow(10, -p), r = z.Kz / h, pA = 100 * r / (1 + r);
      return {
        soort: 'verhouding', intro: `${cap(z.naam)} komt voor in een oplossing met pH = ${ph2(p)}.${gegevenKz(z)} Bereken welk percentage van het zuur als ${z.a} (de geïoniseerde vorm) voorkomt.`,
        stappen: [
          smaakStap('zwakverh', `Het zuur ${z.ha} en de geconjugeerde base ${z.a} komen allebei voor. De pH ligt vast, dus de verhouding volgt uit K<sub>z</sub>.`),
          ...kzOpzoeken(z),
          getalStap({ vraag: `Bereken [${H3O}].`, eenheid: 'M', waarde: h, sig: 2, hint: `${F.h10}.`, uitwerking: `${tex(`${HT} = 10^{-${TP(p)}}`)} = <b>${sci(h, 2)} M</b>` }),
          getalStap({ vraag: `Bereken de verhouding [${z.a}] / [${z.ha}].`, eenheid: '', waarde: r, sig: 2,
            hint: `${tex(`K_\\mathrm{z} = \\dfrac{${HT}[${chemT(z.a)}]}{[${chemT(z.ha)}]}`)}, dus ${tex(`\\dfrac{[${chemT(z.a)}]}{[${chemT(z.ha)}]} = \\dfrac{K_\\mathrm{z}}{${HT}}`)}.`,
            uitwerking: `Evenwichtsvoorwaarde: ${evwZ(z.ha, z.a)}<br>${kzTekst(z)}<br>${tex(`\\dfrac{[${chemT(z.a)}]}{[${chemT(z.ha)}]} = \\dfrac{${T(z.Kz, 2)}}{${T(h, 2)}}`)} = <b>${sci(r, 2)}</b>`,
            fouten: [{ waarde: 1 / r, msg: `Omgedraaid: dit is [${z.ha}]/[${z.a}].` }] }),
          getalStap({ vraag: `Welk percentage komt voor als ${z.a}?`, eenheid: '%', waarde: pA, sig: 2, eind: true,
            hint: `${tex(`\\% = \\dfrac{[${chemT(z.a)}]}{[${chemT(z.ha)}] + [${chemT(z.a)}]} \\times 100\\%`)}. Neem [${z.ha}] = 1, dan is [${z.a}] de verhouding.`,
            uitwerking: `${tex(`\\dfrac{${T(r, 2)}}{1 + ${T(r, 2)}} \\times 100\\%`)} = <b>${getal(pA, 2)}%</b>`,
            fouten: [{ waarde: r * 100, msg: 'Het percentage is niet de verhouding × 100: deel door het totaal, [HA] + [A⁻].' },
              { waarde: 100 - pA, msg: `Dit is het percentage ${z.ha}.` }] }),
        ],
      };
    }
    // Meestal een base uit Binas tabel 49, af en toe een base B met gegeven K_b.
    const keuzeB = kies([
      AMMONIAK, AMMONIAK,
      ...ZOUT_BASEN.filter(x => x.Kz < 1e-6).map(x => ({ naam: `het ${x.ion}`, b: x.b, bh: x.bh, Kb: x.Kb, Kz: x.Kz, binas: true })),
      { naam: 'een zwakke base B', b: 'B', bh: 'BH<sup>+</sup>', Kb: kies([1.0e-5, 4.0e-5, 2.5e-6]), binas: false },
    ]);
    const Kb = keuzeB.Kb, binas = keuzeB.binas, naam = keuzeB.naam, KzGeconj = keuzeB.Kz || KW / Kb;
    const bS = keuzeB.b, bhS = keuzeB.bh;
    const pOHm = -lg(Kb) + (Math.random() * 2.4 - 1.2), p = Math.round((14 - pOHm) * 100) / 100;
    const oh = Math.pow(10, p - 14), r = Kb / oh, pr = 100 * r / (1 + r);
    return {
      soort: 'verhouding', intro: `${cap(naam)} komt voor in een oplossing met pH = ${ph2(p)}.${binas ? '' : ` Gegeven: K<sub>b</sub> = ${sci(Kb, 2)}.`} Bereken welk percentage geprotoneerd is (als ${bhS}).`,
      stappen: [
        smaakStap('zwakverh', `De base ${bS} en het geconjugeerde zuur ${bhS} komen allebei voor; de verhouding volgt uit K<sub>b</sub>.`),
        ...(binas ? [opzoekStap(naam, bS, 'b', Kb, KzGeconj)] : []),
        phStap({ naam: 'pOH', waarde: 14 - p, hint: F.pOH14, uitwerking: `${tex(`\\mathrm{pOH} = 14{,}00 - ${TP(p)}`)} = <b>${ph2(14 - p)}</b>` }),
        getalStap({ vraag: `Bereken [${OH}].`, eenheid: 'M', waarde: oh, sig: 2, hint: `${F.oh10}.`, uitwerking: `${tex(`${OHT} = 10^{-${TP(14 - p)}}`)} = <b>${sci(oh, 2)} M</b>` }),
        getalStap({ vraag: `Bereken de verhouding [${bhS}] / [${bS}].`, eenheid: '', waarde: r, sig: 2,
          hint: `${tex(`K_\\mathrm{b} = \\dfrac{[${chemT(bhS)}]${OHT}}{[${chemT(bS)}]}`)}, dus ${tex(`\\dfrac{[${chemT(bhS)}]}{[${chemT(bS)}]} = \\dfrac{K_\\mathrm{b}}{${OHT}}`)}.`,
          uitwerking: `Evenwichtsvoorwaarde: ${evwB(bS, bhS)}<br>K<sub>b</sub> = ${sci(Kb, 2)}${binas ? ' (Binas tabel 49)' : ''}<br>${tex(`\\dfrac{[${chemT(bhS)}]}{[${chemT(bS)}]} = \\dfrac{${T(Kb, 2)}}{${T(oh, 2)}}`)} = <b>${sci(r, 2)}</b>`,
          fouten: [{ waarde: 1 / r, msg: `Omgedraaid: dit is [${bS}]/[${bhS}].` }] }),
        getalStap({ vraag: 'Welk percentage is geprotoneerd?', eenheid: '%', waarde: pr, sig: 2, eind: true,
          hint: `${tex(`\\% = \\dfrac{[${chemT(bhS)}]}{[${chemT(bS)}] + [${chemT(bhS)}]} \\times 100\\%`)}.`,
          uitwerking: `${tex(`\\dfrac{${T(r, 2)}}{1 + ${T(r, 2)}} \\times 100\\%`)} = <b>${getal(pr, 2)}%</b>`,
          fouten: [{ waarde: r * 100, msg: 'Deel door het totaal, [B] + [BH⁺], niet alleen × 100.' }, { waarde: 100 - pr, msg: `Dit is het percentage ${bS}.` }] }),
      ],
    };
  }

  // ---------------------------------------------------------------------------
  // Sterk: (gedeeltelijk) neutraliseren, en titraties
  // ---------------------------------------------------------------------------

  function maakMengen() {
    let V1, V2, p1, p2, nH, nOH;
    for (let i = 0; i < 200; i++) {
      V1 = kies([100, 150, 200, 250, 300, 400, 500]); V2 = kies([100, 150, 200, 250, 300, 400, 500]);
      p1 = rnd(1.8, 3.3); p2 = rnd(10.6, 12.3);
      nH = V1 / 1000 * Math.pow(10, -p1); nOH = V2 / 1000 * Math.pow(10, p2 - 14);
      const q = nH / nOH;
      if ((q > 1.4 || q < 0.7)) break;
    }
    const zuurOver = nH > nOH, over = Math.abs(nH - nOH), Vt = V1 + V2, c = over / (Vt / 1000);
    const ph = zuurOver ? -lg(c) : 14 + lg(c);
    return {
      soort: 'mengen', intro: `Je voegt ${V1} mL ${kies(STERKE_ZUREN).naam} met pH = ${ph2(p1)} bij ${V2} mL ${kies(STERKE_BASEN.slice(0, 2)).naam} met pH = ${ph2(p2)}. Bereken de pH van het mengsel.`,
      stappen: [
        smaakStap('sterk', `Een sterk zuur en een sterke base neutraliseren elkaar (gedeeltelijk): eerst de aflopende reactie ${H3O} + ${OH} → 2 H<sub>2</sub>O, gerekend in mol. Wat overblijft is een sterk zuur of een sterke base.`),
        getalStap({ vraag: `Hoeveel mol ${H3O} zit er in het zuur?`, eenheid: 'mol', waarde: nH, sig: 2,
          hint: `${F.h10}; ${F.ncV}, met V in liter.`,
          uitwerking: `${tex(`${HT} = 10^{-${TP(p1)}} = ${T(Math.pow(10, -p1))}\\ \\mathrm{M}`)}<br>${tex(`n = c \\cdot V = ${T(Math.pow(10, -p1))} \\times ${TL(V1 / 1000, 3)}`)} = <b>${sci(nH, 2)} mol</b>` }),
        getalStap({ vraag: `Hoeveel mol ${OH} zit er in de base?`, eenheid: 'mol', waarde: nOH, sig: 2,
          hint: `Eerst ${F.pOH14}, dan ${F.oh10} en ${F.ncV} (V in liter).`,
          uitwerking: `${tex(`\\mathrm{pOH} = 14{,}00 - ${TP(p2)} = ${TP(14 - p2)}`)}<br>${tex(`${OHT} = 10^{-${TP(14 - p2)}} = ${T(Math.pow(10, p2 - 14))}\\ \\mathrm{M}`)}<br>${tex(`n = c \\cdot V = ${T(Math.pow(10, p2 - 14))} \\times ${TL(V2 / 1000, 3)}`)} = <b>${sci(nOH, 2)} mol</b>`,
          fouten: [{ waarde: V2 / 1000 * Math.pow(10, -p2), msg: `Dat is met [${H3O}] van de base. Je hebt [${OH}] nodig: gebruik de pOH.` }] }),
        keuzeStap('Wat blijft er over na de reactie?', [`${H3O} (zuur in overmaat)`, `${OH} (base in overmaat)`], zuurOver ? 0 : 1,
          zuurOver ? `${H3O} in overmaat` : `${OH} in overmaat`,
          'H₃O⁺ en OH⁻ reageren 1 : 1. Van welk deeltje is er meer?',
          `${sci(nH, 2)} mol ${H3O} tegen ${sci(nOH, 2)} mol ${OH}: <b>${zuurOver ? H3O : OH} in overmaat</b>.`,
          'Vergelijk de aantallen mol: ze reageren 1 : 1, dus wat is er meer?'),
        getalStap({ vraag: `Bereken de concentratie ${zuurOver ? H3O : OH} na de reactie.`, eenheid: 'M', waarde: c, sig: 2,
          hint: `Trek de aantallen mol van elkaar af. Dan ${F.cnV} met het totale volume in liter.`,
          uitwerking: `${tex(`${T(Math.max(nH, nOH), 2)} - ${T(Math.min(nH, nOH), 2)} = ${T(over, 2)}\\ \\mathrm{mol}`)} over<br>${tex(`c = \\dfrac{n}{V} = \\dfrac{${T(over, 2)}}{${TL(Vt / 1000, 3)}}`)} = <b>${sci(c, 2)} M</b>`,
          fouten: [
            { waarde: over / ((zuurOver ? V1 : V2) / 1000), msg: `Deel door het totale volume: ${V1} + ${V2} = ${Vt} mL.` },
            { waarde: Math.max(nH, nOH) / (Vt / 1000), msg: 'Trek eerst af wat er met elkaar gereageerd heeft.' },
          ] }),
        phStap({ waarde: ph, dec: 2, eind: true, hint: zuurOver ? F.pH : `Via de pOH: ${F.pH14}.`,
          uitwerking: zuurOver ? `${tex(`\\mathrm{pH} = -\\log(${T(c, 2)})`)} = <b>${ph2(ph)}</b>` : `${tex(`\\mathrm{pOH} = -\\log(${T(c, 2)}) = ${TP(-lg(c))}`)}<br>${tex(`\\mathrm{pH} = 14{,}00 - ${TP(-lg(c))}`)} = <b>${ph2(ph)}</b>` }),
      ],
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
    const nT = Vt / 1000 * ct, cPortie = nT / (Vp / 1000);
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
      smaakStap('titratie', `Bij een titratie reageren het zuur en de base aflopend in een vaste verhouding (hier 1 : 1). Je rekent in mol vanuit de buret.`),
      getalStap({ vraag: `Hoeveel mol ${info.t} is er toegevoegd?`, eenheid: 'mol', waarde: nT, sig: 3, hint: `${F.cnV}, dus ${F.ncV}, met V in liter.`,
        uitwerking: `${tex(`n = c \\cdot V = ${TG(ct, 3)} \\times ${TL(Vt / 1000, 4)}`)} = <b>${sci(nT, 3)} mol</b>`,
        fouten: [{ waarde: Vt * ct, msg: 'Reken het volume om naar liter: mL / 1000.' }] }),
      getalStap({ vraag: `Bereken de concentratie ${info.s} in de getitreerde ${getal(Vp, 4)} mL.`, eenheid: 'M', waarde: cPortie, sig: 3,
        hint: `De reactie verloopt 1 : 1, dus n(${info.s}) = n(${info.t}). Dan ${F.cnV} met het volume van de portie in liter.`,
        uitwerking: `${tex(`c = \\dfrac{n}{V} = \\dfrac{${T(nT, 3)}}{${TL(Vp / 1000, 4)}}`)} = <b>${getal(cPortie, 3)} M</b>`,
        fouten: [{ waarde: nT / ((Vp + Vt) / 1000), msg: 'Gebruik het volume van de portie die je titreert, niet het volume na de titratie.' }] }),
    ];
    if (v === 'sterk') {
      stappen.push(phStap({ waarde: -lg(cPortie), dec: 3, eind: true, hint: `Salpeterzuur is sterk: [${H3O}] = c. ${F.pH}.`,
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
  const SOORT_SMAAK = { sterkph: 'sterk', phnaarc: 'sterk', verdunnen: 'sterk', mengen: 'sterk',
    zwakph: 'zwakph', zwakc0: 'zwakc0', verhouding: 'zwakverh', titratie: 'titratie' };
  const lijst = [
    ['sterkph', maakSterkPH, 'pH van een sterk zuur of sterke base', 'pH berekenen', 'Sterk'],
    ['phnaarc', maakPhNaarC, 'Van pH naar concentratie (sterk)', 'Van pH naar c', 'Sterk'],
    ['verdunnen', maakVerdunnen, 'Verdunnen', 'Verdunnen', 'Sterk'],
    ['mengen', maakMengen, '(Gedeeltelijk) neutraliseren', 'Neutraliseren', 'Sterk'],
    ['zwakph', maakZwakPH, 'Zwak 1: pH van een zwak zuur of zwakke base', '1 · pH berekenen', 'Zwak'],
    ['zwakc0', maakZwakC0, 'Zwak 2: beginhoeveelheid bij gegeven pH', '2 · Beginhoeveelheid', 'Zwak'],
    ['verhouding', maakVerhouding, 'Zwak 3: verhouding of % geïoniseerd', '3 · Verhouding / %', 'Zwak'],
    ['titratie', maakTitratie, 'Titratie: concentratie bepalen', 'Concentratie bepalen', 'Titratie'],
  ];
  for (const [k, maker, titel, kort, groep] of lijst) {
    MAKERS[k] = maker;
    SOORTEN[k] = { titel, kort, groep };
  }

  window.Oefenset = {
    SOORTEN, MAKERS, laterToegevoegd: [],
    // aan: de soorten die de leerling heeft aangezet. Staat er maar één smaak aan,
    // dan vervalt de vraag 'Welk type opgave is dit?'; anders kies je alleen uit de smaken die aan staan.
    maak(soort, aan) {
      const v = MAKERS[soort]();
      const i = v.stappen.findIndex(st => st.smaakId);
      if (!aan || i < 0) return v;
      const mogelijk = SMAKEN.filter(sm => aan.some(a => SOORT_SMAAK[a] === sm.id));
      if (mogelijk.length <= 1) v.stappen.splice(i, 1);
      else v.stappen[i] = smaakStap(v.stappen[i].smaakId, v.stappen[i].waarom, mogelijk);
      return v;
    },
    voorbeeld: Z.voorbeeld, leesGetal, getal,
  };
})();
