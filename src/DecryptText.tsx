import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type DecryptTrigger = 'view' | 'hover' | 'both';

export interface DecryptTextProps {
  text: string;
  speed?: number;
  characters?: string;
  trigger?: DecryptTrigger;
  delay?: number;
  className?: string;
}

const DEFAULT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789><_/#[]*+-';

function randomGlyph(pool: string): string {
  return pool[Math.floor(Math.random() * pool.length)] || '#';
}

export default function DecryptText({
  text,
  speed = 750,
  characters = DEFAULT_CHARS,
  trigger = 'both',
  delay = 0,
  className = '',
}: DecryptTextProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const delayTimerRef = useRef<number | null>(null);
  const hasPlayedOnViewRef = useRef(false);

  const [reduced, setReduced] = useState(false);
  const [displayChars, setDisplayChars] = useState<string[]>(() => Array.from(text));
  const [resolvedCount, setResolvedCount] = useState<number>(text.length);
  const [animating, setAnimating] = useState(false);

  const chars = useMemo(() => Array.from(text), [text]);
  const nonSpaceTotal = useMemo(
    () => chars.filter((c) => c !== ' ' && c !== '\n').length,
    [chars]
  );

  // Sync display if text prop changes
  useEffect(() => {
    setDisplayChars(Array.from(text));
    setResolvedCount(text.length);
  }, [text]);

  // Detect prefers-reduced-motion cleanly on client
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const stopAnim = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  }, []);

  const play = useCallback(
    (withDelay = 0) => {
      if (reduced || nonSpaceTotal === 0) {
        setDisplayChars(chars);
        setResolvedCount(chars.length);
        setAnimating(false);
        return;
      }

      stopAnim();
      const duration = Math.max(200, speed);
      const pool = characters.length ? characters : DEFAULT_CHARS;

      const begin = () => {
        setAnimating(true);
        setResolvedCount(0);
        setDisplayChars(
          chars.map((ch) => (ch === ' ' || ch === '\n' ? ch : randomGlyph(pool)))
        );

        const startTime = performance.now();
        let lastScrambleTick = 0;

        const step = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / duration);
          const lockedNonSpace = Math.floor(progress * nonSpaceTotal);

          let nonSpaceSeen = 0;
          let lockedFullIndex = 0;
          for (let i = 0; i < chars.length; i++) {
            const ch = chars[i];
            if (ch !== ' ' && ch !== '\n') {
              if (nonSpaceSeen < lockedNonSpace) {
                nonSpaceSeen++;
                lockedFullIndex = i + 1;
              } else {
                break;
              }
            } else {
              lockedFullIndex = i + 1;
            }
          }

          if (progress >= 1) {
            setDisplayChars(chars);
            setResolvedCount(chars.length);
            setAnimating(false);
            rafRef.current = null;
            return;
          }

          if (now - lastScrambleTick >= 45) {
            lastScrambleTick = now;
            setDisplayChars((prev) =>
              chars.map((ch, idx) => {
                if (ch === ' ' || ch === '\n' || idx < lockedFullIndex) return ch;
                return randomGlyph(pool) || prev[idx] || ch;
              })
            );
            setResolvedCount(lockedFullIndex);
          }

          rafRef.current = requestAnimationFrame(step);
        };

        rafRef.current = requestAnimationFrame(step);
      };

      if (withDelay > 0) {
        delayTimerRef.current = window.setTimeout(begin, withDelay);
      } else {
        begin();
      }
    },
    [characters, chars, nonSpaceTotal, reduced, speed, stopAnim]
  );

  // Trigger 1: Scroll into view (once), coordinated with agent-builder reveal if active
  useEffect(() => {
    if (reduced || (trigger !== 'view' && trigger !== 'both')) return;
    const node = wrapRef.current;
    if (!node) return;

    const buildTarget = node.closest<HTMLElement>('.build-target');
    let mo: MutationObserver | null = null;
    let io: IntersectionObserver | null = null;

    const triggerOnce = () => {
      if (hasPlayedOnViewRef.current) return;
      hasPlayedOnViewRef.current = true;
      play(delay);
    };

    const waitOrPlay = () => {
      const agentsWaiting =
        document.documentElement.classList.contains('agents-ready') &&
        buildTarget &&
        !buildTarget.dataset.built &&
        !buildTarget.hasAttribute('data-building');

      if (!agentsWaiting) {
        triggerOnce();
        return;
      }

      mo = new MutationObserver(() => {
        if (buildTarget.hasAttribute('data-building') || buildTarget.dataset.built === '1') {
          mo?.disconnect();
          mo = null;
          triggerOnce();
        }
      });
      mo.observe(buildTarget, {
        attributes: true,
        attributeFilter: ['data-building', 'data-built'],
      });
    };

    io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io?.disconnect();
          io = null;
          waitOrPlay();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(node);

    return () => {
      io?.disconnect();
      mo?.disconnect();
      stopAnim();
    };
  }, [delay, play, reduced, stopAnim, trigger]);

  // Cleanup on unmount
  useEffect(() => stopAnim, [stopAnim]);

  const handleMouseEnter = () => {
    if (reduced) return;
    if (trigger !== 'hover' && trigger !== 'both') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    play(0);
  };

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      ref={wrapRef}
      className={`decrypt-wrap ${className}`.trim()}
      aria-label={text}
      onMouseEnter={handleMouseEnter}
    >
      <span className="sr-only">{text}</span>
      <span className="decrypt-visual" aria-hidden="true">
        {chars.map((ch, idx) => {
          if (ch === '\n') return <br key={idx} />;
          if (ch === ' ') return ' ';
          const shown = displayChars[idx] ?? ch;
          const isScrambled = animating && idx >= resolvedCount;
          return (
            <span key={idx} className="decrypt-cell">
              <span className="decrypt-ghost">{ch}</span>
              <span className={`decrypt-char ${isScrambled ? 'is-scrambled' : ''}`}>
                {shown}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
