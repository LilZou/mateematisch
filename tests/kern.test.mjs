import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const K = new Function(/<script id="kern">([\s\S]*?)<\/script>/.exec(readFileSync(new URL('../mateematisch.html', import.meta.url), 'utf8'))[1] + '\nreturn {mitLuecken,lies,werte,gleich,alsFn,ableitungVon,pruefe,mathml,satz,formel,REGELN,wirksam,TYPEN,ARTEN,wuerfel,passende,neueAufgabe,S,T,R,poly,kl};')();
const saat = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const w = (t, x) => K.werte(K.lies(t), x)[0];
test('Schulschreibweise wird richtig gelesen', () => {
  for (const [t, x, v] of [['2x^2+3', 2, 11], ['-x^2', 3, -9], ['2(x+1)(x-1)', 3, 16], ['e^(2x)', .5, Math.E], ['3·e^x', 0, 3], ['sin(2x)', 1, Math.sin(2)], ['sin2x', 1, Math.sin(2)], ['sin^2(x)', 1, Math.sin(1) ** 2], ['0,5x', 4, 2], ['√(x+1)', 8, 3], ['(1/2)x^3', 2, 4], ['x²', 3, 9], ['2πx', 1, 2 * Math.PI], ['x^(-1)', 4, .25], ['ln(e)', 1, 1], ['2·(-x)', 3, -6], ['2^x', 3, 8], ['(x+1', 2, 3], ['1/(2x+1)', 2, .2], ['x·sin(x)+x', 1, Math.sin(1) + 1], ['2^3^2', 1, 512]]) assert.ok(Math.abs(w(t, x) - v) < 1e-12, `${t}: ${w(t, x)} statt ${v}`);
});
test('Unvollständige Eingaben geben eine verständliche Meldung', () => { for (const t of ['', '2+', 'x·', '^2', 'x)', '2y', 'sin', '()', '3+·x', 'x^']) assert.throws(() => K.lies(t), /\S+ .*\.$/, t); });
test('Ableitung stimmt mit dem Differenzenquotienten überein', () => {
  for (const t of ['x^3', 'x^(1/2)', 'e^(-x^2)', 'x·ln(x)', 'sin(x)^2', '(2x+1)/(x+3)', '2^x', 'x^x', '√(x^2+1)', '(x+1)^(-2)']) for (const x of [.7, 1.9]) { const h = 1e-5; assert.ok(Math.abs((w(t, x + h) - w(t, x - h)) / 2 / h - K.werte(K.lies(t), x)[1]) < 1e-6, t); }
});
for (const [nr, t] of K.TYPEN.entries()) for (const s of t.s) test(`Typ ${nr} (${t.art}, ${t.r || 'ohne'}, Stufe ${s}${t.e ? ', erhöht' : ''}): 300 Zufallsaufgaben`, () => {
  const z = K.wuerfel(saat(nr * 77 + s));
  for (let i = 0; i < 300; i++) {
    const a = t.neu(z, s), wo = JSON.stringify(a), soll = K.ableitungVon(K.lies(a.f));
    assert.ok(K.gleich(K.alsFn(K.lies(a.loesung)), soll), 'Lösung falsch ' + wo);
    for (const w of [...a.weg, ...a.weg2 || []]) { const [name, ...r] = w.split('='); for (const term of r) assert.ok(K.gleich(K.alsFn(K.lies(term)), name === 'f(x)' ? K.alsFn(K.lies(a.f)) : soll), `Schritt falsch ${w} ${wo}`); }
    for (const s of [...a.tipps, ...a.fehler.map(f => f[1]), a.zusatz || '']) { const h = K.satz(s); assert.ok(!/NaN|undefined|\$/.test(h), s); for (const m of s.matchAll(/\$f\(x\)=([^$]*)\$/g)) assert.ok(K.gleich(K.alsFn(K.lies(m[1])), K.alsFn(K.lies(a.f))), `Tipp falsch ${s} ${wo}`); }
    /* u, v und ihre Ableitungen in den Tipps passen zueinander */
    const g = n => { const m = a.tipps.join(' ').match(new RegExp(`\\$${n}=([^$]*)\\$`)); return m && K.lies(m[1]); };
    for (const n of ['u', 'v']) if (g(n) && g(n + "'")) assert.ok(K.gleich(K.alsFn(g(n + "'")), K.ableitungVon(g(n))), `${n}' falsch ${wo}`);
    assert.deepEqual(K.pruefe(a.loesung, a), { richtig: true });
    for (const [f] of a.fehler) { const e = K.pruefe(f, a); if (!e.richtig) assert.ok(e.hinweis, 'ohne Hinweis ' + f); }
    assert.ok(!/\+-|--|\b1x|\b0x|·\)|\^\(1\)/.test(a.f + ' ' + a.loesung + ' ' + a.weg.join(' ')), 'unschön ' + wo);
    assert.ok(!/NaN|undefined/.test(K.formel('f(x)=' + a.f) + K.formel("f'(x)=" + a.loesung)));
  }
});
test('Jede Schreibweise zählt, falsche nicht', () => {
  const a = { f: '(2x+3)·e^(4x)', loesung: '(8x+14)e^(4x)', fehler: [] };
  for (const t of ['2e^(4x)+(2x+3)·4e^(4x)', '2·e^(4x)·(4x+7)', '(14+8x)·(e^x)^4', '8x·e^(4x)+14e^(4x)']) assert.ok(K.pruefe(t, a).richtig, t);
  assert.match(K.pruefe('-(8x+14)e^(4x)', a).hinweis, /Vorzeichen/); assert.match(K.pruefe('(4x+7)e^(4x)', a).hinweis, /Faktor/); assert.match(K.pruefe(a.f, a).hinweis, /selbst/); assert.equal(K.pruefe('x^2', a).hinweis, null);
  const b = { f: 'x^2+3', loesung: '2x', fehler: [] }; assert.match(K.pruefe('2x+3', b).hinweis, /Summand/); assert.match(K.pruefe('2', b).hinweis, /zu oft/);
  assert.match(K.pruefe('0,333x^2', { f: '(1/9)x^3', loesung: '(1/3)x^2', fehler: [] }).hinweis, /gerundet/);
});
test('Zu jeder Auswahl gibt es Aufgaben mit genau den gewählten Regeln', () => {
  for (const art of Object.keys(K.ARTEN)) for (const stufe of [1, 2, 3]) for (const erhoeht of [false, true]) for (const regeln of [[], ['k'], ['p'], ['q'], ['k', 'p'], ['k', 'q'], ['p', 'q'], ['k', 'p', 'q']]) {
    const wahl = { arten: [art], stufe, erhoeht, regeln }, g = K.wirksam(wahl); assert.ok(K.passende(wahl).length, JSON.stringify(wahl));
    for (const r of g) assert.ok(K.passende(wahl).some(t => t.r.includes(r)), `${r} fehlt ${JSON.stringify(wahl)}`);
    const z = saat(9); let f = ''; for (let i = 0; i < 40; i++) { const a = K.neueAufgabe(wahl, f, z); assert.notEqual(a.f, f); f = a.f; const n = a.regeln.join(); for (const [r, name] of Object.entries(K.REGELN)) if (!g.includes(r) && !n.includes('Quotientenregel')) assert.ok(!n.includes(name), `${name} nicht gewählt: ${f}`); if (!g.includes('q')) assert.ok(!n.includes('Quotientenregel')); }
  }
});
test('Unfertige Eingaben erscheinen in der Vorschau mit leeren Feldern', () => { for (const t of ['', '2+', '()/()', 'x^()', '3x·', 'sin', 'sin()', '√()', 'e^(', '(2x)/()', '-']) { const l = K.mitLuecken(t); assert.ok(l.includes('□'), t); assert.match(K.formel("f'(x)=" + l), /□/); } assert.equal(K.mitLuecken('2x+1'), '2x+1'); });
test('Version steht genau einmal als Datum in der Fußzeile', () => assert.equal(readFileSync(new URL('../mateematisch.html', import.meta.url), 'utf8').match(/<span class="version">Version \d\d\.\d\d\.\d{4}(-\d+)?<\/span>/g)?.length, 1));
