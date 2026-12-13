import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AGENTS } from './agents';

const GREETINGS = [
  { text: 'नमस्ते, मैं आर्य हूँ', lang: 'hi', name: 'Hindi' },
  { text: "Hello, I'm Arya", lang: 'en', name: 'English' },
  { text: 'नमस्कार, मी आर्य', lang: 'mr', name: 'Marathi' },
  { text: 'स्वागतम्, अहम् आर्यः', lang: 'sa', name: 'Sanskrit' },
  { text: 'Bonjour, je suis Arya', lang: 'fr', name: 'French' },
  { text: 'Hola, soy Arya', lang: 'es', name: 'Spanish' },
  { text: 'こんにちは、アーリャです', lang: 'ja', name: 'Japanese' },
  { text: '안녕하세요, 아리아입니다', lang: 'ko', name: 'Korean' },
  { text: 'Hallo, ich bin Arya', lang: 'de', name: 'German' },
  { text: 'Ciao, sono Arya', lang: 'it', name: 'Italian' },
  { text: 'Olá, eu sou Arya', lang: 'pt', name: 'Portuguese' },
];

/** Landing screen: greeting in every language, then "Start building" or "Skip". */
export default function Boot({ onDone }: { onDone: (build: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const leaving = useRef(false);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // The page is already rendered behind this screen, so the count is the real one
    setTotal(document.querySelectorAll('.build-target').length);

    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = 'hidden';

    const id = window.setInterval(() => {
      gsap.to(word.current, {
        yPercent: -105,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
        onComplete: () => {
          setIndex((i) => (i + 1) % GREETINGS.length);
          gsap.fromTo(
            word.current,
            { yPercent: 105, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.34, ease: 'power3.out' }
          );
        },
      });
    }, 1150);

    return () => {
      window.clearInterval(id);
      tl.current?.kill();
      html.style.overflow = overflow;
    };
  }, []);

  const leave = (build: boolean) => {
    if (leaving.current) return;
    leaving.current = true;
    tl.current?.kill();
    gsap.to(root.current, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.7,
      ease: 'power4.inOut',
      onComplete: () => onDone(build),
    });
  };

  // Agents swarm the screen, gather under the greeting, then build the page for real
  const start = () => {
    setStarted(true);
    const { innerWidth: w, innerHeight: h } = window;
    const counter = { v: 0 };
    const rand = gsap.utils.random;
    tl.current = gsap.timeline({ onComplete: () => leave(true) });

    gsap.utils.toArray<HTMLElement>('.boot-agent', root.current).forEach((a, i) => {
      gsap.set(a, { x: i % 2 ? w + 40 : -60, y: rand(60, h - 80), opacity: 1 });
      tl.current!
        .to(a, { x: rand(40, w - 90), y: rand(60, h - 120), duration: 0.6, ease: 'power3.inOut' }, i * 0.06)
        .to(a, { x: rand(40, w - 90), y: rand(60, h - 120), duration: 0.6, ease: 'power3.inOut' }, 0.66 + i * 0.06)
        .to(a, { x: w / 2 + (i - 2.5) * Math.min(52, w / 8) - 16, y: h / 2 + 70, duration: 0.65, ease: 'power4.inOut' }, 1.5);
    });
    tl.current.to(counter, { v: total, duration: 2.2, ease: 'none', onUpdate: () => setCount(Math.round(counter.v)) }, 0);
  };

  const current = GREETINGS[index];

  return (
    <div className="boot" ref={root} role="dialog" aria-modal="true" aria-label="Welcome" data-lenis-prevent>
      {AGENTS.map((a) => (
        <div key={a.id} className="agent boot-agent" style={{ color: a.color }} aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M3 2l18 8-8 3-3 8z" fill="currentColor" stroke="rgba(14,15,18,.9)" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span className="agent-tag" style={{ background: a.color }}>{a.label}</span>
        </div>
      ))}

      <div className="boot-stage">
        <span className="boot-lang mono">{current.name}</span>
        <p className="boot-title">
          <span ref={word} lang={current.lang} className="boot-word">{current.text}</span>
        </p>
      </div>

      <div className="boot-foot">
        <p className="mono">{count} / {total}</p>
        <div className="boot-actions">
          {!started && (
            <button type="button" className="btn" onClick={start} autoFocus>
              Start building
            </button>
          )}
          <button type="button" className="btn ghost" onClick={() => leave(false)}>
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
