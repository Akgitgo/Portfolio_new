import React, { useEffect, useMemo, useRef, useState } from 'react';
import { labProjects, profile, projects } from './data';

export type PaletteGroup = 'Projects' | 'Lab' | 'Sections' | 'Actions';

export interface PaletteItem {
  id: string;
  group: PaletteGroup;
  title: string;
  subtitle?: string;
  destination: string;
  keywords?: string;
  run: () => void;
}

interface MatchResult {
  item: PaletteItem;
  score: number;
  indices: number[];
}

function fuzzyMatch(query: string, text: string, keywords = ''): { score: number; indices: number[] } | null {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, indices: [] };

  const target = text.toLowerCase();
  const indices: number[] = [];
  let qi = 0;
  let score = 0;
  let prevMatch = -2;

  for (let ti = 0; ti < target.length && qi < q.length; ti++) {
    if (target[ti] === q[qi]) {
      indices.push(ti);
      // Bonus for contiguous matches and word starts
      if (ti === prevMatch + 1) score += 12;
      if (ti === 0 || /[\s\-–/]/.test(target[ti - 1])) score += 8;
      score += Math.max(1, 6 - ti * 0.1);
      prevMatch = ti;
      qi++;
    }
  }

  if (qi === q.length) {
    if (target.startsWith(q)) score += 30;
    return { score, indices };
  }

  // Fallback check against keywords/subtitle without title highlight indices
  const kw = keywords.toLowerCase();
  let kqi = 0;
  for (let ki = 0; ki < kw.length && kqi < q.length; ki++) {
    if (kw[ki] === q[kqi]) kqi++;
  }
  if (kqi === q.length) {
    return { score: 2, indices: [] };
  }

  return null;
}

function HighlightText({ text, indices }: { text: string; indices: number[] }) {
  if (!indices.length) return <>{text}</>;
  const set = new Set(indices);
  return (
    <>
      {Array.from(text).map((ch, idx) =>
        set.has(idx) ? (
          <mark key={idx} className="cp-mark">
            {ch}
          </mark>
        ) : (
          <span key={idx}>{ch}</span>
        )
      )}
    </>
  );
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (selector: string, labReset?: boolean) => void;
  onToggleTheme: () => void;
  theme: 'dark' | 'light';
  onShowToast: (msg: string) => void;
}

const GROUP_ORDER: PaletteGroup[] = ['Projects', 'Lab', 'Sections', 'Actions'];

export default function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onToggleTheme,
  theme,
  onShowToast,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const items = useMemo<PaletteItem[]>(() => {
    const projectItems: PaletteItem[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      title: p.title,
      subtitle: p.category,
      destination: `-> Projects -> ${p.title.split('–')[0].trim()}`,
      keywords: `${p.tagline} ${p.tech.join(' ')}`,
      run: () => onNavigate(`#proj-${p.id}`),
    }));

    const featuredLabIds = new Set(['mccia-finance', 'dealership-gis', 'binance-quant']);
    const orderedLab = [
      ...labProjects.filter((l) => featuredLabIds.has(l.id)),
      ...labProjects.filter((l) => !featuredLabIds.has(l.id)),
    ];
    const labItems: PaletteItem[] = orderedLab.map((l) => ({
      id: `lab-${l.id}`,
      group: 'Lab',
      title: l.title,
      subtitle: l.rawCategory,
      destination: `-> Lab -> ${l.title}`,
      keywords: `${l.category} ${l.tech.join(' ')}`,
      run: () => onNavigate(`#lab-${l.id}`, true),
    }));

    const sectionItems: PaletteItem[] = [
      {
        id: 'sec-experience',
        group: 'Sections',
        title: 'Experience',
        subtitle: 'Career timeline & fellowships',
        destination: '-> Sections -> Experience',
        keywords: 'mccia nlc webfudge raam work career',
        run: () => onNavigate('#experience'),
      },
      {
        id: 'sec-certifications',
        group: 'Sections',
        title: 'Certifications',
        subtitle: 'Anthropic, IBM, NVIDIA, Apna College',
        destination: '-> Sections -> Certifications',
        keywords: 'badges certificates credentials',
        run: () => onNavigate('#certifications'),
      },
      {
        id: 'sec-contact',
        group: 'Sections',
        title: 'Contact',
        subtitle: profile.email,
        destination: '-> Sections -> Contact',
        keywords: 'email message social github linkedin',
        run: () => onNavigate('#contact'),
      },
    ];

    const openResume = () => {
      const a = document.createElement('a');
      a.href = profile.resumePath;
      a.target = '_blank';
      a.rel = 'noreferrer';
      a.download = 'Arya_Kulkarni_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
    };

    const copyEmail = async () => {
      try {
        await navigator.clipboard.writeText(profile.email);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = profile.email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      onShowToast(`Copied ${profile.email}`);
    };

    const actionItems: PaletteItem[] = [
      {
        id: 'act-resume-sde',
        group: 'Actions',
        title: 'Download SDE resume',
        subtitle: 'Arya_Kulkarni_Resume_14.pdf',
        destination: '-> Actions -> Download SDE resume',
        keywords: 'pdf cv software engineer sde download',
        run: openResume,
      },
      {
        id: 'act-resume-ai',
        group: 'Actions',
        title: 'Download AI resume',
        subtitle: 'Arya_Kulkarni_Resume_14.pdf',
        destination: '-> Actions -> Download AI resume',
        keywords: 'pdf cv ai automation ml agents download',
        run: openResume,
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        title: 'Copy email',
        subtitle: profile.email,
        destination: `-> Actions -> Copy ${profile.email}`,
        keywords: 'clipboard mail address contact',
        run: () => {
          void copyEmail();
        },
      },
      {
        id: 'act-toggle-theme',
        group: 'Actions',
        title: 'Toggle theme',
        subtitle: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`,
        destination: `-> Actions -> Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`,
        keywords: 'dark light mode appearance color',
        run: onToggleTheme,
      },
    ];

    return [...projectItems, ...labItems, ...sectionItems, ...actionItems];
  }, [onNavigate, onShowToast, onToggleTheme, theme]);

  const grouped = useMemo(() => {
    const matches: MatchResult[] = [];
    items.forEach((item) => {
      const m = fuzzyMatch(query, item.title, `${item.subtitle || ''} ${item.keywords || ''}`);
      if (m) matches.push({ item, score: m.score, indices: m.indices });
    });

    if (query.trim()) {
      matches.sort((a, b) => b.score - a.score);
    }

    const byGroup = new Map<PaletteGroup, MatchResult[]>();
    GROUP_ORDER.forEach((g) => byGroup.set(g, []));
    matches.forEach((m) => byGroup.get(m.item.group)?.push(m));

    const sections: { group: PaletteGroup; results: MatchResult[] }[] = [];
    GROUP_ORDER.forEach((g) => {
      const results = byGroup.get(g) || [];
      if (results.length) sections.push({ group: g, results });
    });

    const flat = sections.flatMap((s) => s.results);
    return { sections, flat };
  }, [items, query]);

  // Reset query & selection on open; save & restore focus cleanly
  useEffect(() => {
    if (isOpen) {
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
      setQuery('');
      setActiveIndex(0);
      const id = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }

    const prev = restoreFocusRef.current;
    if (prev && typeof prev.focus === 'function') {
      prev.focus();
      restoreFocusRef.current = null;
    }
  }, [isOpen]);

  // Keep activeIndex in bounds as search narrows
  useEffect(() => {
    if (activeIndex >= grouped.flat.length) {
      setActiveIndex(Math.max(0, grouped.flat.length - 1));
    }
  }, [activeIndex, grouped.flat.length]);

  // Scroll highlighted option into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const active = grouped.flat[activeIndex];
    if (!active) return;
    const el = listRef.current.querySelector<HTMLElement>(`#cp-opt-${active.item.id}`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, grouped.flat, isOpen]);

  if (!isOpen) return null;

  const activeResult = grouped.flat[activeIndex] || null;

  const execute = (item: PaletteItem) => {
    onClose();
    requestAnimationFrame(() => item.run());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!grouped.flat.length) return;
      setActiveIndex((prev) => (prev + 1) % grouped.flat.length);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!grouped.flat.length) return;
      setActiveIndex((prev) => (prev - 1 + grouped.flat.length) % grouped.flat.length);
      return;
    }

    if (e.key === 'Enter') {
      if (activeResult) {
        e.preventDefault();
        execute(activeResult.item);
      }
      return;
    }

    // Focus trap inside dialog
    if (e.key === 'Tab' && panelRef.current) {
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'input, button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  let runningIndex = -1;

  return (
    <div
      className="cp-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="cp-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Global command palette"
        onKeyDown={handleKeyDown}
      >
        <div className="cp-search-row">
          <span className="cp-search-prefix mono" aria-hidden="true">
            /
          </span>
          <input
            ref={inputRef}
            type="text"
            className="cp-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search projects, lab, sections, or actions..."
            role="combobox"
            aria-expanded={true}
            aria-controls="cp-listbox"
            aria-autocomplete="list"
            aria-activedescendant={activeResult ? `cp-opt-${activeResult.item.id}` : undefined}
          />
          <button
            type="button"
            className="cp-esc-btn mono"
            onClick={onClose}
            aria-label="Close command palette"
          >
            Esc
          </button>
        </div>

        <div ref={listRef} id="cp-listbox" className="cp-list" data-lenis-prevent role="listbox" aria-label="Command results">
          {!grouped.sections.length ? (
            <div className="cp-empty mono">No matching commands for &ldquo;{query}&rdquo;</div>
          ) : (
            grouped.sections.map((section) => (
              <div key={section.group} className="cp-group">
                <div className="cp-group-label mono">{section.group}</div>
                {section.results.map(({ item, indices }) => {
                  runningIndex += 1;
                  const idx = runningIndex;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      id={`cp-opt-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      tabIndex={-1}
                      className={`cp-option ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => execute(item)}
                    >
                      <span className="cp-option-main">
                        <span className="cp-option-title">
                          <HighlightText text={item.title} indices={indices} />
                        </span>
                        {item.subtitle && <span className="cp-option-sub">{item.subtitle}</span>}
                      </span>
                      <span className="cp-option-enter mono" aria-hidden="true">
                        ↵
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="cp-footer mono">
          <span className="cp-dest">
            {activeResult ? activeResult.item.destination : 'Type to filter · ↑↓ to move · ↵ to run'}
          </span>
          <span className="cp-keys">↑↓ · ↵ · Esc</span>
        </div>
      </div>
    </div>
  );
}
