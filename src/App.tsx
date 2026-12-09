import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import Swarm, { AGENT_COLORS, AGENT_ROLES } from './Swarm';
import Sections from './Sections';

gsap.registerPlugin(ScrollTrigger, TextPlugin, useGSAP);

const NAV_SECTIONS = [
  'projects',
  'impact',
  'experience',
  'certifications',
  'stack',
  'extras',
  'resume',
  'contact',
];

const SCROLL_SPEEDS = [1, 1.25, 1.5, 1.75, 2] as const;
type ScrollSpeed = (typeof SCROLL_SPEEDS)[number];

const GREETINGS = [
  { text: 'स्वागतम्', lang: 'sa' },
  { text: 'Hello', lang: 'en' },
  { text: 'नमस्ते', lang: 'hi' },
  { text: 'नमस्कार', lang: 'mr' },
  { text: 'Bonjour', lang: 'fr' },
  { text: 'Hola', lang: 'es' },
  { text: 'こんにちは', lang: 'ja' },
  { text: '안녕하세요', lang: 'ko' },
  { text: 'Hallo', lang: 'de' },
  { text: 'Ciao', lang: 'it' },
  { text: 'Olá', lang: 'pt' },
];

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const greetingRef = useRef<HTMLSpanElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [greetingIndex, setGreetingIndex] = useState(0);
  const [autoBuild, setAutoBuild] = useState(false);
  const [progress, setProgress] = useState({ built: 0, total: 0 });
  const [replayNonce, setReplayNonce] = useState(0);
  const [speedOpen, setSpeedOpen] = useState(false);

  const [scrollSpeed, setScrollSpeed] = useState<ScrollSpeed>(() => {
    try {
      const saved = Number(localStorage.getItem('scrollSpeed'));
      if (SCROLL_SPEEDS.includes(saved as ScrollSpeed)) {
        return saved as ScrollSpeed;
      }
    } catch {}
    return 1;
  });

  const autoBuildRef = useRef(false);
  useEffect(() => {
    autoBuildRef.current = autoBuild;
  }, [autoBuild]);

  const speedRef = useRef<ScrollSpeed>(scrollSpeed);
  useEffect(() => {
    speedRef.current = scrollSpeed;
    try {
      localStorage.setItem('scrollSpeed', String(scrollSpeed));
    } catch {}
  }, [scrollSpeed]);

  const [intro, setIntro] = useState(() => {
    try {
      return (
        !sessionStorage.getItem('seen') &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch {
      return true;
    }
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const attr = document.documentElement.dataset.theme;
    return attr === 'light' ? 'light' : 'dark';
  });

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {}
  };

  // iPhone-style multi-language greeting cycler in top-left wordmark
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timeoutId: number | undefined;
    const intervalId = window.setInterval(() => {
      const el = greetingRef.current;
      if (!el) {
        setGreetingIndex((prev) => (prev + 1) % GREETINGS.length);
        return;
      }
      gsap.to(el, {
        yPercent: -115,
        opacity: 0,
        duration: 0.34,
        ease: 'power2.in',
        force3D: true,
        onComplete: () => {
          setGreetingIndex((prev) => (prev + 1) % GREETINGS.length);
          timeoutId = window.setTimeout(() => {
            if (!greetingRef.current) return;
            gsap.fromTo(
              greetingRef.current,
              { yPercent: 115, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.46,
                ease: 'power3.out',
                force3D: true,
              }
            );
          }, 16);
        },
      });
    }, 2200);

    return () => {
      window.clearInterval(intervalId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  // Ultra-smooth Lenis scroll synced with GSAP ticker + dynamic speed multiplier
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      lerp: 0.065,
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.065,
      touchMultiplier: 1.15,
      virtualScroll: (data) => {
        // Balanced 0.85x baseline at 1x — slightly calmer than raw 1.0x while staying snappy
        const factor = 0.85 * speedRef.current;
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

    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute('href');
      if (!hash || hash === '#') return;
      const el = document.querySelector(hash);
      if (el) {
        e.preventDefault();
        setAutoBuild(false);
        lenis.scrollTo(el as HTMLElement, {
          duration: 1.05 / speedRef.current,
          easing: (t) => 1 - Math.pow(1 - t, 4),
        });
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Custom cursor, magnetic buttons (80px proximity), drifting blobs (GPU force3D)
  useGSAP(
    () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const finePointer = matchMedia('(pointer: fine)').matches;

      if (!reduced && finePointer) {
        const dot = document.querySelector<HTMLElement>('.cursor-dot');
        const ring = document.querySelector<HTMLElement>('.cursor-ring');
        if (dot && ring) {
          const dx = gsap.quickTo(dot, 'x', { duration: 0.07, ease: 'power3.out' });
          const dy = gsap.quickTo(dot, 'y', { duration: 0.07, ease: 'power3.out' });
          const rx = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
          const ry = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });

          const onMove = (e: MouseEvent) => {
            dx(e.clientX);
            dy(e.clientY);
            rx(e.clientX);
            ry(e.clientY);
          };
          const onOver = (e: MouseEvent) => {
            const interactive = (e.target as HTMLElement | null)?.closest('a,button,summary');
            gsap.to(ring, {
              scale: interactive ? 1.8 : 1,
              duration: 0.24,
              ease: 'power2.out',
              force3D: true,
            });
          };
          window.addEventListener('mousemove', onMove, { passive: true });
          document.addEventListener('mouseover', onOver, { passive: true });
        }

        const magnetics = Array.from(document.querySelectorAll<HTMLElement>('.magnetic')).map(
          (el) => ({
            el,
            mx: gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' }),
            my: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' }),
          })
        );

        const onMagnetMove = (e: MouseEvent) => {
          magnetics.forEach(({ el, mx, my }) => {
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
            if (dist < 80) {
              mx((e.clientX - cx) * 0.28);
              my((e.clientY - cy) * 0.28);
            } else {
              mx(0);
              my(0);
            }
          });
        };
        window.addEventListener('mousemove', onMagnetMove, { passive: true });
      }

      if (!reduced) {
        gsap.utils.toArray<HTMLElement>('.blob').forEach((blob, i) => {
          gsap.to(blob, {
            x: 'random(-110, 110)',
            y: 'random(-70, 70)',
            scale: 'random(0.92, 1.12)',
            duration: 10 + i * 2.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            force3D: true,
          });
        });
      }
    },
    { scope: root }
  );

  // Silky RAF-driven Causal Agent Strike-to-Reveal Engine
  useGSAP(
    () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        document.documentElement.classList.remove('swarm-ready');
        document.querySelectorAll<HTMLElement>('.build-target').forEach((el) => {
          el.dataset.built = '1';
        });
        return;
      }

      if (intro) return;

      document.documentElement.classList.add('swarm-ready');

      const agents = gsap.utils.toArray<HTMLElement>('.idle-agent');
      if (!agents.length) return;

      let disposed = false;
      let agentCursor = 0;
      let rafQueued = false;
      const busy = agents.map(() => false);
      const drifting = agents.map(() => false);
      const inFlight = new Set<HTMLElement>();
      const timers: number[] = [];

      const updateProgress = () => {
        const all = Array.from(document.querySelectorAll<HTMLElement>('.build-target'));
        const built = all.filter((el) => el.dataset.built === '1').length;
        setProgress({ built, total: all.length });
      };

      const clampPos = (x: number, y: number) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isMobile = vw <= 768;
        const rightPad = isMobile ? 64 : 88;
        const bottomPad = isMobile ? 98 : 52;
        const topPad = 72;
        return {
          x: Math.min(Math.max(10, x), Math.max(40, vw - rightPad)),
          y: Math.min(Math.max(topPad, y), Math.max(120, vh - bottomPad)),
        };
      };

      const materializeElement = (el: HTMLElement, color: string) => {
        if (el.dataset.built === '1') return;
        const speed = speedRef.current;
        el.dataset.built = '1';
        el.style.setProperty('--strike-color', color);
        el.classList.add('swarm-built');

        gsap.fromTo(
          el,
          { opacity: 0, y: 18, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: Math.max(0.24, 0.52 / speed),
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity,willChange',
          }
        );

        window.dispatchEvent(new CustomEvent('swarm:built', { detail: el }));
        updateProgress();

        const tid = window.setTimeout(() => {
          el.classList.remove('swarm-built');
        }, Math.max(240, 520 / speed));
        timers.push(tid);
      };

      const startIdleDrift = (idx: number) => {
        if (disposed || busy[idx] || drifting[idx]) return;
        drifting[idx] = true;

        const agent = agents[idx];
        const pointer = agent.querySelector('svg');
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isMobile = vw <= 768;

        let rawX: number;
        let rawY: number;
        if (isMobile) {
          const topBand = idx < 4;
          rawX = gsap.utils.random(14, Math.max(48, vw - 70));
          rawY = topBand
            ? gsap.utils.random(72, 96)
            : gsap.utils.random(Math.max(130, vh - 120), Math.max(140, vh - 100));
        } else {
          // Gentle perimeter drift on outer sides / corners, staying off main center reading column
          const leftSide = idx % 2 === 0;
          const sideMargin = Math.max(76, Math.min(180, (vw - 1180) / 2 + 60));
          rawX = leftSide
            ? gsap.utils.random(18, sideMargin)
            : gsap.utils.random(Math.max(vw - sideMargin - 70, vw * 0.78), vw - 88);
          rawY = gsap.utils.random(92, Math.max(180, vh - 96));
        }

        const pos = clampPos(rawX, rawY);
        if (pointer) {
          gsap.to(pointer, { rotation: gsap.utils.random(-12, 12), duration: 1.8, ease: 'sine.inOut' });
        }

        gsap.to(agent, {
          x: pos.x,
          y: pos.y,
          scale: isMobile ? 0.86 : 0.92,
          opacity: isMobile ? 0.26 : 0.42,
          duration: gsap.utils.random(3.4, 5.2),
          ease: 'sine.inOut',
          force3D: true,
          onComplete: () => {
            drifting[idx] = false;
            if (!disposed && !busy[idx]) {
              startIdleDrift(idx);
            }
          },
        });
      };

      const strikeTarget = (
        agentIdx: number,
        target: HTMLElement,
        onFinished: () => void
      ) => {
        const agent = agents[agentIdx];
        const pointer = agent.querySelector('svg');
        const color = AGENT_COLORS[agentIdx];
        const speed = speedRef.current;
        const isAuto = autoBuildRef.current;

        drifting[agentIdx] = false;
        busy[agentIdx] = true;
        inFlight.add(target);
        gsap.killTweensOf(agent);
        if (pointer) gsap.killTweensOf(pointer);

        const vw = window.innerWidth;
        const isMobile = vw <= 768;
        const rect = target.getBoundingClientRect();

        const entryX = rect.left + (isMobile ? 12 : 16);
        const entryY = rect.top + Math.min(26, Math.max(12, rect.height * 0.28));
        const sweepSpan = isMobile
          ? Math.min(Math.max(115, rect.width * 0.68), Math.max(130, vw - 86))
          : Math.min(Math.max(160, rect.width * 0.62), 340);

        const entry = clampPos(entryX, entryY);
        const sweepEnd = clampPos(
          entryX + sweepSpan,
          rect.top + Math.min(Math.max(24, rect.height * 0.62), isMobile ? 84 : 108)
        );

        const flyDur = Math.max(0.18, (isAuto ? 0.42 : 0.32) / speed);
        const sweepDur = Math.max(0.2, (isAuto ? 0.48 : 0.36) / speed);
        const settleDelay = Math.max(0.08, (isAuto ? 0.16 : 0.1) / speed);

        const tl = gsap.timeline({
          onComplete: () => {
            inFlight.delete(target);
            busy[agentIdx] = false;
            if (disposed) return;
            onFinished();
            if (!busy[agentIdx]) {
              startIdleDrift(agentIdx);
            }
          },
        });

        // 1. Glide smoothly to target card's entry corner
        tl.to(agent, {
          x: entry.x,
          y: entry.y,
          scale: isMobile ? 0.94 : 1.02,
          opacity: 0.98,
          duration: flyDur,
          ease: 'power2.out',
          force3D: true,
        });
        if (pointer) {
          tl.to(pointer, { rotation: -8, duration: flyDur, ease: 'power2.out' }, 0);
        }

        // 2. Sweep cleanly across the content (tag stays level, only pointer tilts)
        tl.to(agent, {
          x: sweepEnd.x,
          y: sweepEnd.y,
          duration: sweepDur,
          ease: 'sine.inOut',
          force3D: true,
          onStart: () => {
            const ping = agent.querySelector<HTMLElement>('.agent-ping');
            if (ping) {
              gsap.fromTo(
                ping,
                { scale: 0.4, opacity: 0.95 },
                {
                  scale: 2.5,
                  opacity: 0,
                  duration: Math.max(0.32, 0.7 / speed),
                  ease: 'power2.out',
                  force3D: true,
                }
              );
            }
          },
        });
        if (pointer) {
          tl.to(pointer, { rotation: 10, duration: sweepDur, ease: 'sine.inOut' }, flyDur);
        }

        // 3. Materialize the card right as the sweep completes across it
        tl.call(() => {
          if (!disposed) materializeElement(target, color);
        });

        // 4. Ease gently out before next assignment or idle drift
        tl.to(agent, {
          scale: isMobile ? 0.88 : 0.94,
          opacity: isMobile ? 0.36 : 0.52,
          duration: settleDelay,
          ease: 'sine.out',
          force3D: true,
        });
        if (pointer) {
          tl.to(pointer, { rotation: 0, duration: settleDelay, ease: 'sine.out' }, '<');
        }
      };

      const ensureIdleDrifts = () => {
        agents.forEach((_, idx) => {
          if (!busy[idx] && !drifting[idx]) {
            startIdleDrift(idx);
          }
        });
      };

      const pumpQueue = () => {
        if (disposed) return;

        const allTargets = Array.from(document.querySelectorAll<HTMLElement>('.build-target'));
        const vh = window.innerHeight;
        const vw = window.innerWidth;
        const isMobile = vw <= 768;
        const speed = speedRef.current;

        if (autoBuildRef.current) {
          if (busy.some(Boolean)) return;

          const nextTarget = allTargets.find(
            (el) => el.dataset.built !== '1' && !inFlight.has(el)
          );

          if (!nextTarget) {
            setAutoBuild(false);
            ensureIdleDrifts();
            return;
          }

          const rect = nextTarget.getBoundingClientRect();
          const needsScroll = rect.top < 92 || rect.bottom > (isMobile ? vh - 104 : vh - 64);
          const idx = agentCursor++ % agents.length;

          if (needsScroll && lenisRef.current) {
            const scrollDur = Math.max(0.32, 0.8 / speed);
            lenisRef.current.scrollTo(nextTarget, {
              offset: -145,
              duration: scrollDur,
              easing: (t) => 1 - Math.pow(1 - t, 3),
            });
            const tid = window.setTimeout(() => {
              if (!disposed && autoBuildRef.current) {
                strikeTarget(idx, nextTarget, pumpQueue);
              }
            }, Math.round(scrollDur * 540));
            timers.push(tid);
          } else if (needsScroll) {
            nextTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const tid = window.setTimeout(() => {
              if (!disposed && autoBuildRef.current) {
                strikeTarget(idx, nextTarget, pumpQueue);
              }
            }, Math.round(420 / speed));
            timers.push(tid);
          } else {
            strikeTarget(idx, nextTarget, pumpQueue);
          }
          return;
        }

        // Scroll-triggered mode: build unbuilt elements visible safely between header and dock
        const bottomSafe = isMobile ? vh - 96 : vh - 28;
        const visibleUnbuilt = allTargets.filter((el) => {
          if (el.dataset.built === '1' || inFlight.has(el)) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.top < bottomSafe && r.bottom > 64;
        });

        if (!visibleUnbuilt.length) {
          ensureIdleDrifts();
          return;
        }

        const maxConcurrent = isMobile ? 1 : 2;
        const activeCount = busy.filter(Boolean).length;
        const slots = Math.max(0, maxConcurrent - activeCount);

        for (let s = 0; s < slots && s < visibleUnbuilt.length; s++) {
          const target = visibleUnbuilt[s];
          const freeIdx = busy.findIndex((b, idx) => !b && idx >= agentCursor % agents.length);
          const idx = freeIdx !== -1 ? freeIdx : busy.findIndex((b) => !b);
          if (idx === -1) break;
          agentCursor = idx + 1;
          strikeTarget(idx, target, pumpQueue);
        }
      };

      const schedulePump = () => {
        if (rafQueued || disposed) return;
        rafQueued = true;
        requestAnimationFrame(() => {
          rafQueued = false;
          if (!disposed) pumpQueue();
        });
      };

      const onResize = () => {
        agents.forEach((agent, idx) => {
          if (!busy[idx]) {
            drifting[idx] = false;
            gsap.killTweensOf(agent);
          }
        });
        ensureIdleDrifts();
        schedulePump();
      };

      agents.forEach((agent, idx) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const pos = clampPos(
          ((vw - 80) / 8) * idx + 20,
          Math.min(vh - 115, 96 + (idx % 3) * 52)
        );
        gsap.set(agent, {
          x: pos.x,
          y: pos.y,
          opacity: vw <= 768 ? 0.28 : 0.44,
          scale: vw <= 768 ? 0.86 : 0.92,
          force3D: true,
        });
      });

      updateProgress();
      pumpQueue();
      ensureIdleDrifts();

      const lenis = lenisRef.current;
      if (lenis) {
        lenis.on('scroll', schedulePump);
      }
      window.addEventListener('scroll', schedulePump, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });

      const onScan = () => {
        updateProgress();
        schedulePump();
      };
      window.addEventListener('swarm:scan', onScan);

      return () => {
        disposed = true;
        if (lenis) {
          lenis.off('scroll', schedulePump);
        }
        timers.forEach((t) => window.clearTimeout(t));
        window.removeEventListener('scroll', schedulePump);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('swarm:scan', onScan);
        document.documentElement.classList.remove('swarm-ready');
      };
    },
    { scope: root, dependencies: [intro, replayNonce] }
  );

  // Kick queue immediately when user toggles Auto-Build ON
  useEffect(() => {
    if (autoBuild) {
      window.dispatchEvent(new CustomEvent('swarm:scan'));
    }
  }, [autoBuild]);

  const handleToggleAutoBuild = () => {
    const all = Array.from(document.querySelectorAll<HTMLElement>('.build-target'));
    const allBuilt = all.length > 0 && all.every((el) => el.dataset.built === '1');
    if (allBuilt) {
      handleReplayBuild();
      return;
    }
    setAutoBuild((prev) => !prev);
  };

  const handleReplayBuild = () => {
    setAutoBuild(false);
    document.querySelectorAll<HTMLElement>('.build-target').forEach((el) => {
      delete el.dataset.built;
      el.classList.remove('swarm-built');
      gsap.set(el, { opacity: 0, y: 18, scale: 0.98, force3D: true });
    });
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0 });
    }
    setReplayNonce((n) => n + 1);
    window.setTimeout(() => {
      setAutoBuild(true);
    }, 80);
  };

  const currentGreeting = GREETINGS[greetingIndex];

  return (
    <div ref={root}>
      <div className="blobs" aria-hidden="true">
        <i className="blob b1" />
        <i className="blob b2" />
        <i className="blob b3" />
      </div>

      <div className="cursor-dot" aria-hidden="true" />
      <div className="cursor-ring" aria-hidden="true" />

      {!intro && (
        <div className="idle-swarm" aria-hidden="true">
          {AGENT_COLORS.map((color, i) => (
            <div key={color} className="idle-agent" style={{ color }}>
              <span className="agent-ping" />
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  d="M3 2l18 8-8 3-3 8z"
                  fill="currentColor"
                  stroke="rgba(14,15,18,0.85)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="agent-tag" style={{ backgroundColor: color }}>
                {AGENT_ROLES[i]}
              </span>
            </div>
          ))}
        </div>
      )}

      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="header">
        <a href="#home" className="wordmark" aria-label="Arya Kulkarni Home">
          <span className="wordmark-slot">
            <span
              ref={greetingRef}
              className="wordmark-greeting"
              lang={currentGreeting.lang}
            >
              {currentGreeting.text}
            </span>
          </span>
          <small>Arya Kulkarni</small>
        </a>

        <nav aria-label="Primary">
          {NAV_SECTIONS.map((s) => (
            <a key={s} href={`#${s}`}>
              {s}
            </a>
          ))}
          <button
            type="button"
            className="toggle magnetic"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </nav>
      </header>

      <main id="main">
        <Sections />
      </main>

      {!intro && (
        <div className="build-dock" role="region" aria-label="Scroll speed and swarm build controls">
          <div
            className={`speed-wrap ${speedOpen ? 'open' : ''}`}
            onMouseLeave={() => setSpeedOpen(false)}
          >
            <button
              type="button"
              className="speed-trigger"
              onClick={() => setSpeedOpen((prev) => !prev)}
              aria-expanded={speedOpen}
              aria-label={`Scroll speed ${scrollSpeed}x`}
              title="Hover or click to adjust scroll & build speed"
            >
              {scrollSpeed}x ▾
            </button>
            <div className="speed-menu">
              <div className="speed-group" role="group" aria-label="Scroll speed options">
                {SCROLL_SPEEDS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    className={`speed-btn ${scrollSpeed === spd ? 'active' : ''}`}
                    onClick={() => {
                      setScrollSpeed(spd);
                      setSpeedOpen(false);
                    }}
                    aria-pressed={scrollSpeed === spd}
                  >
                    {spd}x
                  </button>
                ))}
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
            onClick={handleReplayBuild}
            title="Reset and watch agents build every card from the top"
          >
            ↺ Replay
          </button>
        </div>
      )}

      {intro && (
        <Swarm
          onDone={() => {
            try {
              sessionStorage.setItem('seen', '1');
            } catch {}
            setIntro(false);
          }}
        />
      )}
    </div>
  );
}
