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
        const isMobile = vw <= 860;
        const rightPad = isMobile ? 56 : 82;
        const bottomPad = isMobile ? 96 : 56;
        const topPad = isMobile ? 68 : 74;
        return {
          x: Math.min(Math.max(10, x), Math.max(36, vw - rightPad)),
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

      const strikeTarget = (
        agentIdx: number,
        target: HTMLElement,
        onFinished: () => void
      ) => {
        const agent = agents[agentIdx];
        const color = AGENT_COLORS[agentIdx];
        const speed = speedRef.current;
        const isAuto = autoBuildRef.current;
        busy[agentIdx] = true;
        inFlight.add(target);

        const rect = target.getBoundingClientRect();
        const isMobile = window.innerWidth <= 860;
        const entry = clampPos(
          rect.left + (isMobile ? 10 : 12),
          rect.top + Math.min(24, rect.height * 0.28)
        );
        const sweepEnd = clampPos(
          rect.left + Math.max(isMobile ? 48 : 56, rect.width - (isMobile ? 48 : 30)),
          rect.top + Math.min(rect.height * 0.65, isMobile ? 84 : 110)
        );

        // Sweet-spot pacing: just slightly calmer than earlier so every sweep reads cleanly
        const flyDur = Math.max(0.18, (isAuto ? 0.42 : 0.32) / speed);
        const sweepDur = Math.max(0.2, (isAuto ? 0.48 : 0.36) / speed);
        const settleDelay = Math.max(0.08, (isAuto ? 0.16 : 0.1) / speed);

        const tl = gsap.timeline({
          onComplete: () => {
            inFlight.delete(target);
            busy[agentIdx] = false;
            if (!disposed) onFinished();
          },
        });

        // 1. Glide smoothly to top-left entry of target card
        tl.to(agent, {
          x: entry.x,
          y: entry.y,
          rotation: -8,
          opacity: 0.96,
          duration: flyDur,
          ease: 'power2.out',
          force3D: true,
        });

        // 2. Sweep visibly across the entire card
        tl.to(agent, {
          x: sweepEnd.x,
          y: sweepEnd.y,
          rotation: 8,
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
                  scale: 2.6,
                  opacity: 0,
                  duration: Math.max(0.32, 0.7 / speed),
                  ease: 'power2.out',
                  force3D: true,
                }
              );
            }
          },
        });

        // 3. Card materializes ONLY after the agent has moved through it
        tl.call(() => {
          if (!disposed) materializeElement(target, color);
        });

        // 4. Brief calm settle beat before moving to next card
        tl.to(agent, {
          opacity: 0.52,
          rotation: 0,
          duration: settleDelay,
          ease: 'sine.out',
          force3D: true,
        });
      };

      const parkIdleAgents = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isMobile = vw <= 860;
        agents.forEach((agent, idx) => {
          if (busy[idx]) return;
          if (isMobile) {
            // Keep idle agents neatly tucked near the top/bottom edges out of text and above the dock
            const col = idx % 4;
            const x = 14 + col * ((vw - 74) / 3);
            const y = idx < 4 ? 70 : Math.max(140, vh - 104);
            gsap.to(agent, {
              x,
              y,
              opacity: 0.28,
              rotation: 0,
              duration: 0.85,
              ease: 'sine.inOut',
              force3D: true,
            });
            return;
          }
          const x = idx % 2 === 0 ? 22 : Math.max(40, vw - 82);
          const y = 110 + ((idx * 68) % Math.max(180, vh - 180));
          gsap.to(agent, {
            x,
            y,
            opacity: 0.38,
            rotation: 0,
            duration: 0.9,
            ease: 'sine.inOut',
            force3D: true,
          });
        });
      };

      const pumpQueue = () => {
        if (disposed) return;

        const allTargets = Array.from(document.querySelectorAll<HTMLElement>('.build-target'));
        const vh = window.innerHeight;
        const speed = speedRef.current;

        if (autoBuildRef.current) {
          if (busy.some(Boolean)) return;

          const nextTarget = allTargets.find(
            (el) => el.dataset.built !== '1' && !inFlight.has(el)
          );

          if (!nextTarget) {
            setAutoBuild(false);
            parkIdleAgents();
            return;
          }

          const isMobile = window.innerWidth <= 860;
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

        // Scroll-triggered mode: build unbuilt elements visible safely between header and bottom dock
        const isMobile = window.innerWidth <= 860;
        const bottomSafe = isMobile ? vh - 96 : vh - 24;
        const visibleUnbuilt = allTargets.filter((el) => {
          if (el.dataset.built === '1' || inFlight.has(el)) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.top < bottomSafe && r.bottom > 64;
        });

        if (!visibleUnbuilt.length) {
          parkIdleAgents();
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

      agents.forEach((agent, idx) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const pos = clampPos(
          ((vw - 70) / 8) * idx + 18,
          Math.min(vh - 115, 96 + (idx % 3) * 52)
        );
        gsap.set(agent, {
          x: pos.x,
          y: pos.y,
          opacity: 0.45,
          force3D: true,
        });
      });

      updateProgress();
      pumpQueue();

      const lenis = lenisRef.current;
      if (lenis) {
        lenis.on('scroll', schedulePump);
      }
      window.addEventListener('scroll', schedulePump, { passive: true });
      window.addEventListener('resize', schedulePump, { passive: true });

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
        window.removeEventListener('resize', schedulePump);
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
