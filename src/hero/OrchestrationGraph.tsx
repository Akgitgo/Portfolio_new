import { useEffect, useRef } from 'react';

/**
 * Live multi-agent orchestration graph (canvas).
 * Mirrors Arya's real JARVIS architecture:
 *   Gesture / Voice -> FastAPI Orchestrator -> Redis Pub/Sub -> 6 agents
 *
 * - Idle: tiny packets keep flowing so the hero never looks dead.
 * - Hover: nearest node lights up and shows what it does.
 * - Click / tap / move fast: injects a "task" that routes through the whole pipeline.
 * - Scroll: listens for `graph:focus` events (detail = agent ids) to highlight agents.
 */

type NodeKind = 'input' | 'core' | 'agent';
interface GNode {
  id: string;
  label: string;
  sub: string;
  kind: NodeKind;
  x: number; // 0..1
  y: number; // 0..1
  glow: number; // 0..1 animated
}
interface Packet {
  from: number;
  to: number;
  t: number;
  speed: number;
  hue: string;
  trail: number;
  onArrive?: () => void;
}

const NODES: Omit<GNode, 'glow'>[] = [
  { id: 'gesture', label: 'Gesture', sub: 'MediaPipe · 21-pt hand mesh @ 60 FPS', kind: 'input', x: 0.07, y: 0.3 },
  { id: 'voice', label: 'Voice', sub: 'Speech → intent classification', kind: 'input', x: 0.07, y: 0.7 },
  { id: 'orch', label: 'Orchestrator', sub: 'FastAPI · routes every task', kind: 'core', x: 0.34, y: 0.5 },
  { id: 'redis', label: 'Redis', sub: 'Pub/Sub message bus', kind: 'core', x: 0.56, y: 0.5 },
  { id: 'ceo', label: 'CEO', sub: 'Plans & delegates', kind: 'agent', x: 0.86, y: 0.1 },
  { id: 'eng', label: 'Engineer', sub: 'Writes & edits code', kind: 'agent', x: 0.86, y: 0.26 },
  { id: 'res', label: 'Researcher', sub: 'RAG over docs & the web', kind: 'agent', x: 0.86, y: 0.42 },
  { id: 'exec', label: 'Executor', sub: 'System IPC & automation', kind: 'agent', x: 0.86, y: 0.58 },
  { id: 'qa', label: 'QA', sub: 'Verifies every output', kind: 'agent', x: 0.86, y: 0.74 },
  { id: 'vc', label: 'Voice Cmd', sub: 'Speaks results back', kind: 'agent', x: 0.86, y: 0.9 },
];
const IDX = Object.fromEntries(NODES.map((n, i) => [n.id, i])) as Record<string, number>;
const EDGES: [string, string][] = [
  ['gesture', 'orch'],
  ['voice', 'orch'],
  ['orch', 'redis'],
  ...['ceo', 'eng', 'res', 'exec', 'qa', 'vc'].map((a) => ['redis', a] as [string, string]),
];

const cssVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

export default function OrchestrationGraph({ className = '' }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const box = wrap.current!;
    const ctx = cv.getContext('2d')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes: GNode[] = NODES.map((n) => ({ ...n, glow: 0 }));
    const packets: Packet[] = [];
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, last = performance.now();
    let hover = -1;
    let idleTimer = 0;
    const mouse = { x: -999, y: -999 };

    const pos = (n: GNode) => ({ x: n.x * w, y: n.y * h });
    const palette = () => ({
      line: cssVar('--line-strong', 'rgba(255,255,255,.16)'),
      fg: cssVar('--fg', '#f1f1ee'),
      mut: cssVar('--mut', '#9a9a95'),
      acc: cssVar('--acc', '#b6ff3c'),
      acc2: cssVar('--acc2', '#3cf0d0'),
      acc3: cssVar('--acc3', '#7c8cff'),
      bg: cssVar('--bg-elevated', '#14161b'),
    });
    let P = palette();

    const resize = () => {
      const r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      P = palette();
      if (reduced) draw(0);
    };

    const spawn = (a: string, b: string, hue: string, speed = 0.9, onArrive?: () => void) => {
      packets.push({ from: IDX[a], to: IDX[b], t: 0, speed, hue, trail: 0.12, onArrive });
    };

    /** a full task: input -> orchestrator -> redis -> agents (-> QA) */
    const runTask = (input: 'gesture' | 'voice') => {
      const targets = [['ceo'], ['eng', 'qa'], ['res', 'exec'], ['res', 'vc']][Math.floor(Math.random() * 4)];
      nodes[IDX[input]].glow = 1;
      spawn(input, 'orch', P.acc, 1.4, () => {
        nodes[IDX.orch].glow = 1;
        spawn('orch', 'redis', P.acc2, 1.6, () => {
          nodes[IDX.redis].glow = 1;
          targets.forEach((id, i) =>
            setTimeout(() => {
              spawn('redis', id, P.acc3, 1.3, () => {
                nodes[IDX[id]].glow = 1;
                setTimeout(() => spawn(id, 'redis', P.acc, 1.6), 250);
              });
            }, i * 160)
          );
        });
      });
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      // edges
      ctx.lineWidth = 1;
      EDGES.forEach(([a, b]) => {
        const A = pos(nodes[IDX[a]]), B = pos(nodes[IDX[b]]);
        const hot = Math.max(nodes[IDX[a]].glow, nodes[IDX[b]].glow);
        ctx.strokeStyle = P.line;
        ctx.globalAlpha = 0.5 + hot * 0.5;
        ctx.beginPath();
        const mx = (A.x + B.x) / 2;
        ctx.moveTo(A.x, A.y);
        ctx.bezierCurveTo(mx, A.y, mx, B.y, B.x, B.y);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // packets
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        p.t += dt * p.speed;
        const A = pos(nodes[p.from]), B = pos(nodes[p.to]);
        const mx = (A.x + B.x) / 2;
        const at = (t: number) => {
          const u = 1 - t;
          return {
            x: u * u * u * A.x + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * B.x,
            y: u * u * u * A.y + 3 * u * u * t * A.y + 3 * u * t * t * B.y + t * t * t * B.y,
          };
        };
        for (let k = 0; k < 6; k++) {
          const tt = Math.max(0, Math.min(1, p.t - (k / 6) * p.trail));
          const q = at(tt);
          ctx.globalAlpha = (1 - k / 6) * 0.9;
          ctx.fillStyle = p.hue;
          ctx.beginPath();
          ctx.arc(q.x, q.y, 3.2 - k * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (p.t >= 1) {
          p.onArrive?.();
          packets.splice(i, 1);
        }
      }

      // nodes
      nodes.forEach((n, i) => {
        const { x, y } = pos(n);
        n.glow = Math.max(0, n.glow - dt * 1.4);
        const near = i === hover ? 1 : 0;
        const g = Math.max(n.glow, near);
        const r = (n.kind === 'core' ? 22 : n.kind === 'input' ? 16 : 13) + g * 4;
        const color = n.kind === 'core' ? P.acc : n.kind === 'input' ? P.acc2 : P.acc3;
        if (g > 0.02) {
          const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
          grad.addColorStop(0, color + '66');
          grad.addColorStop(1, color + '00');
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = P.bg;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5 + g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = P.fg;
        ctx.font = `500 ${n.kind === 'agent' ? 11 : 12}px "JetBrains Mono", monospace`;
        ctx.textBaseline = 'middle';
        if (n.kind === 'agent') { ctx.textAlign = 'right'; ctx.fillText(n.label, x - r - 10, y); }
        else if (n.kind === 'input') { ctx.textAlign = 'left'; ctx.fillText(n.label, x + r + 10, y); }
        else { ctx.textAlign = 'center'; ctx.fillText(n.label, x, y + r + 16); }
      });
    };

    const loop = (now: number) => {
      if (!visible) { raf = 0; return; }
      if (now - last < 32) { raf = requestAnimationFrame(loop); return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };

    // ---- interaction
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      let best = -1, bd = 36;
      nodes.forEach((n, i) => {
        const p = pos(n);
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (d < bd) { bd = d; best = i; }
      });
      hover = best;
      const t = tip.current!;
      if (best >= 0) {
        const p = pos(nodes[best]);
        t.textContent = `${nodes[best].label} — ${nodes[best].sub}`;
        t.style.opacity = '1';
        t.style.transform = `translate(${Math.min(p.x + 14, w - 220)}px, ${p.y + 18}px)`;
        cv.style.cursor = 'pointer';
      } else { t.style.opacity = '0'; cv.style.cursor = 'default'; }
    };
    const onLeave = () => { hover = -1; tip.current!.style.opacity = '0'; };
    const onClick = () => runTask(Math.random() > 0.5 ? 'gesture' : 'voice');
    const onFocusEvt = (e: Event) => {
      const ids = ((e as CustomEvent<string[]>).detail || []) as string[];
      ids.forEach((id) => IDX[id] !== undefined && (nodes[IDX[id]].glow = 1));
    };
    const onTheme = () => { P = palette(); };

    const ro = new ResizeObserver(resize); ro.observe(box);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }, { threshold: 0.05 });
    io.observe(box);
    resize();

    if (!reduced) {
      cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerleave', onLeave);
      cv.addEventListener('click', onClick);
      window.addEventListener('graph:focus', onFocusEvt);
      const mo = new MutationObserver(onTheme);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      idleTimer = window.setInterval(() => { if (visible && packets.length < 6) runTask(Math.random() > 0.5 ? 'gesture' : 'voice'); }, 2600);
      setTimeout(() => runTask('gesture'), 600);
      raf = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(raf); clearInterval(idleTimer); ro.disconnect(); io.disconnect(); mo.disconnect();
        cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave);
        cv.removeEventListener('click', onClick); window.removeEventListener('graph:focus', onFocusEvt);
      };
    }
    draw(0); // reduced motion: one static frame
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  return (
    <div ref={wrap} className={`orch ${className}`}>
      <canvas ref={canvas} role="img" aria-label="Animated diagram: gesture and voice inputs flow through an orchestrator and Redis bus to six AI agents." />
      <div ref={tip} className="orch-tip" aria-hidden="true" />
      <p className="orch-hint mono">click the graph to dispatch a task</p>
    </div>
  );
}
