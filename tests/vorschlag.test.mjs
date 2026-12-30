import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const K = new Function(/<script id="kern">([\s\S]*?)<\/script>/.exec(readFileSync(new URL('../mateematisch.html', import.meta.url), 'utf8'))[1] + '\nreturn {vorschlaege,sitzt,passende,neueAufgabe,wirksam,ARTEN,TYPEN,AUFTYPEN,wuerfel};')();
test('Vorschlag nur nach einer Tasse ohne große Mühe', () => {
  assert.ok(K.sitzt({ n: 10, muehe: 2, gezeigt: 0 }, 10));
  for (const l of [{ n: 9, muehe: 0, gezeigt: 0 }, { n: 10, muehe: 3, gezeigt: 0 }, { n: 10, muehe: 0, gezeigt: 1 }]) assert.ok(!K.sitzt(l, 10));
});
test('Erst schwerer, dann neue Regel oder Funktionsart von leicht an', () => {
  const w = { modus: 'ab', arten: ['ganz'], regeln: [], stufe: 1, erhoeht: false };
  assert.deepEqual(K.vorschlaege(w).map(v => [v.text, v.wahl.stufe]), [['Schwierigkeit erhöhen', 2]]);
  assert.deepEqual(K.vorschlaege({ ...w, stufe: 3 }).map(v => [v.text, v.wahl.stufe]), [['Kettenregel dazunehmen', 1], ['Gebrochenrational dazunehmen', 1]]);
});
test('Jeder Vorschlag führt zu Aufgaben, das Neue kommt sofort dran, und irgendwann ist Schluss', () => {
  for (const modus of ['ab', 'auf']) for (const erhoeht of [false, true]) for (const start of Object.keys(K.ARTEN)) for (const zweig of [0, 1]) {
    let w = { modus, arten: [start], regeln: [], stufe: 1, erhoeht };
    for (let i = 0; ; i++) {
      assert.ok(i < 40, 'endet nicht'); const l = K.vorschlaege(w), v = l[zweig] || l[0]; if (!v) break;
      assert.ok(K.passende(v.wahl).length);
      if (v.muss) assert.ok(v.muss(K.neueAufgabe(v.wahl, '', Math.random, v.muss).typ), v.text + JSON.stringify(v.wahl));
      w = v.wahl;
    }
    assert.equal(w.arten.length, 5); assert.equal(K.wirksam(w).length, modus === 'auf' ? 1 : erhoeht ? 3 : 2);
  }
});
test('Ganzrational auf Leicht: eine bis drei Potenzen, viele verschiedene', () => {
  for (const [typen, max] of [[K.TYPEN, 6], [K.AUFTYPEN, 4]]) {
    const l = Array.from({ length: 2000 }, () => typen[0].neu(K.wuerfel(), 1).f);
    assert.deepEqual([...new Set(l.map(f => f.match(/x/g).length))].sort(), [1, 2, 3]);
    assert.equal(Math.max(...l.flatMap(f => [...f.matchAll(/\^\((\d+)\)/g)].map(m => +m[1]))), max); assert.ok(new Set(l).size > 1000);
  }
});
