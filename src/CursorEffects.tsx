import { useEffect, useRef, useState } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  born: number;
  life: number;
  color: string;
}

const TARGET_SELECTOR = 'a, button, [role="button"]';

export default function CursorEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fineMq = window.matchMedia('(pointer: fine)');

    const sync = () => {
      setEnabled(!reducedMq.matches && fineMq.matches);
    };
    sync();

    reducedMq.addEventListener?.('change', sync);
    fineMq.addEventListener?.('change', sync);
    return () => {
      reducedMq.removeEventListener?.('change', sync);
      fineMq.removeEventListener?.('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const reticle = reticleRef.current;
    if (!canvas || !reticle) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    // ---------- 1. Click Sparks (runs rAF ONLY while sparks exist) ----------
    const sparks: Spark[] = [];
    let sparkRaf: number | null = null;
    let lastFrameTime = performance.now();

    const getAccent = () =>
      getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#b6ff3c';

    const drawSparks = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      ctx.clearRect(0, 0, vw, vh);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        const age = now - s.born;
        if (age >= s.life) {
          sparks.splice(i, 1);
          continue;
        }

        const t = age / s.life;
        const alpha = 1 - t;
        const radius = Math.max(0.25, s.r * (1 - t * 0.88));

        const prevX = s.x;
        const prevY = s.y;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.fillStyle = s.color;
        ctx.lineWidth = Math.max(1, radius * 0.85);
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (sparks.length > 0) {
        sparkRaf = requestAnimationFrame(drawSparks);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        sparkRaf = null;
      }
    };

    const spawnSparks = (x: number, y: number) => {
      const count = 8 + Math.floor(Math.random() * 5); // 8-12 sparks
      const color = getAccent();
      const now = performance.now();
      const baseAngle = Math.random() * Math.PI * 2;

      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const speed = 130 + Math.random() * 110;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 2.2 + Math.random() * 1.4,
          born: now,
          life: 480 + Math.random() * 70,
          color,
        });
      }

      if (sparkRaf === null) {
        lastFrameTime = now;
        sparkRaf = requestAnimationFrame(drawSparks);
      }
    };

    // ---------- 2. Target Lock Reticle ----------
    let lockedEl: HTMLElement | null = null;
    let trackRaf: number | null = null;
    let lastRectKey = '';

    const unlock = () => {
      lockedEl = null;
      lastRectKey = '';
      reticle.removeAttribute('data-locked');
      if (trackRaf !== null) {
        cancelAnimationFrame(trackRaf);
        trackRaf = null;
      }
    };

    const syncReticle = () => {
      if (!lockedEl || !document.contains(lockedEl)) {
        unlock();
        return;
      }
      const r = lockedEl.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) {
        unlock();
        return;
      }

      const pad = 5;
      const x = r.left - pad;
      const y = r.top - pad;
      const w = r.width + pad * 2;
      const h = r.height + pad * 2;
      const key = `${x.toFixed(1)},${y.toFixed(1)},${w.toFixed(1)},${h.toFixed(1)}`;

      if (key !== lastRectKey) {
        lastRectKey = key;
        reticle.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        reticle.style.width = `${w}px`;
        reticle.style.height = `${h}px`;
      }
    };

    const trackLoop = () => {
      if (!lockedEl) {
        trackRaf = null;
        return;
      }
      syncReticle();
      trackRaf = requestAnimationFrame(trackLoop);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      spawnSparks(e.clientX, e.clientY);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const hit = (e.target as HTMLElement | null)?.closest<HTMLElement>(TARGET_SELECTOR);
      if (!hit || hit.matches(':disabled') || hit.getAttribute('aria-disabled') === 'true') {
        if (lockedEl) unlock();
        return;
      }
      if (hit === lockedEl) return;

      lockedEl = hit;
      lastRectKey = '';
      syncReticle();
      reticle.setAttribute('data-locked', '1');
      if (trackRaf === null) {
        trackRaf = requestAnimationFrame(trackLoop);
      }
    };

    const onPointerOut = (e: PointerEvent) => {
      if (!lockedEl) return;
      const next = e.relatedTarget as Node | null;
      if (next && lockedEl.contains(next)) return;
      unlock();
    };

    const onScrollOrResize = () => {
      resizeCanvas();
      if (lockedEl) syncReticle();
    };

    const onScrollOnly = () => {
      if (lockedEl) syncReticle();
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('scroll', onScrollOnly, { passive: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOnly, true);
      if (sparkRaf !== null) cancelAnimationFrame(sparkRaf);
      if (trackRaf !== null) cancelAnimationFrame(trackRaf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas ref={canvasRef} className="ce-canvas" aria-hidden="true" />
      <div ref={reticleRef} className="ce-reticle" aria-hidden="true">
        <i className="ce-corner tl" />
        <i className="ce-corner tr" />
        <i className="ce-corner bl" />
        <i className="ce-corner br" />
      </div>
    </>
  );
}
