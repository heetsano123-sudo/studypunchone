/* ==========================================================================
   StudyPunch Connected Experience Engine (sp-motion.js)
   Zero dependencies · Real user data · Circular 5-screen loop
   Integrates ALL repo variants: 2 Exam Tracks, 10 Themes, 2 Theme Styles,
   11 Focus Wallpapers, 10 Ambient Audio Tracks, 8 Q-Timer Finish Styles.
   ========================================================================== */
(function () {
  'use strict';

  const reducedMQ = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReduced = () => Boolean(reducedMQ && reducedMQ.matches);

  const SCREENS = [
    { idx: 0, id: 'dashboardView', name: 'Overview', short: '1/5 Overview', color: '#f59e0b', desc: 'Exam countdown, live focus timer, analytics & daily study queue.' },
    { idx: 1, id: 'syllabusView', name: 'Syllabus', short: '2/5 Syllabus', color: '#34d399', desc: 'Chapter checklists, spaced-repetition dates & retention logs.' },
    { idx: 2, id: 'spider3dView', name: 'Mastery 3D', short: '3/5 Mastery 3D', color: '#38bdf8', desc: 'Visual balance radar across subjects and weak-chapter detection.' },
    { idx: 3, id: 'sprintView', name: 'Planner', short: '4/5 Planner', color: '#a78bfa', desc: 'Weekly study calendar, sprint blocks & daily hour targets.' },
    { idx: 4, id: 'qdrillView', name: 'Q-Timer', short: '5/5 Practice', color: '#fb7185', desc: 'Timed question pacing with 8 finish cues & session save.' }
  ];

  const THEMES = [
    { id: 'sunset', name: 'Cloud-Sea Dusk', note: 'Mist & Amber Sun', grad: 'linear-gradient(135deg,#fb923c,#818cf8)', c: '#fb923c' },
    { id: 'flora', name: 'Lotus Sanctuary', note: 'Emerald & Lotus', grad: 'linear-gradient(135deg,#34d399,#f472b6)', c: '#34d399' },
    { id: 'night', name: 'Starfall Valley', note: 'Moonlight Blue', grad: 'linear-gradient(135deg,#0d1f47,#93c5fd)', c: '#93c5fd' },
    { id: 'obsidian', name: 'Molten Forge', note: 'Gold Embers', grad: 'linear-gradient(135deg,#facc15,#f97316)', c: '#facc15' },
    { id: 'crimson', name: 'Blood Eclipse', note: 'Scarlet Corona', grad: 'linear-gradient(135deg,#ef4444,#f59e0b)', c: '#ef4444' },
    { id: 'ocean', name: 'Azure Swirl', note: 'Deep Sea Teal', grad: 'linear-gradient(135deg,#38bdf8,#e0f2fe)', c: '#38bdf8' },
    { id: 'amethyst', name: 'Butterfly Nebula', note: 'Violet Starfield', grad: 'linear-gradient(135deg,#c084fc,#fb923c)', c: '#c084fc' },
    { id: 'solar', name: 'Solar Flare', note: 'Warm Gold Dust', grad: 'linear-gradient(135deg,#fb923c,#fde047)', c: '#fde047' },
    { id: 'arctic', name: 'Aurora River', note: 'Magenta & Teal', grad: 'linear-gradient(135deg,#d8b4fe,#2dd4bf)', c: '#2dd4bf' },
    { id: 'sakura', name: 'Sakura Katana', note: 'Blossom Dusk', grad: 'linear-gradient(135deg,#e879f9,#f472b6)', c: '#f472b6' }
  ];

  const WALLPAPERS = [
    ['black', 'Pitch Black', '#64748b'],
    ['aurora', 'Aurora', '#2dd4bf'],
    ['snow', 'Snowfall', '#e2e8f0'],
    ['rain', 'Lens Rain', '#60a5fa'],
    ['meteor', 'Meteors', '#fbbf24'],
    ['embers', 'Embers', '#f97316'],
    ['fireflies', 'Fireflies', '#a3e635'],
    ['matrix', 'Matrix', '#22c55e'],
    ['ocean', 'Bubbles', '#38bdf8'],
    ['sakura', 'Sakura', '#f472b6'],
    ['autumn', 'Autumn', '#fb923c']
  ];

  const AUDIO_TRACKS = [
    ['off', 'Silent'],
    ['pink_rain', 'Pink Rain'],
    ['brown_focus', 'Brown Noise'],
    ['gamma_40', '40Hz Gamma'],
    ['beta_16', '16Hz Beta'],
    ['alpha_10', '10Hz Alpha'],
    ['hz_432', '432Hz Tone'],
    ['bpm_60', '60 BPM'],
    ['cave_drops', 'Droplets'],
    ['forest_chimes', 'Chimes']
  ];

  const QDRILL_EFFECTS = [
    ['zoro', 'Santoryu Cut'],
    ['uprise', 'Beat Drop'],
    ['cat', 'Orbit Cat'],
    ['thunder', 'Thunder'],
    ['astral', 'Mandala'],
    ['supernova', 'Supernova'],
    ['helix', 'Bio Helix'],
    ['impact', 'Impact']
  ];

  const TOPICS_BY_TRACK = {
    neet: [
      { label: 'Human Physiology', c: '#34d399' },
      { label: 'Aldol & Cannizzaro', c: '#a78bfa' },
      { label: 'Electrostatics', c: '#38bdf8' },
      { label: 'Genetics & DNA', c: '#34d399' },
      { label: 'Modern Physics', c: '#38bdf8' },
      { label: 'Coordination Comp.', c: '#a78bfa' },
      { label: 'Cell Division', c: '#34d399' },
      { label: 'Ray Optics', c: '#38bdf8' },
      { label: 'Plant Kingdom', c: '#34d399' },
      { label: 'Thermodynamics', c: '#f59e0b' },
      { label: 'Chemical Bonding', c: '#a78bfa' },
      { label: 'Ecology & PYQs', c: '#fb7185' }
    ],
    jee: [
      { label: 'Rotational Motion', c: '#38bdf8' },
      { label: 'Definite Integrals', c: '#f59e0b' },
      { label: 'Organic Mechanisms', c: '#a78bfa' },
      { label: 'Electrostatics', c: '#38bdf8' },
      { label: 'Matrices & Det.', c: '#f59e0b' },
      { label: 'Ionic Equilibrium', c: '#a78bfa' },
      { label: 'Conic Sections', c: '#f59e0b' },
      { label: 'Semiconductors', c: '#38bdf8' },
      { label: 'Vectors & 3D', c: '#34d399' },
      { label: 'Chemical Kinetics', c: '#a78bfa' },
      { label: 'Wave Optics', c: '#38bdf8' },
      { label: 'Adv. Mock Review', c: '#fb7185' }
    ]
  };

  let lastPointer = { x: window.innerWidth - 70, y: 34 };
  window.addEventListener('pointerdown', (e) => { lastPointer = { x: e.clientX, y: e.clientY }; }, { passive: true });

  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  const getAccent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent-main').trim() || '#f59e0b';
  const getTrack = () => localStorage.getItem('studypunch_exam_track') || 'neet';
  const getTheme = () => document.documentElement.getAttribute('data-theme') || localStorage.getItem('studypunch_web_theme') || 'arctic';
  const getStyleMode = () => localStorage.getItem('studypunch_theme_style') || 'scenic';
  const getWallpaper = () => localStorage.getItem('studypunch_focus_wp') || 'meteor';
  const getAudio = () => localStorage.getItem('sp_mix_a_t') || 'off';
  const getQdEffect = () => localStorage.getItem('sp_qd_effect') || 'zoro';

  function observeVis(el, cb) {
    if (!el || typeof IntersectionObserver === 'undefined') { cb(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries[0]) cb(entries[0].isIntersecting);
    }, { threshold: 0.08, rootMargin: '80px 0px' });
    io.observe(el);
  }

  function readLiveUser() {
    try {
      return JSON.parse(localStorage.getItem('studypunch_current_user') || 'null') || {};
    } catch {
      return {};
    }
  }

  function computeRealStats(scope) {
    const user = readLiveUser();
    const sessions = Array.isArray(user.sessions) ? user.sessions : [];
    const targetHrs = Number(user.dailyTarget || 8);
    const now = Date.now();
    const todayStr = new Date().toISOString().slice(0, 10);

    const filterFn = (s) => {
      const ts = Number(s.endTime || s.startTime || 0);
      if (scope === 'today') return (s.date === todayStr) || (ts && new Date(ts).toISOString().slice(0, 10) === todayStr);
      if (scope === 'week') return !ts || (now - ts) <= 7 * 86400000;
      if (scope === 'month') return !ts || (now - ts) <= 30 * 86400000;
      return true;
    };

    const filtered = sessions.filter(filterFn);
    let mins = 0;
    filtered.forEach((s) => {
      const dur = Number(s.durationMin ?? s.minutes ?? (Number(s.durationSec || 0) / 60) ?? 0);
      if (!Number.isNaN(dur) && dur > 0) mins += dur;
    });
    const hours = mins / 60;
    const goalHrs = scope === 'today' ? targetHrs : scope === 'week' ? targetHrs * 7 : scope === 'month' ? targetHrs * 30 : Math.max(targetHrs * 120, 100);
    const pct = Math.min(100, Math.round((hours / Math.max(goalHrs, 1)) * 100));
    const checkedCount = user.syllabusChecked ? Object.values(user.syllabusChecked).filter(Boolean).length : 0;

    return {
      hours: hours.toFixed(1),
      sessions: String(filtered.length),
      chapters: String(checkedCount),
      progress: `${pct}%`
    };
  }

  /* ========================================================================
     1. Circular Theme Wipe (wraps window.setWebTheme smoothly)
     ======================================================================== */
  function runWipe(applyFn, originX, originY) {
    const x = typeof originX === 'number' ? originX : lastPointer.x;
    const y = typeof originY === 'number' ? originY : lastPointer.y;
    if (isReduced() || typeof document.startViewTransition !== 'function') {
      document.documentElement.classList.add('sp-theme-fallback');
      applyFn();
      window.setTimeout(() => document.documentElement.classList.remove('sp-theme-fallback'), 460);
      return;
    }
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    try {
      const vt = document.startViewTransition(applyFn);
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 580, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    } catch {
      applyFn();
    }
  }

  let syncActiveUI = () => {};
  let refreshGoalText = () => {};
  let refreshTopics = () => {};
  let refreshMetrics = () => {};

  function hookGlobals() {
    let tries = 0;
    const iv = window.setInterval(() => {
      tries++;
      if (typeof window.setWebTheme === 'function' && !window.setWebTheme.__spHooked) {
        const origTheme = window.setWebTheme;
        const wrappedTheme = function (themeName, skipSave) {
          if (skipSave) { origTheme.call(window, themeName, true); syncActiveUI(); return; }
          runWipe(() => {
            origTheme.call(window, themeName, false);
            syncActiveUI();
          }, lastPointer.x, lastPointer.y);
          const meta = THEMES.find((t) => t.id === themeName);
          window.spToast({ title: meta ? meta.name : themeName, desc: 'Workspace theme updated across all 5 views.', tone: 'accent', duration: 2400 });
        };
        wrappedTheme.__spHooked = true;
        window.setWebTheme = wrappedTheme;
      }

      if (typeof window.setExamTrack === 'function' && !window.setExamTrack.__spHooked) {
        const origTrack = window.setExamTrack;
        const wrappedTrack = function (track, skipSave) {
          origTrack.call(window, track, skipSave);
          syncActiveUI();
          refreshTopics();
          refreshGoalText();
          refreshMetrics();
          if (!skipSave) {
            window.spToast({ title: `Switched to ${track.toUpperCase()} 2027`, desc: 'Countdown, syllabus, topics & goal updated.', tone: 'success', duration: 2600 });
          }
        };
        wrappedTrack.__spHooked = true;
        window.setExamTrack = wrappedTrack;
      }

      if (typeof window.slideToScreen === 'function' && !window.slideToScreen.__spHooked) {
        const origSlide = window.slideToScreen;
        const wrappedSlide = function (idx) {
          // True circular wrap: 4 + 1 -> 0, 0 - 1 -> 4
          const total = SCREENS.length;
          const next = ((idx % total) + total) % total;
          origSlide.call(window, next);
          document.documentElement.style.setProperty('--sp-active-c', SCREENS[next].color);
          const labelEl = document.getElementById('activeScreenLabel');
          if (labelEl) labelEl.textContent = SCREENS[next].short;
        };
        wrappedSlide.__spHooked = true;
        window.slideToScreen = wrappedSlide;
      }

      if ((window.setWebTheme?.__spHooked && window.slideToScreen?.__spHooked && window.setExamTrack?.__spHooked) || tries > 45) {
        window.clearInterval(iv);
      }
    }, 150);
  }

  window.spCycleThemeWipe = function (btnEl) {
    const cur = getTheme();
    const idx = THEMES.findIndex((t) => t.id === cur);
    const next = THEMES[(idx + 1) % THEMES.length];
    if (btnEl) {
      const r = btnEl.getBoundingClientRect();
      lastPointer = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    if (typeof window.setWebTheme === 'function') window.setWebTheme(next.id);
    else document.documentElement.setAttribute('data-theme', next.id);
  };

  /* ========================================================================
     2. Stacked Notification Toasts (hover expand, drag dismiss, Undo)
     ======================================================================== */
  const toastHost = document.createElement('div');
  toastHost.className = 'sp-toast-host';
  toastHost.setAttribute('aria-live', 'polite');
  const toastSlot = document.createElement('div');
  toastSlot.className = 'sp-toast-slot';
  toastHost.appendChild(toastSlot);

  let toasts = [];
  let toastOpen = false;
  toastHost.addEventListener('mouseenter', () => { toastOpen = true; renderToasts(); });
  toastHost.addEventListener('mouseleave', () => { toastOpen = false; renderToasts(); });

  function dismissToast(id) {
    const found = toasts.find((t) => t.id === id);
    if (found?.timer) window.clearTimeout(found.timer);
    toasts = toasts.filter((t) => t.id !== id);
    renderToasts();
  }

  function renderToasts() {
    const n = toasts.length;
    toastSlot.style.height = n === 0 ? '0px' : toastOpen ? `${n * 72}px` : `${Math.min(n, 3) * 11 + 64}px`;
    const liveIds = new Set(toasts.map((t) => t.id));
    Array.from(toastSlot.children).forEach((el) => { if (!liveIds.has(el.dataset.tid)) el.remove(); });

    toasts.forEach((t, i) => {
      let el = toastSlot.querySelector(`[data-tid="${t.id}"]`);
      if (!el) {
        el = document.createElement('div');
        el.className = 'sp-toast';
        el.dataset.tid = t.id;
        const c = t.tone === 'success' ? '#34d399' : t.tone === 'accent' ? 'var(--accent-main, #f59e0b)' : '#cbd5e1';
        el.innerHTML = `
          <div style="min-width:0;flex:1">
            <div style="display:flex;align-items:center;gap:7px">
              <span style="width:7px;height:7px;border-radius:99px;background:${c};flex-shrink:0"></span>
              <span style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</span>
            </div>
            ${t.desc ? `<div style="font-size:10.5px;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.desc)}</div>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:5px;flex-shrink:0">
            ${t.actionLabel ? `<button type="button" data-act="1" style="padding:4px 8px;border-radius:6px;font-size:10px;font-weight:800;background:rgba(255,255,255,0.1);color:var(--accent-main,#f59e0b);border:1px solid rgba(255,255,255,0.16);cursor:pointer">${esc(t.actionLabel)}</button>` : ''}
            <button type="button" data-x="1" aria-label="Dismiss" style="background:transparent;border:0;color:#94a3b8;font-size:15px;cursor:pointer;padding:2px 4px">&times;</button>
          </div>
        `;
        el.querySelector('[data-x]').addEventListener('click', () => dismissToast(t.id));
        const aBtn = el.querySelector('[data-act]');
        if (aBtn && t.onAction) aBtn.addEventListener('click', () => { t.onAction(); dismissToast(t.id); });

        let sx = null;
        el.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button')) return;
          sx = e.clientX; el.setPointerCapture(e.pointerId); el.style.transition = 'none';
        });
        el.addEventListener('pointermove', (e) => {
          if (sx === null) return;
          const dx = Math.max(0, e.clientX - sx);
          el.style.transform = `translate3d(${dx}px, ${toastOpen ? -i * 72 : -i * 11}px, 0)`;
          el.style.opacity = String(Math.max(0.2, 1 - dx / 180));
        });
        el.addEventListener('pointerup', (e) => {
          if (sx === null) return;
          const dx = e.clientX - sx; sx = null; el.style.transition = '';
          if (dx > 75) dismissToast(t.id); else renderToasts();
        });
        toastSlot.prepend(el);
        el.style.transform = 'translate3d(0, 22px, 0) scale(0.92)';
        el.style.opacity = '0';
        requestAnimationFrame(() => renderToasts());
      }
      const ty = toastOpen ? -i * 72 : -i * 11;
      const sc = toastOpen ? 1 : Math.max(0.86, 1 - i * 0.055);
      el.style.zIndex = String(n - i);
      el.style.transform = `translate3d(0, ${ty}px, 0) scale(${sc})`;
      el.style.opacity = String(toastOpen ? 1 : i >= 3 ? 0 : Math.max(0.45, 1 - i * 0.24));
      el.style.filter = !toastOpen && !isReduced() && i > 0 ? `blur(${Math.min(i, 2)}px)` : 'none';
    });
  }

  window.spToast = function (opts) {
    const id = 't-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    toasts.unshift({
      id,
      title: opts.title || 'Saved',
      desc: opts.desc || '',
      tone: opts.tone || 'default',
      actionLabel: opts.actionLabel || '',
      onAction: opts.onAction || null,
      timer: window.setTimeout(() => dismissToast(id), opts.duration || 4200)
    });
    toasts = toasts.slice(0, 5);
    renderToasts();
  };

  /* ========================================================================
     3. Rolling Digit Counter & Text Decode Utilities
     ======================================================================== */
  function setRollingNumber(el, rawVal, suffix = '') {
    if (!el) return;
    const str = String(rawVal);
    const key = str.replace(/\d/g, '#') + suffix;
    if (el.dataset.rk !== key) {
      el.dataset.rk = key;
      el.classList.add('sp-odo');
      el.innerHTML = '';
      const chars = str.split('');
      const digitsTotal = chars.filter((c) => /\d/.test(c)).length;
      let dc = 0;
      chars.forEach((ch) => {
        if (/\d/.test(ch)) {
          const fromRight = digitsTotal - 1 - dc++;
          const col = document.createElement('span');
          col.className = 'sp-odo-col';
          const reel = document.createElement('span');
          reel.className = 'sp-odo-reel';
          reel.style.transitionDuration = isReduced() ? '0ms' : `${440 + fromRight * 80}ms`;
          reel.innerHTML = [0,1,2,3,4,5,6,7,8,9].map((d) => `<span>${d}</span>`).join('');
          col.appendChild(reel);
          el.appendChild(col);
        } else {
          const sep = document.createElement('span');
          sep.className = 'sp-odo-sep';
          sep.textContent = ch;
          el.appendChild(sep);
        }
      });
      if (suffix) {
        const suf = document.createElement('span');
        suf.textContent = suffix;
        suf.style.marginLeft = '2px';
        el.appendChild(suf);
      }
    }
    el.setAttribute('aria-label', str + suffix);
    const digits = str.replace(/\D/g, '').split('');
    el.querySelectorAll('.sp-odo-reel').forEach((reel, i) => {
      reel.style.transform = `translate3d(0, -${Number(digits[i] || 0) * 10}%, 0)`;
    });
  }

  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function attachDecode(el) {
    const txt = el.textContent.trim();
    if (!txt) return;
    el.classList.add('sp-decode');
    el.setAttribute('aria-label', txt);
    el.innerHTML = `<span class="sp-decode-sizer" aria-hidden="true">${esc(txt)}</span><span class="sp-decode-text" aria-hidden="true">${esc(txt)}</span>`;
    const out = el.querySelector('.sp-decode-text');
    let raf = 0;
    const play = () => {
      if (isReduced()) { out.textContent = txt; return; }
      if (raf) cancelAnimationFrame(raf);
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min((now - t0) / 460, 1);
        const done = Math.floor(p * txt.length);
        let s = '';
        for (let i = 0; i < txt.length; i++) {
          s += (txt[i] === ' ' || i < done) ? txt[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        out.textContent = s;
        if (p < 1) raf = requestAnimationFrame(tick);
        else { out.textContent = txt; raf = 0; }
      };
      raf = requestAnimationFrame(tick);
    };
    el.addEventListener('mouseenter', play);
    let seen = false;
    observeVis(el, (v) => { if (v && !seen) { seen = true; play(); } });
  }

  /* ========================================================================
     4. Circular Loop Navigation Bar on ALL 5 Workspace Screens
     ======================================================================== */
  function mountCircularLoopBars() {
    SCREENS.forEach((screen) => {
      const container = document.querySelector(`#${screen.id} .max-w-7xl, #${screen.id} .max-w-4xl`);
      if (!container || container.querySelector('.sp-loop-bar')) return;

      const prev = SCREENS[(screen.idx + SCREENS.length - 1) % SCREENS.length];
      const next = SCREENS[(screen.idx + 1) % SCREENS.length];
      const isLoopBack = screen.idx === SCREENS.length - 1;

      const bar = document.createElement('nav');
      bar.className = 'sp-loop-bar';
      bar.setAttribute('aria-label', `${screen.name} circular navigation`);

      const dotsHtml = SCREENS.map((s) => `
        <button type="button" class="sp-loop-dot ${s.idx === screen.idx ? 'is-active' : ''}" data-go="${s.idx}" title="${s.name}" aria-label="Go to ${s.name}" style="--dot-c:${s.color}"></button>
      `).join('');

      bar.innerHTML = `
        <button type="button" class="sp-loop-link" data-go="${prev.idx}" style="--link-c:${prev.color}">
          &larr; ${prev.name}
        </button>
        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;justify-content:center">
          <div class="sp-loop-dots">${dotsHtml}</div>
          <a href="reels.html" class="sp-chip" style="--chip-color:#fb923c">Bio Reels ↗</a>
        </div>
        <button type="button" class="sp-loop-link" data-go="${next.idx}" style="--link-c:${next.color}">
          ${isLoopBack ? `↺ ${next.name}` : `${next.name} &rarr;`}
        </button>
      `;

      bar.querySelectorAll('[data-go]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetIdx = Number(btn.dataset.go);
          if (typeof window.slideToScreen === 'function') window.slideToScreen(targetIdx);
        });
      });

      const footer = container.querySelector('.exam-footer-brand')?.closest('div');
      if (footer) container.insertBefore(bar, footer);
      else container.appendChild(bar);
    });
  }

  /* ========================================================================
     5. Build the Clean, Purposeful StudyPunch Hub (Zero Meta Headlines)
     ======================================================================== */
  function buildHub() {
    const host = document.querySelector('#dashboardView .max-w-7xl');
    if (!host || document.getElementById('spFocusHub')) return;

    const hub = document.createElement('section');
    hub.id = 'spFocusHub';
    hub.className = 'sp-hub';
    hub.setAttribute('aria-label', 'StudyPunch Focus Workspace');

    hub.innerHTML = `
      <!-- 1. Live Focus Scoreboard + Exam Track Switcher + Quick Access Fan -->
      <div class="sp-panel" style="--panel-accent:var(--sp-c0)">
        <div class="sp-row-head">
          <div>
            <span class="sp-eyebrow">Focus Scoreboard</span>
            <h2 class="sp-heading" data-sp-decode>Your Study Progress</h2>
            <p class="sp-copy">Synced live with your StudyPunch sessions, syllabus checkmarks, and daily hour target.</p>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.4rem">
            <span style="font-size:9.5px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:#94a3b8">Quick Jump</span>
            <div class="sp-fan-stack" id="spQuickFan"></div>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:0.95rem">
          <div class="sp-chip-row" id="spTrackSwitcher">
            <button type="button" class="sp-chip" data-track="neet" style="--chip-color:#34d399">NEET 2027</button>
            <button type="button" class="sp-chip" data-track="jee" style="--chip-color:#38bdf8">JEE 2027</button>
          </div>
          <div class="sp-chip-row" id="spStatsScopes">
            <button type="button" class="sp-chip is-active" data-scope="today" style="--chip-color:#f59e0b">Today</button>
            <button type="button" class="sp-chip" data-scope="week" style="--chip-color:#f59e0b">7 Days</button>
            <button type="button" class="sp-chip" data-scope="month" style="--chip-color:#f59e0b">30 Days</button>
            <button type="button" class="sp-chip" data-scope="all" style="--chip-color:#f59e0b">All Time</button>
          </div>
        </div>

        <div class="sp-metrics-grid">
          <div class="sp-metric-tile" style="--tile-c:#f59e0b"><div class="sp-metric-label">Focus Hours</div><div class="sp-metric-val" id="spStatHours"></div></div>
          <div class="sp-metric-tile" style="--tile-c:#38bdf8"><div class="sp-metric-label">Sessions</div><div class="sp-metric-val" id="spStatSessions"></div></div>
          <div class="sp-metric-tile" style="--tile-c:#34d399"><div class="sp-metric-label">Chapters Done</div><div class="sp-metric-val" id="spStatChapters"></div></div>
          <div class="sp-metric-tile" style="--tile-c:#fb7185"><div class="sp-metric-label">Goal Progress</div><div class="sp-metric-val" id="spStatPct"></div></div>
        </div>
      </div>

      <!-- 2. Today's Study Queue (Persistent Daily Checklist + Priorities) -->
      <div class="sp-panel" id="spQueueSection" style="--panel-accent:var(--sp-c1)">
        <div class="sp-queue-grid">
          <div>
            <span class="sp-eyebrow" style="--panel-accent:var(--sp-c3)">Priority Order</span>
            <h3 class="sp-heading" data-sp-decode>Today’s Focus Order</h3>
            <p class="sp-copy" style="margin-bottom:0.9rem">Drag subjects into the order you want to tackle them today.</p>
            <div class="sp-drag-list" id="spPriorityList"></div>
          </div>

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem">
              <div>
                <span class="sp-eyebrow">Checklist</span>
                <h3 class="sp-heading" data-sp-decode>Daily Study Queue</h3>
              </div>
              <button type="button" class="sp-btn" id="spResetQueueBtn">Reset</button>
            </div>
            <p class="sp-copy" style="margin-bottom:0.8rem">Swipe left to pin or remove, check off completed goals, and undo removals anytime.</p>
            <form class="sp-add-bar" id="spAddTaskForm">
              <input type="text" class="sp-add-input" id="spAddTaskInput" placeholder="Add a topic (e.g. Organic PYQs)..." maxlength="80" />
              <button type="submit" class="sp-btn sp-btn-solid">+ Add</button>
            </form>
            <div id="spQueueList"></div>
          </div>
        </div>
      </div>

      <!-- 3. Quick Study Launch (Helical Launcher) -->
      <div class="sp-panel" style="--panel-accent:var(--sp-c2)">
        <div class="sp-row-head">
          <div>
            <span class="sp-eyebrow">Quick Launch</span>
            <h3 class="sp-heading" data-sp-decode>Jump Into Any Study Mode</h3>
            <p class="sp-copy">Click any card to center it, or tap the focused card to open that workspace immediately.</p>
          </div>
          <div style="display:flex;align-items:center;gap:0.45rem">
            <span id="spLaunchCount" style="font-size:11px;font-weight:800;color:#94a3b8">01 / 07</span>
            <button type="button" class="sp-circle-btn" id="spLaunchPrev" aria-label="Previous mode">&larr;</button>
            <button type="button" class="sp-circle-btn" id="spLaunchNext" aria-label="Next mode">&rarr;</button>
          </div>
        </div>
        <div class="sp-launch-stage" id="spLaunchStage"></div>
      </div>

      <!-- 4. High-Yield Topic Focus Board -->
      <div class="sp-panel" style="--panel-accent:var(--sp-c3)">
        <div class="sp-row-head">
          <div>
            <span class="sp-eyebrow">Topic Picker</span>
            <h3 class="sp-heading" data-sp-decode>Pick Your Next Focus Topic</h3>
            <p class="sp-copy">Tap any topic pill to load it straight into your Study Timer—or switch to the clean list view.</p>
          </div>
          <div style="display:flex;gap:0.45rem">
            <button type="button" class="sp-btn" id="spTopicsShuffle">Shuffle</button>
            <button type="button" class="sp-btn sp-btn-solid" id="spTopicsToggle">List View</button>
          </div>
        </div>
        <div class="sp-topics-arena" id="spTopicsArena"></div>
      </div>

      <!-- 5. Instant Focus Pulse -->
      <div class="sp-panel" style="--panel-accent:var(--sp-c0)">
        <div class="sp-pulse-grid">
          <div class="sp-pulse-stage" id="spPulseStage" role="button" tabindex="0" aria-label="Tap to jump to Study Timer">
            <div class="sp-pulse-glow" id="spPulseGlow"></div>
            <div class="sp-pulse-hud top"><span id="spPulseState">READY TO FOCUS</span><span id="spPulseTrack">NEET 2027</span></div>
            <div class="sp-pulse-rig" id="spPulseRig">
              <svg width="192" height="206" viewBox="0 0 250 270" fill="none">
                <rect x="88" y="214" width="74" height="34" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.34)" stroke-width="1.6"/>
                <circle cx="125" cy="231" r="4" fill="#f59e0b"/>
                <path d="M78 134 C78 118 90 108 106 108 L146 108 C164 108 174 120 174 138 L170 186 C168 206 154 218 132 218 L112 218 C92 218 78 204 78 184 Z" fill="rgba(12,16,28,0.94)" stroke="rgba(255,255,255,0.4)" stroke-width="1.8"/>
                <g id="spPIdx" style="transform-origin:104px 114px;transition:transform 0.25s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="91" y="32" width="24" height="86" rx="12" fill="rgba(16,20,34,0.96)" stroke="#f59e0b" stroke-width="1.8"/>
                  <circle cx="103" cy="44" r="4" fill="#f59e0b"/>
                </g>
                <g id="spPMid" style="transform-origin:130px 112px;transition:transform 0.28s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="118" y="44" width="24" height="72" rx="12" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>
                </g>
                <g id="spPRing" style="transform-origin:154px 118px;transition:transform 0.3s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="144" y="58" width="22" height="64" rx="11" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>
                </g>
                <g id="spPPink" style="transform-origin:172px 134px;transition:transform 0.32s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="166" y="84" width="19" height="54" rx="9.5" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>
                </g>
                <g id="spPThumb" style="transform-origin:80px 176px;transform:rotate(-32deg);transition:transform 0.27s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="48" y="116" width="24" height="66" rx="12" fill="rgba(16,20,34,0.94)" stroke="rgba(255,255,255,0.36)" stroke-width="1.7"/>
                </g>
                <circle cx="125" cy="166" r="18" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 4"/>
                <path d="M128 154L117 167h7l-2.5 11 11.5-13.5h-7z" fill="#f59e0b"/>
              </svg>
            </div>
            <div class="sp-pulse-hud bottom"><span>TAP TO OPEN TIMER</span><span id="spPulseMeta">FOCUS READY</span></div>
          </div>

          <div>
            <span class="sp-eyebrow">One-Tap Action</span>
            <h3 class="sp-heading" data-sp-decode>Start Deep Work Faster</h3>
            <p class="sp-copy">Jump straight to your Study Timer, trigger a 5-minute recharge break, or open the distraction-free focus clock without digging through menus.</p>
            <div class="sp-chip-row" style="margin-top:1.05rem">
              <button type="button" class="sp-btn sp-btn-solid" id="spActionFocus">Start Deep Focus</button>
              <button type="button" class="sp-btn" id="spActionBreak" style="--panel-accent:#34d399">5m Rest Break</button>
              <button type="button" class="sp-btn" id="spActionZen" style="--panel-accent:#38bdf8">Focus Clock</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. Study System Map + Connected Workflow -->
      <div class="sp-panel" style="--panel-accent:var(--sp-c2)">
        <div class="sp-row-head">
          <div>
            <span class="sp-eyebrow">Connected System</span>
            <h3 class="sp-heading" data-sp-decode>How Every View Connects</h3>
            <p class="sp-copy">Select any station around the loop to see what it tracks and jump straight there.</p>
          </div>
        </div>
        <div class="sp-map-layout">
          <div class="sp-map-stage" id="spMapStage">
            <div class="sp-map-world" id="spMapWorld">
              <div class="sp-map-ring"></div>
              <div class="sp-map-core">
                <span style="font-size:8px;letter-spacing:0.16em;color:var(--accent-main);font-weight:800">SYNCED LOOP</span>
                <span style="font-size:13px;font-weight:900;margin-top:2px">StudyPunch</span>
              </div>
              <button type="button" class="sp-map-node is-active" data-node="0" style="--nc:#f59e0b;left:8px;top:16px">1 Overview</button>
              <button type="button" class="sp-map-node" data-node="1" style="--nc:#34d399;right:6px;top:14px">2 Syllabus</button>
              <button type="button" class="sp-map-node" data-node="2" style="--nc:#38bdf8;right:-4px;bottom:48px">3 Mastery</button>
              <button type="button" class="sp-map-node" data-node="3" style="--nc:#a78bfa;left:98px;bottom:0px">4 Planner</button>
              <button type="button" class="sp-map-node" data-node="4" style="--nc:#fb7185;left:4px;bottom:48px">5 Q-Timer</button>
            </div>
          </div>
          <div class="sp-map-info" id="spMapInfo"></div>
        </div>
      </div>

      <!-- 7. Connected 5-Step Study Loop Deck -->
      <div class="sp-panel" style="--panel-accent:var(--sp-c4)">
        <div class="sp-row-head">
          <div>
            <span class="sp-eyebrow">Daily Routine</span>
            <h3 class="sp-heading" data-sp-decode>Your 5-Step Study Loop</h3>
            <p class="sp-copy">Move smoothly from planning to timed practice and back to your dashboard.</p>
          </div>
          <div style="display:flex;gap:0.45rem">
            <button type="button" class="sp-circle-btn" id="spFlowPrev" aria-label="Previous step">&larr;</button>
            <button type="button" class="sp-circle-btn" id="spFlowNext" aria-label="Next step">&rarr;</button>
          </div>
        </div>
        <div class="sp-flow-stage" id="spFlowStage"></div>
      </div>

      <!-- 8. Unified Atmosphere, Style, Wallpaper, Sound & Q-Timer Controls -->
      <div class="sp-panel" id="spAtmospherePanel" style="--panel-accent:var(--sp-c1)">
        <div class="sp-row-head">
          <div>
            <span class="sp-eyebrow">Personalize Everything</span>
            <h3 class="sp-heading" data-sp-decode>Atmosphere, Sound &amp; Focus Style</h3>
            <p class="sp-copy">All 10 themes, 2 display styles, 11 live wallpapers, 10 ambient audio tracks, and 8 Q-Timer cues—synced across every view.</p>
          </div>
          <div class="sp-chip-row" id="spStyleToggle">
            <button type="button" class="sp-chip" data-style="scenic" style="--chip-color:#38bdf8">Scenic Art</button>
            <button type="button" class="sp-chip" data-style="classic" style="--chip-color:#a78bfa">Classic Dark</button>
          </div>
        </div>

        <div class="sp-sublabel">10 Scenic Themes (Drag or Click)</div>
        <div class="sp-marquee-wrap">
          <div class="sp-marquee-fade left"></div>
          <div class="sp-marquee-fade right"></div>
          <div class="sp-marquee-track" id="spThemesTrack"></div>
        </div>

        <div class="sp-subgrid">
          <div>
            <div class="sp-sublabel">11 Focus Wallpapers</div>
            <div class="sp-chip-row" id="spWallpaperRow"></div>
          </div>
          <div>
            <div class="sp-sublabel">10 Ambient Audio Tracks</div>
            <div class="sp-chip-row" id="spAudioRow"></div>
          </div>
        </div>

        <div style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--sp-line)">
          <div class="sp-sublabel">8 Q-Timer Completion Cues</div>
          <div class="sp-chip-row" id="spQdEffectRow"></div>
        </div>
      </div>

      <!-- 9. Active Exam Goal Banner -->
      <div class="sp-panel" style="--panel-accent:var(--accent-main,var(--sp-c0))">
        <div class="sp-row-head" style="margin-bottom:0.8rem">
          <div>
            <span class="sp-eyebrow">North Star</span>
            <h3 class="sp-heading" data-sp-decode>Keep Your Target In Sight</h3>
          </div>
          <div class="sp-chip-row" id="spGoalChoices">
            <button type="button" class="sp-chip is-active" data-goal="TRACK" style="--chip-color:#f59e0b">Exam Target</button>
            <button type="button" class="sp-chip" data-goal="STUDY PUNCH" style="--chip-color:#38bdf8">StudyPunch</button>
            <button type="button" class="sp-chip" data-goal="STAY FOCUSED" style="--chip-color:#34d399">Focus Motto</button>
          </div>
        </div>
        <div class="sp-goal-stage" id="spGoalStage">
          <canvas class="sp-goal-canvas" id="spGoalCanvas"></canvas>
          <div class="sp-goal-scan"></div>
        </div>
      </div>
    `;

    // Place cleanly before circular loop bar / footer inside dashboardView
    const anchor = host.querySelector('.sp-loop-bar') || host.querySelector('.exam-footer-brand')?.closest('div');
    if (anchor) host.insertBefore(hub, anchor);
    else host.appendChild(hub);

    wireHub();
  }

  function wireHub() {
    document.querySelectorAll('#spFocusHub [data-sp-decode]').forEach(attachDecode);

    // 1. Live Focus Scoreboard + Exam Track Switcher
    let activeScope = 'today';
    refreshMetrics = () => {
      const s = computeRealStats(activeScope);
      setRollingNumber(document.getElementById('spStatHours'), s.hours, 'h');
      setRollingNumber(document.getElementById('spStatSessions'), s.sessions);
      setRollingNumber(document.getElementById('spStatChapters'), s.chapters);
      setRollingNumber(document.getElementById('spStatPct'), s.progress);
    };
    refreshMetrics();
    window.setInterval(refreshMetrics, 15000);

    document.querySelectorAll('#spStatsScopes [data-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeScope = btn.dataset.scope;
        document.querySelectorAll('#spStatsScopes [data-scope]').forEach((b) => b.classList.toggle('is-active', b === btn));
        refreshMetrics();
      });
    });

    document.querySelectorAll('#spTrackSwitcher [data-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window.setExamTrack === 'function') window.setExamTrack(btn.dataset.track);
      });
    });

    // Quick Jump Fan Stack (5 screens + Reels)
    const fanItems = [
      { code: 'OV', tip: '1 · Overview', c: '#f59e0b', go: () => window.slideToScreen(0) },
      { code: 'SY', tip: '2 · Syllabus', c: '#34d399', go: () => window.slideToScreen(1) },
      { code: '3D', tip: '3 · Mastery 3D', c: '#38bdf8', go: () => window.slideToScreen(2) },
      { code: 'PL', tip: '4 · Planner', c: '#a78bfa', go: () => window.slideToScreen(3) },
      { code: 'QT', tip: '5 · Q-Timer', c: '#fb7185', go: () => window.slideToScreen(4) },
      { code: 'RL', tip: 'Bio Reels ↗', c: '#fb923c', go: () => { window.location.href = 'reels.html'; } }
    ];
    const fanHost = document.getElementById('spQuickFan');
    fanHost.style.width = `${fanItems.length * 30 + 18}px`;
    const center = (fanItems.length - 1) / 2;
    const fanEls = fanItems.map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-fan-dot';
      b.style.background = it.c;
      b.style.zIndex = String(fanItems.length - i);
      b.style.transform = `translate3d(${i * 22}px, -50%, 0)`;
      b.innerHTML = `${it.code}<span class="sp-fan-tip">${esc(it.tip)}</span>`;
      b.addEventListener('click', it.go);
      fanHost.appendChild(b);
      return b;
    });
    const setFan = (open) => {
      fanEls.forEach((b, i) => {
        const d = i - center;
        const x = open ? i * 22 + d * 18 : i * 22;
        const y = open && !isReduced() ? Math.abs(d) * 2 - 4 : 0;
        const rot = open && !isReduced() ? d * 5.5 : 0;
        b.style.transform = `translate3d(${x}px, calc(-50% + ${y}px), 0) rotate(${rot}deg) scale(${open ? 1.07 : 1})`;
        b.style.transitionDelay = open ? `${i * 24}ms` : '0ms';
      });
    };
    fanHost.addEventListener('mouseenter', () => setFan(true));
    fanHost.addEventListener('mouseleave', () => setFan(false));
    fanHost.addEventListener('focusin', () => setFan(true));
    fanHost.addEventListener('focusout', () => setFan(false));

    // 2. Persistent Priority Order & Daily Study Queue
    const PRI_KEY = 'sp_priority_order_v2';
    const QUE_KEY = 'sp_daily_queue_v2';
    const DEFAULT_PRI = [
      { id: 'p1', label: 'Biology — High-Yield NCERT', tag: 'HIGH', c: '#34d399' },
      { id: 'p2', label: 'Organic — Named Reactions', tag: 'CORE', c: '#a78bfa' },
      { id: 'p3', label: 'Physics — Electrostatics PYQs', tag: 'HIGH', c: '#38bdf8' },
      { id: 'p4', label: 'Mock Error Log Review', tag: 'DAILY', c: '#fb7185' }
    ];
    const DEFAULT_QUE = [
      { id: 'q1', sub: 'BIOLOGY', title: 'NCERT Diagrams Quick Scan', done: false, pin: true },
      { id: 'q2', sub: 'PHYSICS', title: '25 Modern Physics PYQs', done: false, pin: false },
      { id: 'q3', sub: 'CHEMISTRY', title: 'Aldol & Cannizzaro Drill', done: false, pin: false },
      { id: 'q4', sub: 'REVIEW', title: 'Analyze Yesterday’s Mistakes', done: true, pin: false }
    ];

    let priorities = DEFAULT_PRI;
    let queue = DEFAULT_QUE;
    try {
      const savedP = JSON.parse(localStorage.getItem(PRI_KEY) || 'null');
      if (Array.isArray(savedP) && savedP.length) priorities = savedP;
      const savedQ = JSON.parse(localStorage.getItem(QUE_KEY) || 'null');
      if (Array.isArray(savedQ)) queue = savedQ;
    } catch {}
    const savePri = () => { try { localStorage.setItem(PRI_KEY, JSON.stringify(priorities)); } catch {} };
    const saveQue = () => { try { localStorage.setItem(QUE_KEY, JSON.stringify(queue)); } catch {} };

    const priList = document.getElementById('spPriorityList');
    const renderPri = () => {
      priList.innerHTML = '';
      priorities.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'sp-drag-row';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            <span style="color:#64748b;font-size:13px">⋮⋮</span>
            <span style="font-size:10px;font-weight:900;color:${item.c || '#a78bfa'}">0${idx + 1}</span>
            <span style="font-size:12.5px;font-weight:700;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(item.label)}</span>
          </div>
          <span style="font-size:9px;font-weight:800;letter-spacing:0.12em;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,0.08);color:${item.c || '#e2e8f0'}">${esc(item.tag)}</span>
        `;
        let sy = 0, ly = 0, lt = 0, on = false;
        row.addEventListener('pointerdown', (e) => { on = true; sy = ly = e.clientY; lt = performance.now(); row.classList.add('is-dragging'); row.setPointerCapture(e.pointerId); });
        row.addEventListener('pointermove', (e) => {
          if (!on) return;
          const now = performance.now(), dt = Math.max(now - lt, 10), vy = (e.clientY - ly) / dt;
          ly = e.clientY; lt = now;
          row.style.transform = `translate3d(0,${e.clientY - sy}px,0) scale(${isReduced() ? 1 : 1.04}) rotate(${isReduced() ? 0 : Math.max(-4, Math.min(4, vy * 5))}deg)`;
        });
        row.addEventListener('pointerup', (e) => {
          if (!on) return; on = false;
          const shift = Math.round((e.clientY - sy) / 62);
          const next = Math.max(0, Math.min(priorities.length - 1, idx + shift));
          row.classList.remove('is-dragging'); row.style.transform = '';
          if (next !== idx) {
            const copy = [...priorities];
            const [moved] = copy.splice(idx, 1);
            copy.splice(next, 0, moved);
            priorities = copy; savePri(); renderPri();
            window.spToast({ title: 'Priority updated', desc: `"${moved.label}" moved to #${next + 1}`, tone: 'default', duration: 2100 });
          }
        });
        priList.appendChild(row);
      });
    };
    renderPri();

    const queueList = document.getElementById('spQueueList');
    const renderQueue = () => {
      queueList.innerHTML = '';
      if (queue.length === 0) {
        queueList.innerHTML = `<div style="padding:1.25rem;text-align:center;border:1px dashed rgba(255,255,255,0.2);border-radius:0.9rem;font-size:12px;color:#94a3b8">All caught up. Add a topic above or click Reset.</div>`;
        return;
      }
      queue.forEach((item, idx) => {
        const wrap = document.createElement('div');
        wrap.className = 'sp-collapse-wrap';
        wrap.innerHTML = `
          <div class="sp-collapse-inner">
            <div class="sp-swipe-shell">
              <div class="sp-swipe-actions">
                <button type="button" class="sp-swipe-pin">${item.pin ? 'Unpin' : 'Pin'}</button>
                <button type="button" class="sp-swipe-del">Delete</button>
              </div>
              <div class="sp-swipe-fg">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
                  <button type="button" class="sp-check-btn ${item.done ? 'is-done' : ''}" aria-label="Toggle done">
                    <svg width="14" height="14" viewBox="0 0 24 24"><path class="sp-check-path" d="M4.5 12.75L9.75 18L19.5 6.75"/></svg>
                  </button>
                  <div style="min-width:0">
                    <div style="font-size:9px;font-weight:800;letter-spacing:0.14em;color:#34d399">${esc(item.sub)}${item.pin ? ' · PINNED' : ''}</div>
                    <div style="font-size:12.5px;font-weight:700;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${item.done ? 'opacity:0.48;text-decoration:line-through' : ''}">${esc(item.title)}</div>
                  </div>
                </div>
                <button type="button" data-qdel="1" aria-label="Remove item" style="background:transparent;border:0;color:#94a3b8;cursor:pointer;font-size:16px;padding:2px 6px">&times;</button>
              </div>
            </div>
          </div>
        `;
        const fg = wrap.querySelector('.sp-swipe-fg');
        const cBtn = wrap.querySelector('.sp-check-btn');
        cBtn.addEventListener('click', () => {
          item.done = !item.done; saveQue();
          cBtn.classList.toggle('is-done', item.done);
          if (item.done) window.spToast({ title: 'Completed', desc: item.title, tone: 'success', duration: 2200 });
          window.setTimeout(renderQueue, 320);
        });
        wrap.querySelector('.sp-swipe-pin').addEventListener('click', () => {
          item.pin = !item.pin;
          queue.sort((a, b) => Number(b.pin) - Number(a.pin));
          saveQue(); renderQueue();
        });
        const remove = () => {
          const snap = { ...item }, pos = idx;
          wrap.classList.add('is-collapsing');
          window.setTimeout(() => {
            queue = queue.filter((x) => x.id !== snap.id); saveQue(); renderQueue();
          }, isReduced() ? 90 : 420);
          window.spToast({
            title: 'Removed from queue',
            desc: snap.title,
            tone: 'accent',
            actionLabel: 'Undo',
            onAction: () => {
              if (!queue.some((x) => x.id === snap.id)) {
                queue.splice(Math.min(pos, queue.length), 0, snap);
                saveQue(); renderQueue();
              }
            }
          });
        };
        wrap.querySelector('.sp-swipe-del').addEventListener('click', remove);
        wrap.querySelector('[data-qdel]').addEventListener('click', remove);

        let sx = null, base = 0, cur = 0;
        fg.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button')) return;
          sx = e.clientX; base = cur; fg.style.transition = 'none'; fg.setPointerCapture(e.pointerId);
        });
        fg.addEventListener('pointermove', (e) => {
          if (sx === null) return;
          let raw = base + (e.clientX - sx);
          if (raw > 0) raw *= 0.22;
          if (raw < -136) raw = -136 + (raw + 136) * 0.24;
          cur = raw; fg.style.transform = `translate3d(${cur}px,0,0)`;
        });
        fg.addEventListener('pointerup', () => {
          if (sx === null) return; sx = null;
          fg.style.transition = 'transform 0.34s cubic-bezier(0.22,1,0.36,1)';
          cur = cur < -52 ? -136 : 0; fg.style.transform = `translate3d(${cur}px,0,0)`;
        });
        queueList.appendChild(wrap);
      });
    };
    renderQueue();

    document.getElementById('spAddTaskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('spAddTaskInput');
      const val = inp.value.trim();
      if (!val) return;
      queue.unshift({ id: 'q-' + Date.now(), sub: getTrack().toUpperCase(), title: val, done: false, pin: false });
      saveQue(); renderQueue(); inp.value = '';
      window.spToast({ title: 'Added to queue', desc: val, tone: 'success', duration: 2200 });
    });
    document.getElementById('spResetQueueBtn').addEventListener('click', () => {
      queue = DEFAULT_QUE.map((x) => ({ ...x })); saveQue(); renderQueue();
    });

    // 3. Quick Study Launch (Helical Launcher)
    const launchData = [
      { k: 'TIMER', t: 'Study Timer', d: 'Start a live deep-focus block with timestamped break logs.', c: '#f59e0b', go: () => document.getElementById('clockInBtn')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
      { k: 'SLIDE 2', t: 'Syllabus Tracker', d: 'Check chapters off and schedule 7–27 day spaced revisions.', c: '#34d399', go: () => window.slideToScreen(1) },
      { k: 'SLIDE 3', t: 'Mastery 3D', d: 'Spot weak areas visually across Physics, Chem & Bio/Maths.', c: '#38bdf8', go: () => window.slideToScreen(2) },
      { k: 'SLIDE 4', t: 'Weekly Planner', d: 'Plan sprint days and protect your daily target hours.', c: '#a78bfa', go: () => window.slideToScreen(3) },
      { k: 'SLIDE 5', t: 'Q-Timer Practice', d: 'Build speed per question with timed cues & auto-save.', c: '#fb7185', go: () => window.slideToScreen(4) },
      { k: 'REELS', t: 'Biology Reels', d: 'Rapid vertical question cards for fast active recall.', c: '#fb923c', go: () => { window.location.href = 'reels.html'; } },
      { k: 'BREAK', t: '5m Recharge', d: 'Pause cleanly with a guided 5-minute rest break timer.', c: '#2dd4bf', go: () => typeof window.startRestBreak === 'function' && window.startRestBreak(300, '5m Rest Break') }
    ];
    const lStage = document.getElementById('spLaunchStage');
    const lCount = document.getElementById('spLaunchCount');
    let lTarget = 0, lVisual = 0, lVis = false, lRaf = 0;
    const lTotal = launchData.length;
    const lCards = launchData.map((d, i) => {
      const el = document.createElement('div');
      el.className = 'sp-launch-card';
      el.style.setProperty('--card-c', d.c);
      el.innerHTML = `<div><span class="sp-launch-badge">${esc(d.k)}</span><div class="sp-launch-title">${esc(d.t)}</div><p class="sp-launch-desc">${esc(d.d)}</p></div><div class="sp-launch-foot"><span>Open</span><span>&rarr;</span></div>`;
      el.addEventListener('click', () => {
        const cur = ((lTarget % lTotal) + lTotal) % lTotal;
        let diff = i - cur;
        if (diff > lTotal / 2) diff -= lTotal; if (diff < -lTotal / 2) diff += lTotal;
        if (Math.abs(diff) < 0.35) d.go(); else lTarget += diff;
      });
      lStage.appendChild(el);
      return el;
    });
    const layoutLaunch = () => {
      const rad = window.innerWidth < 640 ? 128 : 275;
      lCards.forEach((c, i) => {
        let rel = i - lVisual;
        rel = ((rel + lTotal / 2) % lTotal + lTotal) % lTotal - lTotal / 2;
        const abs = Math.abs(rel), ang = rel * 0.62;
        const x = isReduced() ? rel * 215 : Math.sin(ang) * rad;
        const y = isReduced() ? 0 : Math.sin(ang * 0.7) * 14 + abs * 5 - 2;
        const z = isReduced() ? (abs < 0.5 ? 0 : -110) : Math.cos(ang) * 165 - 110;
        const ry = isReduced() ? 0 : -Math.sin(ang) * 28;
        const sc = isReduced() ? (abs < 0.5 ? 1 : 0.88) : Math.max(0.6, 0.98 - abs * 0.13);
        c.style.zIndex = String(Math.round(80 - abs * 16));
        c.style.opacity = String(abs < 3.5 ? Math.max(0.18, 1 - abs * 0.25) : 0);
        c.style.pointerEvents = abs < 3.5 ? 'auto' : 'none';
        c.classList.toggle('is-focus', abs < 0.45);
        c.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), ${z}px) rotateY(${ry}deg) scale(${sc})`;
      });
      lCount.textContent = `${String(((Math.round(lVisual) % lTotal) + lTotal) % lTotal + 1).padStart(2, '0')} / 0${lTotal}`;
    };
    layoutLaunch();
    const lLoop = () => {
      if (!lVis) { lRaf = 0; return; }
      const diff = lTarget - lVisual;
      if (Math.abs(diff) > 0.001) { lVisual += isReduced() ? diff : diff * 0.12; layoutLaunch(); }
      lRaf = requestAnimationFrame(lLoop);
    };
    observeVis(lStage, (v) => { lVis = v; if (v && !lRaf) lRaf = requestAnimationFrame(lLoop); });
    document.getElementById('spLaunchPrev').addEventListener('click', () => { lTarget = Math.round(lTarget) - 1; });
    document.getElementById('spLaunchNext').addEventListener('click', () => { lTarget = Math.round(lTarget) + 1; });
    let lDragX = null, lBase = 0;
    lStage.addEventListener('pointerdown', (e) => { lDragX = e.clientX; lBase = lTarget; lStage.setPointerCapture(e.pointerId); });
    lStage.addEventListener('pointermove', (e) => { if (lDragX !== null) lTarget = lBase - (e.clientX - lDragX) / 175; });
    lStage.addEventListener('pointerup', () => { if (lDragX !== null) { lDragX = null; lTarget = Math.round(lTarget); } });

    // 4. High-Yield Topic Focus Board (drifting physics -> loads straight into Study Timer!)
    const tArena = document.getElementById('spTopicsArena');
    const tToggle = document.getElementById('spTopicsToggle');
    let tFloat = true, tVis = false, tRaf = 0, tBodies = [];

    const loadTopicIntoTimer = (topic) => {
      const inp = document.getElementById('sessionSubjectInput');
      if (inp) {
        inp.value = topic;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      document.getElementById('clockInBtn')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.spToast({ title: 'Topic loaded', desc: `Ready to punch in on "${topic}"`, tone: 'accent', duration: 2500 });
    };

    refreshTopics = () => {
      const list = TOPICS_BY_TRACK[getTrack()] || TOPICS_BY_TRACK.neet;
      tArena.innerHTML = '';
      tBodies = list.map((item, i) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'sp-topic-chip';
        el.style.setProperty('--tc', item.c);
        el.innerHTML = `<span class="sp-topic-dot"></span><span>${esc(item.label)}</span>`;
        tArena.appendChild(el);
        const b = { el, label: item.label, x: 90 + (i % 4) * 160, y: 60 + Math.floor(i / 4) * 68, vx: (Math.random() - 0.5) * 75, vy: (Math.random() - 0.5) * 60, ang: (Math.random() - 0.5) * 8, w: 130, h: 38, drag: false, moved: false };
        let ox = 0, oy = 0, lx = 0, ly = 0, lt = 0;
        el.addEventListener('pointerdown', (e) => {
          b.moved = false;
          if (!tFloat || isReduced()) return;
          const r = tArena.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
          b.drag = true; b.vx = 0; b.vy = 0; ox = px - b.x; oy = py - b.y; lx = px; ly = py; lt = performance.now();
          el.setPointerCapture(e.pointerId);
        });
        el.addEventListener('pointermove', (e) => {
          if (!b.drag) return;
          const r = tArena.getBoundingClientRect(), now = performance.now(), dt = Math.max((now - lt) / 1000, 0.008);
          const px = e.clientX - r.left, py = e.clientY - r.top;
          if (Math.hypot(px - lx, py - ly) > 3) b.moved = true;
          b.vx = Math.max(-680, Math.min(680, (px - lx) / dt)); b.vy = Math.max(-680, Math.min(680, (py - ly) / dt));
          b.x = Math.max(b.w / 2 + 6, Math.min(r.width - b.w / 2 - 6, px - ox));
          b.y = Math.max(b.h / 2 + 6, Math.min(r.height - b.h / 2 - 6, py - oy));
          lx = px; ly = py; lt = now;
          el.style.transform = `translate3d(${b.x - b.w / 2}px,${b.y - b.h / 2}px,0) scale(1.06)`;
        });
        el.addEventListener('pointerup', () => { b.drag = false; });
        el.addEventListener('click', () => { if (!b.moved) loadTopicIntoTimer(b.label); });
        return b;
      });
      window.setTimeout(() => { tBodies.forEach((b) => { b.w = b.el.offsetWidth || 130; b.h = b.el.offsetHeight || 38; }); }, 50);
    };
    refreshTopics();

    let tPrev = performance.now();
    const tLoop = (now) => {
      if (!tVis || !tFloat || isReduced()) { tRaf = 0; return; }
      const dt = Math.min((now - tPrev) / 1000, 0.032); tPrev = now;
      const W = tArena.clientWidth || 720, H = tArena.clientHeight || 295;
      for (let i = 0; i < tBodies.length; i++) {
        const b = tBodies[i]; if (b.drag) continue;
        b.vy += 12 * dt; b.vx += Math.sin(now * 0.0005 + i) * 6 * dt;
        b.vx *= Math.pow(0.84, dt); b.vy *= Math.pow(0.84, dt);
        b.x += b.vx * dt; b.y += b.vy * dt;
        const px = b.w / 2 + 8, py = b.h / 2 + 8;
        if (b.x < px) { b.x = px; b.vx = Math.abs(b.vx) * 0.78 + 8; } else if (b.x > W - px) { b.x = W - px; b.vx = -Math.abs(b.vx) * 0.78 - 8; }
        if (b.y < py) { b.y = py; b.vy = Math.abs(b.vy) * 0.75 + 6; } else if (b.y > H - py) { b.y = H - py; b.vy = -Math.abs(b.vy) * 0.72 - 10; }
      }
      for (let i = 0; i < tBodies.length; i++) {
        for (let j = i + 1; j < tBodies.length; j++) {
          const a = tBodies[i], b = tBodies[j], dx = b.x - a.x, dy = b.y - a.y;
          const ox = (a.w + b.w) * 0.48 - Math.abs(dx), oy = (a.h + b.h) * 0.56 - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (ox < oy) { const s = dx >= 0 ? 1 : -1; if (!a.drag) a.x -= s * ox * 0.5; if (!b.drag) b.x += s * ox * 0.5; }
            else { const s = dy >= 0 ? 1 : -1; if (!a.drag) a.y -= s * oy * 0.5; if (!b.drag) b.y += s * oy * 0.5; }
          }
        }
      }
      tBodies.forEach((b) => { b.el.style.transform = `translate3d(${b.x - b.w / 2}px,${b.y - b.h / 2}px,0) rotate(${b.ang}deg)`; });
      tRaf = requestAnimationFrame(tLoop);
    };
    observeVis(tArena, (v) => { tVis = v; if (v && tFloat && !tRaf && !isReduced()) { tPrev = performance.now(); tRaf = requestAnimationFrame(tLoop); } });
    tToggle.addEventListener('click', () => {
      tFloat = !tFloat;
      tArena.classList.toggle('is-grid', !tFloat);
      tToggle.textContent = tFloat ? 'List View' : 'Float View';
      if (tFloat && tVis && !tRaf && !isReduced()) { tPrev = performance.now(); tRaf = requestAnimationFrame(tLoop); }
    });
    document.getElementById('spTopicsShuffle').addEventListener('click', () => {
      tBodies.forEach((b) => { b.vx += (Math.random() - 0.5) * 340; b.vy -= 120 + Math.random() * 180; });
    });

    // 5. Instant Focus Pulse
    const pStage = document.getElementById('spPulseStage'), pRig = document.getElementById('spPulseRig'), pGlow = document.getElementById('spPulseGlow');
    const pState = document.getElementById('spPulseState');
    const pf = [document.getElementById('spPIdx'), document.getElementById('spPMid'), document.getElementById('spPRing'), document.getElementById('spPPink'), document.getElementById('spPThumb')];
    let pT = { rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50 }, pC = { ...pT }, pVis = false, pRaf = 0, pPressed = false;
    const setPulseState = (g) => {
      pPressed = g === 'press';
      pState.textContent = g === 'idle' ? 'READY TO FOCUS' : g === 'point' ? 'LOCKED IN' : 'LAUNCHING TIMER';
      const pt = g !== 'idle';
      pf[0].style.transform = `translate3d(0,${pPressed ? 8 : pt ? -8 : 0}px,0)`;
      pf[1].style.transform = `translate3d(0,${pPressed ? 22 : pt ? 10 : 0}px,0)`;
      pf[2].style.transform = `translate3d(0,${pPressed ? 24 : pt ? 14 : 0}px,0)`;
      pf[3].style.transform = `translate3d(0,${pPressed ? 20 : pt ? 12 : 0}px,0)`;
      pf[4].style.transform = `rotate(${pPressed ? -12 : pt ? -22 : -32}deg)`;
    };
    const pLoop = () => {
      if (!pVis || isReduced()) { pRaf = 0; return; }
      for (const k of ['rx', 'ry', 'tx', 'ty', 'gx', 'gy']) pC[k] += (pT[k] - pC[k]) * 0.11;
      pRig.style.transform = `translate3d(${pC.tx}px,${pC.ty}px,0) rotateX(${pC.rx}deg) rotateY(${pC.ry}deg) scale(${pPressed ? 0.93 : 1})`;
      pGlow.style.background = `radial-gradient(circle at ${pC.gx}% ${pC.gy}%, rgba(245,158,11,0.22), transparent 58%)`;
      pRaf = requestAnimationFrame(pLoop);
    };
    observeVis(pStage, (v) => { pVis = v; if (v && !pRaf && !isReduced()) pRaf = requestAnimationFrame(pLoop); });
    const goToTimer = () => document.getElementById('clockInBtn')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    pStage.addEventListener('pointermove', (e) => {
      const r = pStage.getBoundingClientRect(), nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      pT = { rx: -ny * 15, ry: nx * 18, tx: nx * 14, ty: ny * 10, gx: 50 + nx * 32, gy: 50 + ny * 32 };
      setPulseState('point');
    });
    pStage.addEventListener('pointerleave', () => { setPulseState('idle'); pT = { rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50 }; });
    pStage.addEventListener('pointerdown', () => setPulseState('press'));
    pStage.addEventListener('pointerup', () => setPulseState('point'));
    pStage.addEventListener('click', goToTimer);
    document.getElementById('spActionFocus').addEventListener('click', goToTimer);
    document.getElementById('spActionBreak').addEventListener('click', () => {
      if (typeof window.startRestBreak === 'function') window.startRestBreak(300, '5m Rest Break');
      goToTimer();
    });
    document.getElementById('spActionZen').addEventListener('click', () => {
      document.getElementById('zeroDistractionOverlay')?.classList.remove('hidden');
    });

    // 6. Study System Map (5 real screens!)
    const mapInfo = document.getElementById('spMapInfo'), mapWorld = document.getElementById('spMapWorld'), mapStage = document.getElementById('spMapStage');
    const renderNode = (idx) => {
      const s = SCREENS[idx];
      mapInfo.innerHTML = `
        <div>
          <span class="sp-eyebrow" style="--panel-accent:${s.color}">Station 0${idx + 1} of 05</span>
          <h4 class="sp-heading" style="margin-top:0.35rem">${esc(s.name)}</h4>
          <p class="sp-copy">${esc(s.desc)}</p>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button type="button" class="sp-btn sp-btn-solid" style="--panel-accent:${s.color}" id="spMapOpenBtn">Open ${esc(s.name)} &rarr;</button>
          <a href="reels.html" class="sp-btn">Bio Reels ↗</a>
        </div>
      `;
      document.getElementById('spMapOpenBtn').addEventListener('click', () => window.slideToScreen(idx));
      document.querySelectorAll('.sp-map-node').forEach((n) => n.classList.toggle('is-active', Number(n.dataset.node) === idx));
    };
    renderNode(0);
    document.querySelectorAll('.sp-map-node').forEach((n) => n.addEventListener('click', () => renderNode(Number(n.dataset.node))));
    mapStage.addEventListener('pointermove', (e) => {
      if (isReduced()) return;
      const r = mapStage.getBoundingClientRect(), nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      mapWorld.style.transform = `rotateX(${-ny * 12 + 4}deg) rotateY(${nx * 18}deg)`;
    });
    mapStage.addEventListener('pointerleave', () => { mapWorld.style.transform = 'rotateX(4deg) rotateY(0deg)'; });

    // 7. Connected 5-Step Workflow Deck
    const flowSteps = [
      { n: 'STEP 01', t: 'Plan Your Block', d: 'Pick your subjects in Weekly Planner and lock today’s target hours.', c: '#a78bfa', go: () => window.slideToScreen(3), btn: 'Open Planner' },
      { n: 'STEP 02', t: 'Clock In & Focus', d: 'Enter your topic, punch in, and run an uninterrupted session.', c: '#f59e0b', go: goToTimer, btn: 'Open Timer' },
      { n: 'STEP 03', t: 'Check Off Syllabus', d: 'Mark completed NCERT chapters and schedule spaced revision dates.', c: '#34d399', go: () => window.slideToScreen(1), btn: 'Open Syllabus' },
      { n: 'STEP 04', t: 'Drill Under Time', d: 'Sharpen exam speed per question with Q-Timer or Biology Reels.', c: '#fb7185', go: () => window.slideToScreen(4), btn: 'Start Q-Timer' },
      { n: 'STEP 05', t: 'Audit & Loop Back', d: 'Inspect your 3D balance map, review errors, and loop back to Step 1.', c: '#38bdf8', go: () => window.slideToScreen(2), btn: 'Open Mastery 3D' }
    ];
    const fStage = document.getElementById('spFlowStage');
    let fIdx = 0;
    const fEls = flowSteps.map((s, i) => {
      const el = document.createElement('div');
      el.className = 'sp-flow-card';
      el.style.setProperty('--fc', s.c);
      el.innerHTML = `<div><span class="sp-eyebrow" style="--panel-accent:${s.c}">${s.n}</span><h4 class="sp-heading" style="font-size:1.32rem">${esc(s.t)}</h4><p class="sp-copy">${esc(s.d)}</p></div><div style="display:flex;justify-content:space-between;align-items:center"><button type="button" class="sp-btn sp-btn-solid" style="--panel-accent:${s.c}">${esc(s.btn)} &rarr;</button><span style="font-size:10px;font-weight:800;color:#94a3b8">0${i + 1} / 05</span></div>`;
      el.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); s.go(); });
      el.addEventListener('click', () => { if (i !== fIdx) { fIdx = i; layoutFlow(); } });
      fStage.appendChild(el);
      return el;
    });
    const layoutFlow = () => {
      const n = flowSteps.length;
      fEls.forEach((el, i) => {
        let d = i - fIdx;
        if (d > n / 2) d -= n; if (d < -n / 2) d += n;
        const abs = Math.abs(d), cur = d === 0;
        el.style.zIndex = String(20 - abs * 5);
        el.style.opacity = abs <= 2 ? String(cur ? 1 : Math.max(0.28, 1 - abs * 0.34)) : '0';
        el.style.filter = `brightness(${cur ? 1 : 0.62})`;
        el.style.transform = `translate3d(calc(-50% + ${isReduced() ? d * 104 : d * 56}%),-50%,${isReduced() ? 0 : -abs * 145}px) rotateY(${isReduced() ? 0 : Math.max(-30, Math.min(30, -d * 20))}deg) scale(${isReduced() ? (cur ? 1 : 0.94) : Math.max(0.74, 1 - abs * 0.13)})`;
        el.classList.toggle('is-current', cur);
      });
    };
    layoutFlow();
    document.getElementById('spFlowPrev').addEventListener('click', () => { fIdx = (fIdx - 1 + flowSteps.length) % flowSteps.length; layoutFlow(); });
    document.getElementById('spFlowNext').addEventListener('click', () => { fIdx = (fIdx + 1) % flowSteps.length; layoutFlow(); });

    // 8. ALL Variants Wired Live: 10 Themes + 2 Styles + 11 Wallpapers + 10 Audio + 8 Q-Timer Cues
    const tTrack = document.getElementById('spThemesTrack');
    tTrack.innerHTML = [...THEMES, ...THEMES, ...THEMES].map((t) => `
      <button type="button" class="sp-variant-card" data-theme-id="${t.id}" style="--vc:${t.c}">
        <div class="sp-swatch-bar" style="background:${t.grad}"></div>
        <div style="font-size:12.5px;font-weight:800;color:#f8fafc">${esc(t.name)}</div>
        <div style="font-size:10.5px;color:#94a3b8;margin-top:2px">${esc(t.note)}</div>
      </button>
    `).join('');
    let tMoved = false;
    tTrack.querySelectorAll('[data-theme-id]').forEach((b) => {
      b.addEventListener('click', (e) => {
        if (tMoved) return;
        lastPointer = { x: e.clientX, y: e.clientY };
        if (typeof window.setWebTheme === 'function') window.setWebTheme(b.dataset.themeId);
      });
    });
    const mSpan = THEMES.length * 208;
    let mx = -mSpan * 0.3, mVel = 0, mHov = false, mDrag = false, mlx = 0, mlt = 0, mVis = false, mRaf = 0;
    tTrack.addEventListener('mouseenter', () => { mHov = true; });
    tTrack.addEventListener('mouseleave', () => { mHov = false; });
    tTrack.addEventListener('pointerdown', (e) => { mDrag = true; tMoved = false; mlx = e.clientX; mlt = performance.now(); mVel = 0; tTrack.setPointerCapture(e.pointerId); });
    tTrack.addEventListener('pointermove', (e) => {
      if (!mDrag) return;
      const now = performance.now(), dt = Math.max((now - mlt) / 1000, 0.008), dx = e.clientX - mlx;
      if (Math.abs(dx) > 4) tMoved = true; mlx = e.clientX; mlt = now;
      mx += dx; mVel = dx / dt;
      if (mx <= -mSpan) mx += mSpan; if (mx > 0) mx -= mSpan;
      tTrack.style.transform = `translate3d(${mx}px,0,0) skewX(${Math.max(-3.5, Math.min(3.5, mVel * -0.0035))}deg)`;
    });
    tTrack.addEventListener('pointerup', () => { mDrag = false; });
    let mPrev = performance.now();
    const mLoop = (now) => {
      if (!mVis || isReduced()) { mRaf = 0; return; }
      const dt = Math.min((now - mPrev) / 1000, 0.05); mPrev = now;
      if (!mDrag) { mx += (mVel + (mHov ? 0 : -26)) * dt; mVel *= Math.pow(0.06, dt); if (Math.abs(mVel) < 0.4) mVel = 0; }
      if (mx <= -mSpan) mx += mSpan; if (mx > 0) mx -= mSpan;
      tTrack.style.transform = `translate3d(${mx}px,0,0) skewX(${Math.max(-3.5, Math.min(3.5, mVel * -0.0035))}deg)`;
      mRaf = requestAnimationFrame(mLoop);
    };
    observeVis(tTrack, (v) => { mVis = v; if (v && !mRaf && !isReduced()) { mPrev = performance.now(); mRaf = requestAnimationFrame(mLoop); } });

    document.querySelectorAll('#spStyleToggle [data-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window.setThemeStyle === 'function') window.setThemeStyle(btn.dataset.style);
        syncActiveUI();
        window.spToast({ title: `${btn.textContent} active`, desc: 'Display style applied site-wide.', tone: 'default', duration: 2000 });
      });
    });

    const wpRow = document.getElementById('spWallpaperRow');
    wpRow.innerHTML = WALLPAPERS.map(([id, label, c]) => `<button type="button" class="sp-chip" data-wp="${id}" style="--chip-color:${c}">${esc(label)}</button>`).join('');
    wpRow.querySelectorAll('[data-wp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window.setFocusWallpaper === 'function') window.setFocusWallpaper(btn.dataset.wp);
        syncActiveUI();
        window.spToast({ title: `Wallpaper: ${btn.textContent}`, desc: 'Updated across Focus Clock & background.', tone: 'default', duration: 2000 });
      });
    });

    const audRow = document.getElementById('spAudioRow');
    audRow.innerHTML = AUDIO_TRACKS.map(([id, label]) => `<button type="button" class="sp-chip" data-aud="${id}" style="--chip-color:#38bdf8">${esc(label)}</button>`).join('');
    audRow.querySelectorAll('[data-aud]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window.setMixerTrack === 'function') window.setMixerTrack('A', btn.dataset.aud);
        syncActiveUI();
        window.spToast({ title: `Audio: ${btn.textContent}`, desc: btn.dataset.aud === 'off' ? 'Focus sound muted.' : 'Ambient layer playing.', tone: 'default', duration: 2000 });
      });
    });

    const qdRow = document.getElementById('spQdEffectRow');
    qdRow.innerHTML = QDRILL_EFFECTS.map(([id, label]) => `<button type="button" class="sp-chip" data-qde="${id}" style="--chip-color:#fb7185">${esc(label)}</button>`).join('');
    qdRow.querySelectorAll('[data-qde]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window.setQDrillEffect === 'function') window.setQDrillEffect(btn.dataset.qde);
        const sel = document.getElementById('qdEffectSelect');
        if (sel) sel.value = btn.dataset.qde;
        syncActiveUI();
        window.spToast({ title: `Q-Timer Cue: ${btn.textContent}`, desc: 'Ready on next question finish.', tone: 'accent', duration: 2000 });
      });
    });

    syncActiveUI = () => {
      const tr = getTrack(), th = getTheme(), st = getStyleMode(), wp = getWallpaper(), au = getAudio(), qe = getQdEffect();
      document.querySelectorAll('#spTrackSwitcher [data-track]').forEach((b) => b.classList.toggle('is-active', b.dataset.track === tr));
      document.querySelectorAll('#spThemesTrack [data-theme-id]').forEach((b) => b.classList.toggle('is-active', b.dataset.themeId === th));
      document.querySelectorAll('#spStyleToggle [data-style]').forEach((b) => b.classList.toggle('is-active', b.dataset.style === st));
      document.querySelectorAll('#spWallpaperRow [data-wp]').forEach((b) => b.classList.toggle('is-active', b.dataset.wp === wp));
      document.querySelectorAll('#spAudioRow [data-aud]').forEach((b) => b.classList.toggle('is-active', b.dataset.aud === au));
      document.querySelectorAll('#spQdEffectRow [data-qde]').forEach((b) => b.classList.toggle('is-active', b.dataset.qde === qe));
      const pt = document.getElementById('spPulseTrack');
      if (pt) pt.textContent = `${tr.toUpperCase()} 2027`;
    };
    syncActiveUI();

    // 9. Active Exam Goal Shimmer Banner
    const gCanvas = document.getElementById('spGoalCanvas'), gStage = document.getElementById('spGoalStage');
    const gCtx = gCanvas.getContext('2d');
    let gMode = 'TRACK', gPts = [], gPtr = { x: -999, y: -999, on: false }, gVis = false, gRaf = 0;

    const getGoalWord = () => gMode === 'TRACK' ? `${getTrack().toUpperCase()} 2027` : gMode;
    function buildGoal() {
      const W = gStage.clientWidth || 720, H = gStage.clientHeight || 220;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      gCanvas.width = W * dpr; gCanvas.height = H * dpr; gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const word = getGoalWord();
      const off = document.createElement('canvas'); off.width = W; off.height = H;
      const o = off.getContext('2d');
      const fs = Math.max(36, Math.min(Math.floor(W / (word.length * 0.62)), Math.floor(H * 0.5), 98));
      o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle';
      o.font = `900 ${fs}px system-ui, -apple-system, sans-serif`;
      o.fillText(word, W / 2, H / 2);
      o.fillRect(W * 0.28, H / 2 + fs * 0.54, W * 0.44, 3);
      const data = o.getImageData(0, 0, W, H).data;
      const step = W < 540 ? 6 : 5;
      const pts = [];
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          if (data[(y * W + x) * 4 + 3] > 140) pts.push({ x, y, a: y > H / 2 + fs * 0.44 || Math.random() < 0.16 });
        }
      }
      const cap = 1600, stride = pts.length > cap ? pts.length / cap : 1;
      gPts = [];
      for (let i = 0; i < Math.min(pts.length, cap); i++) {
        const p = pts[Math.floor(i * stride)];
        gPts.push({ x: p.x + (Math.random() - 0.5) * 90, y: p.y + (Math.random() - 0.5) * 60, tx: p.x, ty: p.y, vx: 0, vy: 0, a: p.a, ph: Math.random() * 6.28 });
      }
      if (isReduced()) drawGoalStatic();
    }
    refreshGoalText = buildGoal;
    function drawGoalStatic() {
      const W = gStage.clientWidth || 720, H = gStage.clientHeight || 220, acc = getAccent();
      gCtx.clearRect(0, 0, W, H);
      gPts.forEach((p) => { gCtx.fillStyle = p.a ? acc : 'rgba(241,245,249,0.84)'; gCtx.fillRect(p.tx, p.ty, 1.9, 1.9); });
    }
    function gLoop(now) {
      if (!gVis || isReduced()) { gRaf = 0; return; }
      const W = gStage.clientWidth || 720, H = gStage.clientHeight || 220, t = now * 0.002, acc = getAccent();
      gCtx.clearRect(0, 0, W, H);
      for (let i = 0; i < gPts.length; i++) {
        const p = gPts[i];
        p.vx += (p.tx - p.x) * 0.085; p.vy += (p.ty - p.y) * 0.085;
        if (gPtr.on) {
          const dx = p.x - gPtr.x, dy = p.y - gPtr.y, d2 = dx * dx + dy * dy;
          if (d2 < 6800 && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / 82) * 4.8; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
        }
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy + Math.sin(t + p.ph) * 0.07;
        gCtx.globalAlpha = 0.64 + Math.sin(t * 2.2 + p.ph) * 0.28;
        gCtx.fillStyle = p.a ? acc : '#f1f5f9';
        gCtx.fillRect(p.x, p.y, 1.9, 1.9);
      }
      gCtx.globalAlpha = 1;
      gRaf = requestAnimationFrame(gLoop);
    }
    buildGoal();
    window.addEventListener('resize', () => { if (gVis) buildGoal(); });
    observeVis(gStage, (v) => { gVis = v; if (v) { if (isReduced()) drawGoalStatic(); else if (!gRaf) gRaf = requestAnimationFrame(gLoop); } });
    gStage.addEventListener('pointermove', (e) => { const r = gStage.getBoundingClientRect(); gPtr = { x: e.clientX - r.left, y: e.clientY - r.top, on: true }; });
    gStage.addEventListener('pointerleave', () => { gPtr.on = false; });
    document.querySelectorAll('#spGoalChoices [data-goal]').forEach((b) => {
      b.addEventListener('click', () => {
        gMode = b.dataset.goal;
        document.querySelectorAll('#spGoalChoices [data-goal]').forEach((x) => x.classList.toggle('is-active', x === b));
        buildGoal();
      });
    });
  }

  function boot() {
    document.body.appendChild(toastHost);
    hookGlobals();
    mountCircularLoopBars();
    buildHub();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
