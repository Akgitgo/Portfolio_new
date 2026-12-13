import React, { ReactNode, useCallback, useEffect, useRef } from 'react';

export interface SpotlightCardProps {
  children: ReactNode;
  color?: string;
  className?: string;
  id?: string;
  as?: 'article' | 'div';
}

export default function SpotlightCard({
  children,
  color,
  className = '',
  id,
  as = 'article',
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);
  const coordsRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const canTrack = () => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (!window.matchMedia('(pointer: fine)').matches) return false;
    return true;
  };

  const flush = useCallback(() => {
    rafRef.current = null;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = coordsRef.current.x - r.left;
    const y = coordsRef.current.y - r.top;
    el.style.setProperty('--mx', `${x.toFixed(1)}px`);
    el.style.setProperty('--my', `${y.toFixed(1)}px`);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch' || !canTrack()) return;
    coordsRef.current.x = e.clientX;
    coordsRef.current.y = e.clientY;
    cardRef.current?.setAttribute('data-spot', '1');
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(flush);
    }
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    cardRef.current?.removeAttribute('data-spot');
  };

  const style = color ? ({ '--spot-color': color } as React.CSSProperties) : undefined;
  const Tag = as;

  return (
    <Tag
      ref={cardRef as React.RefObject<HTMLDivElement>}
      id={id}
      className={`spotlight-card ${className}`.trim()}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </Tag>
  );
}
