/* Données du parcours Math Academy — Algèbre.
 * Pour ajouter une compétence : ajoutez une entrée dans NODES (même format).
 * Les codes de déblocage ne sont pas stockés en clair : seuls leurs empreintes SHA-256 salées
 * figurent dans RANKS[id].unlock.hash et MASTER_HASH (générer avec tests/hash-code.mjs).
 */

export const RANKS = [
  {
    "id": 1,
    "slug": "bronze",
    "name": "Bronze",
    "color": "#b06a3c",
    "soft": "#f4e2d4",
    "tagline": "Les fondations du calcul : priorités, puissances et facteurs premiers.",
    "motto": "Tout commence par les bases.",
    "badge": "assets/badges/1badgebronze.webp",
    "unlockBadge": null,
    "unlock": null
  },
  {
    "id": 2,
    "slug": "argent",
    "name": "Argent",
    "color": "#7d8da6",
    "soft": "#e6ebf2",
    "tagline": "Les fractions sans filet : multiplier, simplifier, diviser puis additionner.",
    "motto": "La précision avant la vitesse.",
    "badge": "assets/badges/2badgeargent.webp",
    "unlockBadge": "assets/badges/2badgeargentunlock.webp",
    "unlock": {
      "url": "https://numbas.mathcentre.ac.uk/exam/49514/argent/embed/",
      "hash": "598943e1a8acf0ae3bd58d2480ad06f5751edf2ca864d9c6b8692983f03e8007"
    }
  },
  {
    "id": 3,
    "slug": "or",
    "name": "Or",
    "color": "#bb8a17",
    "soft": "#f7ecc9",
    "tagline": "Le grand saut vers le calcul littéral, la distributivité et les premières équations.",
    "motto": "Les lettres entrent en jeu.",
    "badge": "assets/badges/3badgeor.webp",
    "unlockBadge": "assets/badges/3badgeorunlock.webp",
    "unlock": {
      "url": "https://numbas.mathcentre.ac.uk/exam/49535/or/embed/",
      "hash": "3447f4bc1af6b252ee077531a1352ccfc3aa47ec4aad1955d59e4a99387b56ba"
    }
  },
  {
    "id": 4,
    "slug": "platine",
    "name": "Platine",
    "color": "#4f93ad",
    "soft": "#dceff4",
    "tagline": "Produits remarquables, factorisation, puissances entières, racines carrées et fractions algébriques.",
    "motto": "L'élégance des identités remarquables.",
    "badge": "assets/badges/4badgeplatine.webp",
    "unlockBadge": "assets/badges/4badgeplatineunlock.webp",
    "unlock": {
      "url": "https://numbas.mathcentre.ac.uk/exam/49538/platine/embed/",
      "hash": "e0923673d3c94bff3cba9fca8340cb18a67ce4f148bf68ab181b3d736e56db36"
    }
  },
  {
    "id": 5,
    "slug": "diamant",
    "name": "Diamant",
    "color": "#3a7ee0",
    "soft": "#dde9ff",
    "tagline": "Systèmes linéaires et inéquations du premier degré.",
    "motto": "Deux inconnues, zéro problème.",
    "badge": "assets/badges/5badgediamant.webp",
    "unlockBadge": "assets/badges/5badgediamantunlock.webp",
    "unlock": {
      "url": "https://numbas.mathcentre.ac.uk/exam/49573/diamant/embed/",
      "hash": "4f2c9587fe84c166818b20ab566ffce58a1521a5d1e70d2841c074347bef8f4d"
    }
  },
  {
    "id": 6,
    "slug": "champion",
    "name": "Champion",
    "color": "#7a5bd0",
    "soft": "#e9e1fb",
    "tagline": "Équations et factorisation du deuxième degré.",
    "motto": "Le discriminant devient ton allié.",
    "badge": "assets/badges/6badgechampion.webp",
    "unlockBadge": "assets/badges/6badgechampionunlock.webp",
    "unlock": {
      "url": "https://numbas.mathcentre.ac.uk/exam/49595/champion/embed/",
      "hash": "4c7603625187f016908a5c6f6a035600f99cd8a2ff9c3fc27e2acb2383ca460a"
    }
  },
  {
    "id": 7,
    "slug": "grand-champion",
    "name": "Grand champion",
    "color": "#cf4f3f",
    "soft": "#fbe2dd",
    "tagline": "Inéquations du deuxième degré : le sommet du parcours.",
    "motto": "Tableaux de signes et sang-froid.",
    "badge": "assets/badges/7badgegrandchampion.webp",
    "unlockBadge": "assets/badges/7badgegrandchampionunlock.webp",
    "unlock": {
      "url": "https://numbas.mathcentre.ac.uk/exam/49643/grand-champion/embed/",
      "hash": "4c7603625187f016908a5c6f6a035600f99cd8a2ff9c3fc27e2acb2383ca460a"
    }
  },
  {
    "id": 8,
    "slug": "legende",
    "name": "Légende",
    "color": "#8a5cf0",
    "soft": "#ece4ff",
    "tagline": "Rang légendaire, réservé à ceux qui dominent l'algèbre.",
    "motto": "La maîtrise ultime.",
    "badge": "assets/badges/8badgelegende.webp",
    "unlockBadge": "assets/badges/8badgelegendeunlock.webp",
    "unlock": {
      "url": null,
      "hash": "a6e5db99edf49716c0a26a5d784849292050b1e57e842b050e845e6e9786f340"
    }
  }
];

export const NODES = [
  {
    "id": "12Pemdas",
    "title": "Priorités des opérations",
    "symbol": "( )",
    "summary": "Addition, soustraction, multiplication, division, puissances et parenthèses : l'ordre dans lequel tout calcul doit se faire.",
    "rank": 1,
    "prereqs": [],
    "levels": [
      {
        "n": 1,
        "title": "4 opérations de base",
        "url": "https://coopmaths.fr/alea/?uuid=4c10a&id=5C12-0&n=5&d=10&s=1&s2=false&s3=true&s4=true&i=1&cd=1&tip=0&uuid=62f66&id=4C11&n=5&d=10&s=1&s2=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=4%2520op%25C3%25A9rations%2520de%2520base"
      },
      {
        "n": 2,
        "title": "Avec des puissances",
        "url": "https://coopmaths.fr/alea/?uuid=2d79c&id=4C34&n=5&d=10&s=false&s2=3&s3=false&i=1&cd=1&tip=0&alea=27NM&v=eleve&es=21100000&title=Avec%2520des%2520puissances"
      },
      {
        "n": 3,
        "title": "Avec des parenthèses",
        "url": "https://coopmaths.fr/alea/?uuid=e61fc&id=5C12&n=4&d=10&s=2&s2=false&s3=true&s4=false&i=1&cd=1&tip=0&uuid=4c10a&id=5C12-0&n=4&d=10&s=2&s2=false&s3=true&s4=true&i=1&cd=1&tip=0&uuid=62f66&id=4C11&n=4&d=10&s=2&s2=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Avec%2520des%2520parenth%25C3%25A8ses"
      },
      {
        "n": 4,
        "title": "Plus d'opérations",
        "url": "https://coopmaths.fr/alea/?uuid=e61fc&id=5C12&n=4&d=10&s=3&s2=false&s3=true&s4=false&i=1&cd=1&tip=0&uuid=e61fc&id=5C12&n=3&d=10&s=4&s2=false&s3=true&s4=false&i=1&cd=1&tip=0&uuid=e61fc&id=5C12&n=2&d=10&s=5&s2=false&s3=true&s4=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Plus%2520d%27op%25C3%25A9rations"
      },
      {
        "n": 5,
        "title": "Attention aux pièges !",
        "url": "https://coopmaths.fr/alea/?uuid=1d078&id=4C33-0&n=5&d=10&s=2&s2=3&s3=1&s4=3&s5=2&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Attention%2520aux%2520pi%25C3%25A8ges%2520%21"
      }
    ]
  },
  {
    "id": "12P",
    "title": "Puissances naturelles",
    "symbol": "x²",
    "summary": "Comprendre ce qu'est une puissance, la calculer et la simplifier lorsque la base est la même.",
    "rank": 1,
    "prereqs": [
      "12Pemdas"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Puissance d'un nombre",
        "url": "https://coopmaths.fr/alea/?uuid=eb865&id=3C10-1&n=4&d=10&s=1&i=1&cd=1&tip=0&uuid=5d72b&id=4C32-0&n=4&d=10&s=1&i=1&cd=1&tip=0&uuid=f49ff&id=2N31-7&n=4&d=10&s=2&s2=true&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Puissance%2520d%27un%2520nombre"
      },
      {
        "n": 2,
        "title": "Puissances de même base",
        "url": "https://coopmaths.fr/alea/?uuid=bae57&id=4C33-1&n=8&d=10&s=1-2-3&s2=1&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Puissances%2520de%2520m%25C3%25AAme%2520base.%2520Tapez%2520%255E%2520pour%2520exposant"
      },
      {
        "n": 3,
        "title": "Puissance d'un produit ou quotient",
        "url": "https://coopmaths.fr/alea/?uuid=bae57&id=4C33-1&n=6&d=10&s=4-5&s2=1&i=1&cd=1&tip=0&uuid=b37ab&id=1A-C03-4&n=2&d=10&s=false&s2=false&s4=false&i=1&cd=1&tip=0&uuid=c091a&id=1A-C03-15&n=2&d=10&s=false&s2=false&s4=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Puissance%2520de%2520produit%2520ou%2520quotient.%2520Tapez%2520%255E%2520pour%2520exposant"
      },
      {
        "n": 4,
        "title": "Simplification de puissances",
        "url": "https://coopmaths.fr/alea/?uuid=bae57&id=4C33-1&n=4&d=10&s=6&s2=1&i=1&cd=1&tip=0&uuid=44f7a&id=3C1QCM-05&n=1&d=10&s=false&s2=false&s4=false&i=1&cd=1&tip=0&uuid=6b2e5&id=2N31-5&n=4&d=10&s=3&s2=4&s3=false&i=1&cd=1&tip=0&uuid=c71da&id=2N31-3&n=6&d=10&i=1&cd=1&tip=0&uuid=c72da&id=4C30-5&n=4&d=10&s=1&cd=1&tip=0&v=eleve&es=21100000&title=Simplification%2520de%2520puissances.%2520Tapez%2520%255E%2520pour%2520exposant"
      }
    ]
  },
  {
    "id": "12F",
    "title": "Facteurs premiers",
    "symbol": "2·3·5",
    "summary": "Reconnaître les nombres divisibles et décomposer un entier en produit de facteurs premiers.",
    "rank": 1,
    "prereqs": [],
    "levels": [
      {
        "n": 1,
        "title": "Critères de divisibilité",
        "url": "https://coopmaths.fr/alea/?uuid=4a128&id=5A11-3&n=5&d=10&s=3&i=1&cd=1&tip=0&uuid=d5a6d&id=2N20-2&n=4&d=10&s=true&i=1&cd=1&tip=0&uuid=424b2&id=5A11-1v2&n=1&d=10&s=1&i=1&cd=1&tip=0&uuid=424b2&id=5A11-1v2&n=1&d=10&s=2&i=1&cd=1&tip=0&uuid=424b2&id=5A11-1v2&n=1&d=10&s=3&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Crit%25C3%25A8res%2520de%2520divisibilit%25C3%25A9"
      },
      {
        "n": 2,
        "title": "Décomposition en facteurs premiers",
        "url": "https://coopmaths.fr/alea/?uuid=1b91d&id=can5C10&n=4&d=10&s=1&s2=true&s3=false&s4=false&i=1&cd=1&tip=0&uuid=7f50c&id=5A13&n=4&d=10&s=2&s2=true&s3=false&s4=false&i=1&cd=1&tip=0&uuid=1eaf7&id=4A11-0&n=4&d=10&s=3&s2=true&s3=false&s4=true&i=1&cd=1&tip=0&v=eleve&es=21100000&title=D%25C3%25A9composition%2520en%2520facteurs%2520premiers"
      }
    ]
  },
  {
    "id": "12FX",
    "title": "Multiplication Simplification Division de fractions",
    "symbol": "½ × ¾",
    "summary": "Multiplier et diviser des fractions, simplifier un résultat et multiplier une fraction par un entier.",
    "rank": 2,
    "prereqs": [
      "12Pemdas",
      "12F"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Multiplication de fractions quelconques",
        "url": "https://coopmaths.fr/alea/?uuid=07df0&id=can4C16&n=5&d=10&qcm=0&i=1&cd=1&tip=0&uuid=1894f&id=can3C22&n=3&d=10&qcm=0&i=1&cd=1&tip=0&uuid=4c878&id=can2C20&i=1&uuid=ee808&id=4C22-3&n=1&d=10&s=10&s2=2&s3=2&s4=true&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Multiplication%2520de%2520fractions%2520quelconques"
      },
      {
        "n": 2,
        "title": "Multiplication par un entier",
        "url": "https://coopmaths.fr/alea/?uuid=3a087&id=BP2AutoH26&n=6&d=10&s=3&i=1&cd=1&tip=0&uuid=daaa3&id=can6C17&i=1&uuid=2ce71&id=can6C28&i=1&v=eleve&es=21100000&title=Multiplication%2520par%2520un%2520entier"
      },
      {
        "n": 3,
        "title": "Simplification de fraction",
        "url": "https://coopmaths.fr/alea/?uuid=39c09&id=can6C54&n=5&d=10&qcm=0&i=1&cd=1&tip=0&uuid=f1208&id=can3C03&n=2&d=10&qcm=0&i=1&cd=1&tip=0&uuid=81051&id=can6C63&n=2&d=10&qcm=0&i=1&cd=1&tip=0&uuid=f8f4e&id=5N13&n=6&d=10&s=11&s2=true&i=1&cd=1&tip=0&uuid=612b9&id=4C24&n=3&d=10&s=3&s2=2-3-5-7&s3=2&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Simplification%2520de%2520fraction"
      },
      {
        "n": 4,
        "title": "Division de fractions",
        "url": "https://coopmaths.fr/alea/?uuid=374b6&id=4C23&n=6&d=10&s=6&s2=true&i=1&cd=0&tip=0&uuid=c70e1&id=can5C31&i=1&v=eleve&es=21100000&title=Division%2520de%2520fractions"
      }
    ]
  },
  {
    "id": "12FA",
    "title": "Addition de fractions",
    "symbol": "⅓ + ⅔",
    "summary": "Additionner des fractions : mêmes dénominateurs, dénominateurs compatibles, avec un entier, puis dénominateurs quelconques.",
    "rank": 2,
    "prereqs": [
      "12FX"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Mêmes dénominateurs",
        "url": "https://coopmaths.fr/alea/?uuid=6dbf3&id=can6C56&n=5&d=10&qcm=0&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Addition%2520de%2520fractions%2520au%2520m%25C3%25AAme%2520d%25C3%25A9nominateur"
      },
      {
        "n": 2,
        "title": "Dénominateurs compatibles",
        "url": "https://coopmaths.fr/alea/?uuid=058e4&id=can6C57&n=3&d=10&qcm=0&i=1&cd=1&tip=0&uuid=1b4fe&id=can4C05&n=3&d=10&qcm=0&i=1&cd=1&tip=0&uuid=da898&id=can4C07&n=3&d=10&qcm=0&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Addition%2520de%2520fractions%2520avec%2520des%2520d%25C3%25A9nominateurs%2520dont%2520l%27un%2520est%2520multiple%2520de%2520l%27autre"
      },
      {
        "n": 3,
        "title": "Avec un entier",
        "url": "https://coopmaths.fr/alea/?uuid=6317f&id=can6N20&n=3&d=10&s=2-3-4-5-6-7-8-9-10-11&s2=1-2-3-4-5-6-7-8-9&i=1&cd=1&tip=0&uuid=dd7d1&id=can6C60&n=5&d=10&qcm=0&i=1&cd=1&tip=0&uuid=1cee6&id=can6C46&i=1&v=eleve&es=21100000&title=Addition%2520de%2520fractions%2520avec%2520des%2520d%25C3%25A9nominateurs%2520dont%2520l%27un%2520est%2520multiple%2520de%2520l%27autre"
      },
      {
        "n": 4,
        "title": "Dénominateurs quelconques",
        "url": "https://coopmaths.fr/alea/?uuid=3b4d5&id=can3C20&n=2&d=10&qcm=0&i=1&cd=1&tip=0&uuid=08a2a&id=can6C58&n=6&d=10&qcm=0&i=1&cd=1&tip=0&uuid=109ad&id=can5C35&i=1&uuid=7a19b&id=can5C36&i=1&v=eleve&es=21100000&title=Addition%2520de%2520fractions%2520avec%2520des%2520d%25C3%25A9nominateurs%2520quelconques"
      },
      {
        "n": 5,
        "title": "Synthèse : opérations sur les fractions",
        "url": "https://coopmaths.fr/alea/?uuid=3a087&id=BP2AutoH26&n=4&d=10&s=4&i=1&cd=1&tip=0&uuid=1cd63&id=5C12-5&n=5&d=10&i=1&cd=1&tip=0&uuid=f7f49&id=4C23-11&n=5&d=10&s=7&i=1&cd=1&tip=0&uuid=18dde&id=4C23-2&n=5&d=10&s=0&s2=false&s3=true&i=1&cd=1&tip=0&uuid=88281&id=can3C19&n=4&d=10&qcm=0&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Synth%25C3%25A8se%2520%253A%2520op%25C3%25A9rations%2520sur%2520les%2520fractions"
      }
    ]
  },
  {
    "id": "12CL",
    "title": "Calcul littéral",
    "symbol": "3x + 2",
    "summary": "Traduire une situation par une expression littérale, puis additionner et multiplier avec des lettres.",
    "rank": 3,
    "prereqs": [
      "12P",
      "12FA"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Une lettre à la place d'un nombre",
        "url": "https://coopmaths.fr/alea/?uuid=e2e64&id=5L16&n=3&d=10&s=3&s2=true&i=1&cd=1&tip=0&alea=xE2s&uuid=79a6e&id=5L14-6&n=5&d=10&s=false&s2=true&s3=7&s4=false&s5=false&cd=1&tip=0&uuid=79a6e&id=5L14-6&n=5&d=10&s=false&s2=true&s3=7&s4=true&s5=false&cd=1&tip=0&uuid=1abc6&id=5L14-3&n=3&d=10&s2=false&s3=true&s4=2-3-4-5&cd=1&tip=0&uuid=97f1a&id=5L14-4&n=5&d=10&s=false&s3=5&i=1&cd=1&tip=0&uuid=17e39&id=5L14-1&n=3&d=10&cd=1&tip=0&uuid=4c5da&id=4L10-3&n=1&d=10&s=10&s2=1&s3=2&s4=true&cd=1&tip=0&v=eleve&es=21100000&title=Une%2520lettre%2520%25C3%25A0%2520la%2520place%2520d%27un%2520nombre"
      },
      {
        "n": 2,
        "title": "Additions ou multiplications",
        "url": "https://coopmaths.fr/alea/?uuid=85d2d&id=5L12&n=4&d=10&s=9&s2=false&i=1&cd=1&tip=0&uuid=a8ad0&id=5L12-2&n=6&d=10&s=9&s2=false&s3=1-2-3-4-5-7-9&i=1&cd=1&tip=0&uuid=a8ad0&id=5L12-2&n=6&d=10&s=9&s2=false&s3=6-8&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Additions%2520ou%2520multiplications"
      },
      {
        "n": 3,
        "title": "Additions et multiplications",
        "url": "https://coopmaths.fr/alea/?uuid=97664&id=can4L07&n=3&d=10&qcm=0&i=1&cd=1&tip=0&uuid=cc129&id=4L10-1&n=6&d=10&s=true&i=1&cd=1&tip=0&uuid=a8ad0&id=5L12-2&n=6&d=10&s=9&s2=false&s3=10&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Additions%2520et%2520multiplications"
      }
    ]
  },
  {
    "id": "12DME",
    "title": "Distributivité et mise en évidence",
    "symbol": "a(b + c)",
    "summary": "Développer avec la distributivité simple et double, gérer les signes et factoriser par mise en évidence.",
    "rank": 3,
    "prereqs": [
      "12CL"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Distributivité simple",
        "url": "https://coopmaths.fr/alea/?uuid=56a2d&id=can4L05&i=1&uuid=b87a5&id=4L10b&n=4&d=10&s=5&s2=3&s3=3&s4=3&i=1&cd=1&tip=0&uuid=db2e0&id=3AutoN13-1&n=4&d=10&s=3&s2=2&s3=6&s4=false&i=1&cd=1&tip=0&uuid=7f8e2&id=2N41-11&n=4&d=10&s=4&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Distributivit%25C3%25A9%2520simple"
      },
      {
        "n": 2,
        "title": "Double distributivité",
        "url": "https://coopmaths.fr/alea/?uuid=69fed&id=can2L13&i=1&uuid=9802c&id=3L1QCM-07&i=1&uuid=67396&id=3L11-1b&i=1&v=eleve&es=21100000&title=Double%2520distributivit%25C3%25A9"
      },
      {
        "n": 3,
        "title": "+ et - devant une parenthèse",
        "url": "https://coopmaths.fr/alea/?uuid=603a8&id=3L10&n=6&d=10&s=1-2-3-4-5-6&i=1&cd=1&tip=0&uuid=8e42a&id=can3L09&n=3&d=10&qcm=0&i=1&cd=1&tip=0&uuid=c88ba&id=3L10-2&n=6&d=10&s=11&i=1&cd=1&tip=0&uuid=d6cd2&id=can3L10&i=1&v=eleve&es=21100000&title=%252B%2520et%2520-%2520devant%2520une%2520parenth%25C3%25A8se"
      },
      {
        "n": 4,
        "title": "Mise en évidence",
        "url": "https://coopmaths.fr/alea/?uuid=0ee90&id=4L11-0&n=6&d=10&s=4&s2=4&i=1&cd=1&tip=0&uuid=dd1c9&id=4L11&n=6&d=10&s=4&s3=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Mise%2520en%2520%25C3%25A9vidence"
      },
      {
        "n": 5,
        "title": "Calculs complexes",
        "url": "https://coopmaths.fr/alea/?uuid=6df3d&id=1A-C09-9&n=3&d=10&s=false&s2=false&s4=false&i=1&cd=1&tip=0&uuid=60cc5&id=2N40-6&n=6&d=10&s=0&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Calculs%2520complexes"
      }
    ]
  },
  {
    "id": "12EQ1",
    "title": "Équations du premier degré",
    "symbol": "x = ?",
    "summary": "Résoudre une équation du premier degré : le principe d'équivalence, une ou plusieurs occurrences de l'inconnue, et des cas variés.",
    "rank": 3,
    "prereqs": [
      "12DME",
      "12CL"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Le principe fondamental",
        "url": "https://coopmaths.fr/alea/?uuid=equations&v=eleve&es=21100000&title=Appliquer%2520la%2520m%25C3%25AAme%2520op%25C3%25A9ration%2520aux%2520deux%2520membres%2520de%2520l%27%25C3%25A9galit%25C3%25A9"
      },
      {
        "n": 2,
        "title": "Une seule fois l'inconnue",
        "url": "https://coopmaths.fr/alea/?uuid=0641c&id=can4L01&n=5&d=10&s=true&s2=1&cd=1&tip=0&uuid=0641c&id=can4L01&n=5&d=10&s=true&s2=2&cd=1&tip=0&alea=NrxW&uuid=c1123&id=can2L08&n=5&d=10&qcm=0&i=1&cd=1&tip=0&alea=MMC3&uuid=eed98&id=can2L23&i=1&alea=H8r2&v=eleve&es=21100000&title=Plusieurs%2520op%25C3%25A9rations"
      },
      {
        "n": 3,
        "title": "Plusieurs fois la même inconnue",
        "url": "https://coopmaths.fr/alea/?uuid=0641c&id=can4L01&n=5&d=10&s=false&s2=3&cd=1&tip=0&uuid=b81d0&id=3L13-1&n=3&d=10&s=4&s2=false&i=1&cd=1&tip=0&uuid=3b3d9&id=2N51-5&i=1&uuid=459d1&id=1A-C10-12&n=2&d=10&s=false&s2=true&s4=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Plusieurs%2520fois%2520la%2520m%25C3%25AAme%2520inconnue"
      },
      {
        "n": 4,
        "title": "Équations du premier degré variées",
        "url": "https://coopmaths.fr/alea/?uuid=0641c&id=can4L01&n=5&d=10&s=true&s2=4&i=1&cd=1&tip=0&uuid=799c4&id=4L20&n=5&d=10&s=true&s2=8&s3=true&i=1&cd=1&tip=0&uuid=f239f&id=3L13&n=5&d=10&s=true&s2=8&s3=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=%25C3%2589quations%2520du%2520premier%2520degr%25C3%25A9%2520vari%25C3%25A9es"
      },
      {
        "n": 5,
        "title": "Multiplier par la variable ou inverser",
        "url": "https://coopmaths.fr/alea/?uuid=7959f&id=2N51-3a&n=5&d=10&s=2&i=1&cd=1&tip=0&uuid=31017&id=2N52-5&n=5&d=10&s=3&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Multiplier%2520par%2520la%2520variable%2520ou%2520inverser"
      }
    ]
  },
  {
    "id": "12PR",
    "title": "Produits remarquables",
    "symbol": "(a+b)²",
    "summary": "Développer le carré d'une somme ou d'une différence, reconnaître le binôme conjugué et développer des expressions variées.",
    "rank": 4,
    "prereqs": [
      "12EQ1"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Carré d'une somme ou différence",
        "url": "https://coopmaths.fr/alea/?uuid=67e1b&id=3L1QCM-03&n=1&d=10&s=false&s2=true&s4=false&i=1&cd=1&tip=0&uuid=04b0a&id=2N41-6&n=3&d=10&s=1&s2=1-2&i=1&cd=1&tip=0&uuid=04b0a&id=2N41-6&n=3&d=10&s=2&s2=1-2&i=1&cd=1&tip=0&uuid=04b0a&id=2N41-6&n=3&d=10&s=3&s2=1-2&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Carr%25C3%25A9%2520d%27une%2520somme%2520ou%2520d%27une%2520diff%25C3%25A9rence"
      },
      {
        "n": 2,
        "title": "Binôme conjugué",
        "url": "https://coopmaths.fr/alea/?uuid=04b0a&id=2N41-6&n=3&d=10&s=1&s2=3&i=1&cd=1&tip=0&uuid=04b0a&id=2N41-6&n=3&d=10&s=2&s2=3&i=1&cd=1&tip=0&uuid=04b0a&id=2N41-6&n=3&d=10&s=3&s2=3&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Bin%25C3%25B4me%2520conjugu%25C3%25A9"
      },
      {
        "n": 3,
        "title": "Développer des expressions variées",
        "url": "https://coopmaths.fr/alea/?uuid=7bd4f&id=2N41-6c&n=4&d=10&s=2&s2=4&s3=4&s4=4&i=1&cd=1&tip=0&uuid=889ef&id=2N41-10a&n=4&d=10&s=3-4-5-6-7-8-9-10&s2=false&s3=3&s4=true&i=1&cd=1&tip=0&uuid=1f3da&id=2N41-10b&n=4&d=10&s=3-4-5-6-7-8-9-10&s2=false&s3=3&s4=true&i=1&cd=1&tip=0&uuid=8f546&id=2N41-6d&n=4&d=10&s=2&s2=3&s3=4&s4=4&i=1&cd=1&tip=0&v=eleve&es=21100000&title=D%25C3%25A9velopper%2520des%2520expressions%2520vari%25C3%25A9es"
      }
    ]
  },
  {
    "id": "12Facto",
    "title": "Factorisation",
    "symbol": "k(a+b)",
    "summary": "Factoriser pas à pas : une méthode à la fois, puis des expressions plus complexes ou enchaînées.",
    "rank": 4,
    "prereqs": [
      "12PR",
      "12EQ1"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Une à la fois",
        "url": "https://coopmaths.fr/alea/?uuid=81fd2&id=3L12&uuid=0bd00&id=2N41-7&uuid=a1cb3&id=can2L12&n=5&d=10&qcm=0&cd=1&tip=0&uuid=51360&id=3L11-6&v=eleve&es=21100000&title=Une%2520%25C3%25A0%2520la%2520fois"
      },
      {
        "n": 2,
        "title": "Plus complexes ou enchaînées",
        "url": "https://coopmaths.fr/alea/?uuid=0bd00&id=2L12-9&n=5&d=10&s=3&i=1&cd=1&alea=SRu0&uuid=47f20&id=2L12-8&n=5&d=10&s=1-3-5-6-8-9-10&i=1&cd=1&tip=0&alea=taY3&uuid=c4b73&id=3L12-2&n=5&d=10&s=3&s2=2&s3=2&s4=2&s5=true&cd=1&tip=0&alea=2QAY&v=eleve&title=Plus+complexes+ou+encha%C3%AEn%C3%A9es+%28dernier+exercice+non+interactif%29&es=01100000"
      }
    ]
  },
  {
    "id": "3PE",
    "title": "Puissances entières",
    "symbol": "2⁻³",
    "summary": "Comprendre et manipuler les exposants négatifs et les propriétés des puissances.",
    "rank": 4,
    "prereqs": [
      "12PR"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Puissances négatives",
        "url": "https://coopmaths.fr/alea/?uuid=eb865&id=3C10-1&n=4&d=10&s=2&cd=1&tip=0&uuid=0aa94&id=can2C28&n=4&d=10&qcm=0&cd=1&tip=0&v=eleve&es=21100000&title=Exposants%2520n%25C3%25A9gatifs"
      },
      {
        "n": 2,
        "title": "Propriétés des puissances",
        "url": "https://coopmaths.fr/alea/?uuid=fc2e8&id=2N31-10&n=5&d=10&i=1&cd=1&tip=0&uuid=2137a&id=1A-C03-12&n=1&d=10&s=false&s2=true&s4=false&i=1&cd=1&tip=0&uuid=3f994&id=1A-C03-6&i=1&uuid=3625c&id=can2C30&n=2&d=10&qcm=0&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Propri%25C3%25A9t%25C3%25A9s%2520des%2520puissances"
      }
    ]
  },
  {
    "id": "3Rac",
    "title": "Racines carrées",
    "symbol": "√x",
    "summary": "Comprendre la racine carrée, simplifier une racine, rendre un dénominateur rationnel et calculer avec des racines.",
    "rank": 4,
    "prereqs": [
      "12PR",
      "3PE"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Comprendre les racines carrées",
        "url": "https://coopmaths.fr/alea/?uuid=f5cbd&id=4G20-2&n=1&d=10&s=2&s2=1&s3=false&cd=1&tip=0&uuid=f5cbd&id=4G20-2&n=3&d=10&s=1&s2=1&s3=false&cd=1&tip=0&uuid=ed2ed&id=2N12-3&i=1&uuid=55cc0&id=2N32-1&i=1&v=eleve&es=21100000&title=Comprendre%2520les%2520racines%2520carr%25C3%25A9es"
      },
      {
        "n": 2,
        "title": "Simplifier une racine carrée",
        "url": "https://coopmaths.fr/alea/?uuid=d9495&id=2N32-3&n=6&d=10&s=2&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Simplifier%2520une%2520racine%2520carr%25C3%25A9e"
      },
      {
        "n": 3,
        "title": "Rendre un dénominateur rationnel",
        "url": "https://coopmaths.fr/alea/?uuid=4771d&id=2N32-7&n=5&d=10&s=1&i=1&cd=1&tip=0&uuid=4771d&id=2N32-7&n=3&d=10&s=2&i=1&cd=1&tip=0&uuid=4771d&id=2N32-7&n=2&d=10&s=3&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Rendre%2520un%2520d%25C3%25A9nominateur%2520rationnel"
      },
      {
        "n": 4,
        "title": "Des racines carrées dans des calculs",
        "url": "https://coopmaths.fr/alea/?uuid=27f5c&id=can2C14&n=5&d=10&qcm=0&i=1&cd=1&tip=0&uuid=a2d6a&id=can3C09&n=3&d=10&qcm=0&i=1&cd=1&tip=0&uuid=660de&id=2N32-5&n=3&d=10&s=1&i=1&cd=1&tip=0&uuid=660de&id=2N32-5&n=3&d=10&s=2&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Des%2520racines%2520carr%25C3%25A9es%2520dans%2520des%2520calculs"
      },
      {
        "n": 5,
        "title": "Simplifier des expressions avec racines",
        "url": "https://coopmaths.fr/alea/?uuid=3a350&id=can2C08&n=3&d=10&qcm=0&i=1&cd=1&tip=0&uuid=99b29&id=2N32-2&n=3&d=10&s=1&i=1&cd=1&tip=0&uuid=12b72&id=2N32-4&n=3&d=10&s=2&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Simplifier%2520des%2520expressions%2520avec%2520racines"
      }
    ]
  },
  {
    "id": "3FA",
    "title": "Fractions algébriques",
    "symbol": "a / b",
    "summary": "Mettre des fractions algébriques au même dénominateur et les utiliser pour résoudre des équations.",
    "rank": 4,
    "prereqs": [
      "12Facto"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Mise au même dénominateur",
        "url": "https://coopmaths.fr/alea/?uuid=90725&id=1A-C02-3&n=2&d=10&s=false&s2=true&s4=false&i=1&cd=1&tip=0&uuid=641bc&id=2N41-8&n=4&d=10&s=1&i=1&cd=1&tip=0&uuid=641bc&id=2N41-8&n=4&d=10&s=2&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Mise%2520au%2520m%25C3%25AAme%2520d%25C3%25A9nominateur"
      },
      {
        "n": 2,
        "title": "Pour résoudre des équations",
        "url": "https://coopmaths.fr/alea/?uuid=31017&id=2N52-5&n=3&d=10&s=1&i=1&cd=1&tip=0&uuid=31017&id=2N52-5&n=2&d=10&s=2&i=1&cd=1&tip=0&v=eleve&es=21100000&title=%25C3%2589quations%2520avec%2520fractions%2520alg%25C3%25A9briques"
      }
    ]
  },
  {
    "id": "3SYS",
    "title": "Systèmes linéaires",
    "symbol": "x + y = 5",
    "summary": "Résoudre un système de deux équations à deux inconnues par substitution puis par combinaisons linéaires.",
    "rank": 5,
    "prereqs": [
      "12EQ1"
    ],
    "levels": [
      {
        "n": 1,
        "title": "par substitution",
        "url": "https://coopmaths.fr/alea/?uuid=ccb71&id=2G34-3&n=1&d=10&s=1&cd=1&tip=0&alea=2VsK&uuid=521b6&id=2G34-7&n=2&d=10&s=1&cd=1&tip=0&alea=asRH&uuid=521b6&id=2G34-7&n=2&d=10&s=2&cd=1&tip=0&alea=9GPR&v=eleve&es=21100000&title=Syst%25C3%25A8mes%2520lin%25C3%25A9aires%2520%253A%2520r%25C3%25A9solution%2520par%2520substitution"
      },
      {
        "n": 2,
        "title": "par combinaisons linéaires",
        "url": "https://coopmaths.fr/alea/?uuid=ccb71&id=2G34-3&n=1&d=10&s=2&i=1&cd=1&tip=0&uuid=5179b&id=2G34-5&n=2&d=10&s=1&s2=false&s3=false&i=1&cd=1&tip=0&uuid=5179b&id=2G34-5&n=2&d=10&s=2&s2=false&s3=false&i=1&cd=1&tip=0&uuid=5179b&id=2G34-5&n=1&d=10&s=3&s2=false&s3=false&i=1&cd=1&tip=0&uuid=5179b&id=2G34-5&n=1&d=10&s=3&s2=true&s3=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Syst%25C3%25A8mes%2520lin%25C3%25A9aires%2520%253A%2520r%25C3%25A9solution%2520par%2520combinaisons%2520lin%25C3%25A9aires"
      }
    ]
  },
  {
    "id": "3INEQ",
    "title": "Inéquations du premier degré",
    "symbol": "x < 5",
    "summary": "Résoudre des inéquations du premier degré en une opération, puis en plusieurs opérations.",
    "rank": 5,
    "prereqs": [
      "12EQ1"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Avec une opération",
        "url": "https://coopmaths.fr/alea/?uuid=e7754&id=can3L04&n=2&d=10&i=1&cd=1&tip=0&uuid=e6c95&id=1A-C10-15&i=1&uuid=bc1e4&id=2N60-4&n=5&d=10&s=true&s2=1&i=1&cd=1&tip=0&v=eleve&es=21100000&title=In%25C3%25A9quations%2520du%2520premier%2520degr%25C3%25A9%2520avec%2520une%2520op%25C3%25A9ration"
      },
      {
        "n": 2,
        "title": "Avec plusieurs opérations",
        "url": "https://coopmaths.fr/alea/?uuid=96a78&id=can2L05&n=1&d=10&qcm=0&i=1&cd=1&tip=0&uuid=bc1e4&id=2N60-4&n=3&d=10&s=true&s2=2&i=1&cd=1&tip=0&uuid=94237&id=can2L21&n=2&d=10&qcm=0&i=1&cd=1&tip=0&uuid=bc1e4&id=2N60-4&n=3&d=10&s=true&s2=3-4&i=1&cd=1&tip=0&v=eleve&es=21100000&title=In%25C3%25A9quations%2520du%2520premier%2520degr%25C3%25A9%2520avec%2520plusieurs%2520op%25C3%25A9ration"
      }
    ]
  },
  {
    "id": "4EQ2",
    "title": "Équations du deuxième degré",
    "symbol": "Δ",
    "summary": "Résoudre des équations du deuxième degré : sans discriminant, avec discriminant, en se ramenant à la forme générale, puis en choisissant la bonne méthode.",
    "rank": 6,
    "prereqs": [
      "3Rac"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Sans discriminant",
        "url": "https://coopmaths.fr/alea/?uuid=e1e6d&id=1A-C10-1&n=4&d=10&s=false&s2=true&s4=false&cd=1&tip=0&uuid=8d5ec&id=1A-C10-2&n=4&d=10&qcm=1&cd=1&tip=0&v=eleve&es=21100000&title=%25C3%2589quations%2520du%2520deuxi%25C3%25A8me%2520degr%25C3%25A9%2520sans%2520discriminant"
      },
      {
        "n": 2,
        "title": "Avec discriminant",
        "url": "https://coopmaths.fr/alea/?uuid=731f0&id=1AL20-10&n=2&d=10&s=2&i=1&cd=1&tip=0&uuid=731f0&id=1AL20-10&n=2&d=10&s=3&i=1&cd=1&tip=0&uuid=cf78f&id=1AL23-21&n=5&d=10&i=1&cd=1&tip=0&v=eleve&es=21100000&title=R%25C3%25A9soudre%2520des%2520%25C3%25A9quations%2520du%2520deuxi%25C3%25A8me%2520degr%25C3%25A9%2520avec%2520discriminant"
      },
      {
        "n": 3,
        "title": "Se ramener à la forme générale",
        "url": "https://coopmaths.fr/alea/?uuid=1be55&id=1AL23-22&n=4&d=10&s=4&s2=1&s3=2&cd=1&tip=0&uuid=1be55&id=1AL23-22&n=4&d=10&s=4&s2=2-3&s3=2&cd=1&tip=0&uuid=1be55&id=1AL23-22&n=4&d=10&s=4&s2=4&s3=3-4&cd=1&tip=0&v=eleve&es=21100000&title=Se%2520ramener%2520%25C3%25A0%2520la%2520forme%2520g%25C3%25A9n%25C3%25A9rale%2520des%2520%25C3%25A9quations%2520du%2520deuxi%25C3%25A8me%2520degr%25C3%25A9"
      },
      {
        "n": 4,
        "title": "À chaque équation sa méthode",
        "url": "https://coopmaths.fr/alea/?uuid=1be55&id=1AL23-22&alea=OwAs&uuid=f239f&id=3L13&alea=ffyQ&uuid=31017&id=2N52-5&alea=x2be&v=eleve&es=31100000&title=%C3%80%2520chaque%2520%25C3%25A9quation%2520sa%2520m%25C3%25A9thode"
      }
    ]
  },
  {
    "id": "4Facto2",
    "title": "Factorisation du deuxième degré",
    "symbol": "(x−r₁)(x−r₂)",
    "summary": "Factoriser un polynôme du deuxième degré et enchaîner plusieurs méthodes de factorisation.",
    "rank": 6,
    "prereqs": [
      "4EQ2",
      "3FA"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Factoriser le 2e degré",
        "url": "https://coopmaths.fr/alea/?uuid=a8e1b&id=1AL21-41&n=5&d=10&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Factoriser%2520un%2520polyn%25C3%25B4me%2520du%2520deuxi%25C3%25A8me%2520degr%25C3%25A9"
      },
      {
        "n": 2,
        "title": "Plein de méthodes de factorisation",
        "url": "https://coopmaths.fr/alea/?uuid=a8e1b&id=1AL21-41&n=5&d=10&cd=1&tip=0&uuid=c4b73&id=3L12-2&n=5&d=10&s=8&s2=1&s3=2&s4=1&s5=true&i=1&cd=1&tip=0&v=eleve&es=20100000&title=Plein%2520de%2520m%25C3%25A9thodes%2520de%2520factorisations%2520%21"
      }
    ]
  },
  {
    "id": "4INEQ2",
    "title": "Inéquations du deuxième degré",
    "symbol": "x² < 9",
    "summary": "Résoudre des inéquations du deuxième degré, du premier degré avec un tableau de signes, et choisir le bon outil au bon moment.",
    "rank": 7,
    "prereqs": [
      "4Facto2",
      "4EQ2",
      "3INEQ"
    ],
    "levels": [
      {
        "n": 1,
        "title": "Une inéquation générale du 2e degré",
        "url": "https://coopmaths.fr/alea/?uuid=77bcc&id=1AL23-40&n=5&d=10&cd=1&tip=0&v=eleve&es=20100000&title=R%25C3%25A9soudre%2520une%2520in%25C3%25A9quation%2520du%2520deuxi%25C3%25A8me%2520degr%25C3%25A9"
      },
      {
        "n": 2,
        "title": "Du 1er degré avec tableau de signes",
        "url": "https://coopmaths.fr/alea/?uuid=cf226&id=1A-C14-1&n=3&d=10&s=false&s2=true&s4=false&cd=1&tip=0&uuid=d7ba2&id=1A-C14-4&n=4&d=10&s=false&s2=false&s4=false&cd=1&tip=0&v=eleve&es=21100000&title=Du%25201er%2520degr%25C3%25A9%2520avec%2520tableau%2520de%2520signes"
      },
      {
        "n": 3,
        "title": "Utiliser le bon outil au bon moment",
        "url": "https://coopmaths.fr/alea/?uuid=b9252&id=1AL23-41&n=6&d=10&i=1&cd=1&tip=0&uuid=bc1e4&id=2N60-4&i=1&uuid=1be55&id=1AL23-22&n=2&d=10&s=4&s2=4&s3=5&i=1&cd=1&tip=0&uuid=f239f&id=3L13&n=3&d=10&s=true&s2=8&s3=true&i=1&cd=1&tip=0&uuid=77bcc&id=1AL23-40&n=2&d=10&i=1&cd=1&tip=0&v=eleve&es=31100000&title=Utiliser%2520le%2520bon%2520outil%2520au%2520bon%2520moment"
      },
      {
        "n": 4,
        "title": "Vers plus d'inéquations",
        "url": "https://coopmaths.fr/alea/?uuid=fa1c5&id=2N61-2&n=2&d=10&s=1&s2=false&i=1&cd=1&tip=0&uuid=fa1c5&id=2N61-2&n=2&d=10&s=3&s2=false&i=1&cd=1&tip=0&uuid=fa1c5&id=2N61-2&n=2&d=10&s=2&s2=false&i=1&cd=1&tip=0&uuid=fa1c5&id=2N61-2&n=2&d=10&s=4&s2=false&i=1&cd=1&tip=0&uuid=0c09b&id=2N61-4&n=2&d=10&s=1&s2=false&i=1&cd=1&tip=0&uuid=0c09b&id=2N61-4&n=2&d=10&s=2&s2=false&i=1&cd=1&tip=0&uuid=0c09b&id=2N61-4&n=2&d=10&s=3&s2=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=Vers%2520plus%2520d%27in%25C3%25A9quations"
      },
      {
        "n": 5,
        "title": "Inéquations complexes",
        "url": "https://coopmaths.fr/alea/?uuid=fa1c5&id=2N61-2&n=2&d=10&s=5&s2=false&i=1&cd=1&tip=0&uuid=0c09b&id=2N61-4&n=2&d=10&s=4&s2=false&i=1&cd=1&tip=0&uuid=0c09b&id=2N61-4&n=3&d=10&s=5&s2=false&i=1&cd=1&tip=0&v=eleve&es=21100000&title=In%25C3%25A9quations%2520complexes"
      }
    ]
  }
];

export const MASTER_HASH = '9f4a061a2ca71bf1f687860a311516a76059fd006e1ef7f29f14ab9862821a83';

export const TOTAL_LEVELS = NODES.reduce((sum, node) => sum + node.levels.length, 0);
export const NODES_BY_ID = Object.fromEntries(NODES.map((node) => [node.id, node]));
export const RANKS_BY_ID = Object.fromEntries(RANKS.map((rank) => [rank.id, rank]));
