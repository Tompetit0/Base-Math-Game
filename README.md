# Math Academy — Algèbre

Refonte complète du parcours d'algèbre [Math-Academy-Algebre](https://ydrae.github.io/Math-Academy-Algebre/), en ligne sur **https://math.waino.be**.

Application 100 % statique, sans dépendance ni étape de build : HTML, CSS et modules ES natifs.

## Contenu pédagogique conservé

- **18 compétences** et **62 niveaux d'exercices** (iframes CoopMaths), répartis sur **8 rangs** : Bronze, Argent, Or, Platine, Diamant, Champion, Grand champion, Légende.
- **6 tests de rang Numbas** (Argent → Grand champion), codes secrets et code maître (accès direct au rang Légende). Les codes ne figurent jamais en clair dans le site : seules leurs empreintes SHA-256 salées sont embarquées, et la saisie reste insensible à la casse et aux espaces.
- **Badges** d'origine optimisés en WebP (`assets/badges/`).
- **Progression des élèves préservée** : la sauvegarde reste sous la clé `localStorage` `math_academy_save`. L'ancien format `{ currentRank, nodes: { code: { currentLevel } } }` est migré automatiquement et sans perte au format v2 (niveaux validés explicites, dates de rang, réglages).
- Deux URL CoopMaths cassées dans la version d'origine ont été réparées (niveau 2 de `12Facto`, niveau 4 de `4EQ2`).

## Nouveautés

- Parcours vertical par rang avec jalons, prérequis, pips de niveaux et cartes de compétences.
- Bouton **Continuer** intelligent, statistiques globales, fiche détaillée par compétence.
- Atelier d'exercices plein écran : chargement, rechargement, nouvel onglet, navigation niveau précédent/suivant, validation explicite par niveau (et retrait possible).
- Fenêtre **Mes rangs**, déblocage par test Numbas ou code secret, célébrations (confettis + son) à la maîtrise d'une compétence ou à la promotion d'un rang.
- Thème clair / sombre / automatique sans flash, effets sonores (WebAudio), réglages, **export / import JSON**, réinitialisation avec confirmation.
- PWA installable (manifest, service worker, mode hors-ligne sur la coquille et les ressources locales), favicon et icônes personnalisés, image Open Graph.
- Accessibilité : piège de focus, fermeture par Échap, libellés ARIA, respect de `prefers-reduced-motion`, contrastes soignés.

## Structure

```
index.html                  coquille statique (aucun script inline)
manifest.webmanifest        manifest PWA
sw.js                       service worker (cache local, jamais les iframes tierces)
favicon.ico
assets/
  css/fonts.css             @font-face auto-hébergées (Fraunces + Manrope)
  css/style.css             styles complets (thèmes clair/sombre, responsive)
  js/theme-init.js          application du thème avant le premier rendu
  js/data.js                rangs, compétences, niveaux, URL, empreintes des codes
  js/store.js               état, persistance, migration v1 → v2, export/import
  js/hash.js                SHA-256 synchrone (vérification des codes sans stockage en clair)
  js/fx.js                  icônes, toasts, confettis, carillon WebAudio
  js/render.js              rendu HTML (en-tête, héros, parcours, fiche, modales…)
  js/app.js                 orchestration, calques, focus, atelier, événements
  badges/                   badges WebP optimisés
  fonts/                    polices woff2 (latin + latin-ext)
  icons/                    favicon SVG, icônes PNG/ICO
  img/og-cover.png          image de partage 1200×630
tests/store.test.mjs        tests unitaires Node (données, migration, codes, import…)
tests/hash-code.mjs         outil : génère l'empreinte d'un nouveau code à placer dans data.js
```

## Développement local

```bash
python3 -m http.server 8765 --bind 127.0.0.1
# http://127.0.0.1:8765/
```

Tests unitaires (aucune dépendance) :

```bash
node --test tests/
```

Générer l'empreinte d'un nouveau code de déblocage :

```bash
node tests/hash-code.mjs "NouveauCode"
```

## Déploiement

Le site est entièrement statique : il suffit de copier `index.html`, `manifest.webmanifest`, `sw.js`, `favicon.ico` et le dossier `assets/` à la racine de n'importe quel hébergement statique (hébergement classique, nginx, Apache, GitHub Pages, Netlify…). Aucun serveur applicatif ni base de données n'est nécessaire ; les exercices CoopMaths et les tests Numbas sont chargés depuis leurs sites respectifs.

- Servir le site en **HTTPS** pour que le service worker et l'installation PWA fonctionnent.
- Autoriser l'affichage du site dans des iframes uniquement pour `coopmaths.fr` et `numbas.mathcentre.ac.uk` si une politique CSP est mise en place.
- Lors d'une mise à jour des fichiers, incrémenter `VERSION` dans `sw.js`, les paramètres `?v=` dans `index.html` et les imports entre modules JS pour éviter les anciens caches.
- Les tests et le README ne sont pas nécessaires en production.

---

*Ce projet a été réalisé avec l'aide de l'intelligence artificielle (IA).*
