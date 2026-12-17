/*
 * Small shared kernel for the platform's Game-Anything games.
 * Each game supplies deterministic rules; this file wires them to the
 * Game API (window.__GA__), a draw loop, and the learning platform host
 * (postMessage to the parent page when a run ends, plus height updates).
 *
 * Rules object:
 *   init(seed) -> state
 *   legal(state) -> [{ id, label, idle?, type?, input? }]
 *   step(state, actionId) -> void (mutates state; must be deterministic)
 *   status(state) -> 'playing' | 'won' | 'lost'
 *   progress(state) -> 0..1
 *   tags(state, actionId) -> ['K1:follow'] ...   (evaluated before the step)
 *   phase(state) -> string
 *   score(state) -> number
 */
(function () {
  'use strict';

  function rng(seed) {
    // mulberry32, state kept as a plain number so snapshots stay JSON
    let a = seed >>> 0;
    return {
      get s() { return a; },
      set s(v) { a = v >>> 0; },
      next() {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      },
    };
  }

  /** Deterministic random helpers that read and write state.rng (a uint32). */
  function rand(state) {
    const r = rng(state.rng);
    const v = r.next();
    state.rng = r.s;
    return v;
  }
  function pick(state, list) {
    return list[Math.floor(rand(state) * list.length)];
  }
  function shuffle(state, list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand(state) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const params = new URLSearchParams(location.search);
  const urlSeed = params.has('seed') ? parseInt(params.get('seed'), 10) : null;
  const fast = params.get('fast') === '1';
  const embedded = window.parent !== window;

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function mount(rules, view) {
    let state = null;
    let reported = false;
    let lastSeed = 0;
    const listeners = [];

    function freshSeed() {
      return urlSeed !== null && !Number.isNaN(urlSeed) ? urlSeed : (Date.now() % 100000) + 1;
    }

    function notifyEnd() {
      const st = rules.status(state);
      if (st === 'playing' || reported) return;
      reported = true;
      const score = rules.score(state);
      if (embedded) {
        window.parent.postMessage({ source: 'ga-game', type: 'finish', status: st, score }, '*');
      }
    }

    function changed() {
      listeners.forEach((fn) => fn(state));
      notifyEnd();
    }

    const api = {
      version: 1,
      reset(seed) {
        lastSeed = seed === undefined || seed === null ? freshSeed() : seed | 0;
        state = rules.init(lastSeed);
        reported = false;
        changed();
        return clone(state);
      },
      state() { return clone(state); },
      status() { return rules.status(state); },
      legalActions() { return rules.status(state) === 'playing' ? rules.legal(state) : []; },
      step(action) {
        const id = typeof action === 'string' ? action : action && action.id;
        if (rules.status(state) !== 'playing') return clone(state);
        const ok = rules.legal(state).some((a) => a.id === id);
        if (!ok) throw new Error('Illegal action: ' + id);
        rules.step(state, id);
        changed();
        return clone(state);
      },
      progress() { return Math.max(0, Math.min(1, rules.progress(state))); },
      snapshot() { return clone(state); },
      restore(snap) { state = clone(snap); reported = rules.status(state) !== 'playing'; changed(); },
      actionTags(action) {
        const id = typeof action === 'string' ? action : action && action.id;
        return rules.tags(state, id);
      },
      phase() { return rules.phase(state); },
    };

    window.__GA_READY__ = false;
    window.__GA__ = api;
    api.reset(freshSeed());

    // The view subscribes to state changes and repaints in a rAF loop.
    const ui = {
      fast,
      api,
      onChange(fn) { listeners.push(fn); },
      act(id) { try { api.step(id); } catch (e) { /* stale click after the run ended */ } },
      restart() { api.reset(urlSeed !== null ? urlSeed : undefined); },
      get state() { return state; },
    };
    view(ui);

    let dirty = true;
    listeners.push(() => { dirty = true; });
    function frame(t) {
      if (dirty && ui.draw) { dirty = false; ui.draw(state); }
      if (ui.tick) ui.tick(t, state);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(() => {
      if (ui.draw) ui.draw(state);
      window.__GA_READY__ = true;
      requestAnimationFrame(frame);
    });

    // Tell the host page how tall the game is so the iframe can fit it.
    // Embedded, the page drops its full-viewport minimum height (it would otherwise
    // never shrink) and hides its own intro, which the host page already shows.
    if (embedded) {
      document.documentElement.classList.add('ga-embedded');
      const css = document.createElement('style');
      css.textContent = 'html.ga-embedded body { min-height: 0 !important; } html.ga-embedded .intro { display: none; }';
      document.head.appendChild(css);
    }
    if (embedded && 'ResizeObserver' in window) {
      const ro = new ResizeObserver(() => {
        const h = Math.ceil(document.body.getBoundingClientRect().height);
        window.parent.postMessage({ source: 'ga-game', type: 'height', height: h }, '*');
      });
      ro.observe(document.body);
    }
  }

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid === null || kid === undefined || kid === false) continue;
      n.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
    }
    return n;
  }

  window.GAKit = { mount, rand, pick, shuffle, el, clone };
})();
