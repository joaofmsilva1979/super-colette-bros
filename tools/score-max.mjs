// Score maximal possible par ville d'après le générateur : tout ramassé, tout cassé, tout écrasé, combos au maximum.
// Sert à régler MAX_PAR_VILLE dans serveur/worker.js. Usage : node tools/score-max.mjs [graines]
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
await import(join(dirname(fileURLToPath(import.meta.url)), '..', 'gen.js'));
const G = globalThis.SCBGen, n = Number(process.argv[2] || 300);
const POINTS = { suze: 100, verre: 20, glacon: 10, citron: 50, cacahuete: 0, doree: 0, carafe: 0, mignonnette: 0, vie: 0, lettre: 100 };
const VILLES = [
  ['metz', { ville: 'metz', niveau: 0 }],
  ['paris', { ville: 'paris', niveau: 1, special: 'serveur', lettre: 'S' }],
  ['verdun', { ville: 'verdun', niveau: 2, special: 'herisson', lettre: 'U' }],
  ['marseille', { ville: 'marseille', niveau: 3, special: ['pastis', 'mouette'], lettre: 'Z' }],
  ['bordeaux', { ville: 'bordeaux', niveau: 4, special: 'tonneauRoulant', lettre: 'E' }],
];
let campagne = 0;
for (const [nom, opt] of VILLES) {
  let max = 0;
  for (let g = 1; g <= n; g++) {
    const L = G.generer(g, opt);
    const tout = [...L.objets.map(o => o.sorte), ...Object.values(L.contenus)];
    let s = tout.reduce((a, x) => a + POINTS[x], 0);
    const nb = x => tout.filter(y => y === x).length;
    s += 300 * Math.min(nb('suze'), nb('citron'), nb('glacon'));                 // Suze Tonic
    s += 200 * (nb('carafe') + nb('mignonnette'));                                // taille déjà prise
    s += 50 * L.tiles.filter(t => t === G.T.CAISSE).length;                       // caisses cassées
    s += 50 * L.ennemis.length * 2;                                               // écrasés (+ marge ennemis renversés)
    s += 500 + 5 * 200 + (opt.lettre === 'E' ? 1000 : 0);                         // bistrot, 5 vies, SUZE complet
    max = Math.max(max, s);
  }
  campagne += max;
  console.log(`${nom} : ${max} points au plus · cumul campagne ${campagne}`);
}
