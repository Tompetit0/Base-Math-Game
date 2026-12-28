import {
  NODES,
  RANKS,
  NODES_BY_ID,
  RANKS_BY_ID,
  TOTAL_LEVELS,
  MASTER_HASH,
} from './data.js?v=1.0.2';
import { sha256Hex } from './hash.js?v=1.0.2';

/* La clé historique est conservée pour que les élèves ne perdent pas leur progression. */
export const SAVE_KEY = 'math_academy_save';
const STATE_VERSION = 2;

const todayISO = () => new Date().toISOString().slice(0, 10);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const uniqueSorted = (values) => [...new Set(values)].sort((a, b) => a - b);

function defaultSettings() {
  return { theme: 'auto', sound: true };
}

export function defaultState() {
  return {
    version: STATE_VERSION,
    rank: 1,
    nodes: {},
    rankDates: { 1: todayISO() },
    settings: defaultSettings(),
  };
}

function normalizeSettings(raw) {
  const base = defaultSettings();
  if (!raw || typeof raw !== 'object') return base;
  return {
    theme: ['auto', 'light', 'dark'].includes(raw.theme) ? raw.theme : base.theme,
    sound: typeof raw.sound === 'boolean' ? raw.sound : base.sound,
  };
}

function levelNumbers(node) {
  return node.levels.map((level) => level.n);
}

function normalizeNodeState(node, raw) {
  const numbers = levelNumbers(node);
  let current = numbers[0];
  let done = [];

  if (raw && typeof raw === 'object') {
    /* Format v2 : { current, done: [...] } */
    if (Array.isArray(raw.done)) {
      done = uniqueSorted(
        raw.done.filter((n) => Number.isInteger(n) && numbers.includes(n))
      );
    }
    if (numbers.includes(Number(raw.current))) {
      current = Number(raw.current);
    } else if (Number.isFinite(Number(raw.current))) {
      /* Le niveau sauvegardé n'existe plus : on retombe sur le premier niveau non terminé. */
      current = numbers.find((n) => !done.includes(n)) ?? numbers[0];
    }
  }

  /* Migration v1 : { currentLevel } — les niveaux précédents étaient considérés acquis. */
  if (raw && typeof raw === 'object' && !Array.isArray(raw.done) && raw.currentLevel != null) {
    const savedLevel = Number(raw.currentLevel);
    done = numbers.filter((n) => n < savedLevel);
    if (numbers.includes(savedLevel)) {
      current = savedLevel;
    } else {
      const lower = numbers.filter((n) => n <= savedLevel);
      current = lower.length ? lower[lower.length - 1] : numbers[0];
    }
  }

  return { current, done };
}

function normalizeNodes(rawNodes) {
  const nodes = {};
  if (!rawNodes || typeof rawNodes !== 'object') return nodes;

  for (const node of NODES) {
    const raw = rawNodes[node.id];
    if (raw && typeof raw === 'object') {
      const normalized = normalizeNodeState(node, raw);
      /* On ne stocke que les compétences réellement commencées. */
      if (normalized.done.length > 0 || normalized.current !== node.levels[0].n) {
        nodes[node.id] = normalized;
      }
    }
  }
  return nodes;
}

function normalizeRankDates(raw) {
  const dates = { 1: todayISO() };
  if (!raw || typeof raw !== 'object') return dates;
  for (let id = 1; id <= RANKS.length; id += 1) {
    const value = raw[id] ?? raw[String(id)];
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      dates[id] = value;
    }
  }
  return dates;
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') return defaultState();

  const base = defaultState();
  /* v1 : { currentRank, nodes: { [id]: { currentLevel } } } ; v2 : { rank, nodes, ... } */
  const rankValue = raw.rank ?? raw.currentRank;
  const rank = clamp(Math.round(Number(rankValue) || 1), 1, RANKS.length);

  return {
    version: STATE_VERSION,
    rank,
    nodes: normalizeNodes(raw.nodes),
    rankDates: normalizeRankDates(raw.rankDates),
    settings: normalizeSettings(raw.settings),
  };
}

/* ------------------------------------------------------------------ */
/*  État courant + persistance                                         */
/* ------------------------------------------------------------------ */

let state = defaultState();
let storageAvailable = true;

export function loadState() {
  state = defaultState();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = normalizeState(parsed);
      /* Réécrit immédiatement au format v2 (migration transparente). */
      if (parsed.version !== STATE_VERSION) persist();
    }
  } catch (error) {
    console.warn('Sauvegarde locale illisible, progression réinitialisée.', error);
  }
  return state;
}

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    storageAvailable = true;
  } catch (error) {
    storageAvailable = false;
    console.warn('Impossible d’enregistrer la progression locale.', error);
  }
}

export function isStorageAvailable() {
  return storageAvailable;
}

export function getState() {
  return state;
}

export function saveState() {
  persist();
}

/* ------------------------------------------------------------------ */
/*  Lecture de la progression                                          */
/* ------------------------------------------------------------------ */

export function getNodeState(nodeId) {
  const node = NODES_BY_ID[nodeId];
  if (!node) return null;
  const saved = state.nodes[nodeId];
  const done = saved ? saved.done : [];
  const current = saved ? saved.current : node.levels[0].n;
  return {
    done,
    current,
    doneCount: done.length,
    total: node.levels.length,
    complete: done.length === node.levels.length,
    started: done.length > 0 || current !== node.levels[0].n,
  };
}

export function isNodeUnlocked(nodeOrId) {
  const node = typeof nodeOrId === 'string' ? NODES_BY_ID[nodeOrId] : nodeOrId;
  return Boolean(node) && state.rank >= node.rank;
}

export function isRankUnlocked(rankId) {
  return state.rank >= Number(rankId);
}

export function getRankProgress(rankId) {
  const nodes = NODES.filter((node) => node.rank === rankId);
  const totalLevels = nodes.reduce((sum, node) => sum + node.levels.length, 0);
  let doneLevels = 0;
  let masteredNodes = 0;
  let startedNodes = 0;
  for (const node of nodes) {
    const progress = getNodeState(node.id);
    doneLevels += progress.doneCount;
    if (progress.complete) masteredNodes += 1;
    if (progress.started) startedNodes += 1;
  }
  return {
    nodes: nodes.length,
    totalLevels,
    doneLevels,
    masteredNodes,
    startedNodes,
    unlocked: isRankUnlocked(rankId),
    percent: totalLevels === 0 ? (isRankUnlocked(rankId) ? 100 : 0) : Math.round((doneLevels / totalLevels) * 100),
  };
}

export function getStats() {
  let doneLevels = 0;
  let masteredNodes = 0;
  let startedNodes = 0;
  for (const node of NODES) {
    const progress = getNodeState(node.id);
    doneLevels += progress.doneCount;
    if (progress.complete) masteredNodes += 1;
    if (progress.started) startedNodes += 1;
  }
  return {
    doneLevels,
    totalLevels: TOTAL_LEVELS,
    masteredNodes,
    totalNodes: NODES.length,
    startedNodes,
    percent: Math.round((doneLevels / TOTAL_LEVELS) * 100),
    rank: state.rank,
    maxRank: RANKS.length,
  };
}

/* Compétence et niveau à reprendre : premier niveau non terminé d'une compétence débloquée. */
export function getContinueTarget() {
  let fallback = null;
  const ordered = [...NODES].sort((a, b) => {
    const aStarted = getNodeState(a.id).started ? 0 : 1;
    const bStarted = getNodeState(b.id).started ? 0 : 1;
    return aStarted - bStarted || NODES.indexOf(a) - NODES.indexOf(b);
  });

  for (const node of ordered) {
    if (!isNodeUnlocked(node)) continue;
    const progress = getNodeState(node.id);
    if (!fallback) fallback = { node, level: progress.current };
    if (!progress.complete) {
      const nextLevel = node.levels.find((level) => !progress.done.includes(level.n));
      return { node, level: nextLevel ? nextLevel.n : progress.current };
    }
  }
  if (fallback) return fallback;
  const first = NODES[0];
  return { node: first, level: first.levels[0].n };
}

/* ------------------------------------------------------------------ */
/*  Mutations                                                          */
/* ------------------------------------------------------------------ */

function ensureNodeState(nodeId) {
  if (!state.nodes[nodeId]) {
    state.nodes[nodeId] = { current: NODES_BY_ID[nodeId].levels[0].n, done: [] };
  }
  return state.nodes[nodeId];
}

export function setCurrentLevel(nodeId, levelN) {
  const node = NODES_BY_ID[nodeId];
  if (!node || !node.levels.some((level) => level.n === levelN)) return;
  const entry = ensureNodeState(nodeId);
  if (entry.current === levelN) return;
  entry.current = levelN;
  persist();
}

/* Retourne les informations nécessaires à l'interface après validation d'un niveau. */
export function markLevelDone(nodeId, levelN) {
  const node = NODES_BY_ID[nodeId];
  if (!node || !node.levels.some((level) => level.n === levelN)) {
    return { ok: false };
  }
  const entry = ensureNodeState(nodeId);
  const wasComplete = entry.done.length === node.levels.length;
  const newlyDone = !entry.done.includes(levelN);
  if (newlyDone) {
    entry.done = uniqueSorted([...entry.done, levelN]);
  }
  const index = node.levels.findIndex((level) => level.n === levelN);
  const nextLevel = node.levels[index + 1]?.n ?? null;
  if (nextLevel != null) entry.current = nextLevel;
  const complete = entry.done.length === node.levels.length;
  persist();
  return {
    ok: true,
    newlyDone,
    nodeComplete: complete && !wasComplete,
    complete,
    nextLevel,
  };
}

export function unmarkLevelDone(nodeId, levelN) {
  const node = NODES_BY_ID[nodeId];
  const entry = state.nodes[nodeId];
  if (!node || !entry || !entry.done.includes(levelN)) return { ok: false };
  const wasComplete = entry.done.length === node.levels.length;
  entry.done = entry.done.filter((n) => n !== levelN);
  entry.current = levelN;
  persist();
  return { ok: true, complete: false, wasComplete };
}

/* Les codes ne sont jamais stockés en clair : on compare uniquement des empreintes SHA-256 salées. */
const CODE_SALT = 'math-academy::v1::';
const hashUnlockCode = (rawCode) => sha256Hex(CODE_SALT + String(rawCode ?? '').trim().toLowerCase());

export function checkUnlockCode(rankId, rawCode) {
  const code = String(rawCode ?? '').trim().toLowerCase();
  if (!code) return { ok: false };
  const digest = hashUnlockCode(code);

  if (digest === MASTER_HASH) {
    return { ok: true, target: RANKS.length, master: true };
  }
  const rank = RANKS_BY_ID[rankId];
  if (!rank?.unlock?.hash) return { ok: false };
  if (digest === rank.unlock.hash) {
    return { ok: true, target: rank.id, master: false };
  }
  return { ok: false };
}

/* Passe au rang cible (ou au rang le plus élevé validé par le code maître). */
export function promoteToRank(targetRank) {
  const target = clamp(Math.round(Number(targetRank) || 1), 1, RANKS.length);
  if (target <= state.rank) return { promoted: false, rank: state.rank, newlyUnlocked: [] };

  const previouslyUnlocked = new Set(NODES.filter(isNodeUnlocked).map((node) => node.id));
  const previousRank = state.rank;
  state.rank = target;
  const today = todayISO();
  for (let id = previousRank; id <= target; id += 1) {
    if (!state.rankDates[id]) state.rankDates[id] = today;
  }
  state.rankDates[target] = today;
  const newlyUnlocked = NODES.filter(
    (node) => isNodeUnlocked(node) && !previouslyUnlocked.has(node.id)
  );
  persist();
  return { promoted: true, rank: target, newlyUnlocked };
}

export function updateSetting(key, value) {
  if (!(key in state.settings)) return;
  state.settings[key] = value;
  persist();
}

export function resetProgress() {
  const settings = state.settings;
  state = defaultState();
  state.settings = settings;
  persist();
}

/* ------------------------------------------------------------------ */
/*  Export / import de la progression                                  */
/* ------------------------------------------------------------------ */

export function exportProgress() {
  const payload = {
    app: 'math-academy-algebre',
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(payload, null, 2);
}

export function importProgress(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Le fichier n’est pas un JSON valide.' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Fichier de sauvegarde illisible.' };
  }
  const rawState = parsed.state && typeof parsed.state === 'object' ? parsed.state : parsed;
  const looksLikeSave =
    rawState.rank != null ||
    rawState.currentRank != null ||
    (rawState.nodes && typeof rawState.nodes === 'object');
  if (!looksLikeSave) {
    return { ok: false, error: 'Ce fichier ne contient pas de progression Math Academy.' };
  }
  const imported = normalizeState(rawState);
  /* Les réglages locaux (thème, son) sont conservés. */
  imported.settings = state.settings;
  state = imported;
  persist();
  return { ok: true, state };
}
