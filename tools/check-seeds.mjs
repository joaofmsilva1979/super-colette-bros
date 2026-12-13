// Génère 100 parcours par ville et vérifie les contraintes de franchissabilité.
// Usage : node tools/check-seeds.mjs [nombre]
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

await import(join(dirname(fileURLToPath(import.meta.url)), '..', 'gen.js'));
const G = globalThis.SCBGen;
const n = Number(process.argv[2] || 100);
// mêmes options que index.html (MONDES)
const VILLES = [['metz', { ville: 'metz', niveau: 0 }], ['paris', { ville: 'paris', niveau: 1, special: 'serveur' }]];
let toutOk = true;
for (const [nom, opt] of VILLES) {
  let ok = 0;
  const patrons = {}, ennemis = {};
  let caisses = 0, carafes = 0;
  for (let graine = 1; graine <= n; graine++) {
    // generer (et non genererValide) : on teste le générateur brut, sans la graine de secours
    const L = G.generer(graine, opt);
    const err = G.valider(L);
    L.patrons.forEach(p => { patrons[p] = (patrons[p] || 0) + 1; });
    L.ennemis.forEach(e => { ennemis[e.sorte] = (ennemis[e.sorte] || 0) + 1; });
    caisses += L.tiles.filter(t => t === G.T.CAISSE).length;
    carafes += Object.values(L.contenus).filter(x => x === 'carafe').length;
    if (err.length === 0) ok++;
    else console.log(`${nom} graine ${graine} :`, err.slice(0, 5).join(' ; '));
    const L2 = G.generer(graine, opt);
    if (Buffer.compare(Buffer.from(L.tiles), Buffer.from(L2.tiles)) !== 0) { console.log(`${nom} graine ${graine} : non déterministe`); ok--; }
  }
  console.log(`${nom} · patrons :`, JSON.stringify(patrons), '· ennemis :', JSON.stringify(ennemis));
  console.log(`${nom} · par niveau en moyenne : ${(caisses / n).toFixed(1)} caisses, ${(carafes / n).toFixed(1)} carafes`);
  console.log(`${nom} : ${ok}/${n} graines OK`);
  if (ok !== n) toutOk = false;
}
process.exit(toutOk ? 0 : 1);
