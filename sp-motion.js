/* ==========================================================================
   StudyPunch Motion & Micro-Transition Engine (sp-motion.js)
   Zero dependencies · Pure vanilla JS · Theme-aware · 60fps GPU-composited
   Implements:
     6 Effects: Action Spiral, Dynamic Hand, Infinite Gallery,
                Zero Gravity, 3D Environment, Dust Hologram
     10 Transitions: Dark Mode Wipe, Number Odometer, Text Decode, Drag Lift,
                Avatar Fan-Out, Toast Stack, Swipe Actions, Checkmark Draw,
                Carousel Depth, Delete Collapse
   ========================================================================== */
(function () {
  'use strict';

  const reducedMQ = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReduced = () => Boolean(reducedMQ && reducedMQ.matches);

  // Track last pointer coordinates for Dark Mode Wipe origin
  let lastPointer = { x: window.innerWidth - 80, y: 36 };
  window.addEventListener('pointerdown', (e) => {
    lastPointer = { x: e.clientX, y: e.clientY };
  }, { passive: true });

  // IntersectionObserver helper to lazy-pause heavy offscreen animations
  function observeVisibility(el, onChange) {
    if (!el || typeof IntersectionObserver === 'undefined') {
      onChange(true);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry) onChange(entry.isIntersecting);
    }, { threshold: 0.08, rootMargin: '80px 0px' });
    io.observe(el);
  }

  // Helper to read active accent color across all 10 StudyPunch themes
  function getAccentHex() {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent-main').trim();
    return raw || '#f59e0b';
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
  }

  /* ========================================================================
     TRANSITION 01: Dark Mode Wipe (View Transitions API circular clip-path)
     Wraps StudyPunch's existing window.setWebTheme + adds quick header wipe
     ======================================================================== */
  const THEME_ORDER = ['night', 'obsidian', 'arctic', 'crimson', 'ocean', 'amethyst', 'solar', 'sakura', 'sunset', 'flora'];

  function runThemeWipe(themeName, originX, originY, origFn) {
    const x = typeof originX === 'number' ? originX : lastPointer.x;
    const y = typeof originY === 'number' ? originY : lastPointer.y;

    const apply = () => origFn(themeName);

    if (isReduced() || typeof document.startViewTransition !== 'function') {
      document.documentElement.classList.add('sp-theme-fallback');
      apply();
      window.setTimeout(() => document.documentElement.classList.remove('sp-theme-fallback'), 480);
      return;
    }

    const endR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    try {
      const vt = document.startViewTransition(apply);
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endR}px at ${x}px ${y}px)`] },
          { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    } catch {
      apply();
    }
  }

  function hookThemeWipe() {
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts++;
      if (typeof window.setWebTheme === 'function' && !window.setWebTheme.__spWiped) {
        const orig = window.setWebTheme;
        const wrapped = function (themeName, skipSave) {
          if (skipSave) return orig.apply(this, arguments);
          runThemeWipe(themeName, lastPointer.x, lastPointer.y, (t) => orig.call(window, t, false));
          if (typeof window.spToast === 'function') {
            window.spToast({
              title: 'Theme Wiped',
              desc: `Switched StudyPunch atmosphere to ${String(themeName).toUpperCase()}`,
              tone: 'accent',
              duration: 2800
            });
          }
        };
        wrapped.__spWiped = true;
        window.setWebTheme = wrapped;
        window.clearInterval(timer);
      } else if (attempts > 40) {
        window.clearInterval(timer);
      }
    }, 150);
  }

  window.spCycleThemeWipe = function (btnEl) {
    const cur = document.documentElement.getAttribute('data-theme') || 'night';
    const idx = THEME_ORDER.indexOf(cur);
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    if (btnEl) {
      const r = btnEl.getBoundingClientRect();
      lastPointer = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    if (typeof window.setWebTheme === 'function') {
      window.setWebTheme(next);
    } else {
      document.documentElement.setAttribute('data-theme', next);
    }
  };

  /* ========================================================================
     TRANSITION 06: Toast Stack (Spring in, depth stack, hover expand, drag)
     ======================================================================== */
  const toastHost = document.createElement('div');
  toastHost.className = 'sp-toast-host';
  toastHost.setAttribute('aria-live', 'polite');
  const toastSlot = document.createElement('div');
  toastSlot.className = 'sp-toast-slot';
  toastHost.appendChild(toastSlot);

  let toasts = [];
  let toastExpanded = false;
  toastHost.addEventListener('mouseenter', () => { toastExpanded = true; renderToasts(); });
  toastHost.addEventListener('mouseleave', () => { toastExpanded = false; renderToasts(); });

  function dismissToast(id) {
    const item = toasts.find((t) => t.id === id);
    if (item && item.timer) window.clearTimeout(item.timer);
    toasts = toasts.filter((t) => t.id !== id);
    renderToasts();
  }

  function renderToasts() {
    const count = toasts.length;
    toastSlot.style.height = count === 0 ? '0px' : toastExpanded ? `${count * 74}px` : `${Math.min(count, 3) * 12 + 66}px`;
    const activeIds = new Set(toasts.map((t) => t.id));
    Array.from(toastSlot.children).forEach((node) => {
      if (!activeIds.has(node.dataset.tid)) node.remove();
    });

    toasts.forEach((t, idx) => {
      let el = toastSlot.querySelector(`[data-tid="${t.id}"]`);
      if (!el) {
        el = document.createElement('div');
        el.className = 'sp-toast';
        el.dataset.tid = t.id;
        const dotColor = t.tone === 'success' ? '#34d399' : t.tone === 'accent' ? 'var(--accent-main, #f59e0b)' : 'var(--text-soft, #e5e7eb)';
        el.innerHTML = `
          <div style="min-width:0;flex:1">
            <div style="display:flex;align-items:center;gap:7px">
              <span style="width:7px;height:7px;border-radius:99px;background:${dotColor};flex-shrink:0"></span>
              <span style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</span>
            </div>
            ${t.desc ? `<div style="font-size:10.5px;color:var(--text-muted,#9ca3af);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.desc)}</div>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
            ${t.actionLabel ? `<button type="button" data-action="1" style="padding:4px 8px;border-radius:6px;font-size:10px;font-weight:800;background:rgba(255,255,255,0.1);color:var(--accent-main,#f59e0b);border:1px solid rgba(255,255,255,0.16);cursor:pointer">${esc(t.actionLabel)}</button>` : ''}
            <button type="button" data-close="1" aria-label="Dismiss" style="background:transparent;border:0;color:var(--text-muted,#9ca3af);font-size:15px;line-height:1;cursor:pointer;padding:2px 4px">&times;</button>
          </div>
        `;
        el.querySelector('[data-close]').addEventListener('click', () => dismissToast(t.id));
        const actBtn = el.querySelector('[data-action]');
        if (actBtn && typeof t.onAction === 'function') {
          actBtn.addEventListener('click', () => {
            t.onAction();
            dismissToast(t.id);
          });
        }
        // Horizontal drag-to-dismiss
        let sx = null;
        el.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button')) return;
          sx = e.clientX;
          el.setPointerCapture(e.pointerId);
          el.style.transition = 'none';
        });
        el.addEventListener('pointermove', (e) => {
          if (sx === null) return;
          const dx = Math.max(0, e.clientX - sx);
          el.style.transform = `translate3d(${dx}px, ${toastExpanded ? -idx * 74 : -idx * 12}px, 0)`;
          el.style.opacity = String(Math.max(0.2, 1 - dx / 180));
        });
        el.addEventListener('pointerup', (e) => {
          if (sx === null) return;
          const dx = e.clientX - sx;
          sx = null;
          el.style.transition = '';
          if (dx > 80) dismissToast(t.id);
          else renderToasts();
        });
        toastSlot.prepend(el);
        // Initial spring-in frame
        el.style.transform = 'translate3d(0, 26px, 0) scale(0.92)';
        el.style.opacity = '0';
        requestAnimationFrame(() => renderToasts());
      }

      const ty = toastExpanded ? -idx * 74 : -idx * 12;
      const sc = toastExpanded ? 1 : Math.max(0.85, 1 - idx * 0.055);
      const op = toastExpanded ? 1 : idx >= 3 ? 0 : Math.max(0.42, 1 - idx * 0.24);
      const blur = !toastExpanded && !isReduced() && idx > 0 ? Math.min(idx * 1.1, 2.2) : 0;
      el.style.zIndex = String(toasts.length - idx);
      el.style.transform = `translate3d(0, ${ty}px, 0) scale(${sc})`;
      el.style.opacity = String(op);
      el.style.filter = blur > 0 ? `blur(${blur}px)` : 'none';
    });
  }

  window.spToast = function (opts) {
    const id = 't-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    const item = {
      id,
      title: opts.title || 'StudyPunch Update',
      desc: opts.desc || '',
      tone: opts.tone || 'default',
      actionLabel: opts.actionLabel || '',
      onAction: opts.onAction || null,
      timer: window.setTimeout(() => dismissToast(id), opts.duration || 4600)
    };
    toasts.unshift(item);
    toasts = toasts.slice(0, 5);
    renderToasts();
  };

  /* ========================================================================
     TRANSITION 02: Number Odometer (Rolling 0-9 digit reels)
     ======================================================================== */
  function setOdometer(el, rawValue, suffix = '') {
    const str = String(rawValue);
    const full = str + suffix;
    if (el.dataset.odoKey !== full.replace(/\d/g, '#')) {
      el.dataset.odoKey = full.replace(/\d/g, '#');
      el.classList.add('sp-odo');
      el.setAttribute('aria-label', full);
      el.innerHTML = '';
      const chars = str.split('');
      const totalDigits = chars.filter((c) => /\d/.test(c)).length;
      let dc = 0;
      chars.forEach((ch) => {
        if (/\d/.test(ch)) {
          const fromRight = totalDigits - 1 - dc++;
          const col = document.createElement('span');
          col.className = 'sp-odo-col';
          const reel = document.createElement('span');
          reel.className = 'sp-odo-reel';
          reel.style.transitionDuration = isReduced() ? '0ms' : `${460 + fromRight * 85}ms`;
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
    el.setAttribute('aria-label', full);
    const digits = str.replace(/\D/g, '').split('');
    const reels = el.querySelectorAll('.sp-odo-reel');
    reels.forEach((r, i) => {
      const d = Number(digits[i] || 0);
      r.style.transform = `translate3d(0, -${d * 10}%, 0)`;
    });
  }

  /* ========================================================================
     TRANSITION 03: Text Decode (Character scramble reveal, fixed width)
     ======================================================================== */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#+-*';

  function attachTextDecode(el) {
    const text = el.textContent.trim();
    if (!text) return;
    el.classList.add('sp-decode');
    el.setAttribute('aria-label', text);
    el.innerHTML = `<span class="sp-decode-sizer" aria-hidden="true">${esc(text)}</span><span class="sp-decode-text" aria-hidden="true">${esc(text)}</span>`;
    const out = el.querySelector('.sp-decode-text');
    let raf = 0;

    const play = () => {
      if (isReduced()) { out.textContent = text; return; }
      if (raf) cancelAnimationFrame(raf);
      const start = performance.now();
      const dur = 500;
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const solved = Math.floor(p * text.length);
        let s = '';
        for (let i = 0; i < text.length; i++) {
          const c = text[i];
          s += (c === ' ' || i < solved) ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        out.textContent = s;
        if (p < 1) raf = requestAnimationFrame(tick);
        else { out.textContent = text; raf = 0; }
      };
      raf = requestAnimationFrame(tick);
    };

    el.addEventListener('mouseenter', play);
    let played = false;
    observeVisibility(el, (visible) => {
      if (visible && !played) { played = true; play(); }
    });
  }

  /* ========================================================================
     Build the Dedicated StudyPunch Motion & Transitions Studio Markup
     ======================================================================== */
  function buildStudio() {
    const host = document.querySelector('#dashboardView .max-w-7xl');
    if (!host || document.getElementById('spMotionStudio')) return;

    const section = document.createElement('section');
    section.id = 'spMotionStudio';
    section.className = 'sp-motion-studio';
    section.setAttribute('aria-label', 'StudyPunch Interactive Effects & Transitions Studio');

    section.innerHTML = `
      <!-- Motion Studio Hub Header + Number Odometer + Avatar Fan-Out -->
      <div class="sp-m-card">
        <div class="sp-m-head" style="margin-bottom:1rem">
          <div>
            <span class="sp-m-kicker">Interactive Studio · 6 Effects · 10 Transitions</span>
            <h2 class="sp-m-title" data-sp-decode>StudyPunch Motion Lab</h2>
            <p class="sp-m-sub">Every heavy Canvas, physics, and 3D scene runs in its own isolated zone, pauses automatically when offscreen, and adapts live to all 10 StudyPunch themes.</p>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.35rem">
            <span style="font-size:9px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:var(--text-muted,#9ca3af)">05 · Study Squad (Hover to Fan)</span>
            <div class="sp-avatar-stack" id="spAvatarStack"></div>
          </div>
        </div>

        <!-- Quick jump pills -->
        <div class="sp-m-pills" style="margin-bottom:1.15rem">
          <a class="sp-m-pill" href="#spSpiralCard">01 Spiral</a>
          <a class="sp-m-pill" href="#spHandCard">02 Hand</a>
          <a class="sp-m-pill" href="#spGalleryCard">03 Gallery</a>
          <a class="sp-m-pill" href="#spZeroGCard">04 Zero-G</a>
          <a class="sp-m-pill" href="#spEnv3DCard">05 3D Desk</a>
          <a class="sp-m-pill" href="#spHoloCard">06 Hologram</a>
          <a class="sp-m-pill" href="#spCarouselCard">Carousel</a>
          <a class="sp-m-pill" href="#spPlannerLabCard">Queue Lab</a>
          <button type="button" class="sp-m-pill" id="spQuickWipeBtn">◐ Theme Wipe</button>
          <button type="button" class="sp-m-pill" id="spPushToastBtn">+ Toast Stack</button>
        </div>

        <!-- Transition 02: Number Odometer Live Focus Telemetry -->
        <div style="padding-top:1rem;border-top:1px solid rgba(255,255,255,0.1)">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:0.85rem">
            <span class="sp-m-kicker">02 · Number Odometer — Focus Metrics</span>
            <div style="display:flex;gap:0.4rem;flex-wrap:wrap" id="spOdoScopes">
              <button type="button" class="sp-m-btn sp-m-btn-accent" data-scope="today">Today</button>
              <button type="button" class="sp-m-btn" data-scope="week">7-Day</button>
              <button type="button" class="sp-m-btn" data-scope="month">30-Day</button>
              <button type="button" class="sp-m-btn" data-scope="neet">NEET Target</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:1rem">
            <div><div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:var(--text-muted)">Focus Hours</div><div id="spOdoHours" style="font-size:1.9rem;font-weight:900;color:var(--text-main);margin-top:4px"></div></div>
            <div><div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:var(--text-muted)">Sessions</div><div id="spOdoSessions" style="font-size:1.9rem;font-weight:900;color:var(--text-main);margin-top:4px"></div></div>
            <div><div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:var(--text-muted)">PYQs Solved</div><div id="spOdoPyqs" style="font-size:1.9rem;font-weight:900;color:var(--text-main);margin-top:4px"></div></div>
            <div><div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:var(--text-muted)">Consistency</div><div id="spOdoStreak" style="font-size:1.9rem;font-weight:900;color:var(--accent-main);margin-top:4px"></div></div>
          </div>
        </div>
      </div>

      <!-- EFFECT 01: Action Spiral -->
      <div class="sp-m-card" id="spSpiralCard">
        <div class="sp-m-head">
          <div>
            <span class="sp-m-kicker">Effect 01 / 06 · Action Spiral</span>
            <h3 class="sp-m-title" data-sp-decode>Study Modes Helical Deck</h3>
            <p class="sp-m-sub">Drag horizontally, Shift+wheel, or click any card along the 3D spiral to launch or bring it to the foreground.</p>
          </div>
          <div style="display:flex;align-items:center;gap:0.5rem">
            <span id="spSpiralCount" style="font-size:11px;font-weight:700;color:var(--text-muted)">01 / 08</span>
            <button type="button" class="sp-m-icon-btn" id="spSpiralPrev" aria-label="Previous mode">&larr;</button>
            <button type="button" class="sp-m-icon-btn" id="spSpiralNext" aria-label="Next mode">&rarr;</button>
          </div>
        </div>
        <div class="sp-spiral-stage" id="spSpiralStage"></div>
      </div>

      <!-- EFFECT 02: Dynamic Hand -->
      <div class="sp-m-card" id="spHandCard">
        <div class="sp-hand-grid">
          <div class="sp-hand-stage" id="spHandStage" tabindex="0" role="button" aria-label="Interactive pointer-tracking StudyPunch hand">
            <div class="sp-hand-glow" id="spHandGlow"></div>
            <div class="sp-hand-telemetry is-top"><span id="spHandState">STATE: IDLE</span><span id="spHandPulses">PUNCHES: 00</span></div>
            <div class="sp-hand-rig" id="spHandRig">
              <svg width="210" height="225" viewBox="0 0 250 270" fill="none">
                <rect x="88" y="214" width="74" height="34" rx="10" fill="rgba(255,255,255,0.08)" stroke="var(--card-border,rgba(255,255,255,0.35))" stroke-width="1.6"/>
                <circle cx="125" cy="231" r="4" fill="var(--accent-main,#f59e0b)"/>
                <path d="M78 134 C78 118 90 108 106 108 L146 108 C164 108 174 120 174 138 L170 186 C168 206 154 218 132 218 L112 218 C92 218 78 204 78 184 Z" fill="rgba(14,17,28,0.92)" stroke="var(--card-border,rgba(255,255,255,0.4))" stroke-width="1.8"/>
                <g id="spFingerIdx" style="transform-origin:104px 114px;transition:transform 0.26s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="91" y="32" width="24" height="86" rx="12" fill="rgba(18,22,36,0.96)" stroke="var(--accent-main,#f59e0b)" stroke-width="1.8"/>
                  <circle cx="103" cy="44" r="4" fill="var(--accent-main,#f59e0b)"/>
                </g>
                <g id="spFingerMid" style="transform-origin:130px 112px;transition:transform 0.29s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="118" y="44" width="24" height="72" rx="12" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.32)" stroke-width="1.5"/>
                </g>
                <g id="spFingerRing" style="transform-origin:154px 118px;transition:transform 0.31s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="144" y="58" width="22" height="64" rx="11" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.32)" stroke-width="1.5"/>
                </g>
                <g id="spFingerPink" style="transform-origin:172px 134px;transition:transform 0.33s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="166" y="84" width="19" height="54" rx="9.5" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.32)" stroke-width="1.5"/>
                </g>
                <g id="spFingerThumb" style="transform-origin:80px 176px;transform:rotate(-32deg);transition:transform 0.28s cubic-bezier(0.22,1,0.36,1)">
                  <rect x="48" y="116" width="24" height="66" rx="12" fill="rgba(18,22,36,0.94)" stroke="rgba(255,255,255,0.35)" stroke-width="1.7"/>
                </g>
                <circle cx="125" cy="166" r="18" stroke="var(--accent-main,#f59e0b)" stroke-width="1.5" stroke-dasharray="4 4"/>
                <path d="M128 154L117 167h7l-2.5 11 11.5-13.5h-7z" fill="var(--accent-main,#f59e0b)"/>
              </svg>
            </div>
            <div class="sp-hand-telemetry is-bottom"><span>MOVE · HOVER · PUNCH</span><span id="spHandAngles">X +0.0° / Y +0.0°</span></div>
          </div>
          <div>
            <span class="sp-m-kicker">Effect 02 / 06 · Dynamic Hand</span>
            <h3 class="sp-m-title" data-sp-decode>Tactile Punch Focus Emblem</h3>
            <p class="sp-m-sub">A cursor-aware StudyPunch focal gesture built with spring/lerp physics. It smoothly tilts toward your pointer or touch drag, switches to a crisp pressing reaction on click, and springs softly back on release.</p>
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:1.1rem">
              <button type="button" class="sp-m-btn sp-m-btn-accent" onclick="window.slideToScreen && window.slideToScreen(1)">Open Syllabus</button>
              <button type="button" class="sp-m-btn" onclick="window.slideToScreen && window.slideToScreen(4)">Launch Q-Timer</button>
            </div>
          </div>
        </div>
      </div>

      <!-- EFFECT 03: Infinite Gallery -->
      <div class="sp-m-card" id="spGalleryCard">
        <div class="sp-m-head">
          <div>
            <span class="sp-m-kicker">Effect 03 / 06 · Infinite Gallery</span>
            <h3 class="sp-m-title" data-sp-decode>10 Themes &amp; Study Arsenal</h3>
            <p class="sp-m-sub">Drag either row with inertia for velocity-based tilt. Click any theme card to trigger the circular <b>Dark Mode Wipe</b> immediately.</p>
          </div>
        </div>
        <div class="sp-marquee-wrap">
          <div class="sp-marquee-fade left"></div>
          <div class="sp-marquee-fade right"></div>
          <div class="sp-marquee-track" id="spMarqueeA"></div>
        </div>
        <div class="sp-marquee-wrap" style="margin-top:0.4rem">
          <div class="sp-marquee-fade left"></div>
          <div class="sp-marquee-fade right"></div>
          <div class="sp-marquee-track" id="spMarqueeB"></div>
        </div>
      </div>

      <!-- EFFECT 04: Zero Gravity -->
      <div class="sp-m-card" id="spZeroGCard">
        <div class="sp-m-head">
          <div>
            <span class="sp-m-kicker">Effect 04 / 06 · Zero Gravity</span>
            <h3 class="sp-m-title" data-sp-decode>Study Pills Physics Sandbox</h3>
            <p class="sp-m-sub">Grab, toss, and collide NCERT subjects, timer badges, and targets in low gravity—or toggle seamlessly to a crisp grid layout.</p>
          </div>
          <div style="display:flex;gap:0.5rem">
            <button type="button" class="sp-m-btn" id="spZgImpulse">✦ Impulse</button>
            <button type="button" class="sp-m-btn sp-m-btn-accent" id="spZgToggle">Grid Layout</button>
          </div>
        </div>
        <div class="sp-zg-arena" id="spZgArena"></div>
      </div>

      <!-- EFFECT 05: 3D Environment -->
      <div class="sp-m-card" id="spEnv3DCard">
        <div class="sp-m-head">
          <div>
            <span class="sp-m-kicker">Effect 05 / 06 · 3D Environment</span>
            <h3 class="sp-m-title" data-sp-decode>Spatial StudyPunch Desk</h3>
            <p class="sp-m-sub">Move your pointer across the 3D scene for depth parallax and camera easing. Click any numbered hotspot to inspect StudyPunch core systems.</p>
          </div>
        </div>
        <div class="sp-env-layout">
          <div class="sp-env-stage" id="spEnvStage">
            <div class="sp-env-world" id="spEnvWorld">
              <div class="sp-env-ring"></div>
              <div class="sp-env-slab sp-env-base"></div>
              <div class="sp-env-slab sp-env-clock">
                <span style="font-size:8px;letter-spacing:0.16em;color:var(--accent-main);font-weight:800">COUNTDOWN</span>
                <span style="font-size:15px;font-weight:900;margin-top:3px">NEET 2027</span>
              </div>
              <div class="sp-env-slab sp-env-sync">
                <span style="font-size:8px;letter-spacing:0.16em;color:#34d399;font-weight:800">FIREBASE</span>
                <span style="font-size:13px;font-weight:800;margin-top:3px">Cloud Sync</span>
              </div>
              <div class="sp-env-slab sp-env-vault">
                <span style="font-size:8px;letter-spacing:0.16em;color:var(--accent-main);font-weight:800">DEEP FOCUS</span>
                <span style="font-size:14px;font-weight:900;margin-top:3px">Punch Clock</span>
              </div>
              <button type="button" class="sp-env-hotspot is-active" data-spot="0" style="left:6px;top:6px">01</button>
              <button type="button" class="sp-env-hotspot" data-spot="1" style="right:4px;top:-4px">02</button>
              <button type="button" class="sp-env-hotspot" data-spot="2" style="left:78px;bottom:84px">03</button>
              <button type="button" class="sp-env-hotspot" data-spot="3" style="right:76px;bottom:14px">04</button>
            </div>
          </div>
          <div class="sp-env-panel" id="spEnvPanel"></div>
        </div>
      </div>

      <!-- EFFECT 06: Dust Hologram -->
      <div class="sp-m-card" id="spHoloCard">
        <div class="sp-m-head">
          <div>
            <span class="sp-m-kicker">Effect 06 / 06 · Dust Hologram</span>
            <h3 class="sp-m-title" data-sp-decode>Luminous Particle Crest</h3>
            <p class="sp-m-sub">Brush your cursor or touch across the hologram to disperse particles and watch them reform with subtle scanline shimmer.</p>
          </div>
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap" id="spHoloPresets">
            <button type="button" class="sp-m-btn sp-m-btn-accent" data-text="STUDY PUNCH">STUDY PUNCH</button>
            <button type="button" class="sp-m-btn" data-text="NEET 2027">NEET 2027</button>
            <button type="button" class="sp-m-btn" data-text="DEEP FOCUS">DEEP FOCUS</button>
          </div>
        </div>
        <div class="sp-holo-stage" id="spHoloStage">
          <canvas class="sp-holo-canvas" id="spHoloCanvas"></canvas>
          <div class="sp-holo-scanline"></div>
        </div>
      </div>

      <!-- TRANSITION 09: Carousel Depth -->
      <div class="sp-m-card" id="spCarouselCard">
        <div class="sp-m-head">
          <div>
            <span class="sp-m-kicker">Transition 09 / 10 · Carousel Depth</span>
            <h3 class="sp-m-title" data-sp-decode>Workspace Highlights 3D Deck</h3>
            <p class="sp-m-sub">Active card sits crisp and flat in front while adjacent cards recede with subtle Y-axis rotation and reduced scale.</p>
          </div>
          <div style="display:flex;gap:0.45rem">
            <button type="button" class="sp-m-icon-btn" id="spCarPrev" aria-label="Previous highlight">&larr;</button>
            <button type="button" class="sp-m-icon-btn" id="spCarNext" aria-label="Next highlight">&rarr;</button>
          </div>
        </div>
        <div class="sp-carousel-stage" id="spCarouselStage"></div>
      </div>

      <!-- TRANSITIONS 04, 07, 08, 10: Drag Lift + Swipe + Checkmark + Delete Collapse -->
      <div class="sp-m-card" id="spPlannerLabCard">
        <div class="sp-lab-grid">
          <div>
            <span class="sp-m-kicker">04 · Drag Lift</span>
            <h3 class="sp-m-title" data-sp-decode>Daily Priority Stack</h3>
            <p class="sp-m-sub" style="margin-bottom:1rem">Drag vertically to lift a card with scale-up, velocity tilt, deeper shadow, and smooth sibling reflow.</p>
            <div class="sp-drag-list" id="spDragList"></div>
          </div>

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem">
              <div>
                <span class="sp-m-kicker">07 · Swipe · 08 · Check · 10 · Collapse</span>
                <h3 class="sp-m-title" data-sp-decode>Revision Queue</h3>
              </div>
              <button type="button" class="sp-m-btn" id="spQueueRestore">Restore</button>
            </div>
            <p class="sp-m-sub" style="margin-bottom:1rem">Swipe left for Pin &amp; Delete, click any circle to draw the SVG checkmark, or delete to collapse with an Undo toast.</p>
            <div id="spRevisionQueue"></div>
          </div>
        </div>
      </div>
    `;

    // Insert neatly just before the bottom footer line inside dashboardView
    const footerBrand = host.querySelector('.exam-footer-brand');
    if (footerBrand && footerBrand.closest('div')) {
      host.insertBefore(section, footerBrand.closest('div'));
    } else {
      host.appendChild(section);
    }

    initMotionComponents();
  }

  function initMotionComponents() {
    // Wire jump pill controls
    const wipeBtn = document.getElementById('spQuickWipeBtn');
    if (wipeBtn) wipeBtn.addEventListener('click', () => window.spCycleThemeWipe(wipeBtn));
    const pushBtn = document.getElementById('spPushToastBtn');
    if (pushBtn) pushBtn.addEventListener('click', () => {
      const msgs = [
        { title: 'Session Checkpointed', desc: 'Deep focus streak synced with Firebase cloud.', tone: 'success' },
        { title: 'Daily Target Updated', desc: '10.0 hrs target active for NEET 2027.', tone: 'accent' },
        { title: 'Revision Card Ready', desc: 'Organic Mechanisms • Aldol Condensation queued.', tone: 'default' }
      ];
      window.spToast(msgs[Math.floor(Math.random() * msgs.length)]);
    });

    // Attach Text Decode to headings
    document.querySelectorAll('[data-sp-decode]').forEach(attachTextDecode);

    // Transition 02: Number Odometer
    const SCOPES = {
      today: { hours: '6.5', sessions: '4', pyqs: '128', streak: '94%' },
      week: { hours: '48.2', sessions: '29', pyqs: '842', streak: '91%' },
      month: { hours: '196.4', sessions: '118', pyqs: '3,410', streak: '88%' },
      neet: { hours: '1,420', sessions: '612', pyqs: '14,800', streak: '97%' }
    };
    const renderOdo = (key) => {
      const d = SCOPES[key] || SCOPES.today;
      setOdometer(document.getElementById('spOdoHours'), d.hours, 'h');
      setOdometer(document.getElementById('spOdoSessions'), d.sessions);
      setOdometer(document.getElementById('spOdoPyqs'), d.pyqs);
      setOdometer(document.getElementById('spOdoStreak'), d.streak);
    };
    renderOdo('today');
    document.querySelectorAll('#spOdoScopes [data-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#spOdoScopes [data-scope]').forEach((b) => b.classList.remove('sp-m-btn-accent'));
        btn.classList.add('sp-m-btn-accent');
        renderOdo(btn.dataset.scope);
      });
    });

    // Transition 05: Avatar Fan-Out
    const squad = [
      { init: 'HS', name: 'Heet · Creator', color: '#3b82f6' },
      { init: 'AR', name: 'Aarav · 8.5h today', color: '#10b981' },
      { init: 'PR', name: 'Priya · Bio Streak', color: '#f59e0b' },
      { init: 'RK', name: 'Rohan · Physics', color: '#f43f5e' },
      { init: 'NK', name: 'Neha · Top 1%', color: '#8b5cf6' }
    ];
    const avatarStack = document.getElementById('spAvatarStack');
    avatarStack.style.width = `${squad.length * 30 + 18}px`;
    const center = (squad.length - 1) / 2;
    const avatarBtns = squad.map((m, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-avatar';
      b.style.background = m.color;
      b.style.zIndex = String(squad.length - i);
      b.style.transform = `translate3d(${i * 22}px, -50%, 0)`;
      b.innerHTML = `${m.init}<span class="sp-avatar-tip">${esc(m.name)}</span>`;
      b.addEventListener('click', () => window.spToast({ title: m.name, desc: 'Active inside StudyPunch squad.', tone: 'default' }));
      avatarStack.appendChild(b);
      return b;
    });
    const setFan = (open) => {
      avatarBtns.forEach((b, i) => {
        const d = i - center;
        const x = open ? i * 22 + d * 18 : i * 22;
        const y = open && !isReduced() ? Math.abs(d) * 2 - 4 : 0;
        const r = open && !isReduced() ? d * 6 : 0;
        const sc = open ? 1.08 : 1;
        b.style.transform = `translate3d(${x}px, calc(-50% + ${y}px), 0) rotate(${r}deg) scale(${sc})`;
        b.style.transitionDelay = open ? `${i * 28}ms` : '0ms';
      });
    };
    avatarStack.addEventListener('mouseenter', () => setFan(true));
    avatarStack.addEventListener('mouseleave', () => setFan(false));
    avatarStack.addEventListener('focusin', () => setFan(true));
    avatarStack.addEventListener('focusout', () => setFan(false));

    // EFFECT 01: Action Spiral
    const spiralData = [
      { id: '01', name: 'Deep Focus', desc: 'Punch in with live study clock & zero distractions.', tag: 'Overview', fn: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
      { id: '02', name: 'Syllabus Vault', desc: 'Track chapter retention & revision logs.', tag: 'Slide 2', fn: () => window.slideToScreen && window.slideToScreen(1) },
      { id: '03', name: 'Mastery 3D', desc: 'Explore topic connections in 3D spider view.', tag: 'Slide 3', fn: () => window.slideToScreen && window.slideToScreen(2) },
      { id: '04', name: 'Daily Planner', desc: 'Sprint schedule & daily study targets.', tag: 'Slide 4', fn: () => window.slideToScreen && window.slideToScreen(3) },
      { id: '05', name: 'Q-Timer Drill', desc: 'Rapid question pacing & accuracy checks.', tag: 'Slide 5', fn: () => window.slideToScreen && window.slideToScreen(4) },
      { id: '06', name: 'Biology Reels', desc: 'Fast vertical question revision deck.', tag: 'Reels', fn: () => { window.location.href = 'reels.html'; } },
      { id: '07', name: 'Rest Break 5m', desc: 'Timed refresh pause between deep blocks.', tag: 'Break', fn: () => typeof window.startRestBreak === 'function' && window.startRestBreak(300, '5m Rest Break') },
      { id: '08', name: 'Theme Wipe', desc: 'Cycle all 10 scenic StudyPunch themes.', tag: 'Style', fn: () => window.spCycleThemeWipe(document.getElementById('spSpiralNext')) }
    ];
    const spiralStage = document.getElementById('spSpiralStage');
    const spiralCount = document.getElementById('spSpiralCount');
    let spTarget = 0, spVisual = 0, spInView = false;
    const totalSp = spiralData.length;
    const spCards = spiralData.map((d, i) => {
      const card = document.createElement('div');
      card.className = 'sp-spiral-card';
      card.innerHTML = `
        <div>
          <div class="sp-spiral-meta"><span>MODE ${d.id}</span><span>${esc(d.tag)}</span></div>
          <div class="sp-spiral-name">${esc(d.name)}</div>
          <p class="sp-spiral-desc">${esc(d.desc)}</p>
        </div>
        <div class="sp-spiral-foot"><span>Open Mode</span><span>&rarr;</span></div>
      `;
      card.addEventListener('click', () => {
        const cur = ((spTarget % totalSp) + totalSp) % totalSp;
        let diff = i - cur;
        if (diff > totalSp / 2) diff -= totalSp;
        if (diff < -totalSp / 2) diff += totalSp;
        if (Math.abs(diff) < 0.35) {
          d.fn();
          window.spToast({ title: `Launched ${d.name}`, desc: d.desc, tone: 'accent' });
        } else {
          spTarget += diff;
        }
      });
      spiralStage.appendChild(card);
      return card;
    });

    function layoutSpiral() {
      const rad = window.innerWidth < 640 ? 130 : 285;
      spCards.forEach((card, i) => {
        let rel = i - spVisual;
        rel = ((rel + totalSp / 2) % totalSp + totalSp) % totalSp - totalSp / 2;
        const abs = Math.abs(rel);
        const angle = rel * 0.62;
        const x = isReduced() ? rel * 210 : Math.sin(angle) * rad;
        const y = isReduced() ? 0 : Math.sin(angle * 0.7) * 16 + abs * 6 - 4;
        const z = isReduced() ? (abs < 0.5 ? 0 : -110) : Math.cos(angle) * 170 - 110;
        const ry = isReduced() ? 0 : -Math.sin(angle) * 28;
        const sc = isReduced() ? (abs < 0.5 ? 1 : 0.88) : Math.max(0.58, 0.98 - abs * 0.13);
        const op = abs < 3.6 ? Math.max(0.16, 1 - abs * 0.25) : 0;
        card.style.zIndex = String(Math.round(80 - abs * 16));
        card.style.opacity = String(op);
        card.style.pointerEvents = abs < 3.6 ? 'auto' : 'none';
        card.classList.toggle('is-focus', abs < 0.45);
        card.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), ${z}px) rotateY(${ry}deg) scale(${sc})`;
      });
      const activeIdx = ((Math.round(spVisual) % totalSp) + totalSp) % totalSp;
      spiralCount.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(totalSp).padStart(2, '0')}`;
    }
    layoutSpiral();
    let spRaf = 0;
    const spLoop = () => {
      if (!spInView) { spRaf = 0; return; }
      const diff = spTarget - spVisual;
      if (Math.abs(diff) > 0.001) {
        spVisual += isReduced() ? diff : diff * 0.12;
        layoutSpiral();
      }
      spRaf = requestAnimationFrame(spLoop);
    };
    observeVisibility(document.getElementById('spSpiralCard'), (v) => {
      spInView = v;
      if (v && !spRaf) spRaf = requestAnimationFrame(spLoop);
    });
    document.getElementById('spSpiralPrev').addEventListener('click', () => { spTarget = Math.round(spTarget) - 1; });
    document.getElementById('spSpiralNext').addEventListener('click', () => { spTarget = Math.round(spTarget) + 1; });
    spiralStage.addEventListener('wheel', (e) => {
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        spTarget += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.005;
      }
    }, { passive: false });
    let spDragX = null, spBase = 0;
    spiralStage.addEventListener('pointerdown', (e) => {
      spDragX = e.clientX; spBase = spTarget;
      spiralStage.setPointerCapture(e.pointerId);
    });
    spiralStage.addEventListener('pointermove', (e) => {
      if (spDragX === null) return;
      spTarget = spBase - (e.clientX - spDragX) / 180;
    });
    spiralStage.addEventListener('pointerup', () => {
      if (spDragX === null) return;
      spDragX = null;
      spTarget = Math.round(spTarget);
    });

    // EFFECT 02: Dynamic Hand
    const handStage = document.getElementById('spHandStage');
    const handRig = document.getElementById('spHandRig');
    const handGlow = document.getElementById('spHandGlow');
    const handStateEl = document.getElementById('spHandState');
    const handAnglesEl = document.getElementById('spHandAngles');
    const handPulsesEl = document.getElementById('spHandPulses');
    const fIdx = document.getElementById('spFingerIdx');
    const fMid = document.getElementById('spFingerMid');
    const fRing = document.getElementById('spFingerRing');
    const fPink = document.getElementById('spFingerPink');
    const fThumb = document.getElementById('spFingerThumb');

    let hTarget = { rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50 };
    let hCur = { rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50 };
    let hInView = false, hRaf = 0, hPunches = 0, hGesture = 'idle';

    const setHandGesture = (g) => {
      hGesture = g;
      handStateEl.textContent = `STATE: ${g.toUpperCase()}`;
      const press = g === 'press';
      const point = g === 'point' || press;
      fIdx.style.transform = `translate3d(0, ${press ? 8 : point ? -8 : 0}px, 0)`;
      fMid.style.transform = `translate3d(0, ${press ? 22 : point ? 10 : 0}px, 0)`;
      fRing.style.transform = `translate3d(0, ${press ? 24 : point ? 14 : 0}px, 0)`;
      fPink.style.transform = `translate3d(0, ${press ? 20 : point ? 12 : 0}px, 0)`;
      fThumb.style.transform = `rotate(${press ? -12 : point ? -22 : -32}deg)`;
    };
    const hLoop = () => {
      if (!hInView || isReduced()) { hRaf = 0; return; }
      for (const k of ['rx', 'ry', 'tx', 'ty', 'gx', 'gy']) hCur[k] += (hTarget[k] - hCur[k]) * 0.11;
      handRig.style.transform = `translate3d(${hCur.tx}px, ${hCur.ty}px, 0) rotateX(${hCur.rx}deg) rotateY(${hCur.ry}deg) scale(${hGesture === 'press' ? 0.93 : 1})`;
      handGlow.style.background = `radial-gradient(circle at ${hCur.gx}% ${hCur.gy}%, rgba(245,158,11,0.22), transparent 58%)`;
      handAnglesEl.textContent = `X ${hCur.ry >= 0 ? '+' : ''}${hCur.ry.toFixed(1)}° / Y ${hCur.rx >= 0 ? '+' : ''}${hCur.rx.toFixed(1)}°`;
      hRaf = requestAnimationFrame(hLoop);
    };
    observeVisibility(document.getElementById('spHandCard'), (v) => {
      hInView = v;
      if (v && !hRaf && !isReduced()) hRaf = requestAnimationFrame(hLoop);
    });
    const updateHandPtr = (cx, cy) => {
      const r = handStage.getBoundingClientRect();
      const nx = ((cx - r.left) / r.width) * 2 - 1;
      const ny = ((cy - r.top) / r.height) * 2 - 1;
      hTarget = { rx: -ny * 16, ry: nx * 20, tx: nx * 16, ty: ny * 12, gx: 50 + nx * 32, gy: 50 + ny * 32 };
    };
    handStage.addEventListener('pointermove', (e) => { updateHandPtr(e.clientX, e.clientY); if (hGesture === 'idle') setHandGesture('point'); });
    handStage.addEventListener('pointerleave', () => { setHandGesture('idle'); hTarget = { rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50 }; });
    handStage.addEventListener('pointerdown', (e) => { updateHandPtr(e.clientX, e.clientY); setHandGesture('press'); });
    handStage.addEventListener('pointerup', () => setHandGesture('point'));
    handStage.addEventListener('click', () => {
      hPunches++;
      handPulsesEl.textContent = `PUNCHES: ${String(hPunches).padStart(2, '0')}`;
      window.spToast({ title: `Punch Focus #${hPunches}`, desc: 'Tactile focus impulse logged.', tone: 'accent', duration: 2200 });
    });

    // EFFECT 03: Infinite Gallery (Seamless dual marquee + inertia + skew)
    const themeCards = [
      { id: 'night', name: 'Night Sky', desc: 'Deep indigo moonlit desk', grad: 'linear-gradient(135deg,#0d1f47,#93c5fd)' },
      { id: 'obsidian', name: 'Obsidian Gold', desc: 'Volcanic amber luxury', grad: 'linear-gradient(135deg,#1a1408,#f59e0b)' },
      { id: 'arctic', name: 'Arctic Ice', desc: 'Crisp glacier cyan focus', grad: 'linear-gradient(135deg,#0f293a,#67e8f9)' },
      { id: 'crimson', name: 'Crimson Pulse', desc: 'High-urgency exam mode', grad: 'linear-gradient(135deg,#2a080f,#f87171)' },
      { id: 'ocean', name: 'Ocean Depth', desc: 'Calm pelagic teal flow', grad: 'linear-gradient(135deg,#04232d,#38bdf8)' }
    ];
    const toolCards = [
      { id: 'amethyst', name: 'Amethyst Haze', desc: 'Soft violet evening study', grad: 'linear-gradient(135deg,#1e1233,#c084fc)' },
      { id: 'solar', name: 'Solar Flare', desc: 'Warm bronze dawn glow', grad: 'linear-gradient(135deg,#291604,#fbbf24)' },
      { id: 'sakura', name: 'Sakura Night', desc: 'Blossom dark calm', grad: 'linear-gradient(135deg,#260d1c,#f472b6)' },
      { id: 'sunset', name: 'Sunset Horizon', desc: 'Golden hour gradient', grad: 'linear-gradient(135deg,#2b1019,#fb923c)' },
      { id: 'flora', name: 'Flora Forest', desc: 'Botanical emerald desk', grad: 'linear-gradient(135deg,#082018,#34d399)' }
    ];

    function mountMarquee(el, items, speed) {
      const triple = [...items, ...items, ...items];
      el.innerHTML = triple.map((c) => `
        <div class="sp-marquee-card" data-theme-click="${c.id}">
          <div class="sp-swatch" style="background:${c.grad}"></div>
          <div style="font-size:13px;font-weight:800;color:var(--text-main)">${esc(c.name)}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${esc(c.desc)}</div>
        </div>
      `).join('');

      el.querySelectorAll('[data-theme-click]').forEach((card) => {
        card.addEventListener('click', (e) => {
          if (dragMoved) return;
          lastPointer = { x: e.clientX, y: e.clientY };
          if (typeof window.setWebTheme === 'function') window.setWebTheme(card.dataset.themeClick);
        });
      });

      const span = items.length * (224 + 14);
      let x = -span * 0.5, vel = 0, hovered = false, dragging = false, dragMoved = false, lx = 0, lt = 0, active = false, raf = 0;

      el.addEventListener('mouseenter', () => { hovered = true; });
      el.addEventListener('mouseleave', () => { hovered = false; });
      el.addEventListener('pointerdown', (e) => { dragging = true; dragMoved = false; lx = e.clientX; lt = performance.now(); vel = 0; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const now = performance.now(), dt = Math.max((now - lt) / 1000, 0.008), dx = e.clientX - lx;
        if (Math.abs(dx) > 4) dragMoved = true;
        lx = e.clientX; lt = now;
        x += dx; vel = dx / dt;
        if (x <= -span) x += span; if (x > 0) x -= span;
        el.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-4, Math.min(4, vel * -0.004))}deg)`;
      });
      el.addEventListener('pointerup', () => { dragging = false; });

      let prev = performance.now();
      const tick = (now) => {
        if (!active || isReduced()) { raf = 0; return; }
        const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
        if (!dragging) {
          x += (vel + (hovered ? 0 : speed)) * dt;
          vel *= Math.pow(0.06, dt);
          if (Math.abs(vel) < 0.4) vel = 0;
        }
        if (x <= -span) x += span; if (x > 0) x -= span;
        el.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-4, Math.min(4, vel * -0.004))}deg)`;
        raf = requestAnimationFrame(tick);
      };
      observeVisibility(document.getElementById('spGalleryCard'), (v) => {
        active = v;
        if (v && !raf && !isReduced()) { prev = performance.now(); raf = requestAnimationFrame(tick); }
      });
    }
    mountMarquee(document.getElementById('spMarqueeA'), themeCards, -34);
    mountMarquee(document.getElementById('spMarqueeB'), toolCards, 26);

    // EFFECT 04: Zero Gravity Physics Sandbox
    const zgLabels = [
      { t: 'Biology', a: true }, { t: 'Physics' }, { t: 'Organic Chem' }, { t: 'Inorganic' },
      { t: 'NCERT Line' }, { t: 'Deep Focus', a: true }, { t: 'PYQ Bank' }, { t: '5m Break' },
      { t: 'Mock #14' }, { t: 'Target 10h' }, { t: 'Streak Shield' }, { t: 'Aldol Sprint' },
      { t: 'Flashcards' }, { t: 'NEET 2027', a: true }, { t: 'Q-Timer' }, { t: 'Mastery 3D' }
    ];
    const zgArena = document.getElementById('spZgArena');
    const zgToggle = document.getElementById('spZgToggle');
    const zgImpulse = document.getElementById('spZgImpulse');
    let zeroG = true, zgInView = false, zgRaf = 0;
    const bodies = zgLabels.map((item, i) => {
      const el = document.createElement('div');
      el.className = 'sp-zg-chip' + (item.a ? ' is-accent' : '');
      el.innerHTML = `<span class="sp-zg-dot"></span><span>${esc(item.t)}</span>`;
      zgArena.appendChild(el);
      return { el, x: 80 + (i % 5) * 140, y: 65 + Math.floor(i / 5) * 68, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 70, ang: (Math.random() - 0.5) * 10, vang: (Math.random() - 0.5) * 18, w: 120, h: 40, drag: false };
    });

    const measureBodies = () => {
      bodies.forEach((b) => { b.w = b.el.offsetWidth || 120; b.h = b.el.offsetHeight || 40; });
    };
    window.setTimeout(measureBodies, 80);

    bodies.forEach((b) => {
      let ox = 0, oy = 0, lx = 0, ly = 0, lt = 0;
      b.el.addEventListener('pointerdown', (e) => {
        if (!zeroG || isReduced()) return;
        const r = zgArena.getBoundingClientRect();
        const px = e.clientX - r.left, py = e.clientY - r.top;
        b.drag = true; b.vx = 0; b.vy = 0; ox = px - b.x; oy = py - b.y; lx = px; ly = py; lt = performance.now();
        b.el.setPointerCapture(e.pointerId);
      });
      b.el.addEventListener('pointermove', (e) => {
        if (!b.drag) return;
        const r = zgArena.getBoundingClientRect(), now = performance.now(), dt = Math.max((now - lt) / 1000, 0.008);
        const px = e.clientX - r.left, py = e.clientY - r.top;
        b.vx = Math.max(-750, Math.min(750, (px - lx) / dt));
        b.vy = Math.max(-750, Math.min(750, (py - ly) / dt));
        b.x = Math.max(b.w / 2 + 6, Math.min(r.width - b.w / 2 - 6, px - ox));
        b.y = Math.max(b.h / 2 + 6, Math.min(r.height - b.h / 2 - 6, py - oy));
        lx = px; ly = py; lt = now;
        b.el.style.transform = `translate3d(${b.x - b.w / 2}px, ${b.y - b.h / 2}px, 0) rotate(${b.ang}deg) scale(1.07)`;
      });
      b.el.addEventListener('pointerup', () => { b.drag = false; });
    });

    let zgPrev = performance.now();
    const zgLoop = (now) => {
      if (!zgInView || !zeroG || isReduced()) { zgRaf = 0; return; }
      const dt = Math.min((now - zgPrev) / 1000, 0.032); zgPrev = now;
      const W = zgArena.clientWidth || 720, H = zgArena.clientHeight || 310;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i]; if (b.drag) continue;
        b.vy += 16 * dt;
        b.vx += Math.sin(now * 0.0006 + i) * 7 * dt;
        b.vx *= Math.pow(0.84, dt); b.vy *= Math.pow(0.84, dt); b.vang *= Math.pow(0.75, dt);
        b.x += b.vx * dt; b.y += b.vy * dt; b.ang += b.vang * dt;
        const px = b.w / 2 + 8, py = b.h / 2 + 8;
        if (b.x < px) { b.x = px; b.vx = Math.abs(b.vx) * 0.78 + 8; }
        else if (b.x > W - px) { b.x = W - px; b.vx = -Math.abs(b.vx) * 0.78 - 8; }
        if (b.y < py) { b.y = py; b.vy = Math.abs(b.vy) * 0.75 + 6; }
        else if (b.y > H - py) { b.y = H - py; b.vy = -Math.abs(b.vy) * 0.72 - 10; }
      }
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i], b = bodies[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const ox = (a.w + b.w) * 0.48 - Math.abs(dx), oy = (a.h + b.h) * 0.56 - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (ox < oy) {
              const s = dx >= 0 ? 1 : -1;
              if (!a.drag) a.x -= s * ox * 0.5; if (!b.drag) b.x += s * ox * 0.5;
              const imp = (b.vx - a.vx) * 0.7; if ((b.vx - a.vx) * s < 0) { if (!a.drag) a.vx += imp; if (!b.drag) b.vx -= imp; }
            } else {
              const s = dy >= 0 ? 1 : -1;
              if (!a.drag) a.y -= s * oy * 0.5; if (!b.drag) b.y += s * oy * 0.5;
              const imp = (b.vy - a.vy) * 0.7; if ((b.vy - a.vy) * s < 0) { if (!a.drag) a.vy += imp; if (!b.drag) b.vy -= imp; }
            }
          }
        }
      }
      bodies.forEach((b) => { b.el.style.transform = `translate3d(${b.x - b.w / 2}px, ${b.y - b.h / 2}px, 0) rotate(${b.ang}deg)`; });
      zgRaf = requestAnimationFrame(zgLoop);
    };
    observeVisibility(document.getElementById('spZeroGCard'), (v) => {
      zgInView = v;
      if (v && zeroG && !zgRaf && !isReduced()) { zgPrev = performance.now(); zgRaf = requestAnimationFrame(zgLoop); }
    });
    zgToggle.addEventListener('click', () => {
      zeroG = !zeroG;
      zgArena.classList.toggle('sp-zg-grid', !zeroG);
      zgToggle.textContent = zeroG ? 'Grid Layout' : 'Zero Gravity';
      zgImpulse.style.display = zeroG ? '' : 'none';
      if (zeroG && zgInView && !zgRaf && !isReduced()) { measureBodies(); zgPrev = performance.now(); zgRaf = requestAnimationFrame(zgLoop); }
    });
    zgImpulse.addEventListener('click', () => {
      bodies.forEach((b) => { b.vx += (Math.random() - 0.5) * 420; b.vy -= 140 + Math.random() * 220; b.vang += (Math.random() - 0.5) * 70; });
    });

    // EFFECT 05: 3D Environment (Spatial StudyPunch Desk + Hotspots)
    const spots = [
      { tag: '01 · COUNTDOWN', title: 'NEET 2027 Doomsday Clock', body: 'Live seconds-to-days countdown with minute sweep progress right at the top of your workspace.', stat: '02 May 2027 • 14:00 IST' },
      { tag: '02 · CLOUD', title: 'Firebase Realtime Sync', body: 'Student ID + 4-digit PIN login syncs every study log, streak shield, and theme across devices.', stat: 'Realtime DB Connected' },
      { tag: '03 · TIMER', title: 'Deep Focus Punch Engine', body: 'Office-style clock-in & clock-out with 5m/10m/15m refresh breaks and zero-distraction focus overlay.', stat: 'CSV Archive Included' },
      { tag: '04 · SPATIAL', title: 'Syllabus & Mastery 3D', body: 'Jump straight into chapter retention logs, 3D spider view, sprint planner, or Q-Timer.', stat: '5-Screen Fluid Dock' }
    ];
    const envPanel = document.getElementById('spEnvPanel');
    const envWorld = document.getElementById('spEnvWorld');
    const envStage = document.getElementById('spEnvStage');
    const renderSpot = (i) => {
      const s = spots[i];
      envPanel.innerHTML = `
        <div>
          <span class="sp-m-kicker">${esc(s.tag)}</span>
          <h4 class="sp-m-title" style="font-size:1.35rem">${esc(s.title)}</h4>
          <p class="sp-m-sub" style="margin-top:0.55rem">${esc(s.body)}</p>
        </div>
        <div style="padding:0.7rem 0.9rem;border-radius:0.85rem;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);font-size:11px;font-weight:800;color:var(--accent-main)">${esc(s.stat)}</div>
      `;
      document.querySelectorAll('.sp-env-hotspot').forEach((btn, idx) => btn.classList.toggle('is-active', idx === i));
    };
    renderSpot(0);
    document.querySelectorAll('.sp-env-hotspot').forEach((btn) => btn.addEventListener('click', () => renderSpot(Number(btn.dataset.spot))));
    envStage.addEventListener('pointermove', (e) => {
      if (isReduced()) return;
      const r = envStage.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      envWorld.style.transform = `rotateX(${-ny * 14 + 4}deg) rotateY(${nx * 20}deg)`;
    });
    envStage.addEventListener('pointerleave', () => { envWorld.style.transform = 'rotateX(4deg) rotateY(0deg)'; });

    // EFFECT 06: Dust Hologram (Particle Canvas Silhouette + Dispersion)
    const holoCanvas = document.getElementById('spHoloCanvas');
    const holoStage = document.getElementById('spHoloStage');
    const hCtx = holoCanvas.getContext('2d');
    let holoText = 'STUDY PUNCH', particles = [], holoPtr = { x: -999, y: -999, on: false }, holoInView = false, holoRaf = 0;

    function buildHolo() {
      const W = holoStage.clientWidth || 720, H = holoStage.clientHeight || 290;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      holoCanvas.width = W * dpr; holoCanvas.height = H * dpr;
      hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas'); off.width = W; off.height = H;
      const oCtx = off.getContext('2d');
      const fs = Math.max(36, Math.min(Math.floor(W / (holoText.length * 0.65)), Math.floor(H * 0.44), 112));
      oCtx.fillStyle = '#fff'; oCtx.textAlign = 'center'; oCtx.textBaseline = 'middle';
      oCtx.font = `900 ${fs}px system-ui, -apple-system, sans-serif`;
      oCtx.fillText(holoText, W / 2, H / 2);
      oCtx.fillRect(W * 0.28, H / 2 + fs * 0.56, W * 0.44, 3);
      const data = oCtx.getImageData(0, 0, W, H).data;
      const step = W < 540 ? 6 : 5;
      const pts = [];
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          if (data[(y * W + x) * 4 + 3] > 140) pts.push({ x, y, a: y > H / 2 + fs * 0.45 || Math.random() < 0.14 });
        }
      }
      const cap = 1800, stride = pts.length > cap ? pts.length / cap : 1;
      const next = [];
      for (let i = 0; i < Math.min(pts.length, cap); i++) {
        const p = pts[Math.floor(i * stride)], old = particles[i];
        next.push({ x: old ? old.x : p.x + (Math.random() - 0.5) * 140, y: old ? old.y : p.y + (Math.random() - 0.5) * 90, tx: p.x, ty: p.y, vx: 0, vy: 0, a: p.a, ph: Math.random() * 6.28 });
      }
      particles = next;
      if (isReduced()) drawHoloStatic();
    }

    function drawHoloStatic() {
      const W = holoStage.clientWidth || 720, H = holoStage.clientHeight || 290;
      const acc = getAccentHex();
      hCtx.clearRect(0, 0, W, H);
      particles.forEach((p) => { hCtx.fillStyle = p.a ? acc : 'rgba(241,245,249,0.82)'; hCtx.fillRect(p.tx, p.ty, 1.8, 1.8); });
    }

    function holoLoop(now) {
      if (!holoInView || isReduced()) { holoRaf = 0; return; }
      const W = holoStage.clientWidth || 720, H = holoStage.clientHeight || 290, t = now * 0.002;
      const acc = getAccentHex();
      hCtx.clearRect(0, 0, W, H);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx += (p.tx - p.x) * 0.08; p.vy += (p.ty - p.y) * 0.08;
        if (holoPtr.on) {
          const dx = p.x - holoPtr.x, dy = p.y - holoPtr.y, d2 = dx * dx + dy * dy;
          if (d2 < 7800 && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / 88) * 5; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
        }
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy + Math.sin(t + p.ph) * 0.08;
        hCtx.globalAlpha = 0.62 + Math.sin(t * 2.2 + p.ph) * 0.28;
        hCtx.fillStyle = p.a ? acc : '#f1f5f9';
        hCtx.fillRect(p.x, p.y, 1.9, 1.9);
      }
      hCtx.globalAlpha = 1;
      holoRaf = requestAnimationFrame(holoLoop);
    }

    buildHolo();
    window.addEventListener('resize', () => { if (holoInView) buildHolo(); });
    observeVisibility(document.getElementById('spHoloCard'), (v) => {
      holoInView = v;
      if (v) { if (isReduced()) drawHoloStatic(); else if (!holoRaf) holoRaf = requestAnimationFrame(holoLoop); }
    });
    holoStage.addEventListener('pointermove', (e) => {
      const r = holoStage.getBoundingClientRect();
      holoPtr = { x: e.clientX - r.left, y: e.clientY - r.top, on: true };
    });
    holoStage.addEventListener('pointerleave', () => { holoPtr.on = false; });
    document.querySelectorAll('#spHoloPresets [data-text]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#spHoloPresets [data-text]').forEach((b) => b.classList.remove('sp-m-btn-accent'));
        btn.classList.add('sp-m-btn-accent');
        holoText = btn.dataset.text;
        buildHolo();
      });
    });

    // TRANSITION 09: Carousel Depth
    const slides = [
      { k: '01 · CLOCK ENGINE', t: 'Office-Style Study Punch', d: 'Clock in, track deep focus blocks, log NCERT subjects, and export clean CSV timesheets.', m: 'LIVE TIMER' },
      { k: '02 · CLOUD SYNC', t: 'Student ID + 4-Digit PIN', d: 'Zero password friction with Firebase realtime backup across desktop and mobile tabs.', m: 'AUTO SYNC' },
      { k: '03 · 10 THEMES', t: 'Atmospheric Scenic Skins', d: 'Switch seamlessly between Night, Obsidian Gold, Arctic, Crimson, Ocean & more with wipe transitions.', m: '10 SCENES' },
      { k: '04 · RECALL', t: 'Biology Reels & Q-Timer', d: 'Sprint through high-yield questions and rapid drills directly inside the same web workspace.', m: 'FAST RECALL' }
    ];
    const carStage = document.getElementById('spCarouselStage');
    let carIdx = 0;
    const carEls = slides.map((s, i) => {
      const el = document.createElement('div');
      el.className = 'sp-carousel-card';
      el.innerHTML = `
        <div><span class="sp-m-kicker">${esc(s.k)}</span><h4 class="sp-m-title" style="font-size:1.35rem">${esc(s.t)}</h4><p class="sp-m-sub">${esc(s.d)}</p></div>
        <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid rgba(255,255,255,0.1);padding-top:0.65rem;font-size:10px;font-weight:800;letter-spacing:0.14em;color:var(--accent-main)"><span>${esc(s.m)}</span><span>0${i + 1} / 0${slides.length}</span></div>
      `;
      el.addEventListener('click', () => { if (i !== carIdx) { carIdx = i; layoutCar(); } });
      carStage.appendChild(el);
      return el;
    });
    const layoutCar = () => {
      const n = slides.length;
      carEls.forEach((el, i) => {
        let diff = i - carIdx;
        if (diff > n / 2) diff -= n; if (diff < -n / 2) diff += n;
        const abs = Math.abs(diff), cur = diff === 0;
        const tx = isReduced() ? diff * 104 : diff * 56;
        const tz = isReduced() ? 0 : -abs * 150;
        const ry = isReduced() ? 0 : Math.max(-32, Math.min(32, -diff * 22));
        const sc = isReduced() ? (cur ? 1 : 0.94) : Math.max(0.72, 1 - abs * 0.14);
        el.style.zIndex = String(20 - abs * 5);
        el.style.opacity = abs <= 2 ? String(cur ? 1 : Math.max(0.28, 1 - abs * 0.35)) : '0';
        el.style.filter = `brightness(${cur ? 1 : 0.6})`;
        el.style.transform = `translate3d(calc(-50% + ${tx}%), -50%, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
        el.classList.toggle('is-current', cur);
      });
    };
    layoutCar();
    document.getElementById('spCarPrev').addEventListener('click', () => { carIdx = (carIdx - 1 + slides.length) % slides.length; layoutCar(); });
    document.getElementById('spCarNext').addEventListener('click', () => { carIdx = (carIdx + 1) % slides.length; layoutCar(); });

    // TRANSITION 04: Drag Lift Priority Stack
    let priorityItems = [
      { id: 'p1', label: 'Biology — Human Physiology', tag: 'HIGH' },
      { id: 'p2', label: 'Organic — Aldol & Cannizzaro', tag: 'CORE' },
      { id: 'p3', label: 'Physics — Electrostatics PYQs', tag: 'HIGH' },
      { id: 'p4', label: 'Error Log & Mock Review', tag: 'DAILY' }
    ];
    const dragList = document.getElementById('spDragList');
    const renderDragList = () => {
      dragList.innerHTML = '';
      priorityItems.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'sp-drag-item';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            <span style="color:var(--text-muted);font-size:14px">⋮⋮</span>
            <span style="font-size:10px;font-weight:800;color:var(--accent-main)">0${idx + 1}</span>
            <span style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(item.label)}</span>
          </div>
          <span style="font-size:9.5px;font-weight:800;letter-spacing:0.12em;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,0.08);color:var(--text-soft)">${esc(item.tag)}</span>
        `;
        let sy = 0, ly = 0, lt = 0, active = false, curIdx = idx;
        row.addEventListener('pointerdown', (e) => {
          active = true; sy = e.clientY; ly = e.clientY; lt = performance.now(); curIdx = idx;
          row.classList.add('is-dragging');
          row.setPointerCapture(e.pointerId);
        });
        row.addEventListener('pointermove', (e) => {
          if (!active) return;
          const now = performance.now(), dt = Math.max(now - lt, 10), vy = (e.clientY - ly) / dt;
          ly = e.clientY; lt = now;
          const dy = e.clientY - sy;
          const tilt = isReduced() ? 0 : Math.max(-4.5, Math.min(4.5, vy * 5));
          row.style.transform = `translate3d(0, ${dy}px, 0) scale(${isReduced() ? 1 : 1.04}) rotate(${tilt}deg)`;
        });
        row.addEventListener('pointerup', (e) => {
          if (!active) return;
          active = false;
          const shift = Math.round((e.clientY - sy) / 64);
          const next = Math.max(0, Math.min(priorityItems.length - 1, curIdx + shift));
          row.classList.remove('is-dragging');
          row.style.transform = '';
          if (next !== curIdx) {
            const copy = [...priorityItems];
            const [moved] = copy.splice(curIdx, 1);
            copy.splice(next, 0, moved);
            priorityItems = copy;
            renderDragList();
            window.spToast({ title: 'Priority reordered', desc: `Moved "${moved.label}" to #${next + 1}`, tone: 'default', duration: 2200 });
          }
        });
        dragList.appendChild(row);
      });
    };
    renderDragList();

    // TRANSITIONS 07 (Swipe Actions), 08 (Checkmark Draw), 10 (Delete Collapse + Undo)
    const initialQueue = [
      { id: 'q1', sub: 'BIOLOGY', title: 'NCERT Diagrams Quick Revision', done: false, pin: true },
      { id: 'q2', sub: 'PHYSICS', title: 'Modern Physics 25 PYQ Sprint', done: false, pin: false },
      { id: 'q3', sub: 'CHEMISTRY', title: 'Aldol Condensation Flashcards', done: false, pin: false },
      { id: 'q4', sub: 'MOCK', title: 'Review Yesterday’s Mistakes', done: true, pin: false }
    ];
    let queueItems = initialQueue.map((x) => ({ ...x }));
    const queueHost = document.getElementById('spRevisionQueue');

    const renderQueue = () => {
      queueHost.innerHTML = '';
      if (queueItems.length === 0) {
        queueHost.innerHTML = `<div style="padding:1.5rem;text-align:center;border:1px dashed rgba(255,255,255,0.2);border-radius:0.9rem;font-size:12px;color:var(--text-muted)">Queue cleared. Click Restore above to bring tasks back.</div>`;
        return;
      }
      queueItems.forEach((item, idx) => {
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
                  <button type="button" class="sp-check-btn ${item.done ? 'is-done' : ''}" aria-label="Toggle complete">
                    <svg width="14" height="14" viewBox="0 0 24 24"><path class="sp-check-path" d="M4.5 12.75L9.75 18L19.5 6.75"/></svg>
                  </button>
                  <div style="min-width:0">
                    <div style="font-size:9px;font-weight:800;letter-spacing:0.15em;color:var(--accent-main)">${esc(item.sub)}${item.pin ? ' • PINNED' : ''}</div>
                    <div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${item.done ? 'opacity:0.5;text-decoration:line-through' : ''}">${esc(item.title)}</div>
                  </div>
                </div>
                <button type="button" data-quickdel="1" title="Delete with collapse" style="background:transparent;border:0;color:var(--text-muted);cursor:pointer;font-size:15px;padding:2px 6px">&times;</button>
              </div>
            </div>
          </div>
        `;
        const fg = wrap.querySelector('.sp-swipe-fg');
        const checkBtn = wrap.querySelector('.sp-check-btn');
        const pinBtn = wrap.querySelector('.sp-swipe-pin');
        const delBtn = wrap.querySelector('.sp-swipe-del');
        const quickDel = wrap.querySelector('[data-quickdel]');

        checkBtn.addEventListener('click', () => {
          item.done = !item.done;
          checkBtn.classList.toggle('is-done', item.done);
          if (item.done) window.spToast({ title: 'Task completed', desc: item.title, tone: 'success', duration: 2400 });
          window.setTimeout(renderQueue, 340);
        });

        pinBtn.addEventListener('click', () => {
          item.pin = !item.pin;
          queueItems.sort((a, b) => Number(b.pin) - Number(a.pin));
          renderQueue();
        });

        const triggerDelete = () => {
          const snapshot = { ...item };
          const at = idx;
          wrap.classList.add('is-collapsing');
          window.setTimeout(() => {
            queueItems = queueItems.filter((x) => x.id !== item.id);
            renderQueue();
          }, isReduced() ? 100 : 450);
          window.spToast({
            title: 'Task removed',
            desc: snapshot.title,
            tone: 'accent',
            actionLabel: 'Undo',
            onAction: () => {
              if (!queueItems.some((x) => x.id === snapshot.id)) {
                queueItems.splice(Math.min(at, queueItems.length), 0, snapshot);
                renderQueue();
              }
            }
          });
        };
        delBtn.addEventListener('click', triggerDelete);
        quickDel.addEventListener('click', triggerDelete);

        // Horizontal swipe gesture with rubber-band resistance
        let sx = null, base = 0, cur = 0;
        fg.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button')) return;
          sx = e.clientX; base = cur; fg.style.transition = 'none';
          fg.setPointerCapture(e.pointerId);
        });
        fg.addEventListener('pointermove', (e) => {
          if (sx === null) return;
          let raw = base + (e.clientX - sx);
          if (raw > 0) raw *= 0.22;
          if (raw < -136) raw = -136 + (raw + 136) * 0.25;
          cur = raw;
          fg.style.transform = `translate3d(${cur}px,0,0)`;
        });
        fg.addEventListener('pointerup', () => {
          if (sx === null) return;
          sx = null; fg.style.transition = 'transform 0.34s cubic-bezier(0.22,1,0.36,1)';
          cur = cur < -54 ? -136 : 0;
          fg.style.transform = `translate3d(${cur}px,0,0)`;
        });

        queueHost.appendChild(wrap);
      });
    };
    renderQueue();
    document.getElementById('spQueueRestore').addEventListener('click', () => {
      queueItems = initialQueue.map((x) => ({ ...x }));
      renderQueue();
      window.spToast({ title: 'Queue restored', desc: 'All 4 revision items are ready.', tone: 'success', duration: 2400 });
    });
  }

  /* ========================================================================
     Boot cleanly on DOMContentLoaded without altering any existing app logic
     ======================================================================== */
  function boot() {
    document.body.appendChild(toastHost);
    hookThemeWipe();
    buildStudio();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
