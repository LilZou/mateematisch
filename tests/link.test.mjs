import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const K = new Function(/<script id="kern">([\s\S]*?)<\/script>/.exec(readFileSync(new URL('../mateematisch.html', import.meta.url), 'utf8'))[1] + '\nreturn {mitLuecken,lies,werte,gleich,alsFn,ableitungVon,pruefe,mathml,satz,formel,REGELN,alsLink,ausLink,qrCode,wirksam,TYPEN,ARTEN,wuerfel,passende,neueAufgabe,S,T,R,poly,kl};')();
const saat = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
test('Jede Auswahl übersteht den Weg über den Link', () => {
  const alle = Object.keys(K.ARTEN); for (const modus of ['ab', 'auf']) for (const stufe of [1, 2, 3]) for (const erhoeht of [false, true]) for (let a = 1; a < 32; a++) for (let r = 0; r < 8; r++) {
    const wahl = { modus, arten: alle.filter((_, i) => a >> i & 1), regeln: ['k', 'p', 'q'].filter((_, i) => r >> i & 1), stufe, erhoeht }, neu = K.ausLink('#' + K.alsLink(wahl));
    assert.deepEqual({ ...neu }, { ...wahl, regeln: K.wirksam(wahl) }); assert.ok(K.passende(neu).length);
  }
});
test('Fremde oder kaputte Links werden ignoriert', () => { for (const t of ['', '#', '#abc', '#ab-xyz-o-1-g', '#ab-ganz-o-4-g', '#ab-ganz-o-1-g<script>', '#auf--k-1-e', '#ab-constructor-o-1-g']) assert.equal(K.ausLink(t), null, t); });
test('QR-Code hat die richtige Größe und passt für den längsten Link', () => { const l = 'https://maphinf.de/mateematisch/mateematisch.html#' + K.alsLink({ modus: 'ab', arten: Object.keys(K.ARTEN), regeln: ['k', 'p', 'q'], stufe: 3, erhoeht: true }); assert.equal(K.qrCode(l).length, 41); assert.equal(K.qrCode('A').length, 21); assert.throws(() => K.qrCode('x'.repeat(200)), /zu lang/); });
/* Diese Links stehen schon auf Arbeitsblättern. Sie müssen für immer dieselbe Auswahl öffnen: Zeilen nur ergänzen, nie ändern! */
test('Verteilte Links und QR-Codes von 2026 funktionieren weiter', () => {
  for (const [link, soll] of [
    ['#ab-ganz-o-1-g', { modus: 'ab', arten: ['ganz'], regeln: [], stufe: 1, erhoeht: false }],
    ['#ab-exp-k-1-g', { modus: 'ab', arten: ['exp'], regeln: ['k'], stufe: 1, erhoeht: false }],
    ['#ab-ganz.bruch.exp.trig.wurzel-kpq-3-e', { modus: 'ab', arten: ['ganz', 'bruch', 'exp', 'trig', 'wurzel'], regeln: ['k', 'p', 'q'], stufe: 3, erhoeht: true }],
    ['#auf-ganz.trig-k-2-e', { modus: 'auf', arten: ['ganz', 'trig'], regeln: ['k'], stufe: 2, erhoeht: true }]
  ]) { const w = K.ausLink(link); for (const [k, v] of Object.entries(soll)) assert.deepEqual(w[k], v, `${link}: ${k}`); }
});
