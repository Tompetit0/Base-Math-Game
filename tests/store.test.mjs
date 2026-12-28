import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

class MemoryStorage {
  #data = new Map();
  getItem(key) {
    return this.#data.has(key) ? this.#data.get(key) : null;
  }
  setItem(key, value) {
    this.#data.set(key, String(value));
  }
  removeItem(key) {
    this.#data.delete(key);
  }
  clear() {
    this.#data.clear();
  }
}

const storage = new MemoryStorage();
globalThis.localStorage = storage;

const data = await import('../assets/js/data.js');
const store = await import('../assets/js/store.js');
const { NODES, RANKS, TOTAL_LEVELS, MASTER_HASH, NODES_BY_ID } = data;
const { sha256Hex } = await import('../assets/js/hash.js');

beforeEach(() => {
  storage.clear();
  store.loadState();
});

test('intégrité des données : 18 compétences, 8 rangs, 62 niveaux', () => {
  assert.equal(NODES.length, 18);
  assert.equal(RANKS.length, 8);
  assert.equal(TOTAL_LEVELS, 62);
  assert.equal(new Set(NODES.map((node) => node.id)).size, 18);
  assert.deepEqual(RANKS.map((rank) => rank.id), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(RANKS[0].unlockBadge, null);
  assert.match(MASTER_HASH, /^[0-9a-f]{64}$/);
  for (const rank of RANKS) {
    assert.ok(rank.name && rank.tagline && rank.motto && rank.badge.startsWith('assets/badges/'));
    if (rank.id > 1) {
      assert.ok(rank.unlock && rank.unlock.hash, `empreinte du code du rang ${rank.id}`);
      assert.match(rank.unlock.hash, /^[0-9a-f]{64}$/);
      assert.equal('code' in rank.unlock, false, `aucun code en clair pour le rang ${rank.id}`);
    }
  }
  for (const node of NODES) {
    assert.ok(node.levels.length > 0);
    assert.equal(new Set(node.levels.map((level) => level.n)).size, node.levels.length);
    for (const level of node.levels) {
      assert.match(level.url, /^https:\/\/(www\.)?coopmaths\.fr\//, `${node.id} niveau ${level.n}`);
    }
    for (const prereq of node.prereqs) {
      assert.ok(NODES_BY_ID[prereq], `prérequis ${prereq} de ${node.id}`);
      assert.ok(NODES_BY_ID[prereq].rank <= node.rank, `prérequis ${prereq} avant ${node.id}`);
    }
  }
  assert.equal(NODES.filter((node) => node.prereqs.length === 0).length, 2);
  for (const rank of RANKS.slice(1, 7)) {
    assert.match(rank.unlock.url, /^https:\/\/numbas\.mathcentre\.ac\.uk\/exam\/\d+\/[a-z-]+\/embed\/$/);
  }
  assert.equal(RANKS[7].unlock.url, null);
});

test('SHA-256 conforme et aucun code en clair dans les fichiers servis', async () => {
  const { createHash } = await import('node:crypto');
  const { readFileSync, readdirSync } = await import('node:fs');
  const samples = ['', 'abc', 'math-academy::v1::thune', 'é à ç — test', 'a'.repeat(1000), 'x'.repeat(55), 'y'.repeat(56)];
  for (const sample of samples) {
    const expected = createHash('sha256').update(sample, 'utf8').digest('hex');
    assert.equal(sha256Hex(sample), expected);
  }

  const files = [
    'index.html',
    'manifest.webmanifest',
    'sw.js',
    ...readdirSync('assets/js').filter((f) => f.endsWith('.js')).map((f) => `assets/js/${f}`),
  ];
  const forbidden = ['thune', 'ornicar', 'dj', 'rihanna', 'coeur-de-lion', 'excalibur', 'enseignant'];
  for (const file of files) {
    const content = readFileSync(file, 'utf8').toLowerCase();
    for (const word of forbidden) {
      const pattern = new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`);
      assert.equal(pattern.test(content), false, `${word} ne doit pas apparaître en clair dans ${file}`);
    }
  }
});

test('état par défaut et sauvegarde sous la clé historique', () => {
  const state = store.getState();
  assert.equal(state.version, 2);
  assert.equal(state.rank, 1);
  assert.deepEqual(state.nodes, {});
  assert.deepEqual(state.settings, { theme: 'auto', sound: true });
  assert.equal(store.getStats().doneLevels, 0);
  assert.equal(store.getStats().totalLevels, 62);
  store.updateSetting('theme', 'dark');
  assert.equal(JSON.parse(storage.getItem(store.SAVE_KEY)).settings.theme, 'dark');
  assert.equal(store.SAVE_KEY, 'math_academy_save');
});

test('migration transparente du format v1 (currentRank / currentLevel)', () => {
  storage.setItem(store.SAVE_KEY, JSON.stringify({
    currentRank: 3,
    nodes: {
      '12Pemdas': { currentLevel: 3 },
      '12CL': { currentLevel: 99 },
      'inconnu': { currentLevel: 2 },
    },
  }));

  const state = store.loadState();
  assert.equal(state.version, 2);
  assert.equal(state.rank, 3);
  assert.deepEqual(state.nodes['12Pemdas'], { current: 3, done: [1, 2] });
  assert.deepEqual(state.nodes['12CL'], { current: 3, done: [1, 2, 3] });
  assert.equal('inconnu' in state.nodes, false);
  assert.deepEqual(state.settings, { theme: 'auto', sound: true });
  assert.match(state.rankDates[1], /^\d{4}-\d{2}-\d{2}$/);

  /* La sauvegarde a été réécrite au format v2 sous la même clé. */
  const written = JSON.parse(storage.getItem(store.SAVE_KEY));
  assert.equal(written.version, 2);
  assert.equal(written.rank, 3);
  assert.deepEqual(written.nodes['12Pemdas'], { current: 3, done: [1, 2] });
  assert.equal(store.getNodeState('12Pemdas').complete, false);
  assert.equal(store.getNodeState('12Pemdas').doneCount, 2);
  assert.equal(store.getNodeState('12CL').complete, true);
  assert.equal(store.getStats().doneLevels, 5);
  assert.equal(store.getStats().masteredNodes, 1);
});

test('normalisation v2 : rangs bornés, done filtré et trié, dates validées', () => {
  storage.setItem(store.SAVE_KEY, JSON.stringify({
    version: 2,
    rank: 99,
    nodes: {
      '12Pemdas': { current: 4, done: [5, 2, 2, 99, '3'] },
      '12F': { current: 42, done: [1] },
    },
    rankDates: { 1: '2026-01-05', 2: 'pas-une-date', 8: '2026-12-31' },
    settings: { theme: 'néon', sound: 'oui' },
  }));
  const state = store.loadState();
  assert.equal(state.rank, 8);
  assert.deepEqual(state.nodes['12Pemdas'], { current: 4, done: [2, 5] });
  assert.deepEqual(state.nodes['12F'], { current: 2, done: [1] });
  assert.deepEqual(state.rankDates, { 1: '2026-01-05', 8: '2026-12-31' });
  assert.deepEqual(state.settings, { theme: 'auto', sound: true });
});

test('markLevelDone, unmarkLevelDone et cible « Continuer »', () => {
  store.loadState();
  const first = store.getContinueTarget();
  assert.equal(first.node.id, '12Pemdas');
  assert.equal(first.level, 1);
  assert.equal(typeof first.level, 'number');

  let result = store.markLevelDone('12Pemdas', 1);
  assert.deepEqual([result.ok, result.newlyDone, result.nodeComplete, result.nextLevel], [true, true, false, 2]);
  assert.equal(store.getNodeState('12Pemdas').current, 2);
  assert.equal(store.getContinueTarget().level, 2);
  assert.equal(store.markLevelDone('12Pemdas', 1).newlyDone, false);

  for (const n of [2, 3, 4]) {
    result = store.markLevelDone('12Pemdas', n);
    assert.equal(result.nodeComplete, false);
  }
  result = store.markLevelDone('12Pemdas', 5);
  assert.equal(result.nodeComplete, true);
  assert.equal(result.nextLevel, null);
  assert.equal(store.getNodeState('12Pemdas').complete, true);
  assert.equal(store.getNodeState('12Pemdas').current, 5);
  assert.equal(store.getContinueTarget().node.id, '12P');
  assert.equal(store.getContinueTarget().level, 1);
  assert.equal(store.getStats().masteredNodes, 1);

  const removed = store.unmarkLevelDone('12Pemdas', 5);
  assert.equal(removed.ok, true);
  assert.equal(removed.wasComplete, true);
  assert.equal(store.getNodeState('12Pemdas').current, 5);
  assert.deepEqual(store.getNodeState('12Pemdas').done, [1, 2, 3, 4]);
  assert.equal(store.getContinueTarget().node.id, '12Pemdas');
  assert.equal(store.getContinueTarget().level, 5);
  assert.equal(store.unmarkLevelDone('12Pemdas', 99).ok, false);
});

test('les compétences ne sont accessibles qu’au rang correspondant', () => {
  store.loadState();
  assert.equal(store.isNodeUnlocked('12Pemdas'), true);
  assert.equal(store.isNodeUnlocked('12FX'), false);
  store.promoteToRank(2);
  assert.equal(store.isNodeUnlocked('12FX'), true);
  assert.equal(store.isNodeUnlocked('12CL'), false);
  assert.equal(store.isRankUnlocked(2), true);
  assert.equal(store.isRankUnlocked(3), false);
  assert.equal(store.getContinueTarget().node.id, '12Pemdas');
});

test('codes de déblocage : casse, espaces, code du rang et code maître', () => {
  store.loadState();
  assert.deepEqual(store.checkUnlockCode(2, '  thune '), { ok: true, target: 2, master: false });
  assert.deepEqual(store.checkUnlockCode(3, 'ORNICAR'), { ok: true, target: 3, master: false });
  assert.deepEqual(store.checkUnlockCode(4, 'dj'), { ok: true, target: 4, master: false });
  assert.deepEqual(store.checkUnlockCode(5, 'rihanna'), { ok: true, target: 5, master: false });
  assert.deepEqual(store.checkUnlockCode(6, 'Coeur-De-Lion'), { ok: true, target: 6, master: false });
  assert.deepEqual(store.checkUnlockCode(7, 'coeur-de-lion'), { ok: true, target: 7, master: false });
  assert.deepEqual(store.checkUnlockCode(8, 'excalibur'), { ok: true, target: 8, master: false });
  assert.deepEqual(store.checkUnlockCode(2, 'enseignant'), { ok: true, target: 8, master: true });
  assert.equal(store.checkUnlockCode(2, 'ornicar').ok, false);
  assert.equal(store.checkUnlockCode(8, 'thune').ok, false);
  assert.equal(store.checkUnlockCode(2, '').ok, false);
  assert.equal(store.checkUnlockCode(2, '   ').ok, false);
  assert.equal(store.checkUnlockCode(1, 'thune').ok, false);
});

test('promotion : dates, nouvelles compétences, pas de rétrogradation', () => {
  store.loadState();
  const first = store.promoteToRank(2);
  assert.equal(first.promoted, true);
  assert.equal(first.rank, 2);
  assert.deepEqual(first.newlyUnlocked.map((node) => node.id), ['12FX', '12FA']);
  assert.match(store.getState().rankDates[2], /^\d{4}-\d{2}-\d{2}$/);

  const jump = store.promoteToRank(8);
  assert.equal(jump.promoted, true);
  assert.equal(jump.newlyUnlocked.length, 13);
  assert.deepEqual(store.getState().rankDates, {
    1: store.getState().rankDates[1],
    2: store.getState().rankDates[2],
    3: store.getState().rankDates[3],
    4: store.getState().rankDates[4],
    5: store.getState().rankDates[5],
    6: store.getState().rankDates[6],
    7: store.getState().rankDates[7],
    8: store.getState().rankDates[8],
  });
  const down = store.promoteToRank(3);
  assert.deepEqual(down, { promoted: false, rank: 8, newlyUnlocked: [] });
  assert.equal(store.promoteToRank(42).rank, 8);
});

test('resetProgress conserve thème et son mais efface la progression', () => {
  store.loadState();
  store.updateSetting('theme', 'dark');
  store.updateSetting('sound', false);
  store.markLevelDone('12Pemdas', 1);
  store.promoteToRank(4);
  store.resetProgress();
  const state = store.getState();
  assert.equal(state.rank, 1);
  assert.deepEqual(state.nodes, {});
  assert.deepEqual(state.settings, { theme: 'dark', sound: false });
  const persisted = JSON.parse(storage.getItem(store.SAVE_KEY));
  assert.equal(persisted.rank, 1);
  assert.deepEqual(persisted.nodes, {});
  assert.deepEqual(persisted.settings, { theme: 'dark', sound: false });
});

test('export / import : aller-retour, sauvegarde v1, fichiers invalides', () => {
  store.loadState();
  store.markLevelDone('12Pemdas', 1);
  store.markLevelDone('12Pemdas', 2);
  store.promoteToRank(3);
  store.updateSetting('sound', false);
  const exported = JSON.parse(store.exportProgress());
  assert.equal(exported.app, 'math-academy-algebre');
  assert.equal(exported.state.rank, 3);
  assert.ok(exported.exportedAt);

  store.resetProgress();
  store.updateSetting('theme', 'dark');
  assert.deepEqual(store.importProgress(JSON.stringify(exported)), { ok: true, state: store.getState() });
  let state = store.getState();
  assert.equal(state.rank, 3);
  assert.deepEqual(state.nodes['12Pemdas'].done, [1, 2]);
  assert.deepEqual(state.settings, { theme: 'dark', sound: false }, 'les réglages locaux sont conservés');
  assert.equal(state.rankDates[1], exported.state.rankDates[1]);

  /* Ancien format exporté brut (v1). */
  const legacy = JSON.stringify({ currentRank: 2, nodes: { '12F': { currentLevel: 2 } } });
  assert.equal(store.importProgress(legacy).ok, true);
  state = store.getState();
  assert.equal(state.rank, 2);
  assert.deepEqual(state.nodes['12F'], { current: 2, done: [1] });

  assert.equal(store.importProgress('{oops').ok, false);
  assert.equal(store.importProgress('[]').ok, false);
  assert.equal(store.importProgress('{"bonjour": true}').ok, false);
  assert.equal(store.importProgress(JSON.stringify({ state: { foo: 1 } })).ok, false);
});
