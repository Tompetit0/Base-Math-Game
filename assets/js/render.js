/* Rendu HTML de l'interface à partir de l'état de progression. */

import { NODES, RANKS, NODES_BY_ID, RANKS_BY_ID } from './data.js?v=1.0.2';
import * as store from './store.js?v=1.0.2';
import { icon, esc, formatDateFr } from './fx.js?v=1.0.2';

const plural = (count, singular, pluralForm = `${singular}s`) => `${count} ${count > 1 ? pluralForm : singular}`;
const rankStyle = (rank) => `--rank-color:${rank.color};--rank-soft:${rank.soft};`;

/* ------------------------------------------------------------------ */
/*  Petits composants                                                  */
/* ------------------------------------------------------------------ */

export function medallionHTML(symbol, variant = 'idle', size = '') {
  const length = [...String(symbol)].length;
  const len = length <= 3 ? 'big' : length <= 5 ? 'mid' : length <= 7 ? 'small' : 'tiny';
  const variantClass = variant && variant !== 'idle' ? ` medallion--${variant}` : '';
  const sizeClass = size ? ` medallion--${size}` : '';
  return `<div class="medallion${variantClass}${sizeClass}" data-len="${len}" aria-hidden="true"><span class="medallion__symbol">${esc(symbol)}</span></div>`;
}

function nextTarget(node, progress) {
  if (progress.complete) return progress.current;
  return node.levels.find((level) => !progress.done.includes(level.n))?.n ?? progress.current;
}

function statusOf(unlocked, progress) {
  if (!unlocked) return { key: 'locked', label: 'Verrouillée' };
  if (progress.complete) return { key: 'mastered', label: 'Maîtrisée' };
  if (progress.started) return { key: 'progress', label: 'En cours' };
  return { key: 'todo', label: 'À découvrir' };
}

function medallionVariant(statusKey) {
  if (statusKey === 'locked') return 'locked';
  if (statusKey === 'mastered') return 'mastered';
  if (statusKey === 'progress') return 'progress';
  return 'idle';
}

function prereqChipHTML(prereqId) {
  const prereq = NODES_BY_ID[prereqId];
  if (!prereq) return '';
  const progress = store.getNodeState(prereqId);
  const cls = progress.complete ? ' is-done' : progress.started ? ' is-started' : '';
  const ic = progress.complete ? icon('check') : icon('book');
  const hint = progress.complete
    ? 'Prérequis validé'
    : progress.started
      ? 'Prérequis en cours'
      : 'Prérequis à découvrir';
  return `<span class="prereq-chip${cls}" title="${hint}">${ic}${esc(prereq.title)}</span>`;
}

function pipsHTML(node, progress, locked) {
  const current = progress.current;
  return node.levels
    .map((level) => {
      const done = progress.done.includes(level.n);
      const isCurrent = !done && current === level.n;
      const cls = `${done ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`;
      const title = `Niveau ${level.n} : ${level.title}`;
      const inner = done ? icon('check') : String(level.n);
      if (locked) {
        return `<span class="pip${cls}" title="${esc(title)}">${inner}</span>`;
      }
      const aria = `${title}${done ? ', validé' : isCurrent ? ', à faire' : ''}`;
      return `<button type="button" class="pip pip-btn${cls}" data-action="open-level" data-node="${esc(node.id)}" data-level="${level.n}" aria-label="${esc(aria)}" title="${esc(title)}">${inner}</button>`;
    })
    .join('');
}

/* ------------------------------------------------------------------ */
/*  Carte de compétence (parcours)                                     */
/* ------------------------------------------------------------------ */

function nodeCardHTML(node, index) {
  const rank = RANKS_BY_ID[node.rank];
  const progress = store.getNodeState(node.id);
  const unlocked = store.isNodeUnlocked(node);
  const status = statusOf(unlocked, progress);
  const target = nextTarget(node, progress);
  const side = index % 2 === 0 ? 'left' : 'right';

  let primary;
  if (!unlocked) {
    primary = `<button type="button" class="btn btn--gold btn--sm" data-action="open-unlock" data-rank="${rank.id}">${icon('lock')}Débloquer</button>`;
  } else if (progress.complete) {
    primary = `<button type="button" class="btn btn--primary btn--sm" data-action="open-level" data-node="${esc(node.id)}" data-level="${target}">${icon('play')}Revoir</button>`;
  } else {
    primary = `<button type="button" class="btn btn--primary btn--sm" data-action="open-level" data-node="${esc(node.id)}" data-level="${target}">${icon('play')}${progress.started ? 'Continuer' : 'Commencer'}</button>`;
  }

  const prereqs = node.prereqs.length
    ? `<div class="node-card__prereqs"><span class="prereq-label">Prérequis</span>${node.prereqs.map(prereqChipHTML).join('')}</div>`
    : '';

  return `
    <article class="timeline__item timeline__item--${side}${progress.complete ? ' is-complete' : ''}${unlocked ? '' : ' is-locked'}" style="${rankStyle(rank)}">
      <span class="timeline__dot" aria-hidden="true"></span>
      <div class="node-card node-card--${status.key}">
        <div class="node-card__head">
          ${medallionHTML(node.symbol, medallionVariant(status.key))}
          <div class="node-card__title-wrap">
            <p class="node-card__kicker">
              <span class="node-card__status">${status.label}</span>
              <span aria-hidden="true">·</span>
              <span>${plural(node.levels.length, 'niveau')}</span>
            </p>
            <h4 class="node-card__title">${esc(node.title)}</h4>
          </div>
        </div>
        <p class="node-card__summary">${esc(node.summary)}</p>
        ${prereqs}
        <div class="node-card__levels">
          <span class="node-card__count">${progress.doneCount} / ${node.levels.length} validé${progress.doneCount > 1 ? 's' : ''}</span>
          <div class="pips" role="group" aria-label="Niveaux de ${esc(node.title)}">${pipsHTML(node, progress, !unlocked)}</div>
        </div>
        <div class="node-card__actions">
          ${primary}
          <button type="button" class="btn btn--soft btn--sm" data-action="open-node" data-node="${esc(node.id)}">${icon('info')}Détails</button>
        </div>
      </div>
    </article>`;
}

/* ------------------------------------------------------------------ */
/*  Sections de rang & finale Légende                                  */
/* ------------------------------------------------------------------ */

function rankSectionHTML(rank) {
  const nodes = NODES.filter((node) => node.rank === rank.id);
  const progress = store.getRankProgress(rank.id);
  const state = store.getState();
  const unlocked = progress.unlocked;
  const isCurrent = state.rank === rank.id;

  if (nodes.length === 0) {
    const badge = unlocked ? rank.badge : rank.unlockBadge || rank.badge;
    const text = unlocked
      ? `${rank.tagline} Tu as atteint le sommet des huit rangs : il ne reste plus qu'à valider les niveaux pour atteindre 100 %.`
      : `Le sommet du parcours. ${rank.tagline} Atteins le rang de Grand champion, puis trouve le code légendaire pour ouvrir ce rang.`;
    return `
      <section class="rank-section${unlocked ? '' : ' is-locked'}" id="rang-${rank.slug}" data-rank="${rank.id}" style="${rankStyle(rank)}" aria-labelledby="rank-title-${rank.id}">
        <div class="finale">
          <img class="finale__badge" src="${badge}" width="120" height="112" loading="lazy" alt="Badge du rang ${esc(rank.name)}">
          <div class="finale__body">
            <p class="finale__kicker">Rang ${rank.id} / ${RANKS.length} · ${isCurrent ? 'Rang actuel' : unlocked ? 'Débloqué' : 'Verrouillé'}</p>
            <h3 class="finale__title" id="rank-title-${rank.id}">${esc(rank.name)}</h3>
            <p class="finale__text">${esc(text)}</p>
          </div>
          ${unlocked
            ? `<button type="button" class="btn btn--gold" data-action="open-ranks">${icon('medal')}Mes rangs</button>`
            : `<button type="button" class="btn btn--gold" data-action="open-unlock" data-rank="${rank.id}">${icon('lock')}Débloquer</button>`}
        </div>
      </section>`;
  }

  const badge = unlocked ? rank.badge : rank.unlockBadge || rank.badge;
  const statusLabel = isCurrent ? 'Rang actuel' : unlocked ? 'Débloqué' : 'Verrouillé';
  const cards = nodes.map((node, index) => nodeCardHTML(node, index)).join('');
  const sideBtn = unlocked
    ? ''
    : `<button type="button" class="btn btn--gold btn--sm" data-action="open-unlock" data-rank="${rank.id}">${icon('lock')}Débloquer</button>`;

  return `
    <section class="rank-section${unlocked ? '' : ' is-locked'}" id="rang-${rank.slug}" data-rank="${rank.id}" style="${rankStyle(rank)}" aria-labelledby="rank-title-${rank.id}">
      <header class="rank-head">
        <div class="rank-head__badge">
          <img src="${badge}" width="86" height="82" loading="lazy" alt="Badge du rang ${esc(rank.name)}">
        </div>
        <div class="rank-head__main">
          <p class="rank-head__kicker">
            <span>Rang ${rank.id} / ${RANKS.length}</span>
            <span aria-hidden="true">·</span>
            <strong>${statusLabel}</strong>
          </p>
          <h3 class="rank-head__title" id="rank-title-${rank.id}">${esc(rank.name)}</h3>
          <p class="rank-head__tagline">${esc(rank.tagline)}</p>
        </div>
        <div class="rank-head__side">
          <span class="rank-head__progress-text"><strong>${progress.doneLevels} / ${progress.totalLevels}</strong> niveaux validés · ${progress.masteredNodes} / ${progress.nodes} compétence${progress.nodes > 1 ? 's' : ''}</span>
          <div class="bar bar--rank" role="progressbar" aria-label="Progression du rang ${esc(rank.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}"><span style="width:${progress.percent}%"></span></div>
          ${sideBtn}
        </div>
      </header>
      <div class="rank-body">
        <div class="timeline">${cards}</div>
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ */
/*  En-tête, héros et feuille de route                                 */
/* ------------------------------------------------------------------ */

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

export function renderBackground() {
  const state = store.getState();
  const stats = store.getStats();
  const rank = RANKS_BY_ID[state.rank];

  /* En-tête */
  const chipBadge = document.getElementById('rank-chip-badge');
  if (chipBadge) {
    chipBadge.src = rank.badge;
    chipBadge.alt = '';
  }
  setText('rank-chip-name', rank.name);
  const chipButton = document.querySelector('[data-action="open-ranks"].rank-chip');
  if (chipButton) chipButton.setAttribute('aria-label', `Voir mes rangs — rang actuel : ${rank.name}`);

  const isDark = document.documentElement.dataset.theme === 'dark';
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    const label = isDark ? 'Passer en thème clair' : 'Passer en thème sombre';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
  }

  const topProgress = document.getElementById('topbar-progress');
  if (topProgress) topProgress.style.width = `${stats.percent}%`;

  /* Héros */
  setText('stat-levels', String(stats.doneLevels));
  setText('stat-skills', String(stats.masteredNodes));
  setText('stat-rank', rank.name);
  setText('stat-rank-num', `${rank.id} / ${RANKS.length}`);

  const target = store.getContinueTarget();
  const allDone = stats.doneLevels === stats.totalLevels;
  let mainLabel = 'Commencer le parcours';
  if (allDone && stats.rank === stats.maxRank) mainLabel = 'Parcours terminé — réviser';
  else if (allDone) mainLabel = 'Revoir le parcours';
  else if (stats.doneLevels > 0 || stats.startedNodes > 0) mainLabel = 'Continuer';
  setText('continue-main', mainLabel);
  setText('continue-sub', `${target.node.title} · Niveau ${target.level}`);

  /* Carte de rang */
  const heroCard = document.getElementById('hero-card');
  if (heroCard) {
    const rankProgress = store.getRankProgress(rank.id);
    const nextRank = RANKS_BY_ID[rank.id + 1] || null;
    const nextHtml = nextRank
      ? `<div class="hero-card__next">
          <img class="hero-card__next-badge" src="${nextRank.unlockBadge || nextRank.badge}" width="52" height="44" alt="">
          <div class="hero-card__next-text">
            <span>Prochain rang</span>
            <strong>${esc(nextRank.name)}</strong>
          </div>
          <button type="button" class="btn btn--gold" data-action="open-unlock" data-rank="${nextRank.id}">${icon('lock')}Débloquer</button>
        </div>`
      : `<div class="hero-card__max">
          ${icon('sparkles')}
          <span>${stats.percent >= 100 ? 'Parcours terminé à 100 % — bravo !' : 'Rang maximal atteint — termine les niveaux pour 100 %.'}</span>
        </div>`;

    heroCard.innerHTML = `
      <div class="hero-card__top">
        <span class="hero-card__kicker">Rang actuel</span>
        <span class="hero-card__count">${rank.id} / ${RANKS.length}</span>
      </div>
      <div class="hero-card__badge-wrap">
        <span class="hero-card__orbit" aria-hidden="true"></span>
        <img class="hero-card__badge" src="${rank.badge}" width="240" height="196" alt="Badge du rang ${esc(rank.name)}">
      </div>
      <p class="hero-card__name">${esc(rank.name)}</p>
      <p class="hero-card__motto">« ${esc(rank.motto)} »</p>
      <div class="hero-card__progress">
        <div class="hero-card__progress-row">
          <span>Progression du rang</span>
          <span><strong>${rankProgress.doneLevels} / ${rankProgress.totalLevels}</strong> niveaux</span>
        </div>
        <div class="bar" role="progressbar" aria-label="Progression du rang ${esc(rank.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${rankProgress.percent}"><span style="width:${rankProgress.percent}%"></span></div>
      </div>
      ${nextHtml}
      <button type="button" class="hero-card__all" data-action="open-ranks">Voir les ${RANKS.length} rangs ${icon('arrowRight')}</button>`;
    heroCard.style.setProperty('--rank-color', rank.color);
  }

  /* Parcours */
  const roadmap = document.getElementById('roadmap');
  if (roadmap) roadmap.innerHTML = RANKS.map(rankSectionHTML).join('');
}

/* ------------------------------------------------------------------ */
/*  Fiche compétence (panneau latéral)                                 */
/* ------------------------------------------------------------------ */

export function renderNodeSheet(container, nodeId) {
  const node = NODES_BY_ID[nodeId];
  if (!node) return;
  const rank = RANKS_BY_ID[node.rank];
  const progress = store.getNodeState(nodeId);
  const unlocked = store.isNodeUnlocked(node);
  const status = statusOf(unlocked, progress);
  const target = nextTarget(node, progress);
  const percent = Math.round((progress.doneCount / node.levels.length) * 100);

  container.style.setProperty('--rank-color', rank.color);
  container.style.setProperty('--rank-soft', rank.soft);

  let notice = '';
  if (!unlocked) {
    notice = `<div class="sheet__notice">${icon('lock')}<div><strong>Compétence verrouillée.</strong> Elle se débloque avec le rang ${rank.id} — ${esc(rank.name)}. Tu peux déjà parcourir les niveaux ci-dessous.</div></div>`;
  } else if (progress.complete) {
    notice = `<div class="sheet__notice sheet__notice--mastered">${icon('sparkles')}<div><strong>Compétence maîtrisée !</strong> Tous les niveaux sont validés. Tu peux les revoir à tout moment.</div></div>`;
  }

  const prereqs = node.prereqs.length
    ? `<div class="sheet__prereqs">${node.prereqs.map(prereqChipHTML).join('')}</div>`
    : `<p class="sheet__none">Aucun prérequis pour cette compétence.</p>`;

  const levels = node.levels
    .map((level) => {
      const done = progress.done.includes(level.n);
      const isCurrent = !done && progress.current === level.n;
      const cls = `${done ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}${unlocked ? '' : ' is-locked'}`;
      const meta = !unlocked
        ? `Se débloque au rang ${esc(rank.name)}`
        : done
          ? 'Validé — cliquer pour revoir'
          : isCurrent
            ? 'À faire maintenant'
            : 'À découvrir';
      const num = done ? icon('check') : String(level.n);
      if (!unlocked) {
        return `<div class="level-row${cls}"><span class="level-row__num">${num}</span><span class="level-row__body"><span class="level-row__title">${esc(level.title)}</span><span class="level-row__meta">${meta}</span></span>${icon('lock', 'level-row__go')}</div>`;
      }
      return `<button type="button" class="level-row${cls}" data-action="open-level" data-node="${esc(node.id)}" data-level="${level.n}">
          <span class="level-row__num">${num}</span>
          <span class="level-row__body">
            <span class="level-row__title">${esc(level.title)}</span>
            <span class="level-row__meta">${meta}</span>
          </span>
          ${icon('arrowRight', 'level-row__go')}
        </button>`;
    })
    .join('');

  let foot;
  if (!unlocked) {
    foot = `<button type="button" class="btn btn--gold btn--lg" data-action="open-unlock" data-rank="${rank.id}">${icon('lock')}Débloquer le rang ${esc(rank.name)}</button>`;
  } else {
    const label = progress.complete
      ? 'Revoir les exercices'
      : progress.started
        ? `Continuer · Niveau ${target}`
        : `Commencer · Niveau ${target}`;
    foot = `<button type="button" class="btn btn--primary btn--lg" data-action="open-level" data-node="${esc(node.id)}" data-level="${target}">${icon('play')}${label}</button>`;
  }

  const statusIcon = status.key === 'locked' ? 'lock' : status.key === 'mastered' ? 'medal' : 'target';

  container.innerHTML = `
    <div class="sheet__head">
      <button class="icon-btn sheet__close" type="button" data-action="close" aria-label="Fermer la fiche de la compétence" data-autofocus>${icon('x')}</button>
      <div class="sheet__identity">
        ${medallionHTML(node.symbol, medallionVariant(status.key), 'lg')}
        <div>
          <p class="sheet__kicker">Rang ${rank.id} / ${RANKS.length} · <strong>${esc(rank.name)}</strong></p>
          <h2 class="sheet__title" id="node-sheet-title">${esc(node.title)}</h2>
          <p class="sheet__status">${icon(statusIcon)}${status.label}</p>
        </div>
      </div>
    </div>
    <div class="sheet__body">
      ${notice}
      <p class="sheet__summary">${esc(node.summary)}</p>
      <div class="sheet__progress">
        <div class="sheet__progress-row">
          <span>Niveaux validés</span>
          <strong>${progress.doneCount} / ${node.levels.length} · ${percent} %</strong>
        </div>
        <div class="bar bar--rank" role="progressbar" aria-label="Progression de la compétence" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div>
      </div>
      <p class="sheet__section-title">Prérequis</p>
      ${prereqs}
      <p class="sheet__section-title">Les ${plural(node.levels.length, 'niveau')}</p>
      <div class="level-list">${levels}</div>
    </div>
    <div class="sheet__foot">${foot}</div>`;
  container.dataset.node = node.id;
}

/* ------------------------------------------------------------------ */
/*  Fenêtre « Mes rangs »                                              */
/* ------------------------------------------------------------------ */

export function renderRanksModal(container) {
  const state = store.getState();
  const stats = store.getStats();

  const cards = RANKS.map((rank) => {
    const progress = store.getRankProgress(rank.id);
    const unlocked = progress.unlocked;
    const isCurrent = state.rank === rank.id;
    const date = unlocked && state.rankDates && state.rankDates[rank.id]
      ? formatDateFr(state.rankDates[rank.id])
      : '';
    const badge = unlocked ? rank.badge : rank.unlockBadge || rank.badge;
    const cls = isCurrent ? ' is-current' : unlocked ? ' is-unlocked' : ' is-locked';
    const meta = progress.nodes > 0
      ? `${plural(progress.nodes, 'compétence')} · ${plural(progress.totalLevels, 'niveau')}${unlocked ? ` · ${progress.doneLevels}/${progress.totalLevels} validés` : ''}`
      : unlocked
        ? 'Rang ultime · aucun niveau, juste la maîtrise'
        : 'Rang ultime · code légendaire';

    let foot = '';
    if (unlocked) {
      if (isCurrent) {
        foot += `<span class="rank-card__current-tag">${icon('sparkles')}Rang actuel</span>`;
        if (rank.id < RANKS.length) {
          foot += `<button type="button" class="btn btn--gold" data-action="open-unlock" data-rank="${rank.id + 1}">${icon('lock')}Rang suivant</button>`;
        }
      } else {
        foot += `<span class="rank-card__done">${icon('check')}Débloqué${date ? ` le ${esc(date)}` : ''}</span>`;
      }
    } else {
      foot += `<button type="button" class="btn btn--gold" data-action="open-unlock" data-rank="${rank.id}">${icon('lock')}Débloquer</button>`;
    }

    return `
      <article class="rank-card${cls}" style="${rankStyle(rank)}">
        <div class="rank-card__badge">
          <img src="${badge}" width="72" height="72" loading="lazy" alt="Badge du rang ${esc(rank.name)}${unlocked ? '' : ' — verrouillé'}">
        </div>
        <div class="rank-card__body">
          <p class="rank-card__num">Rang ${rank.id} / ${RANKS.length}</p>
          <h3 class="rank-card__name">${esc(rank.name)}</h3>
          <p class="rank-card__tag">${esc(rank.tagline)}</p>
          <p class="rank-card__meta">${esc(meta)}</p>
          <div class="rank-card__foot">${foot}</div>
        </div>
      </article>`;
  }).join('');

  container.innerHTML = `
    <div class="modal__card modal__card--wide" role="document">
      <div class="modal__head">
        <div>
          <p class="modal__kicker">Ta progression</p>
          <h2 class="modal__title" id="ranks-title">Mes rangs</h2>
          <p class="modal__lead">Huit rangs, du Bronze à la Légende. Chaque rang débloque de nouvelles compétences : passe le test, puis saisis le code secret pour ouvrir le suivant.</p>
        </div>
        <button class="icon-btn" type="button" data-action="close" aria-label="Fermer la fenêtre des rangs" data-autofocus>${icon('x')}</button>
      </div>
      <div class="ranks-grid">${cards}</div>
      <div class="ranks-foot">
        <p>Progression globale : <strong>${stats.doneLevels} / ${stats.totalLevels} niveaux</strong> · ${stats.masteredNodes} / ${stats.totalNodes} compétences maîtrisées.</p>
        <button type="button" class="btn btn--soft btn--sm" data-action="close">Fermer</button>
      </div>
    </div>`;
}

/* ------------------------------------------------------------------ */
/*  Fenêtre de déblocage d'un rang                                     */
/* ------------------------------------------------------------------ */

export function renderUnlockModal(container, rankId) {
  const rank = RANKS_BY_ID[rankId];
  if (!rank) return;
  const hasTest = Boolean(rank.unlock && rank.unlock.url);
  const badge = rank.unlockBadge || rank.badge;
  const total = RANKS.length;

  const testStep = hasTest
    ? `<div class="step">
        <span class="step__num" aria-hidden="true">1</span>
        <div class="step__body">
          <p class="step__title">Passe le test de rang</p>
          <p class="step__text">Réussis le test « ${esc(rank.name)} » pour montrer que tu maîtrises les compétences du rang précédent. Tu peux le refaire autant de fois que nécessaire.</p>
          <button type="button" class="btn btn--primary" data-action="open-test" data-rank="${rank.id}">${icon('play')}Ouvrir le test</button>
        </div>
      </div>`
    : '';

  const codeNum = hasTest ? 2 : 1;
  const codeStep = `<div class="step">
      <span class="step__num" aria-hidden="true">${codeNum}</span>
      <div class="step__body">
        <p class="step__title">Entre le code secret</p>
        <p class="step__text">${hasTest
          ? `Une fois le test réussi, ton professeur te donne le code du rang ${esc(rank.name)}.`
          : `Le rang ${esc(rank.name)} n'a pas de test : saisis directement le code final donné par ton professeur.`}</p>
        <form class="code-form" id="unlock-code-form" data-rank="${rank.id}" novalidate>
          <input type="text" name="code" id="unlock-code-input" placeholder="Code secret" aria-label="Code secret du rang ${esc(rank.name)}" autocomplete="off" autocapitalize="characters" spellcheck="false" ${hasTest ? '' : 'data-autofocus'}>
          <button class="btn btn--gold" type="submit">Valider</button>
        </form>
        <p class="form-error" id="unlock-error" role="alert" aria-live="assertive"></p>
      </div>
    </div>`;

  container.innerHTML = `
    <div class="modal__card" role="document">
      <div class="modal__head">
        <div><p class="modal__kicker">Déblocage</p></div>
        <button class="icon-btn" type="button" data-action="close" aria-label="Fermer la fenêtre de déblocage" ${hasTest ? 'data-autofocus' : ''}>${icon('x')}</button>
      </div>
      <div class="unlock">
        <div class="unlock__hero">
          <div class="unlock__badge">
            <img src="${badge}" width="88" height="88" alt="Badge du rang ${esc(rank.name)}">
          </div>
          <div>
            <p class="modal__kicker">Rang ${rank.id} / ${total}</p>
            <h2 class="modal__title" id="unlock-title">Débloquer ${esc(rank.name)}</h2>
            <p class="unlock__tagline">${esc(rank.tagline)}</p>
          </div>
        </div>
        <div class="steps">${testStep}${codeStep}</div>
        <p class="unlock__note">${icon('info')}<span>Les codes ne tiennent pas compte des majuscules ni des espaces.${rank.id === total ? ' Un code maître permet aussi aux enseignants d\'ouvrir directement le rang Légende.' : ''}</span></p>
      </div>
    </div>`;
  container.dataset.rank = String(rank.id);
}

/* ------------------------------------------------------------------ */
/*  Fenêtre de réglages                                                */
/* ------------------------------------------------------------------ */

export function renderSettingsModal(container) {
  const state = store.getState();
  const theme = state.settings.theme;
  const sound = state.settings.sound;

  const themeButton = (value, label, ic) =>
    `<button type="button" class="segmented__btn" role="radio" aria-checked="${theme === value}" data-action="set-theme" data-theme="${value}">${icon(ic)}${label}</button>`;

  container.innerHTML = `
    <div class="modal__card" role="document">
      <div class="modal__head">
        <div>
          <p class="modal__kicker">Réglages</p>
          <h2 class="modal__title" id="settings-title">Personnalise ton expérience</h2>
        </div>
        <button class="icon-btn" type="button" data-action="close" aria-label="Fermer les réglages" data-autofocus>${icon('x')}</button>
      </div>

      <section class="settings-section" aria-labelledby="set-appearance">
        <h3 id="set-appearance">Apparence</h3>
        <div class="segmented" role="radiogroup" aria-labelledby="set-appearance">
          ${themeButton('auto', 'Auto', 'monitor')}
          ${themeButton('light', 'Clair', 'sun')}
          ${themeButton('dark', 'Sombre', 'moon')}
        </div>
      </section>

      <section class="settings-section" aria-labelledby="set-sound">
        <h3 id="set-sound">Son</h3>
        <div class="switch-row">
          <div id="sound-label">
            <strong>Effets sonores</strong>
            <small>Petites mélodies de réussite et de validation.</small>
          </div>
          <button type="button" class="switch" role="switch" aria-checked="${sound}" aria-labelledby="sound-label" data-action="toggle-sound"></button>
        </div>
      </section>

      <section class="settings-section" aria-labelledby="set-data">
        <h3 id="set-data">Sauvegarde &amp; données</h3>
        <p>Ta progression est enregistrée uniquement sur cet appareil. Exporte-la régulièrement pour la retrouver sur un autre appareil ou après avoir vidé ton navigateur.</p>
        <div class="settings-actions">
          <button type="button" class="btn btn--soft btn--sm" data-action="export">${icon('download')}Exporter ma progression</button>
          <button type="button" class="btn btn--soft btn--sm" data-action="import">${icon('upload')}Importer une sauvegarde</button>
          <input type="file" id="import-file" accept=".json,application/json" hidden>
        </div>
      </section>

      <section class="settings-section" aria-labelledby="set-install">
        <h3 id="set-install">Application</h3>
        <p>Installe Math Academy sur ton téléphone ou ton ordinateur pour y accéder plus vite et retrouver ton parcours en plein écran.</p>
        <div class="settings-actions">
          <button type="button" class="btn btn--soft btn--sm" data-action="install-app">${icon('download')}Installer l'application</button>
        </div>
      </section>

      <section class="settings-section danger-zone" aria-labelledby="set-reset">
        <h3 id="set-reset">Zone sensible</h3>
        <p>Efface définitivement rangs, niveaux validés et dates de déblocage. Tes préférences de thème et de son sont conservées.</p>
        <div class="settings-actions">
          <button type="button" class="btn btn--danger-ghost btn--sm" data-action="ask-reset" aria-expanded="false" aria-controls="confirm-reset">${icon('trash')}Réinitialiser ma progression</button>
        </div>
        <div class="confirm-reset" id="confirm-reset" hidden>
          <p>Es-tu sûr de vouloir tout effacer ? Cette action est irréversible.</p>
          <button type="button" class="btn btn--danger btn--sm" data-action="confirm-reset">${icon('trash')}Oui, tout effacer</button>
          <button type="button" class="btn btn--soft btn--sm" data-action="cancel-reset">Annuler</button>
        </div>
      </section>

      <div class="modal__foot">
        <span>Math Academy — Algèbre · version 1.0</span>
        <button type="button" class="btn btn--soft btn--sm" data-action="close">Fermer</button>
      </div>
    </div>`;
}

/* ------------------------------------------------------------------ */
/*  Célébrations                                                       */
/* ------------------------------------------------------------------ */

export function renderRankCelebration(container, rank, newlyUnlocked = []) {
  const isLegend = rank.id === RANKS.length;
  const shown = newlyUnlocked.slice(0, 5);
  const more = newlyUnlocked.length - shown.length;
  const list = shown.length
    ? `<div class="celebrate__unlocked">
        <p class="celebrate__unlocked-title">${newlyUnlocked.length > 1 ? 'Nouvelles compétences débloquées' : 'Nouvelle compétence débloquée'}</p>
        <ul>
          ${shown.map((node) => `<li>${icon('check')}<span>${esc(node.title)}</span></li>`).join('')}
          ${more > 0 ? `<li class="celebrate__unlocked-more">+ ${plural(more, 'autre compétence débloquée', 'autres compétences débloquées')}</li>` : ''}
        </ul>
      </div>`
    : '';

  container.style.setProperty('--rank-color', rank.color);
  container.innerHTML = `
    <div class="celebrate__card" role="document">
      <div class="celebrate__rays" aria-hidden="true"></div>
      <div class="celebrate__content">
        <span class="celebrate__kicker">${icon('sparkles')}Nouveau rang débloqué</span>
        <img class="celebrate__badge" src="${rank.badge}" width="240" height="210" alt="Badge du rang ${esc(rank.name)}">
        <h2 class="celebrate__title" id="celebrate-title">${esc(rank.name)}</h2>
        <p class="celebrate__motto">« ${esc(rank.motto)} »</p>
        <p class="celebrate__text">${isLegend
          ? 'Tu as atteint le sommet du parcours : le rang Légende. Il ne te reste qu\'à valider les derniers niveaux pour atteindre 100 %.'
          : `Tu passes au rang ${esc(rank.name)}. De nouvelles compétences t'attendent dans le parcours.`}</p>
        ${list}
        <button type="button" class="btn btn--gold btn--lg" data-action="celebrate-go" data-rank="${rank.id}" data-autofocus>${icon('sparkles')}${isLegend ? 'Voir le rang Légende' : 'Découvrir mes nouvelles compétences'}</button>
      </div>
    </div>`;
}

export function renderNodeCelebration(container, node) {
  const rank = RANKS_BY_ID[node.rank];
  container.style.setProperty('--rank-color', rank.color);
  container.innerHTML = `
    <div class="celebrate__card" role="document">
      <div class="celebrate__rays" aria-hidden="true"></div>
      <div class="celebrate__content">
        <span class="celebrate__kicker">${icon('sparkles')}Compétence maîtrisée</span>
        <div class="celebrate__medallion">${medallionHTML(node.symbol, 'mastered', 'xl')}</div>
        <h2 class="celebrate__title" id="celebrate-title">${esc(node.title)}</h2>
        <p class="celebrate__motto">Rang ${esc(rank.name)} · ${plural(node.levels.length, 'niveau validé', 'niveaux validés')}</p>
        <p class="celebrate__text">Tu as terminé tous les exercices de cette compétence. Elle rejoint ta collection de compétences maîtrisées !</p>
        <button type="button" class="btn btn--gold btn--lg" data-action="close" data-autofocus>${icon('check')}Continuer</button>
      </div>
    </div>`;
}
