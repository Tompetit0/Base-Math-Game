#!/usr/bin/env node
/* Génère l'empreinte SHA-256 salée d'un code de déblocage.
 * Usage : node tests/hash-code.mjs "NouveauCode"
 * Reportez ensuite la valeur dans RANKS[id].unlock.hash (assets/js/data.js).
 */
import { sha256Hex } from '../assets/js/hash.js';

const SALT = 'math-academy::v1::';
const raw = process.argv.slice(2).join(' ');
if (!raw.trim()) {
  console.error('Usage : node tests/hash-code.mjs "NouveauCode"');
  process.exit(1);
}
console.log(sha256Hex(SALT + raw.trim().toLowerCase()));
