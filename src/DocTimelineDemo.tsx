import { useCallback, useEffect, useRef, useState } from 'react';

export interface DocTimelineEvent {
  id: string;
  rawDate: string;
  formattedDate: string;
  docText: string;
  timelineText: string;
  page: number;
  line: number;
}

export const APEXMEDLAW_SAMPLE_EVENTS: DocTimelineEvent[] = [
  {
    id: 'ev-er',
    rawDate: '03/14/2023',
    formattedDate: 'Mar 14, 2023',
    docText: 'ER visit, acute lumbar strain',
    timelineText: 'ER visit, acute lumbar strain',
    page: 2,
    line: 3,
  },
  {
    id: 'ev-mri',
    rawDate: '03/21/2023',
    formattedDate: 'Mar 21, 2023',
    docText: 'MRI L4-L5, disc bulge',
    timelineText: 'MRI L4-L5, disc bulge',
    page: 2,
    line: 5,
  },
  {
    id: 'ev-neuro',
    rawDate: '04/02/2023',
    formattedDate: 'Apr 2, 2023',
    docText: 'Referral to neurology',
    timelineText: 'Referral to neurology',
    page: 4,
    line: 2,
  },
  {
    id: 'ev-epi',
    rawDate: '05/19/2023',
    formattedDate: 'May 19, 2023',
    docText: 'Epidural injection #1',
    timelineText: 'Epidural injection #1',
    page: 5,
    line: 7,
  },
  {
    id: 'ev-pt',
    rawDate: '08/30/2023',
    formattedDate: 'Aug 30, 2023',
    docText: 'PT discharge, partial relief',
    timelineText: 'PT discharge, partial relief',
    page: 7,
    line: 1,
  },
];

interface DocTimelineDemoProps {
  events: DocTimelineEvent[];
  title?: string;
  docTitle?: string;
}

export default function DocTimelineDemo({
  events,
  title = 'Interactive Extraction Demo',
  docTitle = 'SYNTHETIC_CLINICAL_RECORD.PDF (OCR)',
}: DocTimelineDemoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const docBodyRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const hasPlayedRef = useRef(false);

  const [reduced, setReduced] = useState(false);
  const [scanPct, setScanPct] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) {
        setRevealedCount(events.length);
        setScanPct(100);
        setScanning(false);
      }
    };
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, [events.length]);

  const stopAnim = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runSequence = useCallback(() => {
    if (reduced || !events.length) {
      setRevealedCount(events.length);
      setScanPct(100);
      setScanning(false);
      return;
    }

    stopAnim();
    setRevealedCount(0);
    setScanPct(0);
    setScanning(true);

    const totalDur = 1850;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / totalDur);
      setScanPct(p * 100);

      // Reveal each event progressively as the scanline passes its band (0.14 .. 0.88)
      const bandStart = 0.12;
      const bandSpan = 0.76;
      let passed = 0;
      for (let i = 0; i < events.length; i++) {
        const threshold = bandStart + (i / Math.max(1, events.length - 1)) * bandSpan;
        if (p >= threshold) passed = i + 1;
      }
      setRevealedCount(passed);

      if (p < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setRevealedCount(events.length);
        setScanning(false);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [events.length, reduced, stopAnim]);

  useEffect(() => {
    if (reduced) return;
    const node = rootRef.current;
    if (!node) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasPlayedRef.current) {
          hasPlayedRef.current = true;
          runSequence();
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(node);

    return () => {
      io.disconnect();
      stopAnim();
    };
  }, [reduced, runSequence, stopAnim]);

  const railProgress =
    events.length > 0 ? Math.min(1, revealedCount / events.length) : 0;

  return (
    <div ref={rootRef} className="dt-shell" aria-label={title}>
      <div className="dt-topbar">
        <div className="dt-title-group">
          <span className="mono dt-badge">Sample Data · No Real Patient Info</span>
          <span className="dt-heading">{title}</span>
        </div>
        <button
          type="button"
          className="btn ghost sm"
          onClick={runSequence}
          aria-label="Replay document scan to timeline extraction"
        >
          ↺ Replay
        </button>
      </div>

      <div className="dt-grid">
        {/* Left Panel: Fake OCR Medical Record Document */}
        <div className="dt-doc" role="region" aria-label="Source medical record document (sample data)">
          <div className="dt-doc-head mono">
            <span>{docTitle}</span>
            <span>pp. 2–7</span>
          </div>

          <div ref={docBodyRef} className="dt-doc-body">
            {scanning && !reduced && (
              <div
                className="dt-scanline"
                style={{
                  transform: `translate3d(0, ${(scanPct / 100) * Math.max(160, (docBodyRef.current?.clientHeight || 220) - 4)}px, 0)`,
                }}
                aria-hidden="true"
              />
            )}

            <div className="dt-doc-meta">
              CLINICAL CHRONOLOGY EXCERPT — SYNTHETIC SAMPLE RECORD
            </div>

            {events.map((ev, idx) => {
              const scanned = idx < revealedCount;
              const linked = activeId === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  className={`dt-doc-line ${scanned ? 'is-scanned' : ''} ${linked ? 'is-linked' : ''}`}
                  onMouseEnter={() => setActiveId(ev.id)}
                  onMouseLeave={() => setActiveId((prev) => (prev === ev.id ? null : prev))}
                  onFocus={() => setActiveId(ev.id)}
                  onBlur={() => setActiveId((prev) => (prev === ev.id ? null : prev))}
                  aria-label={`Source line page ${ev.page} line ${ev.line}: ${ev.rawDate} ${ev.docText}`}
                >
                  <span className="dt-gutter">
                    p.{ev.page}:{ev.line}
                  </span>
                  <span className="dt-line-content">
                    <span className={`dt-doc-date ${scanned ? 'is-lit' : ''}`}>
                      {ev.rawDate}
                    </span>{' '}
                    <span className="dt-doc-text">{ev.docText}</span>
                    <span className="dt-doc-src"> (source p.{ev.page} ln {ev.line})</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Panel: Extracted Timeline */}
        <div className="dt-timeline-panel" role="region" aria-label="Extracted chronological timeline">
          <div className="dt-doc-head mono">
            <span>Extracted timeline</span>
            <span>
              {revealedCount} / {events.length}
            </span>
          </div>

          <div className="dt-timeline">
            <div className="dt-rail" aria-hidden="true">
              <i
                className="dt-rail-fill"
                style={{ transform: `scaleY(${railProgress})` }}
              />
            </div>

            {events.map((ev, idx) => {
              const visible = idx < revealedCount;
              const linked = activeId === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  tabIndex={visible ? 0 : -1}
                  className={`dt-event ${visible ? 'is-visible' : ''} ${linked ? 'is-linked' : ''}`}
                  onMouseEnter={() => visible && setActiveId(ev.id)}
                  onMouseLeave={() => setActiveId((prev) => (prev === ev.id ? null : prev))}
                  onFocus={() => visible && setActiveId(ev.id)}
                  onBlur={() => setActiveId((prev) => (prev === ev.id ? null : prev))}
                  aria-label={`${ev.formattedDate}: ${ev.timelineText}, source page ${ev.page} line ${ev.line}`}
                >
                  <span className="dt-node" aria-hidden="true" />
                  <span className="dt-event-date mono">{ev.formattedDate}</span>
                  <span className="dt-event-text">{ev.timelineText}</span>
                  <em className="dt-event-cite">
                    source p.{ev.page} · ln {ev.line}
                  </em>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
