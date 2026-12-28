/* Petits effets et utilitaires d'interface : icônes, toasts, confettis, sons. */

export const ICONS = {
  check: '<path d="M5 12.5l4.4 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2.2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  unlock: '<rect x="5" y="11" width="14" height="9" rx="2.2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  medal: '<circle cx="12" cy="9" r="5"/><path d="M8.6 13.2L7 21l5-2.6L17 21l-1.6-7.8"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  alert: '<path d="M12 3l9.5 17h-19z"/><path d="M12 9.5v4.5M12 17.5h.01"/>',
  sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  sound: '<path d="M5 9v6h3l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  shield: '<path d="M12 3l8 3v6c0 4.6-3.2 7.7-8 9-4.8-1.3-8-4.4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
};

export function icon(name, extraClass = '') {
  const body = ICONS[name] || ICONS.info;
  return `<svg class="icon${extraClass ? ` ${extraClass}` : ''}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });
}

/* ------------------------------------------------------------------ */
/*  Toasts                                                             */
/* ------------------------------------------------------------------ */

export function toast(message, type = 'info', duration = 3200) {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.innerHTML = icon(type === 'success' ? 'check' : type === 'error' ? 'alert' : 'info');
  const span = document.createElement('span');
  span.textContent = message;
  el.append(span);
  stack.append(el);

  const remove = () => {
    if (!el.isConnected) return;
    el.classList.add('is-leaving');
    window.setTimeout(() => el.remove(), 260);
  };
  window.setTimeout(remove, duration);
}

/* ------------------------------------------------------------------ */
/*  Dates                                                              */
/* ------------------------------------------------------------------ */

let dateFormatter = null;
export function formatDateFr(iso) {
  if (!iso) return '';
  try {
    if (!dateFormatter) {
      dateFormatter = new Intl.DateTimeFormat('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    const date = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(date.getTime())) return '';
    return dateFormatter.format(date);
  } catch {
    return iso;
  }
}

/* ------------------------------------------------------------------ */
/*  Sons (Web Audio, sans fichier externe)                             */
/* ------------------------------------------------------------------ */

let audioCtx = null;

function getAudioContext() {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function playNote(ctx, frequency, startAt, duration, { type = 'sine', volume = 0.05 } = {}) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.04);
}

export function playChime(kind = 'success', enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + 0.02;

    if (kind === 'error') {
      playNote(ctx, 233.08, t, 0.18, { type: 'triangle', volume: 0.045 });
      playNote(ctx, 185, t + 0.15, 0.26, { type: 'triangle', volume: 0.045 });
      return;
    }

    if (kind === 'promote' || kind === 'mastered') {
      const notes = kind === 'mastered'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [392, 523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((freq, index) => {
        const isLast = index === notes.length - 1;
        playNote(ctx, freq, t + index * 0.085, isLast ? 1.1 : 0.38, { type: 'sine', volume: 0.055 });
        playNote(ctx, freq * 2, t + index * 0.085, isLast ? 0.8 : 0.24, { type: 'triangle', volume: 0.018 });
      });
      if (kind === 'promote') {
        playNote(ctx, 196, t, 1.3, { type: 'sine', volume: 0.035 });
        playNote(ctx, 293.66, t + 0.16, 1.2, { type: 'sine', volume: 0.028 });
      }
      return;
    }

    /* Succès simple : petit accord montant. */
    [523.25, 659.25, 783.99].forEach((freq, index) => {
      const isLast = index === 2;
      playNote(ctx, freq, t + index * 0.085, isLast ? 0.55 : 0.26, { type: 'sine', volume: 0.05 });
      playNote(ctx, freq * 2, t + index * 0.085, isLast ? 0.35 : 0.18, { type: 'triangle', volume: 0.016 });
    });
  } catch (error) {
    console.warn('Son indisponible.', error);
  }
}

/* ------------------------------------------------------------------ */
/*  Confettis (canvas, respecte prefers-reduced-motion)               */
/* ------------------------------------------------------------------ */

let confettiRaf = 0;

export function burstConfetti(canvas, { count = 170 } = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  cancelAnimationFrame(confettiRaf);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = Math.max(1, Math.floor(W * dpr));
  canvas.height = Math.max(1, Math.floor(H * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const palette = ['#f3d58c', '#d9a441', '#f4a261', '#e76f51', '#4f93ad', '#7a5bd0', '#42b988', '#fff6df'];
  const particles = [];
  const rand = (min, max) => min + Math.random() * (max - min);

  const spawn = (x, y, angleDeg, spreadDeg, speedMin, speedMax, n, sizeScale = 1) => {
    const spread = (spreadDeg * Math.PI) / 180;
    for (let i = 0; i < n; i += 1) {
      const angle = (angleDeg * Math.PI) / 180 + rand(-spread, spread);
      const speed = rand(speedMin, speedMax);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: rand(5, 10) * sizeScale,
        h: rand(3, 6) * sizeScale,
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.24, 0.24),
        life: 0,
        maxLife: rand(170, 270),
        shape: Math.random() < 0.22 ? 'circle' : 'rect',
        wobble: rand(0, Math.PI * 2),
      });
    }
  };

  if (count > 0) {
    const side = Math.round(count * 0.36);
    const rain = Math.max(0, count - side * 2);
    spawn(-6, H * 0.88, -62, 20, 9, 19, side);
    spawn(W + 6, H * 0.88, -118, 20, 9, 19, side);
    spawn(W * 0.5, -10, 90, 32, 2.5, 6.5, rain, 0.9);
  }

  let last = 0;

  const frame = (time) => {
    const dt = last ? Math.min(2.4, (time - last) / 16.667) : 1;
    last = time;
    ctx.clearRect(0, 0, W, H);

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life += dt;
      p.vy += 0.31 * dt;
      p.vx *= Math.pow(0.988, dt);
      p.vy *= Math.pow(0.992, dt);
      p.x += (p.vx + Math.sin(p.wobble + p.life * 0.09) * 0.55) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      if (p.life > p.maxLife || p.y > H + 40 || p.x < -80 || p.x > W + 80) {
        particles.splice(i, 1);
        continue;
      }

      const fade = Math.min(1, (p.maxLife - p.life) / 30);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.55 + Math.abs(Math.cos(p.rot + p.wobble)) * 0.45));
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      confettiRaf = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, W, H);
    }
  };

  confettiRaf = requestAnimationFrame(frame);
}
