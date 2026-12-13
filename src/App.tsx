import { memo, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import Boot from './Boot';
import Sections from './Sections';
import CommandPalette from './CommandPalette';
import CursorEffects from './CursorEffects';
import { AGENTS, AgentController, initAgentBuilder } from './agents';

gsap.registerPlugin(ScrollTrigger, TextPlugin, useGSAP);

const NAV = ['projects', 'impact', 'experience', 'certifications', 'stack', 'extras', 'resume', 'contact'];
const SCROLL_SPEEDS = [1, 1.25, 1.5, 1.75, 2] as const;
type ScrollSpeed = (typeof SCROLL_SPEEDS)[number];

const SECTION_AGENTS: Record<string, string[]> = {
  projects: ['ceo', 'eng'],
  impact: ['res', 'qa'],
  experience: ['exec', 'ceo'],
  certifications: ['qa'],
  stack: ['eng', 'exec'],
  extras: ['vc'],
  resume: ['ceo'],
  contact: ['vc', 'exec'],
};

// Neither takes props: don't re-render them on every build-progress tick
const MemoSections = memo(Sections);
const MemoCursorEffects = memo(CursorEffects);

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const ctrlRef = useRef<AgentController | null>(null);

  const [intro, setIntro] = useState(() => {
    try {
      return !sessionStorage.getItem('seen') && !reducedMotion();
    } catch {
      return true;
    }
  });
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
  );
  const [scrollSpeed, setScrollSpeed] = useState<ScrollSpeed>(() => {
    try {
      const saved = Number(localStorage.getItem('scrollSpeed'));
      if (SCROLL_SPEEDS.includes(saved as ScrollSpeed)) return saved as ScrollSpeed;
    } catch {}
    return 1;
  });
  const [speedOpen, setSpeedOpen] = useState(false);
  const [autoBuild, setAutoBuild] = useState(false);
  const [progress, setProgress] = useState({ built: 0, total: 0 });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteUsed, setPaletteUsed] = useState(() => {
    try { return sessionStorage.getItem('paletteUsed') === '1'; } catch { return false; }
  });
  const [hintVisible, setHintVisible] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const speedRef = useRef<ScrollSpeed>(scrollSpeed);
  useEffect(() => {
    speedRef.current = scrollSpeed;
    try { localStorage.setItem('scrollSpeed', String(scrollSpeed)); } catch {}
    ctrlRef.current?.syncSpeed();
  }, [scrollSpeed]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch {}
      return next;
    });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2200);
  }, []);

  const openPalette = useCallback(() => {
    setPaletteOpen(true);
    setHintVisible(false);
    setPaletteUsed(true);
    try { sessionStorage.setItem('paletteUsed', '1'); } catch {}
  }, []);

  const dismissHint = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setHintVisible(false);
    setPaletteUsed(true);
    try { sessionStorage.setItem('paletteUsed', '1'); } catch {}
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (intro) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => {
          const next = !prev;
          if (next) {
            setHintVisible(false);
            setPaletteUsed(true);
            try { sessionStorage.setItem('paletteUsed', '1'); } catch {}
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [intro]);

  // Show a gentle search hint pill below Ctrl+K every 20s until the user interacts with it
  useEffect(() => {
    if (intro || paletteUsed || paletteOpen) {
      setHintVisible(false);
      return;
    }

    let hideId = 0;
    const pulse = () => {
      setHintVisible(true);
      window.clearTimeout(hideId);
      hideId = window.setTimeout(() => setHintVisible(false), 5500);
    };

    const initialId = window.setTimeout(pulse, 2200);
    const intervalId = window.setInterval(pulse, 20000);

    return () => {
      window.clearTimeout(initialId);
      window.clearTimeout(hideId);
      window.clearInterval(intervalId);
    };
  }, [intro, paletteUsed, paletteOpen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const navigateToSelector = useCallback((selector: string, labReset = false) => {
    if (labReset) {
      window.dispatchEvent(new CustomEvent('lab:show-all'));
    }
    ctrlRef.current?.setAutoBuild(false);

    const runScroll = () => {
      const target =
        document.querySelector<HTMLElement>(selector) ||
        (labReset ? document.querySelector<HTMLElement>('#impact') : null);
      if (!target) return;
      if (lenisRef.current && !reducedMotion()) {
        lenisRef.current.scrollTo(target, { offset: -96, duration: 1.0 / speedRef.current });
      } else {
        target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    };

    if (labReset) {
      requestAnimationFrame(() => requestAnimationFrame(runScroll));
    } else {
      runScroll();
    }
  }, []);

  // Smooth scroll (Lenis) synced with ScrollTrigger + speed multiplier
  useEffect(() => {
    if (reducedMotion()) return;
    const lenis = new Lenis({
      lerp: 0.16,
      smoothWheel: true,
      prevent: (node) => Boolean(node.closest('.modal-backdrop, .cp-backdrop')),
      virtualScroll: (data) => {
        const factor = speedRef.current;
        data.deltaY *= factor;
        data.deltaX *= factor;
        return true;
      },
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      const hash = a?.getAttribute('href');
      if (!a || !hash || hash === '#') return;
      const el = document.querySelector(hash);
      if (el) {
        e.preventDefault();
        ctrlRef.current?.setAutoBuild(false);
        lenis.scrollTo(el as HTMLElement, { duration: 1.05 / speedRef.current });
      }
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Cursor and magnetic buttons
  useEffect(() => {
    if (reducedMotion() || !matchMedia('(pointer: fine)').matches) return;
    const dot = document.querySelector<HTMLElement>('.cursor-dot');
    const ring = document.querySelector<HTMLElement>('.cursor-ring');
    if (!dot || !ring) return;

    const dx = gsap.quickSetter(dot, 'x', 'px'), dy = gsap.quickSetter(dot, 'y', 'px');
    const rx = gsap.quickTo(ring, 'x', { duration: 0.12 }), ry = gsap.quickTo(ring, 'y', { duration: 0.12 });
    const mags = Array.from(document.querySelectorAll<HTMLElement>('.magnetic')).map((el) => ({
      el, pulled: false, mx: gsap.quickTo(el, 'x', { duration: 0.3 }), my: gsap.quickTo(el, 'y', { duration: 0.3 }),
    }));

    let x = 0, y = 0, frame = 0, hot = false;
    // Layout reads happen at most once per frame, however fast the mouse reports
    const pull = () => {
      frame = 0;
      mags.forEach((m) => {
        const r = m.el.getBoundingClientRect();
        const ox = x - (r.left + r.width / 2), oy = y - (r.top + r.height / 2);
        const near = Math.hypot(ox, oy) < 80;
        if (near) { m.mx(ox * 0.28); m.my(oy * 0.28); }
        else if (m.pulled) { m.mx(0); m.my(0); }
        m.pulled = near;
      });
    };
    const onMove = (e: MouseEvent) => {
      x = e.clientX; y = e.clientY;
      dx(x); dy(y); rx(x); ry(y);
      if (!frame) frame = requestAnimationFrame(pull);
    };
    const onOver = (e: MouseEvent) => {
      const next = Boolean((e.target as HTMLElement).closest('a,button,summary,canvas'));
      if (next === hot) return;
      hot = next;
      gsap.to(ring, { scale: next ? 1.8 : 1, duration: 0.2 });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
    };
  }, []);

  // Tell the hero graph which section is active
  useGSAP(() => {
    if (intro) return;
    if (reducedMotion()) return;
    Object.entries(SECTION_AGENTS).forEach(([id, agents]) => {
      ScrollTrigger.create({
        trigger: `#${id}`, start: 'top 55%', end: 'bottom 55%',
        onToggle: (self) => self.isActive && window.dispatchEvent(new CustomEvent('graph:focus', { detail: agents })),
      });
    });
  }, { scope: root, dependencies: [intro] });

  // Hide unbuilt targets from first render so nothing flashes pre-built as Boot closes
  useEffect(() => {
    if (reducedMotion()) return;
    document.documentElement.classList.add('agents-ready');
  }, []);

  // Agents build every .build-target as it scrolls into view or via Auto-Build
  const layer = useRef<HTMLDivElement>(null);
  const buildOnLand = useRef(false); // set by "Start building" on the landing screen
  useEffect(() => {
    if (intro || !layer.current) return;
    const ctrl = initAgentBuilder(layer.current, {
      getSpeed: () => speedRef.current,
      getLenis: () => lenisRef.current,
      onProgress: (built, total) => setProgress({ built, total }),
      onAutoBuildChange: (active) => setAutoBuild(active),
    });
    ctrlRef.current = ctrl;
    if (buildOnLand.current) ctrl.setAutoBuild(true);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [intro]);

  const handleToggleAutoBuild = () => {
    if (progress.total > 0 && progress.built >= progress.total) {
      ctrlRef.current?.replay();
      return;
    }
    ctrlRef.current?.setAutoBuild(!autoBuild);
  };

  const handleReplay = () => {
    ctrlRef.current?.replay();
  };

  const sliderPct = ((scrollSpeed - 1) / (2 - 1)) * 100;

  return (
    <div ref={root}>
      <div className="blobs" aria-hidden="true"><i className="blob b1" /><i className="blob b2" /><i className="blob b3" /></div>
      <div className="cursor-dot" aria-hidden="true" />
      <div className="cursor-ring" aria-hidden="true" />
      {!intro && (
        <div className="agent-layer" ref={layer} aria-hidden="true">
          {AGENTS.map((a) => (
            <div key={a.id} className={`agent agent-${a.id}`} style={{ color: a.color }}>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path d="M3 2l18 8-8 3-3 8z" fill="currentColor" stroke="rgba(14,15,18,.9)" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              <span className="agent-tag" style={{ background: a.color }}>{a.label}</span>
            </div>
          ))}
        </div>
      )}

      <a className="skip" href="#main">Skip to content</a>

      <header className="header">
        <a href="#home" className="wordmark build-target" aria-label="Arya Kulkarni — home">
          <span className="monogram">AK</span>
          <small>Arya Kulkarni</small>
        </a>
        <nav className="build-target" aria-label="Primary">
          {NAV.map((s) => <a key={s} href={`#${s}`}>{s}</a>)}
          <div className="cmd-wrap">
            <button
              type="button"
              className="cmd-trigger"
              onClick={openPalette}
              aria-label="Open command palette"
              title="Open command palette (Ctrl+K)"
            >
              Ctrl K
            </button>
            {hintVisible && (
              <div className="cmd-hint-pill" role="status">
                <button type="button" className="cmd-hint-action" onClick={openPalette}>
                  <i className="cmd-hint-dot" aria-hidden="true" />
                  <span>Click here to search anything about me</span>
                </button>
                <button
                  type="button"
                  className="cmd-hint-close"
                  onClick={dismissHint}
                  aria-label="Dismiss search hint"
                >
                  ×
                </button>
              </div>
            )}
          </div>
          <button type="button" className="toggle magnetic" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </nav>
      </header>

      <main id="main"><MemoSections /></main>

      {!intro && !reducedMotion() && (
        <div className="build-dock" role="region" aria-label="Auto-Build and speed controls">
          <div
            className={`speed-wrap ${speedOpen ? 'open' : ''}`}
            onMouseLeave={() => setSpeedOpen(false)}
          >
            <button
              type="button"
              className="speed-trigger"
              onClick={() => setSpeedOpen((prev) => !prev)}
              aria-expanded={speedOpen}
              aria-label={`Playback speed ${scrollSpeed}x`}
              title="Hover or click to adjust speed"
            >
              <span>{scrollSpeed}x</span>
              <span className="speed-caret" aria-hidden="true">▾</span>
            </button>

            <div className="netflix-speed-popover">
              <div className="netflix-speed-card">
                <div className="netflix-speed-head">
                  <span className="mono">Playback Speed</span>
                  <strong>{scrollSpeed}x</strong>
                </div>

                <div className="netflix-track-wrap">
                  <div className="netflix-track-rail">
                    <div className="netflix-track-fill" style={{ width: `${sliderPct}%` }} />
                    {SCROLL_SPEEDS.map((spd, idx) => {
                      const pct = (idx / (SCROLL_SPEEDS.length - 1)) * 100;
                      const active = scrollSpeed === spd;
                      const passed = scrollSpeed >= spd;
                      return (
                        <span
                          key={spd}
                          className={`netflix-stop-dot ${passed ? 'passed' : ''} ${active ? 'active' : ''}`}
                          style={{ left: `${pct}%` }}
                        />
                      );
                    })}
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2}
                    step={0.25}
                    value={scrollSpeed}
                    aria-label="Scroll and build speed"
                    className="netflix-range"
                    onChange={(e) => setScrollSpeed(Number(e.target.value) as ScrollSpeed)}
                  />
                </div>

                <div className="netflix-labels">
                  {SCROLL_SPEEDS.map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      className={`netflix-label-btn ${scrollSpeed === spd ? 'active' : ''}`}
                      onClick={() => setScrollSpeed(spd)}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <span className="build-dock-count">
            {progress.built} / {progress.total}
          </span>

          <button type="button" className="btn sm" onClick={handleToggleAutoBuild}>
            {autoBuild ? '⏸ Pause' : '▶ Auto-Build'}
          </button>

          <button
            type="button"
            className="btn ghost sm"
            onClick={handleReplay}
            title="Reset and watch agents build the whole page"
          >
            ↺ Replay
          </button>
        </div>
      )}

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigateToSelector}
        onToggleTheme={toggleTheme}
        theme={theme}
        onShowToast={showToast}
      />

      <MemoCursorEffects />

      {toast && (
        <div className="cp-toast mono" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {intro && (
        <Boot
          onDone={(build) => {
            try { sessionStorage.setItem('seen', '1'); } catch {}
            buildOnLand.current = build && !reducedMotion();
            setIntro(false);
          }}
        />
      )}
    </div>
  );
}
