import { useEffect, useMemo, useRef, useState } from 'react';
import { stack } from './data';

const FEATURED_PRIORITY = [
  'Python',
  'FastAPI',
  'MediaPipe',
  'Redis',
  'LangGraph',
  'Docker',
  'React',
  'TypeScript',
  'GCP',
  'Terraform',
];

const LIME_ITEMS = new Set([
  'Python',
  'FastAPI',
  'MediaPipe',
  'LangGraph',
  'React',
  'TypeScript',
  'GCP',
  'Docker',
]);

type ItemVariant = 'solid' | 'outline' | 'serif';

function buildMergedStack(): string[] {
  const existing = Object.values(stack).flat();
  const seen = new Set<string>();
  const merged: string[] = [];

  const pushUnique = (label: string) => {
    const key = label.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    merged.push(label.trim());
  };

  FEATURED_PRIORITY.forEach(pushUnique);
  existing.forEach(pushUnique);
  return merged;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function StackMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const row0HalfRef = useRef<HTMLDivElement>(null);
  const row1HalfRef = useRef<HTMLDivElement>(null);
  const row0TrackRef = useRef<HTMLDivElement>(null);
  const row1TrackRef = useRef<HTMLDivElement>(null);

  const [reduced, setReduced] = useState(false);

  const { row0, row1 } = useMemo(() => {
    const all = buildMergedStack();
    const mid = Math.ceil(all.length / 2);
    return {
      row0: all.slice(0, mid),
      row1: all.slice(mid),
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const container = wrapRef.current;
    const t0 = row0TrackRef.current;
    const t1 = row1TrackRef.current;
    const h0 = row0HalfRef.current;
    const h1 = row1HalfRef.current;
    if (!container || !t0 || !t1 || !h0 || !h1) return;

    let rafId: number | null = null;
    let inView = false;
    let w0 = h0.offsetWidth || 1200;
    let w1 = h1.offsetWidth || 1200;

    let x0 = 0;
    let x1 = -w1 * 0.5;
    let lastScrollY = window.scrollY;
    let lastScrollT = performance.now();
    let targetVel = 0;
    let smoothVel = 0;
    let lastDir = 1; // +1 scrolling down, -1 scrolling up
    let lastFrameT = performance.now();

    const measure = () => {
      w0 = Math.max(200, h0.offsetWidth);
      w1 = Math.max(200, h1.offsetWidth);
    };

    const wrapOffset = (x: number, width: number) => {
      let val = x % width;
      if (val > 0) val -= width;
      return val;
    };

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dy = y - lastScrollY;
      const dt = Math.max(8, now - lastScrollT);
      lastScrollY = y;
      lastScrollT = now;

      if (Math.abs(dy) > 0.2) {
        lastDir = dy > 0 ? 1 : -1;
        // px/ms -> scaled velocity impulse
        targetVel = clamp((dy / dt) * 14, -22, 22);
      }
    };

    const tick = (now: number) => {
      if (!inView) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrameT) / 1000));
      lastFrameT = now;

      // Smooth spring/lerp decay on velocity
      smoothVel += (targetVel - smoothVel) * 0.12;
      targetVel *= 0.88;
      if (Math.abs(targetVel) < 0.01) targetVel = 0;
      if (Math.abs(smoothVel) < 0.005) smoothVel = 0;

      const idleSpeed = 42; // px/s gentle constant drift
      const scrollBoost = smoothVel * 32; // scales speed & reverses direction when scrolling up
      const dirSign = Math.abs(smoothVel) > 0.08 ? (smoothVel >= 0 ? 1 : -1) : lastDir;

      // Row 0 drifts left on scroll down, right on scroll up; Row 1 always opposite
      const v0 = -dirSign * idleSpeed - scrollBoost;
      const v1 = -v0;

      x0 = wrapOffset(x0 + v0 * dt, w0);
      x1 = wrapOffset(x1 + v1 * dt, w1);

      const skew = clamp(smoothVel * 0.48, -9, 9);

      t0.style.transform = `translate3d(${x0.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      t1.style.transform = `translate3d(${x1.toFixed(2)}px, 0, 0) skewX(${(-skew).toFixed(2)}deg)`;

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastFrameT = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        inView = visible;
        if (visible) {
          measure();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '80px 0px', threshold: 0.01 }
    );
    io.observe(container);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(h0);
    ro?.observe(h1);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      stopLoop();
      io.disconnect();
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [reduced]);

  const variantFor = (idx: number): ItemVariant => {
    const mod = idx % 3;
    if (mod === 1) return 'outline';
    if (mod === 2) return 'serif';
    return 'solid';
  };

  const renderRowItems = (items: string[], rowSeed: number) =>
    items.map((tech, idx) => {
      const variant = variantFor(idx + rowSeed);
      const isLime = LIME_ITEMS.has(tech);
      return (
        <span
          key={`${tech}-${idx}`}
          className={`smq-item smq-${variant} ${isLime ? 'smq-lime' : ''}`}
        >
          <span>{tech}</span>
          <i className="smq-sep" aria-hidden="true">/</i>
        </span>
      );
    });

  return (
    <div ref={wrapRef} className="stack-marquee-shell">
      {/* Visible fallback pills when reduced-motion is enabled; kept in DOM for SEO/SR */}
      <div className={reduced ? 'stack-fallback-visible' : 'sr-only'}>
        {Object.entries(stack).map(([group, items]) => (
          <div key={group} className="group">
            <h4 className="mono">{group}</h4>
            <ul className="pills big interactive">
              {items.map((tech) => (
                <li className="pill" key={tech}>
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {!reduced && (
        <div className="smq-rows" aria-hidden="true">
          <div className="smq-viewport build-target">
            <div ref={row0TrackRef} className="smq-track">
              <div ref={row0HalfRef} className="smq-half">
                {renderRowItems(row0, 0)}
              </div>
              <div className="smq-half">{renderRowItems(row0, 0)}</div>
              <div className="smq-half">{renderRowItems(row0, 0)}</div>
            </div>
          </div>

          <div className="smq-viewport build-target">
            <div ref={row1TrackRef} className="smq-track">
              <div ref={row1HalfRef} className="smq-half">
                {renderRowItems(row1, 1)}
              </div>
              <div className="smq-half">{renderRowItems(row1, 1)}</div>
              <div className="smq-half">{renderRowItems(row1, 1)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
