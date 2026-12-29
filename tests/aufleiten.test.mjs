import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const K = new Function(/<script id="kern">([\s\S]*?)<\/script>/.exec(readFileSync(new URL('../mateematisch.html', import.meta.url), 'utf8'))[1] + '\nreturn {mitLuecken,lies,werte,gleich,alsFn,ableitungVon,pruefe,mathml,satz,formel,REGELN,AUFTYPEN,nochPassend,wirksam,TYPEN,ARTEN,wuerfel,passende,neueAufgabe,S,T,R,poly,kl};')();
const saat = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
for (const [nr, t] of K.AUFTYPEN.entries()) for (const s of t.s) test(`Aufleiten, Typ ${nr} (${t.art}, ${t.r || 'ohne'}, Stufe ${s}${t.e ? ', erhöht' : ''}): 300 Zufallsaufgaben`, () => {
  const z = K.wuerfel(saat(nr * 91 + s));
  for (let i = 0; i < 300; i++) {
    const a = { ...t.neu(z, s), auf: true }, wo = JSON.stringify(a), f = K.alsFn(K.lies(a.f)), stamm = x => K.gleich(K.ableitungVon(K.lies(x)), f);
    assert.ok(stamm(a.loesung), 'Lösung falsch ' + wo); assert.deepEqual(K.pruefe(a.loesung + '+c', a), { richtig: true }); assert.deepEqual(K.pruefe(a.loesung + '-7', a), { richtig: true });
    for (const w of a.weg) { const [name, ...r] = w.split('='); for (const x of r) assert.ok(name === 'f(x)' ? K.gleich(K.alsFn(K.lies(x)), f) : stamm(x), `Schritt falsch ${w} ${wo}`); }
    for (const x of [...a.tipps, ...a.fehler.map(f => f[1]), a.zusatz]) { assert.ok(!/NaN|undefined|\$/.test(K.satz(x)), x); for (const m of x.matchAll(/\$f\(x\)=([^$]*)\$/g)) assert.ok(K.gleich(K.alsFn(K.lies(m[1])), f), `Tipp falsch ${x} ${wo}`); }
    for (const [x] of a.fehler) { const e = K.pruefe(x, a); if (!e.richtig) assert.ok(e.hinweis, 'ohne Hinweis ' + x); }
    assert.ok(!/\+-|--|\b1x|\b0x|·\)|\^\(1\)|NaN|undefined/.test([a.f, a.loesung, ...a.weg].join(' ')), 'unschön ' + wo);
    assert.ok(!K.pruefe('c·x+' + a.loesung, a).richtig, 'c·x darf nicht zählen');
  }
});
test('Hinweise beim Aufleiten', () => {
  const a = { f: '3x^2+4', loesung: 'x^3+4x', fehler: [], auf: true };
  assert.match(K.pruefe('6x', a).hinweis, /abgeleitet/); assert.match(K.pruefe('3x^2+4', a).hinweis, /selbst/); assert.match(K.pruefe('x^3', a).hinweis, /ohne \$x\$/); assert.match(K.pruefe('-x^3-4x', a).hinweis, /Vorzeichen/); assert.ok(K.pruefe('C+4x+x³', a).richtig);
  assert.ok(!K.pruefe('2x+c', { f: 'x^2', loesung: '2x', fehler: [] }).richtig);
});
test('Aufleiten: zu jeder Auswahl gibt es Aufgaben, und die eingeschaltete Schaltfläche bestimmt die nächste', () => {
  const alle = Object.keys(K.ARTEN);
  for (const modus of ['ab', 'auf']) for (const stufe of [1, 2, 3]) for (const erhoeht of [false, true]) for (const regeln of [[], ['k'], ['k', 'p']]) for (const art of alle) {
    assert.ok(K.passende({ modus, arten: [art], stufe, erhoeht, regeln }).length);
    const wahl = { modus, arten: alle, stufe, erhoeht, regeln }, z = saat(3); for (let i = 0; i < 15; i++) { const a = K.neueAufgabe(wahl, '', z, t => t.art === art); assert.equal(a.art, art); assert.ok(K.nochPassend(a, wahl)); assert.ok(!K.nochPassend(a, { ...wahl, arten: alle.filter(x => x !== art) })); assert.ok(!K.nochPassend(a, { ...wahl, modus: modus === 'ab' ? 'auf' : 'ab' })); }
    if (regeln.length) assert.ok(K.neueAufgabe(wahl, '', z, t => t.r.includes('k')).typ.r.includes('k'));
  }
});
