# Super Colette Bros.

À la recherche de la Suze perdue : un jeu de plateformes de navigateur, offert à Colette avec une bouteille de Suze.

**Cinq villes : Metz, Paris, Verdun, Marseille, Bordeaux.** Colette traverse chaque ville en cognant les blocs capsule par en dessous, ramasse bouteilles, verres, glaçons et citrons, saute sur l'eau plate et les sachets de tisane, et rejoint le bistrot.

- Bouteille de Suze +100 · citron +50 · verre +20 · glaçon +10 · ennemi écrasé +50
- Cacahuète : +1 vie · bouteille dorée : invincible 8 secondes
- Suze + citron + glaçon en moins de 6 secondes : **Suze Tonic !** +300

**Jouer** : https://joaofmsilva1979.github.io/super-colette-bros/ (s'installe comme une appli, en paysage)

**Commandes** : ← → pour marcher, ↑ ou Espace pour sauter (maintenir pour sauter plus haut), P pause, R recommencer, M son. Sur téléphone : ◀ ▶ à gauche, toucher la moitié droite pour sauter.

Le parcours change à chaque partie (`?graine=123` pour rejouer le même). Vérification : `node tools/check-seeds.mjs`.

**Version** : affichée en bas à gauche de l'écran titre. Elle vient du numéro `gen.js?v=N` de `index.html`, à monter avec `CACHE` et `FILES` dans `sw.js`.

**Confidentialité, éthique, mentions légales** : `confidentialite.html`, ouverte depuis l'écran titre. Si le jeu garde ou envoie une donnée de plus, mettre la page et sa date à jour dans le même commit.

**Classement commun** : `serveur/` (Cloudflare Worker + D1), mode d'emploi dans `serveur/README.md`.

Usage privé, non commercial. Suze est une marque de Pernod Ricard ; ce jeu n'a rien d'officiel.
