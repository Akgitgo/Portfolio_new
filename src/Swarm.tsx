import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

export const AGENT_COLORS = [
  '#b6ff3c',
  '#3cf0d0',
  '#ff6b4a',
  '#ffd23c',
  '#7c8cff',
  '#ff5fb1',
  '#4ab8ff',
  '#ff9b3c',
];

export const AGENT_ROLES = [
  'CEO',
  'ENG',
  'VISION',
  'RAG',
  'OCR',
  'EXEC',
  'QA',
  'SYNC',
];

const TOTAL = 120;
const GREETING = 'नमस्कार, मी आर्य';

function splitGraphemes(text: string): string[] {
  const SegmenterCtor = (
    Intl as unknown as {
      Segmenter?: new (
        locale: string,
        opts: { granularity: string }
      ) => { segment: (input: string) => Iterable<{ segment: string }> };
    }
  ).Segmenter;

  if (SegmenterCtor) {
    const seg = new SegmenterCtor('mr', { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

const GREETING_CHARS = splitGraphemes(GREETING);

interface SwarmProps {
  onDone: () => void;
}

export default function Swarm({ onDone }: SwarmProps) {
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  const finish = () => {
    if (!ref.current) {
      onDone();
      return;
    }
    gsap.to(ref.current, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.9,
      ease: 'power4.inOut',
      onComplete: onDone,
    });
  };

  const start = () => {
    setStarted(true);
    const { innerWidth: w, innerHeight: h } = window;
    const agents = gsap.utils.toArray<HTMLElement>('.swarm-agent');
    const counter = { v: 0 };

    tl.current = gsap.timeline({ onComplete: finish });

    agents.forEach((a, i) => {
      const startEdge = i % 4;
      const startX = startEdge === 0 ? -30 : startEdge === 2 ? w + 30 : gsap.utils.random(0, w);
      const startY = startEdge === 1 ? -30 : startEdge === 3 ? h + 30 : gsap.utils.random(0, h);
      gsap.set(a, { x: startX, y: startY, opacity: 1 });

      for (let k = 0; k < 5; k++) {
        tl.current!.to(
          a,
          {
            x: gsap.utils.random(60, Math.max(120, w - 60)),
            y: gsap.utils.random(60, Math.max(120, h - 60)),
            duration: gsap.utils.random(0.48, 0.85),
            ease: 'power3.inOut',
          },
          i * 0.05 + k * 0.7
        );
      }

      tl.current!.to(
        a,
        {
          x: w / 2 + (i - 3.5) * 24,
          y: h / 2 - 72,
          duration: 0.8,
          ease: 'power4.inOut',
        },
        3.8
      );
    });

    tl.current.to(
      counter,
      {
        v: TOTAL,
        duration: 4.4,
        ease: 'none',
        onUpdate: () => setCount(Math.round(counter.v)),
      },
      0
    );

    tl.current.fromTo(
      '.swarm-title span',
      { yPercent: 110 },
      { yPercent: 0, stagger: 0.045, duration: 0.6, ease: 'power4.out' },
      3.1
    );
  };

  useGSAP(
    () => {
      gsap.set('.swarm-agent', { opacity: 0 });
    },
    { scope: ref }
  );

  return (
    <div className="swarm" ref={ref} role="dialog" aria-modal="true" aria-label="Swarm intro">
      {AGENT_COLORS.map((color) => (
        <svg
          key={color}
          className="swarm-agent"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          style={{ color }}
          aria-hidden="true"
        >
          <path d="M3 2l18 8-8 3-3 8z" fill="currentColor" />
        </svg>
      ))}

      <h2 className="swarm-title" aria-label="Namaskar, Me Arya">
        {GREETING_CHARS.map((ch, i) => (
          <span key={`${ch}-${i}`}>{ch === ' ' ? '\u00A0' : ch}</span>
        ))}
      </h2>

      <p className="swarm-count">
        {count} / {TOTAL}
      </p>

      <div className="swarm-actions">
        {!started && (
          <button type="button" className="btn magnetic" onClick={start}>
            Start building
          </button>
        )}
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            tl.current?.kill();
            finish();
          }}
        >
          Skip
        </button>
      </div>
    </div>
  );
}
