import { useEffect, useMemo, useRef, useState } from 'react';
import rawHeatmap from './data/githubHeatmap.json';

export interface HeatmapDay {
  date: string;
  count: number;
  level: number;
}

export interface HeatmapWeek {
  days: HeatmapDay[];
}

export interface HeatmapPayload {
  username: string;
  isSample?: boolean;
  updatedAt: string;
  totalContributions: number;
  bestDay: { date: string; count: number };
  weeks: HeatmapWeek[];
}

// Ships with sample data (578 total, best day 14) until replaced by scripts/fetch-github-heatmap.mjs
const SAMPLE_OR_LIVE_DATA = rawHeatmap as HeatmapPayload;

// One shared formatter: toLocaleDateString builds a new one for each of the 182 cells
const SHORT_DATE = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatShortDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return SHORT_DATE.format(d);
}

export default function GitHubHeatmap() {
  const cardRef = useRef<HTMLDivElement>(null);
  const gridWrapRef = useRef<HTMLDivElement>(null);

  const [revealed, setRevealed] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hovered, setHovered] = useState<{
    day: HeatmapDay;
    x: number;
    y: number;
  } | null>(null);

  const data = SAMPLE_OR_LIVE_DATA;
  const weeks = useMemo(() => data.weeks.slice(-26), [data.weeks]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) setRevealed(true);
    };
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Trigger diagonal distance-based ripple when scrolled into view (or built by agent)
  useEffect(() => {
    if (reduced) return;
    const el = cardRef.current;
    if (!el) return;

    let mo: MutationObserver | null = null;
    let io: IntersectionObserver | null = null;

    const triggerRipple = () => {
      const agentsWaiting =
        document.documentElement.classList.contains('agents-ready') &&
        !el.dataset.built &&
        !el.hasAttribute('data-building');

      if (!agentsWaiting) {
        setRevealed(true);
        return;
      }

      mo = new MutationObserver(() => {
        if (el.hasAttribute('data-building') || el.dataset.built === '1') {
          mo?.disconnect();
          mo = null;
          setRevealed(true);
        }
      });
      mo.observe(el, { attributes: true, attributeFilter: ['data-building', 'data-built'] });
    };

    io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io?.disconnect();
          io = null;
          triggerRipple();
        }
      },
      { threshold: 0.14 }
    );
    io.observe(el);

    return () => {
      io?.disconnect();
      mo?.disconnect();
    };
  }, [reduced]);

  const showTooltip = (day: HeatmapDay, target: HTMLButtonElement) => {
    const wrap = gridWrapRef.current;
    if (!wrap) return;
    const wr = wrap.getBoundingClientRect();
    const cr = target.getBoundingClientRect();
    const x = cr.left - wr.left + cr.width / 2;
    const y = cr.top - wr.top;
    setHovered({ day, x, y });
  };

  return (
    <div
      ref={cardRef}
      className={`card gh-card build-target ${revealed ? 'is-revealed' : ''}`}
    >
      <div className="gh-head">
        <div className="gh-title-wrap">
          <span className="mono">GitHub Activity · 26 Weeks</span>
          {data.isSample && (
            <span className="gh-sample-pill mono" title="Synthetic sample until GITHUB_TOKEN is configured">
              Sample Data
            </span>
          )}
        </div>

        <div className="gh-stats mono">
          <span>
            <strong>{data.totalContributions}</strong> contributions
          </span>
          <span className="gh-stat-sep" aria-hidden="true">·</span>
          <span>
            Best day <strong>{data.bestDay.count}</strong> ({formatShortDate(data.bestDay.date)})
          </span>
        </div>
      </div>

      <div ref={gridWrapRef} className="gh-grid-wrap">
        {hovered && (
          <div
            className="gh-tooltip mono"
            role="status"
            style={{
              left: `${Math.min(Math.max(82, hovered.x), (gridWrapRef.current?.clientWidth || 300) - 82)}px`,
              top: `${Math.max(8, hovered.y - 8)}px`,
            }}
          >
            <strong>
              {hovered.day.count} contribution{hovered.day.count === 1 ? '' : 's'}
            </strong>{' '}
            · {formatShortDate(hovered.day.date)}
          </div>
        )}

        <div className="gh-scroll">
          <div className="gh-weekdays mono" aria-hidden="true">
            <span />
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
          </div>

          <div className="gh-grid" role="grid" aria-label="GitHub contribution activity over the last 26 weeks">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="gh-week" role="row">
                {week.days.map((day, dIdx) => {
                  const dist = Math.hypot(wIdx, dIdx);
                  const delayMs = reduced ? 0 : Math.round(dist * 24);
                  const formatted = formatShortDate(day.date);
                  const label = `${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatted}`;

                  return (
                    <button
                      key={day.date}
                      type="button"
                      className={`gh-cell lvl-${day.level}`}
                      style={{ transitionDelay: `${delayMs}ms` }}
                      aria-label={label}
                      onMouseEnter={(e) => showTooltip(day, e.currentTarget)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={(e) => showTooltip(day, e.currentTarget)}
                      onBlur={() => setHovered(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="gh-foot">
        <a
          className="mono gh-user-link"
          href={`https://github.com/${data.username}`}
          target="_blank"
          rel="noreferrer"
        >
          @{data.username} ↗
        </a>

        <div className="gh-legend mono" aria-label="Contribution intensity legend">
          <span>Less</span>
          <i className="gh-legend-sq lvl-0" aria-hidden="true" />
          <i className="gh-legend-sq lvl-1" aria-hidden="true" />
          <i className="gh-legend-sq lvl-2" aria-hidden="true" />
          <i className="gh-legend-sq lvl-3" aria-hidden="true" />
          <i className="gh-legend-sq lvl-4" aria-hidden="true" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
