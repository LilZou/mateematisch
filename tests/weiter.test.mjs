import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const K = new Function(/<script id="kern">([\s\S]*?)<\/script>/.exec(readFileSync(new URL('../mateematisch.html', import.meta.url), 'utf8'))[1] + '\nreturn {mitLuecken,lies,werte,gleich,alsFn,ableitungVon,pruefe,mathml,satz,formel,REGELN,folgeAufgabe,summeAus,zeige,leiteAb,wirksam,TYPEN,ARTEN,wuerfel,passende,neueAufgabe,S,T,R,poly,kl};')();
const saat = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
for (const [nr, t] of K.TYPEN.entries()) test(`Weiter ableiten, Typ ${nr} (${t.art}, ${t.r || 'ohne'}${t.e ? ', erhöht' : ''}): je 80 Aufgaben bis zur 3. Ableitung`, () => {
  let folge = 0, moeglich = 0;
  for (const s of t.s) { const z = K.wuerfel(saat(nr * 57 + s));
    for (let i = 0; i < 80; i++) {
      const start = { ...t.neu(z, s), art: t.art, typ: t, stufe: s }; let alt = start;
      for (const grad of [2, 3]) {
        const a = K.folgeAufgabe(alt); if (/x/.test(alt.loesung.replace(/e\^/g, '')) || /x/.test(alt.loesung)) moeglich++; if (!a) break; folge++;
        const wo = JSON.stringify({ ...a, typ: 0 }), geg = K.alsFn(K.lies(a.f)), soll = K.ableitungVon(K.lies(a.f)), ok = (x, g) => K.gleich(K.alsFn(K.lies(x)), g);
        assert.equal(a.grad, grad); assert.ok(ok(a.loesung, soll), 'Lösung falsch ' + wo); assert.deepEqual(K.pruefe(a.loesung, a), { richtig: true });
        for (const w of a.weg) { const [name, x] = w.split('='); assert.ok(ok(x, name === 'f' + "'".repeat(grad) + '(x)' ? soll : geg), `Schritt falsch ${w} ${wo}`); }
        assert.equal(a.tipps.length, 3); const g = n => { const m = a.tipps.join(' ').match(new RegExp(`\\$${n}=([^$]*)\\$`)); return m && K.lies(m[1]); };
        for (const n of ['u', 'v']) if (g(n)) assert.ok(K.gleich(K.alsFn(g(n + "'")), K.ableitungVon(g(n))), `${n}' falsch ${wo}`);
        for (const x of [...a.tipps, ...a.fehler.map(f => f[1])]) assert.ok(!/NaN|undefined|\$/.test(K.satz(x)), x);
        for (const [x] of a.fehler) { const e = K.pruefe(x, a); if (!e.richtig) assert.ok(e.hinweis, 'ohne Hinweis ' + x); }
        assert.ok(!/\+-|--|\b1x|\b0x|·\)|\^\(1\)|NaN|undefined/.test([a.f, a.loesung, ...a.weg].join(' ')), 'unschön ' + wo);
        K.formel(a.verlauf[0]); alt = a;
      }
    } }
  assert.ok(folge > moeglich * .7, `nur ${folge} von ${moeglich} Folgeaufgaben`);
});
