/* Math Academy — Algèbre : logique de l'application. */

import { NODES_BY_ID, RANKS, RANKS_BY_ID } from './data.js?v=1.0.2';
import * as store from './store.js?v=1.0.2';
import * as view from './render.js?v=1.0.2';
import { icon, esc, toast, playChime, burstConfetti } from './fx.js?v=1.0.2';

/* ==========================================================================
   Références DOM & état local
   ========================================================================== */

const $ = (id) => document.getElementById(id);

const scrim = $('scrim');
const sheet = $('node-sheet');
const ranksModal = $('ranks-modal');
const unlockModal = $('unlock-modal');
const settingsModal = $('settings-modal');
const celebrateModal = $('celebrate-modal');
const viewerEl = $('viewer');
const viewerKicker = $('viewer-kicker');
const viewerTitle = $('viewer-title');
const viewerBadge = $('viewer-badge');
const viewerExternal = $('viewer-external');
const viewerFrame = $('viewer-frame');
const viewerLoading = $('viewer-loading');
const viewerFoot = $('viewer-foot');
const confettiCanvas = $('confetti');

/* Pile de calques ouverts (fiche, modales, atelier). */
const overlays = [];

/* État de l'atelier d'exercices / test. */
let viewerState = null;
let deferredInstallPrompt = null;
let themeMedia = null;

const prefersReducedMotion = () =>
  Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ==========================================================================
   Thème
   ========================================================================== */

function applyTheme() {
  const setting = store.getState().settings.theme;
  const prefersDark = Boolean(themeMedia && themeMedia.matches);
  const effective = setting === 'dark' || (setting === 'auto' && prefersDark) ? 'dark' : 'light';
  const root = document.documentElement;
  root.dataset.theme = effective;
  root.style.colorScheme = effective;

  const color = effective === 'dark' ? '#0a1224' : '#f5efe3';
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', color);
    meta.removeAttribute('media');
  });
}

function setTheme(next) {
  if (!['auto', 'light', 'dark'].includes(next)) return;
  const changed = store.getState().settings.theme !== next;
  store.updateSetting('theme', next);
  applyTheme();
  view.renderBackground();
  if (isOpen(settingsModal)) {
    view.renderSettingsModal(settingsModal);
    focusIn(settingsModal, `[data-action="set-theme"][data-theme="${next}"]`);
  }
  if (changed) {
    const labels = { auto: 'Thème automatique', light: 'Thème clair', dark: 'Thème sombre' };
    toast(`${labels[next]} activé.`, 'info', 1700);
  }
}

function toggleTheme() {
  const next = store.getState().settings.theme === 'dark' ||
    (store.getState().settings.theme === 'auto' && document.documentElement.dataset.theme === 'dark')
    ? 'light'
    : 'dark';
  setTheme(next);
}

/* ==========================================================================
   Pile de calques, focus et défilement
   ========================================================================== */

const topOverlay = () => overlays[overlays.length - 1] || null;
const isOpen = (el) => overlays.some((entry) => entry.el === el);

function updateScrim() {
  if (!scrim) return;
  scrim.hidden = !overlays.some((entry) => entry.useScrim);
}

function updateBodyLock() {
  document.body.classList.toggle('no-scroll', overlays.length > 0);
}

function focusableIn(el) {
  return [...el.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((node) => node.getClientRects().length > 0 && !node.closest('[hidden]') && node.getAttribute('aria-hidden') !== 'true');
}

function focusIn(el, selector) {
  const target = typeof selector === 'string' ? el.querySelector(selector) : selector;
  if (target && typeof target.focus === 'function') {
    try {
      target.focus({ preventScroll: true });
    } catch {
      target.focus();
    }
  }
}

function focusFirst(el) {
  const preferred = el.querySelector('[data-autofocus]');
  if (preferred && preferred.getClientRects().length > 0) {
    focusIn(el, preferred);
    return;
  }
  const items = focusableIn(el);
  if (items.length) {
    focusIn(el, items[0]);
  } else {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    focusIn(el, el);
  }
}

function focusAfterClose() {
  const top = topOverlay();
  if (top) {
    focusFirst(top.el);
    return;
  }
  const fallback = $('continue-btn') || document.querySelector('.brand');
  if (fallback) focusIn(document, fallback);
}

function openLayer(el, { type = 'modal', trigger = null, useScrim = false, onClose = null } = {}) {
  if (isOpen(el)) return;
  const active = trigger || document.activeElement;
  el.hidden = false;
  overlays.push({
    el,
    type,
    trigger: active instanceof HTMLElement ? active : null,
    useScrim,
    onClose,
  });
  updateScrim();
  updateBodyLock();
  requestAnimationFrame(() => {
    if (isOpen(el)) focusFirst(el);
  });
}

function closeLayer(el, { restoreFocus = true } = {}) {
  const index = overlays.findIndex((entry) => entry.el === el);
  if (index < 0) return null;
  const [entry] = overlays.splice(index, 1);
  if (typeof entry.onClose === 'function') {
    try {
      entry.onClose();
    } catch (error) {
      console.warn('Erreur lors de la fermeture du calque.', error);
    }
  }
  entry.el.hidden = true;
  updateScrim();
  updateBodyLock();

  if (restoreFocus) {
    const trigger = entry.trigger;
    const visibleTrigger = trigger &&
      trigger.isConnected &&
      !trigger.closest('[hidden]') &&
      trigger.getClientRects().length > 0;
    if (visibleTrigger) {
      focusIn(document, trigger);
    } else {
      focusAfterClose();
    }
  }
  return entry;
}

function closeAllLayers({ restoreFocus = false } = {}) {
  while (overlays.length) {
    closeLayer(overlays[overlays.length - 1].el, { restoreFocus: false });
  }
  if (restoreFocus) focusAfterClose();
}

/* ==========================================================================
   Fiche compétence
   ========================================================================== */

function openSheet(nodeId, trigger) {
  if (!NODES_BY_ID[nodeId]) return;
  view.renderNodeSheet(sheet, nodeId);
  openLayer(sheet, { type: 'sheet', trigger, useScrim: true });
}

/* ==========================================================================
   Fenêtres « Mes rangs », déblocage, réglages
   ========================================================================== */

function openRanks(trigger) {
  view.renderRanksModal(ranksModal);
  openLayer(ranksModal, { type: 'ranks', trigger });
}

function openSettings(trigger) {
  view.renderSettingsModal(settingsModal);
  openLayer(settingsModal, { type: 'settings', trigger });
}

function openUnlockFromTrigger(rankId, trigger) {
  const rank = RANKS_BY_ID[rankId];
  if (!rank) return;
  if (isOpen(sheet)) closeLayer(sheet, { restoreFocus: false });
  if (store.isRankUnlocked(rankId)) {
    toast(`Le rang ${rank.name} est déjà débloqué.`, 'info', 2400);
    return;
  }
  view.renderUnlockModal(unlockModal, rankId);
  openLayer(unlockModal, { type: 'unlock', trigger });
}

function toggleSound() {
  const next = !store.getState().settings.sound;
  store.updateSetting('sound', next);
  if (isOpen(settingsModal)) {
    view.renderSettingsModal(settingsModal);
    focusIn(settingsModal, '[data-action="toggle-sound"]');
  }
  if (next) playChime('success', true);
  toast(next ? 'Effets sonores activés.' : 'Effets sonores désactivés.', 'info', 1900);
}

function toggleResetConfirm(show) {
  const box = $('confirm-reset');
  const askBtn = settingsModal.querySelector('[data-action="ask-reset"]');
  if (!box) return;
  box.hidden = !show;
  if (askBtn) askBtn.setAttribute('aria-expanded', String(show));
  if (show) {
    focusIn(box, '[data-action="cancel-reset"]');
  } else if (askBtn) {
    focusIn(document, askBtn);
  }
}

function confirmReset() {
  store.resetProgress();
  closeAllLayers({ restoreFocus: false });
  applyTheme();
  view.renderBackground();
  if (!prefersReducedMotion()) window.scrollTo({ top: 0, behavior: 'smooth' });
  else window.scrollTo(0, 0);
  focusAfterClose();
  toast('Progression réinitialisée. Le parcours repart du rang Bronze.', 'success', 4200);
}

/* ==========================================================================
   Export / import / installation
   ========================================================================== */

function exportProgress() {
  try {
    const text = store.exportProgress();
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `math-academy-progression-${date}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    toast('Sauvegarde exportée.', 'success', 2600);
  } catch (error) {
    console.warn('Export impossible.', error);
    toast('Impossible d’exporter la progression sur cet appareil.', 'error', 3600);
  }
}

async function importFromFile(file) {
  if (!file) return;
  if (file.size > 1_000_000) {
    toast('Ce fichier est trop volumineux pour être une sauvegarde Math Academy.', 'error', 3600);
    return;
  }
  let text;
  try {
    text = await file.text();
  } catch {
    toast('Impossible de lire ce fichier.', 'error', 3200);
    return;
  }
  const result = store.importProgress(text);
  if (!result.ok) {
    toast(result.error || 'Import impossible.', 'error', 4200);
    return;
  }
  applyTheme();
  view.renderBackground();
  if (isOpen(ranksModal)) view.renderRanksModal(ranksModal);
  if (isOpen(settingsModal)) {
    view.renderSettingsModal(settingsModal);
    focusIn(settingsModal, '[data-action="close"]');
  }
  const rank = RANKS_BY_ID[result.state.rank];
  toast(`Progression importée avec succès — rang ${rank.name}.`, 'success', 4200);
}

async function handleInstall() {
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    toast('Math Academy est déjà installée sur cet appareil.', 'info', 2800);
    return;
  }
  if (deferredInstallPrompt) {
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice && choice.outcome === 'accepted') {
        toast('Application installée !', 'success', 2800);
      } else {
        toast('Installation annulée.', 'info', 2200);
      }
    } catch {
      toast('L’installation n’est pas disponible pour le moment.', 'error', 3000);
    }
    return;
  }
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  toast(
    isIOS
      ? 'Sur iPhone ou iPad : bouton Partager, puis « Sur l’écran d’accueil ».'
      : 'Utilise le menu de ton navigateur : « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
    'info',
    5400
  );
}

/* ==========================================================================
   Atelier d'exercices / test de rang
   ========================================================================== */

function setLoadingVisible(visible) {
  if (!viewerLoading) return;
  viewerLoading.classList.toggle('is-hidden', !visible);
  if (visible) viewerLoading.classList.remove('is-slow');
}

function hideLoading() {
  if (!viewerState) return;
  window.clearTimeout(viewerState.loadingTimer);
  viewerState.loadingTimer = 0;
  viewerLoading.classList.add('is-hidden');
}

function loadFrame(url, { reset = false } = {}) {
  if (!viewerState) return;
  const stateRef = viewerState;
  window.clearTimeout(stateRef.loadingTimer);
  stateRef.frameToken += 1;
  const token = stateRef.frameToken;

  viewerLoading.classList.remove('is-hidden', 'is-slow');
  const isTest = stateRef.kind === 'test';
  const titleEl = viewerLoading.querySelector('.viewer__loading-title');
  const hintEl = viewerLoading.querySelector('.viewer__loading-hint');
  if (titleEl) titleEl.textContent = isTest ? 'Chargement du test de rang…' : 'Chargement des exercices…';
  if (hintEl) {
    hintEl.textContent = isTest
      ? 'Le test officiel Numbas peut prendre quelques secondes à se charger. S’il n’apparaît pas, utilise le bouton « Nouvel onglet ».'
      : 'Cela peut prendre quelques secondes. Si rien n’apparaît, utilise le bouton « Nouvel onglet ».';
  }

  stateRef.loadingTimer = window.setTimeout(() => {
    if (viewerState !== stateRef || stateRef.frameToken !== token) return;
    viewerLoading.classList.add('is-slow');
    if (hintEl) {
      hintEl.textContent = isTest
        ? 'Le test officiel met un peu plus de temps que prévu (téléchargement de l’examen). Patiente encore un instant ou ouvre le test dans un nouvel onglet.'
        : 'Le chargement prend un peu plus de temps que prévu. Patiente encore un instant ou ouvre les exercices dans un nouvel onglet.';
    }
  }, 7000);

  const applySource = () => {
    if (viewerState !== stateRef || stateRef.frameToken !== token) return;
    viewerFrame.src = url;
  };

  if (reset) {
    viewerFrame.src = 'about:blank';
    window.setTimeout(applySource, 45);
  } else {
    applySource();
  }
}

function cleanupViewer() {
  if (viewerState) {
    window.clearTimeout(viewerState.loadingTimer);
    viewerState = null;
  }
  viewerFrame.src = 'about:blank';
  viewerEl.dataset.kind = '';
  viewerFoot.innerHTML = '';
  viewerFoot.classList.remove('viewer__foot--test');
  viewerBadge.innerHTML = '';
  viewerBadge.hidden = true;
  viewerExternal.setAttribute('href', '#');
  viewerLoading.classList.remove('is-hidden', 'is-slow');
}

function renderLevelFooter() {
  if (!viewerState || viewerState.kind !== 'level') return;
  const node = NODES_BY_ID[viewerState.nodeId];
  if (!node) return;
  const progress = store.getNodeState(node.id);
  const index = node.levels.findIndex((level) => level.n === viewerState.level);
  if (index < 0) return;
  const level = node.levels[index];
  const done = progress.done.includes(level.n);
  const hasPrev = index > 0;
  const hasNext = index < node.levels.length - 1;

  viewerFoot.classList.remove('viewer__foot--test');
  viewerFoot.innerHTML = `
    <div class="viewer__nav" role="group" aria-label="Changer de niveau">
      <button type="button" class="btn btn--soft btn--sm" data-action="viewer-prev" ${hasPrev ? '' : 'disabled'} aria-label="Niveau précédent" title="Niveau précédent">
        ${icon('arrowLeft')}<span class="btn__label">Précédent</span>
      </button>
      <span class="viewer__counter">Niveau ${index + 1} / ${node.levels.length}</span>
      <button type="button" class="btn btn--soft btn--sm" data-action="viewer-next" ${hasNext ? '' : 'disabled'} aria-label="Niveau suivant" title="Niveau suivant">
        <span class="btn__label">Suivant</span>${icon('arrowRight')}
      </button>
    </div>
    <div class="viewer__cta">
      ${done
        ? `<span class="valid-chip">${icon('check')}Niveau validé</span>
           <button type="button" class="btn btn--soft btn--sm" data-action="unmark-level" title="Décocher ce niveau si tu veux le refaire plus tard">Retirer la validation</button>`
        : `<button type="button" class="btn btn--primary btn--validate" data-action="validate-level" title="À cocher une fois les exercices réussis">${icon('check')}Valider ce niveau</button>`}
    </div>`;
}

function populateLevelViewer(node, level) {
  const rank = RANKS_BY_ID[node.rank];
  viewerEl.dataset.kind = 'level';

  const kicker = `Rang ${rank.id} / ${RANKS.length} · ${rank.name} · ${node.title}`;
  const title = `Niveau ${level.n} / ${node.levels.length} — ${level.title}`;
  viewerKicker.textContent = kicker;
  viewerKicker.title = kicker;
  viewerTitle.textContent = title;
  viewerTitle.title = title;

  viewerBadge.hidden = false;
  viewerBadge.innerHTML = `<img src="${rank.badge}" width="30" height="30" alt="">${esc(rank.name)}`;
  viewerExternal.href = level.url;
  viewerExternal.setAttribute('aria-label', `Ouvrir « ${node.title} — ${level.title} » dans un nouvel onglet`);
  viewerFrame.title = `Exercices — ${node.title}, niveau ${level.n} : ${level.title}`;

  renderLevelFooter();
}

function showLevelInViewer(nodeId, levelN) {
  const node = NODES_BY_ID[nodeId];
  const level = node?.levels.find((item) => item.n === levelN);
  if (!node || !level) return;
  store.setCurrentLevel(nodeId, levelN);
  viewerState = { kind: 'level', nodeId, level: levelN, url: level.url, loadingTimer: 0, frameToken: 0 };
  populateLevelViewer(node, level);
  loadFrame(level.url, { reset: false });
}

function openLevel(nodeId, levelN, trigger = null) {
  const node = NODES_BY_ID[nodeId];
  if (!node) return;
  const level = node.levels.find((item) => item.n === levelN);
  if (!level) return;
  if (!store.isNodeUnlocked(node)) {
    toast(`Cette compétence se débloque au rang ${RANKS_BY_ID[node.rank].name}.`, 'info', 2800);
    return;
  }
  if (isOpen(sheet)) closeLayer(sheet, { restoreFocus: false });

  if (isOpen(viewerEl)) {
    showLevelInViewer(nodeId, levelN);
    return;
  }

  store.setCurrentLevel(nodeId, levelN);
  viewerState = { kind: 'level', nodeId, level: levelN, url: level.url, loadingTimer: 0, frameToken: 0 };
  populateLevelViewer(node, level);
  loadFrame(level.url, { reset: false });
  openLayer(viewerEl, { type: 'viewer', trigger, onClose: cleanupViewer });
}

function navigateLevel(direction) {
  if (!viewerState || viewerState.kind !== 'level') return;
  const node = NODES_BY_ID[viewerState.nodeId];
  if (!node) return;
  const index = node.levels.findIndex((level) => level.n === viewerState.level);
  const target = node.levels[index + direction];
  if (!target) return;
  showLevelInViewer(node.id, target.n);
  focusIn(viewerFoot, direction > 0 && target ? '[data-action="viewer-prev"]' : '[data-action="viewer-next"]');
}

function reloadFrame() {
  if (!viewerState) return;
  loadFrame(viewerState.url, { reset: true });
}

function openTest(rankId, trigger = null) {
  const rank = RANKS_BY_ID[rankId];
  const url = rank?.unlock?.url;
  if (!rank) return;
  if (!url) {
    toast(`Le rang ${rank.name} n’a pas de test : saisis directement le code secret.`, 'info', 3400);
    return;
  }
  if (store.isRankUnlocked(rankId)) {
    toast(`Le rang ${rank.name} est déjà débloqué.`, 'info', 2400);
    return;
  }

  viewerState = { kind: 'test', rankId, url, loadingTimer: 0, frameToken: 0 };
  viewerEl.dataset.kind = 'test';

  const kicker = `Rang ${rank.id} / ${RANKS.length} · Test officiel Numbas`;
  const title = `Test de rang — ${rank.name}`;
  viewerKicker.textContent = kicker;
  viewerKicker.title = kicker;
  viewerTitle.textContent = title;
  viewerTitle.title = title;

  viewerBadge.hidden = false;
  viewerBadge.innerHTML = `<img src="${rank.unlockBadge || rank.badge}" width="30" height="30" alt="">${esc(rank.name)}`;
  viewerExternal.href = url;
  viewerExternal.setAttribute('aria-label', `Ouvrir le test ${rank.name} dans un nouvel onglet`);
  viewerFrame.title = `Test de rang — ${rank.name}`;

  viewerFoot.classList.add('viewer__foot--test');
  viewerFoot.innerHTML = `
    <div class="test-foot">
      <p class="test-foot__hint"><strong>Code secret</strong>Une fois le test réussi, saisis le code donné par ton professeur pour débloquer le rang ${esc(rank.name)}.</p>
      <form class="code-form" id="test-code-form" data-rank="${rank.id}" novalidate>
        <input type="text" name="code" placeholder="Code secret" aria-label="Code secret du rang ${esc(rank.name)}" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <button type="submit" class="btn btn--gold">Valider</button>
      </form>
      <p class="test-foot__error" id="test-error" role="alert" aria-live="assertive"></p>
    </div>`;

  loadFrame(url, { reset: false });
  openLayer(viewerEl, { type: 'viewer', trigger, onClose: cleanupViewer });
}

function validateCurrentLevel() {
  if (!viewerState || viewerState.kind !== 'level') return;
  const { nodeId, level: levelN } = viewerState;
  const node = NODES_BY_ID[nodeId];
  const result = store.markLevelDone(nodeId, levelN);
  if (!result.ok) return;

  const soundOn = store.getState().settings.sound;
  view.renderBackground();
  if (isOpen(ranksModal)) view.renderRanksModal(ranksModal);
  renderLevelFooter();

  if (!result.newlyDone) return;

  if (result.nodeComplete) {
    view.renderNodeCelebration(celebrateModal, node);
    openLayer(celebrateModal, { type: 'celebrate', trigger: null });
    burstConfetti(confettiCanvas, { count: 160 });
    playChime('mastered', soundOn);
  } else {
    toast(`Niveau ${levelN} validé !`, 'success', 2600);
    playChime('success', soundOn);
    const nextBtn = viewerFoot.querySelector('[data-action="viewer-next"]:not([disabled])');
    const unmarkBtn = viewerFoot.querySelector('[data-action="unmark-level"]');
    focusIn(document, nextBtn || unmarkBtn);
  }
}

function unmarkCurrentLevel() {
  if (!viewerState || viewerState.kind !== 'level') return;
  const { nodeId, level: levelN } = viewerState;
  if (!store.unmarkLevelDone(nodeId, levelN).ok) return;
  view.renderBackground();
  renderLevelFooter();
  toast(`Validation du niveau ${levelN} retirée.`, 'info', 2400);
  focusIn(viewerFoot, '[data-action="validate-level"]');
}

/* ==========================================================================
   Déblocage de rang (code secret / code maître)
   ========================================================================== */

function celebratePromotion(promotion) {
  const rank = RANKS_BY_ID[promotion.rank];
  applyTheme();
  view.renderBackground();

  if (isOpen(ranksModal)) view.renderRanksModal(ranksModal);
  if (isOpen(viewerEl)) closeLayer(viewerEl, { restoreFocus: false });
  if (isOpen(unlockModal)) closeLayer(unlockModal, { restoreFocus: false });

  view.renderRankCelebration(celebrateModal, rank, promotion.newlyUnlocked || []);
  openLayer(celebrateModal, { type: 'celebrate', trigger: null });
  burstConfetti(confettiCanvas, { count: rank.id === RANKS.length ? 230 : 190 });
  playChime('promote', store.getState().settings.sound);
}

function handleCodeSubmit(form, event) {
  event.preventDefault();
  const input = form.querySelector('input[name="code"]');
  const raw = input ? input.value : '';
  const rankId = Number(form.dataset.rank);
  const rank = RANKS_BY_ID[rankId];
  const isUnlockForm = form.id === 'unlock-code-form';
  const errorEl = isUnlockForm ? $('unlock-error') : $('test-error');

  const clearError = () => {
    if (errorEl) errorEl.textContent = '';
  };

  const fail = (message) => {
    if (errorEl) errorEl.textContent = message;
    form.classList.remove('shake');
    void form.offsetWidth;
    form.classList.add('shake');
    if (input) {
      input.focus();
      if (typeof input.select === 'function') input.select();
    }
    playChime('error', store.getState().settings.sound);
  };

  if (!rank) {
    fail('Rang introuvable.');
    return;
  }

  if (!raw.trim()) {
    fail('Saisis un code avant de valider.');
    return;
  }

  const check = store.checkUnlockCode(rankId, raw);
  if (!check.ok) {
    fail('Code incorrect. Vérifie l’orthographe ou demande de l’aide à ton professeur.');
    return;
  }

  if (check.target <= store.getState().rank) {
    clearError();
    toast(`Le rang ${RANKS_BY_ID[check.target].name} est déjà débloqué.`, 'info', 2400);
    return;
  }

  clearError();
  const promotion = store.promoteToRank(check.target);
  if (!promotion.promoted) {
    toast('Ce rang est déjà débloqué.', 'info', 2400);
    return;
  }
  celebratePromotion(promotion);
}

/* ==========================================================================
   Événements
   ========================================================================== */

function openLevelFromTrigger(nodeId, levelN, trigger) {
  const node = NODES_BY_ID[nodeId];
  if (!node) return;
  if (isOpen(sheet)) closeLayer(sheet, { restoreFocus: false });
  openLevel(nodeId, levelN, trigger);
}

function handleAction(el) {
  const action = el.dataset.action;
  switch (action) {
    case 'continue': {
      const target = store.getContinueTarget();
      if (target) openLevel(target.node.id, target.level, el);
      break;
    }
    case 'open-ranks':
      if (!isOpen(ranksModal)) openRanks(el);
      break;
    case 'open-settings':
      if (!isOpen(settingsModal)) openSettings(el);
      break;
    case 'theme-toggle':
      toggleTheme();
      break;
    case 'open-node': {
      const nodeId = el.dataset.node;
      if (nodeId) openSheet(nodeId, el);
      break;
    }
    case 'open-level':
      openLevelFromTrigger(el.dataset.node, Number(el.dataset.level), el);
      break;
    case 'open-unlock':
      openUnlockFromTrigger(Number(el.dataset.rank), el);
      break;
    case 'open-test':
      openTest(Number(el.dataset.rank), el);
      break;
    case 'close': {
      const layer = el.closest('#node-sheet, #ranks-modal, #unlock-modal, #settings-modal, #celebrate-modal, #viewer');
      if (layer) closeLayer(layer);
      else closeAllLayers();
      break;
    }
    case 'viewer-prev':
      navigateLevel(-1);
      break;
    case 'viewer-next':
      navigateLevel(1);
      break;
    case 'reload-frame':
      reloadFrame();
      break;
    case 'validate-level':
      validateCurrentLevel();
      break;
    case 'unmark-level':
      unmarkCurrentLevel();
      break;
    case 'set-theme':
      setTheme(el.dataset.theme);
      break;
    case 'toggle-sound':
      toggleSound();
      break;
    case 'export':
      exportProgress();
      break;
    case 'import': {
      const fileInput = $('import-file');
      if (fileInput) {
        fileInput.value = '';
        fileInput.click();
      }
      break;
    }
    case 'install-app':
      handleInstall();
      break;
    case 'ask-reset':
      toggleResetConfirm(true);
      break;
    case 'cancel-reset':
      toggleResetConfirm(false);
      break;
    case 'confirm-reset':
      confirmReset();
      break;
    case 'celebrate-go': {
      const rank = RANKS_BY_ID[Number(el.dataset.rank)];
      closeAllLayers({ restoreFocus: false });
      if (!rank) break;
      const section = $(`rang-${rank.slug}`);
      if (!section) break;
      const heading = section.querySelector('.rank-head__title, .finale__title');
      const scroll = () => {
        section.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          try {
            heading.focus({ preventScroll: true });
          } catch {
            heading.focus();
          }
        }
      };
      requestAnimationFrame(scroll);
      break;
    }
    default:
      break;
  }
}

function onClick(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;

  if (target === scrim) {
    if (topOverlay()?.el === sheet) closeLayer(sheet);
    return;
  }

  if (target.classList.contains('modal')) {
    const top = topOverlay();
    if (top && top.el === target) closeLayer(target);
    return;
  }

  const actionEl = target.closest('[data-action]');
  if (!actionEl) return;
  handleAction(actionEl);
}

function onSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  if (form.id === 'unlock-code-form' || form.id === 'test-code-form') {
    handleCodeSubmit(form, event);
  }
}

function onInput(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.matches('.code-form input')) {
    const form = target.closest('form');
    const errorEl = form?.parentElement?.querySelector('.form-error, .test-foot__error');
    if (errorEl) errorEl.textContent = '';
    if (form) form.classList.remove('shake');
  }
}

function onChange(event) {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.id === 'import-file') {
    const file = target.files && target.files[0];
    target.value = '';
    if (file) importFromFile(file);
  }
}

function onKeydown(event) {
  const top = topOverlay();

  if (event.key === 'Escape' && top) {
    event.preventDefault();
    closeLayer(top.el);
    return;
  }

  if (event.key === 'Tab' && top) {
    const items = focusableIn(top.el);
    if (!items.length) {
      event.preventDefault();
      focusFirst(top.el);
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !top.el.contains(active)) {
        event.preventDefault();
        focusIn(document, last);
      }
    } else if (active === last || !top.el.contains(active)) {
      event.preventDefault();
      focusIn(document, first);
    }
  }
}

function onFrameLoad() {
  if (!viewerState) return;
  const currentSrc = viewerFrame.getAttribute('src');
  if (!currentSrc || currentSrc === 'about:blank') return;
  hideLoading();
}

/* ==========================================================================
   Démarrage
   ========================================================================== */

function setupThemeMedia() {
  if (!window.matchMedia) return;
  themeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const onSchemeChange = () => {
    if (store.getState().settings.theme !== 'auto') return;
    applyTheme();
    view.renderBackground();
    if (isOpen(settingsModal)) {
      view.renderSettingsModal(settingsModal);
      focusIn(settingsModal, '[data-action="set-theme"][data-theme="auto"]');
    }
  };
  if (typeof themeMedia.addEventListener === 'function') {
    themeMedia.addEventListener('change', onSchemeChange);
  } else if (typeof themeMedia.addListener === 'function') {
    themeMedia.addListener(onSchemeChange);
  }
}

function setupInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
  });
}

function setupServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
  if (!secure) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.warn('Service worker non enregistré.', error);
    });
  });
}

function init() {
  store.loadState();
  applyTheme();
  view.renderBackground();
  setupThemeMedia();

  document.addEventListener('click', onClick);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKeydown);
  viewerFrame.addEventListener('load', onFrameLoad);

  setupInstallPrompt();
  setupServiceWorker();

  if (!store.isStorageAvailable()) {
    toast('Stockage local indisponible : ta progression ne sera pas conservée après fermeture.', 'error', 5200);
  }
}

init();
