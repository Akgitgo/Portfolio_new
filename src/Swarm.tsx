import { useEffect, useRef, useState } from 'react';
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

const INTRO_GREETINGS = [
  { text: 'नमस्कार, मी आर्य', lang: 'mr', name: 'Marathi' },
  { text: "Hello, I'm Arya", lang: 'en', name: 'English' },
  { text: 'नमस्ते, मैं आर्य हूँ', lang: 'hi', name: 'Hindi' },
  { text: 'Bonjour, je suis Arya', lang: 'fr', name: 'French' },
  { text: 'Hola, soy Arya', lang: 'es', name: 'Spanish' },
  { text: 'こんにちは、アーリャです', lang: 'ja', name: 'Japanese' },
  { text: '안녕하세요, 아리아입니다', lang: 'ko', name: 'Korean' },
  { text: 'Hallo, ich bin Arya', lang: 'de', name: 'German' },
  { text: 'Ciao, sono Arya', lang: 'it', name: 'Italian' },
  { text: 'Olá, eu sou Arya', lang: 'pt', name: 'Portuguese' },
  { text: 'स्वागतम्, अहम् आर्यः', lang: 'sa', name: 'Sanskrit' },
];

interface SwarmProps {
  onDone: () => void;
}

export default function Swarm({ onDone }: SwarmProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const [langIndex, setLangIndex] = useState(0);

  // Cycle greeting across all languages every ~1 second (iPhone Hello style)
  useEffect(() => {
    let swapTimer: number | undefined;
    const intervalId = window.setInterval(() => {
      const el = titleRef.current;
      if (!el) {
        setLangIndex((prev) => (prev + 1) % INTRO_GREETINGS.length);
        return;
      }
      gsap.to(el, {
        yPercent: -105,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
        force3D: true,
        onComplete: () => {
          setLangIndex((prev) => (prev + 1) % INTRO_GREETINGS.length);
          swapTimer = window.setTimeout(() => {
            if (!titleRef.current) return;
            gsap.fromTo(
              titleRef.current,
              { yPercent: 105, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.34,
                ease: 'power3.out',
                force3D: true,
              }
            );
          }, 16);
        },
      });
    }, 1050);

    return () => {
      window.clearInterval(intervalId);
      if (swapTimer) window.clearTimeout(swapTimer);
    };
  }, []);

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
      const margin = Math.min(44, w * 0.08);
      const startEdge = i % 4;
      const startX = startEdge === 0 ? -30 : startEdge === 2 ? w + 30 : gsap.utils.random(margin, w - margin);
      const startY = startEdge === 1 ? -30 : startEdge === 3 ? h + 30 : gsap.utils.random(margin, h - margin);
      gsap.set(a, { x: startX, y: startY, opacity: 1 });

      for (let k = 0; k < 5; k++) {
        tl.current!.to(
          a,
          {
            x: gsap.utils.random(margin, Math.max(margin + 40, w - margin - 24)),
            y: gsap.utils.random(margin + 20, Math.max(margin + 60, h - margin - 100)),
            duration: gsap.utils.random(0.48, 0.85),
            ease: 'power3.inOut',
            force3D: true,
          },
          i * 0.05 + k * 0.7
        );
      }

      const spread = Math.min(24, Math.max(14, (w - 80) / 8));
      tl.current!.to(
        a,
        {
          x: w / 2 + (i - 3.5) * spread - 10,
          y: h / 2 - (w < 640 ? 96 : 112),
          duration: 0.8,
          ease: 'power4.inOut',
          force3D: true,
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
  };

  useGSAP(
    () => {
      gsap.set('.swarm-agent', { opacity: 0 });
    },
    { scope: ref }
  );

  const current = INTRO_GREETINGS[langIndex];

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
          <path
            d="M3 2l18 8-8 3-3 8z"
            fill="currentColor"
            stroke="rgba(14,15,18,0.85)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      ))}

      <div className="swarm-stage">
        <span className="swarm-lang mono">{current.name}</span>
        <h2 className="swarm-title">
          <span ref={titleRef} lang={current.lang} className="swarm-title-word">
            {current.text}
          </span>
        </h2>
      </div>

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
