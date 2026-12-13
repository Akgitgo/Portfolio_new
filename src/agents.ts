import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

/**
 * Scroll-driven & Auto-Build "agent builders".
 * Six named agents (the same ones in the hero graph) fly to every `.build-target`
 * that enters view, drag out a Figma-style selection box while revealing the
 * element inside it, and support a live speed multiplier + Auto-Build replay.
 */

export const AGENTS = [
  { id: 'ceo', label: 'CEO', color: '#b6ff3c' },
  { id: 'eng', label: 'ENG', color: '#3cf0d0' },
  { id: 'res', label: 'RES', color: '#7c8cff' },
  { id: 'exec', label: 'EXEC', color: '#ffd23c' },
  { id: 'qa', label: 'QA', color: '#ff6b4a' },
  { id: 'vc', label: 'VOICE', color: '#ff5fb1' },
] as const;

const BY_SECTION: Record<string, string[]> = {
  home: ['ceo', 'vc'],
  projects: ['eng', 'ceo', 'exec'],
  impact: ['res', 'qa', 'eng'],
  experience: ['res', 'ceo'],
  certifications: ['qa', 'vc'],
  stack: ['eng', 'exec'],
  extras: ['vc', 'ceo'],
  resume: ['exec', 'ceo'],
  contact: ['vc', 'exec', 'ceo'],
};

interface AgentState {
  id: string;
  el: HTMLElement;
  color: string;
  width: number;
  x: number;
  y: number;
  queue: HTMLElement[];
  busy: boolean;
  parkTimer: number;
  tl: gsap.core.Timeline | null;
}

export interface AgentBuilderOptions {
  getSpeed: () => number;
  getLenis: () => Lenis | null;
  onProgress?: (built: number, total: number) => void;
  onAutoBuildChange?: (active: boolean) => void;
}

export interface AgentController {
  setAutoBuild: (active: boolean) => void;
  replay: () => void;
  syncSpeed: () => void;
  destroy: () => void;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
// Cached: reading clientWidth/Height mid-animation forces a layout every time
let viewW = 0;
let viewH = 0;
const readViewport = () => {
  viewW = document.documentElement.clientWidth || window.innerWidth;
  viewH = document.documentElement.clientHeight || window.innerHeight;
};
const vw = () => viewW;
const vh = () => viewH;

function measureWidth(el: HTMLElement): number {
  const tag = el.querySelector<HTMLElement>('.agent-tag');
  if (!tag) return 32;
  const w = tag.offsetLeft + tag.offsetWidth;
  return Math.max(56, w > 0 ? w + 6 : 68);
}

export function initAgentBuilder(
  layer: HTMLElement,
  options: AgentBuilderOptions
): AgentController {
  const noop: AgentController = {
    setAutoBuild: () => {},
    replay: () => {},
    syncSpeed: () => {},
    destroy: () => {},
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll<HTMLElement>('.build-target').forEach((el) => {
      el.dataset.built = '1';
    });
    return noop;
  }

  const html = document.documentElement;
  html.classList.add('agents-ready');
  readViewport();

  const agents: AgentState[] = AGENTS.map((a) => {
    const el = layer.querySelector<HTMLElement>(`.agent-${a.id}`)!;
    return {
      id: a.id,
      el,
      color: a.color,
      width: measureWidth(el),
      x: 0,
      y: 0,
      queue: [],
      busy: false,
      parkTimer: 0,
      tl: null,
    };
  });

  function parkPos(i: number, a?: AgentState) {
    const w = vw();
    const h = vh();
    const aw = a ? a.width : 68;
    const isLeft = i < 3;
    const row = isLeft ? i : i - 3;
    const padSide = w <= 768 ? 10 : 18;
    const step = w <= 768 ? 44 : 58;
    const startY = Math.max(92, Math.round(h * 0.28));
    return {
      x: isLeft ? padSide : Math.max(8, w - aw - padSide),
      y: clamp(startY + row * step, 76, Math.max(120, h - 110)),
    };
  }

  agents.forEach((s, i) => {
    const p = parkPos(i, s);
    s.x = p.x;
    s.y = p.y;
    gsap.set(s.el, { x: p.x, y: p.y, opacity: 0 });
  });
  const byId = Object.fromEntries(agents.map((a) => [a.id, a])) as Record<string, AgentState>;

  const place = (a: AgentState, x: number, y: number) => {
    const maxX = Math.max(8, vw() - a.width - 10);
    const maxY = Math.max(72, vh() - 42);
    a.x = clamp(x, 8, maxX);
    a.y = clamp(y, 64, maxY);
    gsap.set(a.el, { x: a.x, y: a.y });
  };

  let autoActive = false;
  let autoTimer = 0;
  let disposed = false;
  let seen = new WeakSet<Element>();

  const emitProgress = () => {
    const all = document.querySelectorAll<HTMLElement>('.build-target');
    const built = document.querySelectorAll<HTMLElement>('.build-target[data-built="1"]').length;
    options.onProgress?.(built, all.length);
  };

  const finish = (el: HTMLElement, color: string) => {
    el.style.clipPath = '';
    el.removeAttribute('data-building');
    el.dataset.built = '1';
    el.style.outline = `1.5px solid ${color}`;
    el.style.outlineOffset = '8px';
    emitProgress();
    gsap.to(el, {
      outlineColor: 'rgba(0,0,0,0)',
      duration: 0.75,
      ease: 'power2.out',
      onComplete: () => {
        el.style.outline = '';
        el.style.outlineOffset = '';
      },
    });
  };

  const run = (a: AgentState, el: HTMLElement, backlog: number, done: () => void) => {
    const r0 = el.getBoundingClientRect();
    // Already scrolled past: nobody would see the animation, so just complete it
    if (!autoActive && r0.bottom < 0) {
      finish(el, a.color);
      done();
      return;
    }
    // Scrolled back above it before its turn: re-observe instead of pre-building invisibly
    if (!autoActive && r0.top > vh() + 140) {
      seen.delete(el);
      io.observe(el);
      done();
      return;
    }

    window.clearTimeout(a.parkTimer);
    el.style.setProperty('--c', a.color);
    el.setAttribute('data-building', '1');
    window.dispatchEvent(new CustomEvent('graph:focus', { detail: [a.id] }));

    const s = { t: 0, p: 0 };
    const sx = a.x;
    const sy = a.y;
    const area = Math.min(1, (r0.width * r0.height) / (1100 * 520));
    const flyDur = 0.4;
    const drawDur = 0.48 + area * 0.4;
    const pad = 8;

    const clip = (p: number, w: number, h: number) => {
      const right = (1 - p) * (w + pad * 2) - pad;
      const bottom = (1 - p) * (h + pad * 2) - pad;
      el.style.clipPath = `inset(${-pad}px ${right}px ${bottom}px ${-pad}px)`;
    };
    clip(0, r0.width, r0.height);

    // Measure once per build; afterwards only the scroll offset changes
    const pinned = Boolean(el.closest('.header'));
    const left = r0.left;
    const docTop = r0.top + (pinned ? 0 : window.scrollY);
    const top = () => docTop - (pinned ? 0 : window.scrollY);

    const speed = options.getSpeed();
    // Manual scrolling: hurry, so content never lags behind the reader
    const backlogBoost = autoActive ? 0 : Math.min(1, backlog * 0.3);

    gsap.to(a.el, { opacity: 1, duration: 0.18 });
    a.tl = gsap.timeline({
      timeScale: speed * (1 + backlogBoost),
      onComplete: () => {
        a.tl = null;
        finish(el, a.color);
        done();
      },
    });
    a.tl
      .to(s, {
        t: 1,
        duration: flyDur,
        ease: 'power3.inOut',
        onUpdate: () => {
          place(a, gsap.utils.interpolate(sx, left, s.t), gsap.utils.interpolate(sy, top(), s.t));
        },
      })
      .to(s, {
        p: 1,
        duration: drawDur,
        ease: 'power2.inOut',
        onUpdate: () => {
          clip(s.p, r0.width, r0.height);
          place(a, left + s.p * r0.width, top() + s.p * r0.height);
        },
      });
  };

  const unbuilt = () =>
    Array.from(document.querySelectorAll<HTMLElement>('.build-target:not([data-built])'));

  const claim = (el: HTMLElement) => {
    seen.add(el);
    io.unobserve(el);
    assign(el);
  };

  const scheduleNextAuto = () => {
    window.clearTimeout(autoTimer);
    if (!autoActive || disposed) return;

    // Wait until the current batch is finished before stepping to the next one
    if (agents.some((ag) => ag.busy || ag.queue.length > 0)) return;

    const next = unbuilt()[0];

    if (!next) {
      autoActive = false;
      options.onAutoBuildChange?.(false);
      return;
    }

    const r = next.getBoundingClientRect();
    const speed = options.getSpeed();
    const lenis = options.getLenis();
    const needsScroll = !next.closest('.header') && (r.top < 92 || r.bottom > vh() - 96);
    let wait = 220 / speed;

    if (needsScroll) {
      const scrollDur = Math.max(0.45, 1.1 / speed);
      if (lenis) {
        lenis.scrollTo(next, {
          offset: -120,
          duration: scrollDur,
          easing: (t) => 1 - Math.pow(1 - t, 3),
        });
      } else {
        next.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      wait = scrollDur * 750;
    }

    autoTimer = window.setTimeout(() => {
      if (disposed || !autoActive) return;
      // Up to three agents work side by side on what is on screen
      const rest = unbuilt()
        .slice(1)
        .filter((el) => {
          const b = el.getBoundingClientRect();
          return b.bottom > 0 && b.top < vh() - 80;
        });
      const batch = [next, ...rest].slice(0, 3);
      // Mark first: assign() can finish synchronously and re-enter this scheduler
      batch.forEach((el) => el.setAttribute('data-building', '1'));
      batch.forEach(claim);
    }, Math.round(wait));
  };

  const pump = (a: AgentState) => {
    if (a.busy) return;
    const el = a.queue.shift();
    if (!el) {
      if (autoActive) {
        scheduleNextAuto();
      }
      a.parkTimer = window.setTimeout(() => {
        if (autoActive) return;
        const i = AGENTS.findIndex((x) => x.id === a.id);
        a.width = measureWidth(a.el);
        const p = parkPos(i, a);
        gsap.to(a.el, { opacity: 0.55, duration: 0.6 });
        gsap.to(a, {
          x: p.x,
          y: p.y,
          duration: 1.1,
          ease: 'power3.inOut',
          onUpdate: () => place(a, a.x, a.y),
        });
      }, 900);
      return;
    }
    a.busy = true;
    run(a, el, a.queue.length, () => {
      a.busy = false;
      pump(a);
    });
  };

  const counters: Record<string, number> = {};
  const assign = (el: HTMLElement) => {
    const sec = el.closest('section, footer');
    const key = sec?.id || (sec?.tagName === 'FOOTER' ? 'contact' : 'home');
    const pool = (BY_SECTION[key] || BY_SECTION.home).map((id) => byId[id]);
    const load = (x: AgentState) => x.queue.length + (x.busy ? 1 : 0);
    let a: AgentState;
    if (autoActive) a = agents.slice().sort((x, y) => load(x) - load(y))[0];
    else if (el.matches('h2, h1')) a = byId.ceo;
    else {
      counters[key] = (counters[key] || 0) + 1;
      a =
        pool.slice().sort((x, y) => x.queue.length - y.queue.length)[counters[key] % pool.length] ||
        pool[0];
    }
    a.queue.push(el);
    pump(a);
  };

  const io = new IntersectionObserver(
    (entries) => {
      if (autoActive) return;
      entries
        .filter((e) => e.isIntersecting && !seen.has(e.target))
        .sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top)
        .forEach((e) => {
          seen.add(e.target);
          io.unobserve(e.target);
          assign(e.target as HTMLElement);
        });
    },
    { rootMargin: '0px 0px -4% 0px', threshold: 0 }
  );

  const watch = (el: Element) => {
    if (!seen.has(el)) io.observe(el);
  };
  document.querySelectorAll('.build-target').forEach(watch);
  emitProgress();

  const mo = new MutationObserver((muts) => {
    let added = false;
    muts.forEach((m) =>
      m.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return;
        if (n.classList.contains('build-target')) {
          watch(n);
          added = true;
        }
        n.querySelectorAll?.('.build-target').forEach((child) => {
          watch(child);
          added = true;
        });
      })
    );
    if (added) emitProgress();
  });
  mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true });

  const onResize = () => {
    readViewport();
    agents.forEach((a, i) => {
      a.width = measureWidth(a.el);
      if (!a.busy) {
        const p = parkPos(i, a);
        place(a, p.x, p.y);
      }
    });
  };
  window.addEventListener('resize', onResize, { passive: true });

  // IntersectionObserver never reports elements that were jumped over in one go
  const sweep = () => {
    if (autoActive || disposed) return;
    unbuilt()
      .filter((el) => !el.hasAttribute('data-building'))
      .forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0) {
          io.unobserve(el);
          seen.add(el);
          finish(el, 'transparent');
        } else if (r.top < vh() * 0.96 && !seen.has(el)) {
          claim(el);
        }
      });
  };
  ScrollTrigger.addEventListener('scrollEnd', sweep);
  const safety = window.setTimeout(sweep, 2500);

  const setAutoBuild = (active: boolean) => {
    autoActive = active;
    window.clearTimeout(autoTimer);
    options.onAutoBuildChange?.(active);
    if (active) {
      scheduleNextAuto();
    } else {
      // Re-observe any still-unbuilt targets for manual scrolling
      document.querySelectorAll<HTMLElement>('.build-target:not([data-built])').forEach(watch);
    }
  };

  const replay = () => {
    window.clearTimeout(autoTimer);
    autoActive = false;
    agents.forEach((a, i) => {
      window.clearTimeout(a.parkTimer);
      a.tl?.kill();
      a.tl = null;
      a.queue = [];
      a.busy = false;
      const p = parkPos(i, a);
      place(a, p.x, p.y);
      gsap.set(a.el, { opacity: 0.45 });
    });

    seen = new WeakSet<Element>();
    io.disconnect();

    document.querySelectorAll<HTMLElement>('.build-target').forEach((el) => {
      delete el.dataset.built;
      el.removeAttribute('data-building');
      el.style.clipPath = '';
      el.style.outline = '';
      el.style.outlineOffset = '';
    });

    const lenis = options.getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }

    emitProgress();
    window.setTimeout(() => {
      if (disposed) return;
      autoActive = true;
      options.onAutoBuildChange?.(true);
      scheduleNextAuto();
    }, 90);
  };

  const syncSpeed = () => {
    const speed = options.getSpeed();
    agents.forEach((a) => {
      if (a.tl) a.tl.timeScale(speed);
    });
  };

  return {
    setAutoBuild,
    replay,
    syncSpeed,
    destroy: () => {
      disposed = true;
      window.clearTimeout(autoTimer);
      window.clearTimeout(safety);
      ScrollTrigger.removeEventListener('scrollEnd', sweep);
      window.removeEventListener('resize', onResize);
      io.disconnect();
      mo.disconnect();
      agents.forEach((a) => {
        window.clearTimeout(a.parkTimer);
        a.tl?.kill();
      });
      html.classList.remove('agents-ready');
      document.querySelectorAll<HTMLElement>('.build-target').forEach((el) => {
        el.style.clipPath = '';
        el.removeAttribute('data-building');
      });
    },
  };
}
