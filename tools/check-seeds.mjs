// Génère 100 parcours de Metz et vérifie les contraintes de franchissabilité.
// Usage : node tools/check-seeds.mjs [nombre]
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

await import(join(dirname(fileURLToPath(import.meta.url)), '..', 'gen.js'));
const G = globalThis.SCBGen;
const n = Number(process.argv[2] || 100);
let ok = 0;
const patrons = {};
for (let graine = 1; graine <= n; graine++) {
  // generer (et non genererValide) : on teste le générateur brut, sans la graine de secours
  const L = G.generer(graine);
  const err = G.valider(L);
  L.patrons.forEach(p => { patrons[p] = (patrons[p] || 0) + 1; });
  if (err.length === 0) ok++;
  else console.log(`graine ${graine} :`, err.slice(0, 5).join(' ; '));
  const L2 = G.generer(graine);
  if (Buffer.compare(Buffer.from(L.tiles), Buffer.from(L2.tiles)) !== 0) { console.log(`graine ${graine} : non déterministe`); ok--; }
}
console.log('patrons utilisés :', JSON.stringify(patrons));
console.log(`${ok}/${n} graines OK`);
process.exit(ok === n ? 0 : 1);
