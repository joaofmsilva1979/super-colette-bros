# Classement commun — service Cloudflare

Adresse : https://colette-classement.joaofmsilva1979.workers.dev/scores
Compte : Cloudflare de João (offre gratuite). Base D1 `colette-classement`, région Europe de l'Ouest.

## Ce qui est gardé
Pseudo, score, dernière ville, durée de la partie, date, et une empreinte de l'adresse IP (SHA-256 salé, 24 caractères) qui sert seulement à limiter les envois. Jamais l'adresse IP elle-même, ni e-mail, ni compte.

Toutes les 15 minutes, un cron (`scheduled` dans worker.js, `[triggers]` dans wrangler.toml) vide les empreintes de plus d'une heure. C'est un UPDATE : aucun score n'est supprimé. La page `confidentialite.html` le promet : ne pas retirer l'un sans changer l'autre.

## Règles (worker.js)
- Envoi accepté seulement depuis le jeu (github.io, ou 127.0.0.1:8765 en test).
- Score ≤ 8 000 × nombre de villes jouées (6 300 au plus mesuré par ville sur 300 graines).
- Au moins 5 s de jeu, au plus 150 points par seconde.
- Un envoi toutes les 20 s par appareil.
- Pseudo : 2 à 12 lettres, chiffres, espaces, tirets ; liste de mots refusés.

## Commandes (depuis ce dossier, après `npx wrangler login`)
Déployer après une modification :

    npx wrangler deploy

Voir les 20 meilleurs scores :

    npx wrangler d1 execute colette-classement --remote --command "SELECT id, pseudo, score, ville, cree_le FROM scores ORDER BY score DESC LIMIT 20"

Effacer un score (remplacer 12 par son id) :

    npx wrangler d1 execute colette-classement --remote --command "DELETE FROM scores WHERE id = 12"

Effacer tous les scores d'un pseudo :

    npx wrangler d1 execute colette-classement --remote --command "DELETE FROM scores WHERE pseudo = 'Pseudo'"

## Tester en local
    printf 'SEL=sel-de-test-local\n' > .dev.vars
    npx wrangler d1 execute colette-classement --local --file schema.sql
    npx wrangler dev --local --port 8787 --ip 127.0.0.1

Tester l'effacement : ajouter `--test-scheduled` à `wrangler dev`, puis `curl "http://127.0.0.1:8787/__scheduled?cron=*/15+*+*+*+*"`.

Pour jouer avec ce service, ouvrir le jeu avec `?classement=http://127.0.0.1:8787/scores`.
