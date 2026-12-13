// Générateur de villes : une graine donne toujours le même parcours.
// Chargé par index.html et par tools/check-seeds.mjs (Node), donc sans dépendance au navigateur.
(function (root) {
  'use strict';
  const TILE = 64, ROWS = 12, CHUNK = 20, SOL = 9;
  const T = { VIDE: 0, SOL: 1, TERRE: 2, BRIQUE: 3, CAPSULE: 4, CAPSULE_VIDE: 5, TONNEAU: 6, PIERRE: 7, CAISSE: 8 };
  // Limites tirées de la physique de Colette (saut ≈ 250 px de haut, ≈ 300 px de portée) : un trou de 3 tuiles = 192 px
  // Colette grande (carafe) mesure 135 px : il lui faut 3 tuiles libres sous un plafond
  const MAX_TROU = 3, MAX_MARCHE = 2, HAUTEUR_COLETTE = 3;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // Options du monde en cours : niveau (0 = Metz) et ennemi propre à la ville.
  // Metz ne tire aucun nombre aléatoire de plus : ses parcours restent ceux de la v1.
  let OPT = {};
  function sorteEnnemi(rng, base) { return OPT.special && rng() < 0.4 ? OPT.special : base; }
  function chunkVide() {
    return { sol: new Array(CHUNK).fill(SOL), solides: [], objets: [], ennemis: [], deco: [] };
  }
  const entier = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  const pioche = (rng, tab) => tab[Math.floor(rng() * tab.length)];
  function contenuCapsule(rng) {
    const r = rng();
    return r < 0.5 ? 'suze' : r < 0.62 ? 'carafe' : r < 0.8 ? 'citron' : r < 0.9 ? 'cacahuete' : 'doree';
  }
  function rangeeDeBlocs(rng, ch, c0, longueur, ligne) {
    const capsuleForcee = entier(rng, 0, longueur - 1);
    for (let i = 0; i < longueur; i++) {
      const capsule = i === capsuleForcee || rng() < 0.3;
      // un bloc sur deux est une caisse : Colette grande la casse, petite la fait seulement bouger
      ch.solides.push({ c: c0 + i, r: ligne, t: capsule ? T.CAPSULE : rng() < 0.5 ? T.CAISSE : T.BRIQUE, contenu: capsule ? contenuCapsule(rng) : null });
    }
  }
  function arcDeGlacons(ch, c0, n, ligneBase) {
    for (let i = 0; i < n; i++) {
      const lever = Math.round(Math.sin(Math.PI * (i + 0.5) / n) * 1.5);
      ch.objets.push({ c: c0 + i, r: ligneBase - lever, sorte: 'glacon' });
    }
  }
  function decoAuSol(rng, ch, cols) {
    for (const c of cols) if (rng() < 0.5) ch.deco.push({ c, sorte: pioche(rng, ['lampadaire', 'arbre', 'fleurs', 'banc', 'lampadaire']) });
  }

  // Chaque patron commence et finit au niveau du sol (ligne 9) : deux patrons s'enchaînent toujours.
  const PATRONS = {
    plat(rng, ch, diff) {
      rangeeDeBlocs(rng, ch, entier(rng, 5, 8), entier(rng, 1, 5), SOL - 4);
      if (rng() < 0.6) arcDeGlacons(ch, 13, 4, SOL - 2);
      if (rng() < 0.35 + diff * 0.5) ch.ennemis.push({ c: entier(rng, 14, 17), sorte: sorteEnnemi(rng, rng() < 0.6 ? 'eau' : 'tisane') });
      decoAuSol(rng, ch, [2, 11, 18]);
    },
    trou(rng, ch, diff) {
      const largeur = entier(rng, 2, MAX_TROU), debut = entier(rng, 7, 10);
      for (let c = debut; c < debut + largeur; c++) ch.sol[c] = -1;
      arcDeGlacons(ch, debut - 1, largeur + 2, SOL - 3);
      if (rng() < 0.5) rangeeDeBlocs(rng, ch, 2, entier(rng, 1, 3), SOL - 4);
      if (rng() < 0.25 + diff * 0.5) ch.ennemis.push({ c: entier(rng, 15, 17), sorte: sorteEnnemi(rng, 'eau') });
      decoAuSol(rng, ch, [1, 17]);
    },
    marches(rng, ch, diff) {
      const haut = entier(rng, 1, 2);
      for (let c = 6; c < 10; c++) ch.sol[c] = SOL - 1;
      for (let c = 10; c < 14; c++) ch.sol[c] = SOL - haut;
      if (haut === 1) for (let c = 6; c < 14; c++) ch.sol[c] = SOL - 1;
      ch.objets.push({ c: 11, r: SOL - haut - 2, sorte: 'verre' }, { c: 12, r: SOL - haut - 2, sorte: 'verre' });
      if (rng() < 0.5) ch.objets.push({ c: 8, r: SOL - 4, sorte: 'citron' });
      if (rng() < 0.3 + diff * 0.5) ch.ennemis.push({ c: entier(rng, 16, 18), sorte: sorteEnnemi(rng, rng() < 0.5 ? 'eau' : 'tisane') });
      decoAuSol(rng, ch, [2, 16]);
    },
    tonneaux(rng, ch, diff) {
      ch.solides.push({ c: 6, r: SOL - 1, t: T.TONNEAU });
      ch.solides.push({ c: 12, r: SOL - 1, t: T.TONNEAU }, { c: 12, r: SOL - 2, t: T.TONNEAU });
      if (rng() < 0.5) ch.solides.push({ c: 13, r: SOL - 1, t: T.TONNEAU });
      ch.objets.push({ c: 6, r: SOL - 3, sorte: 'glacon' }, { c: 12, r: SOL - 4, sorte: 'citron' });
      if (rng() < 0.35 + diff * 0.5) ch.ennemis.push({ c: 9, sorte: sorteEnnemi(rng, rng() < 0.5 ? 'tisane' : 'eau') });
      decoAuSol(rng, ch, [2, 17]);
    },
    // Plateforme bonus en hauteur, atteinte depuis un tonneau, loin du trou :
    // une plateforme au-dessus d'un trou couperait le saut et ferait tomber Colette.
    plateformes(rng, ch, diff) {
      ch.solides.push({ c: 5, r: SOL - 1, t: T.TONNEAU });
      for (let c = 7; c < 11; c++) ch.solides.push({ c, r: SOL - 4, t: T.PIERRE });
      ch.objets.push({ c: 8, r: SOL - 5, sorte: 'citron' }, { c: 9, r: SOL - 5, sorte: 'verre' }, { c: 10, r: SOL - 5, sorte: 'verre' });
      const largeur = entier(rng, 2, MAX_TROU);
      for (let c = 13; c < 13 + largeur; c++) ch.sol[c] = -1;
      if (rng() < 0.2 + diff * 0.4) ch.ennemis.push({ c: 18, sorte: sorteEnnemi(rng, 'eau') });
      decoAuSol(rng, ch, [2, 18]);
    },
  };
  const POIDS = [['plat', 3], ['trou', 3], ['marches', 2], ['tonneaux', 2], ['plateformes', 2]];

  function patronPondere(rng) {
    // chaque ville de plus ajoute un peu de trous
    const poids = POIDS.map(([nom, p]) => [nom, nom === 'trou' ? p + (OPT.niveau || 0) : p]);
    let total = 0; for (const [, p] of poids) total += p;
    let x = rng() * total;
    for (const [nom, p] of poids) { x -= p; if (x < 0) return nom; }
    return 'plat';
  }

  function depart(ch) {
    ch.deco.push({ c: 3, sorte: 'panneau', texte: '◀ ▶ pour marcher' });
    ch.deco.push({ c: 8, sorte: 'panneau', texte: 'Touche à droite : saut' });
    ch.solides.push({ c: 13, r: SOL - 4, t: T.CAPSULE, contenu: 'suze' });
    ch.deco.push({ c: 16, sorte: 'panneau', texte: 'Cogne les blocs par en dessous !' });
    ch.deco.push({ c: 1, sorte: 'lampadaire' }, { c: 11, sorte: 'fleurs' });
  }
  function pointDePassage(ch) {
    ch.deco.push({ c: 10, sorte: 'parasol' });
    // la carafe est garantie une fois par ville, au point de passage, entre deux caisses à essayer tout de suite
    ch.solides.push({ c: 5, r: SOL - 4, t: T.CAPSULE, contenu: 'carafe' }, { c: 4, r: SOL - 4, t: T.CAISSE }, { c: 6, r: SOL - 4, t: T.CAISSE });
    ch.solides.push({ c: 14, r: SOL - 4, t: T.CAPSULE, contenu: 'cacahuete' });
    ch.deco.push({ c: 2, sorte: 'lampadaire' }, { c: 17, sorte: 'arbre' });
  }
  function arrivee(ch) {
    ch.deco.push({ c: 13, sorte: 'bistrot' });
    ch.objets.push({ c: 4, r: SOL - 2, sorte: 'verre' }, { c: 5, r: SOL - 2, sorte: 'verre' }, { c: 6, r: SOL - 2, sorte: 'verre' });
  }

  function generer(graine, options) {
    OPT = options || {};
    const nbChunks = OPT.chunks || 12;
    const rng = mulberry32(graine);
    const cols = nbChunks * CHUNK;
    const tiles = new Uint8Array(cols * ROWS);
    const contenus = {};
    const L = { graine, ville: OPT.ville || 'metz', TILE, ROWS, cols, largeur: cols * TILE, tiles, contenus, objets: [], ennemis: [], deco: [] };
    const iPassage = Math.floor(nbChunks / 2);
    const patrons = [];
    for (let i = 0; i < nbChunks; i++) {
      const ch = chunkVide();
      let nom;
      if (i === 0) { nom = 'depart'; depart(ch); }
      else if (i === nbChunks - 1) { nom = 'arrivee'; arrivee(ch); }
      else if (i === iPassage) { nom = 'passage'; pointDePassage(ch); }
      else {
        nom = patronPondere(rng);
        if (nom === patrons[patrons.length - 1] && nom !== 'plat') nom = patronPondere(rng);
        PATRONS[nom](rng, ch, i / nbChunks + (OPT.niveau || 0) * 0.12);
      }
      patrons.push(nom);
      const base = i * CHUNK;
      for (let c = 0; c < CHUNK; c++) {
        const s = ch.sol[c];
        if (s < 0) continue;
        for (let r = s; r < ROWS; r++) tiles[r * cols + base + c] = r === s ? T.SOL : T.TERRE;
      }
      for (const s of ch.solides) {
        tiles[s.r * cols + base + s.c] = s.t;
        if (s.contenu) contenus[s.r * cols + base + s.c] = s.contenu;
      }
      ch.objets.forEach((o, k) => L.objets.push({ id: `${i}:o${k}`, c: base + o.c, r: o.r, sorte: o.sorte }));
      ch.ennemis.forEach((e, k) => L.ennemis.push({ id: `${i}:e${k}`, c: base + e.c, sorte: e.sorte }));
      ch.deco.forEach(d => L.deco.push({ c: base + d.c, sorte: d.sorte, texte: d.texte }));
      if (nom === 'passage') L.passage = { c: base + 10 };
      if (nom === 'arrivee') L.arrivee = { c: base + 14 };
    }
    L.depart = { c: 2 };
    L.patrons = patrons;
    // Un ennemi posé sur une colonne sans sol (trou) est déplacé sur le sol le plus proche
    for (const e of L.ennemis) e.r = surface(L, e.c);
    return L;
  }

  function solide(L, c, r) { return r >= 0 && r < ROWS && c >= 0 && c < L.cols && L.tiles[r * L.cols + c] !== T.VIDE; }
  // Dessus de la pile de solides qui touche le bas de l'écran (sol + tonneaux posés dessus), ou null si trou
  function surface(L, c) {
    if (!solide(L, c, ROWS - 1)) return null;
    let r = ROWS - 1;
    while (r > 0 && solide(L, c, r - 1)) r--;
    return r;
  }

  // Contraintes structurelles : renvoie la liste des problèmes (vide = parcours valide)
  function valider(L) {
    const err = [];
    const s = []; for (let c = 0; c < L.cols; c++) s.push(surface(L, c));
    for (let c = 0; c < L.cols; c++) {
      if (s[c] === null) continue;
      let libre = 0, r = s[c] - 1;
      while (r >= 0 && !solide(L, c, r)) { libre++; r--; }
      if (r >= 0 && libre < HAUTEUR_COLETTE) err.push(`colonne ${c} : plafond trop bas (${libre} tuile)`);
    }
    for (let c = 0; c < L.cols - 1; c++) {
      if (s[c] !== null && s[c + 1] !== null && s[c] - s[c + 1] > MAX_MARCHE) err.push(`colonne ${c} : marche de ${s[c] - s[c + 1]} tuiles`);
    }
    for (let c = 0; c < L.cols; c++) {
      if (s[c] !== null) continue;
      let f = c; while (f < L.cols && s[f] === null) f++;
      if (c === 0 || f >= L.cols) err.push(`trou en bord de ville (colonne ${c})`);
      else {
        if (f - c > MAX_TROU) err.push(`colonne ${c} : trou de ${f - c} tuiles`);
        if (s[c - 1] - s[f] > 1) err.push(`colonne ${c} : réception trop haute après le trou`);
        // Un solide dans la trajectoire du saut au-dessus d'un trou couperait l'élan
        for (let x = c - 1; x <= f; x++) for (let r = Math.max(0, s[c - 1] - 5); r < s[c - 1]; r++) {
          if (x !== c - 1 && x !== f && solide(L, x, r)) err.push(`colonne ${x} : obstacle au-dessus du trou`);
          if ((x === c - 1 || x === f) && r < s[x] && solide(L, x, r) && r !== s[x]) err.push(`colonne ${x} : obstacle au bord du trou`);
        }
      }
      c = f;
    }
    const pointsSurs = [L.depart.c, L.passage && L.passage.c].filter(x => x !== undefined);
    for (const e of L.ennemis) {
      if (e.r === null) err.push(`ennemi ${e.id} au-dessus d'un trou`);
      for (const p of pointsSurs) if (Math.abs(e.c - p) <= 3) err.push(`ennemi ${e.id} à moins de 3 tuiles d'un point de réapparition`);
      if (e.c < 8) err.push(`ennemi ${e.id} dans la zone de départ`);
    }
    if (!L.arrivee || s[L.arrivee.c] === null) err.push('arrivée absente ou sans sol');
    if (!L.passage || s[L.passage.c] === null) err.push('point de passage absent ou sans sol');
    if (s[L.depart.c] === null) err.push('départ sans sol');
    return err;
  }

  // Si une graine produisait un parcours invalide, on passe à la suivante (patron de secours)
  function genererValide(graine, options) {
    for (let k = 0; k < 50; k++) {
      const L = generer((graine + k) >>> 0, options);
      if (valider(L).length === 0) return L;
    }
    throw new Error('aucun parcours valide');
  }

  root.SCBGen = { generer, genererValide, valider, surface, solide, T, TILE, ROWS, CHUNK, SOL, MAX_TROU, MAX_MARCHE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
