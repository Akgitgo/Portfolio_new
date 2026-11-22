import React, { useState, useEffect, useRef } from 'react';
import { Search, Command, ArrowRight, BookOpen, ExternalLink, FileDown, Layers, Terminal, Briefcase, User, Mail, ArrowUpRight } from 'lucide-react';
import { FLAGSHIP_PROJECTS, LAB_PROJECTS, PERSONAL_INFO, FlagshipProject } from '../data/portfolioData';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject?: (project: FlagshipProject) => void;
}

interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Navigation' | 'Flagships' | 'Lab Systems' | 'External Links';
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectProject,
}) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open
          const trigger = document.querySelector('[data-command-palette-trigger]');
          if (trigger instanceof HTMLElement) {
            trigger.click();
          }
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isOpen]);

  const scrollTo = (id: string) => {
    onClose();
    const element = document.querySelector(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openLink = (url: string) => {
    onClose();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Compile Palette Items
  const items: PaletteItem[] = [
    // Navigation
    {
      id: 'nav-flagships',
      title: 'Flagship Systems',
      subtitle: 'Jump to 4 core production systems',
      category: 'Navigation',
      icon: <Layers className="w-4 h-4 text-emerald-400" />,
      action: () => scrollTo('#flagships'),
    },
    {
      id: 'nav-sandbox',
      title: 'Agent Sandbox',
      subtitle: 'Live multi-agent terminal telemetry',
      category: 'Navigation',
      icon: <Terminal className="w-4 h-4 text-cyan-400" />,
      action: () => scrollTo('#sandbox'),
    },
    {
      id: 'nav-lab',
      title: 'Systems Lab',
      subtitle: '12 experimental & enterprise projects',
      category: 'Navigation',
      icon: <Search className="w-4 h-4 text-purple-400" />,
      action: () => scrollTo('#lab'),
    },
    {
      id: 'nav-journey',
      title: 'Engineering Journey',
      subtitle: 'MCCIA, NLC, WEBFUDGE, VIIT Pune',
      category: 'Navigation',
      icon: <Briefcase className="w-4 h-4 text-amber-400" />,
      action: () => scrollTo('#journey'),
    },
    {
      id: 'nav-about',
      title: 'Capabilities & Principles',
      subtitle: 'Tech stack matrix & core engineering beliefs',
      category: 'Navigation',
      icon: <User className="w-4 h-4 text-sky-400" />,
      action: () => scrollTo('#about'),
    },
    {
      id: 'nav-contact',
      title: 'Direct Connection Hub',
      subtitle: 'Contact Arya Kulkarni directly',
      category: 'Navigation',
      icon: <Mail className="w-4 h-4 text-rose-400" />,
      action: () => scrollTo('#contact'),
    },

    // Flagships
    ...FLAGSHIP_PROJECTS.map((proj) => ({
      id: `flagship-${proj.id}`,
      title: proj.title,
      subtitle: proj.tagline,
      category: 'Flagships' as const,
      icon: <BookOpen className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onClose();
        if (onSelectProject) {
          onSelectProject(proj);
        } else {
          scrollTo('#flagships');
        }
      },
    })),

    // Lab Systems
    ...LAB_PROJECTS.map((lab) => ({
      id: `lab-${lab.id}`,
      title: lab.title,
      subtitle: lab.technologies.slice(0, 3).join(', '),
      category: 'Lab Systems' as const,
      icon: <Terminal className="w-4 h-4 text-cyan-400" />,
      action: () => {
        scrollTo('#lab');
      },
    })),

    // External Links
    {
      id: 'ext-resume',
      title: 'Download Resume (PDF)',
      subtitle: 'Arya_Kulkarni_Resume_14.pdf',
      category: 'External Links',
      icon: <FileDown className="w-4 h-4 text-emerald-400" />,
      action: () => openLink(PERSONAL_INFO.resumePath),
    },
    {
      id: 'ext-github',
      title: 'GitHub Profile',
      subtitle: 'https://github.com/Akgitgo',
      category: 'External Links',
      icon: <ArrowUpRight className="w-4 h-4 text-[#94A3B8]" />,
      action: () => openLink(PERSONAL_INFO.github),
    },
    {
      id: 'ext-linkedin',
      title: 'LinkedIn Profile',
      subtitle: 'https://www.linkedin.com/in/arya-kulkarni-ak4321/',
      category: 'External Links',
      icon: <ArrowUpRight className="w-4 h-4 text-blue-400" />,
      action: () => openLink(PERSONAL_INFO.linkedin),
    },
  ];

  const filteredItems = items.filter((item) => {
    const query = search.toLowerCase().trim();
    if (!query) return true;
    return (
      item.title.toLowerCase().includes(query) ||
      item.subtitle.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  // Handle arrow key navigation
  useEffect(() => {
    const handleNavigation = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].action();
        }
      }
    };

    window.addEventListener('keydown', handleNavigation);
    return () => window.removeEventListener('keydown', handleNavigation);
  }, [isOpen, filteredItems, selectedIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-24 p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-2xl bg-[#11141B] border border-white/[0.12] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-white/[0.08] bg-[#161A23]">
          <Search className="w-5 h-5 text-[#94A3B8] mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, project, or section..."
            className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none font-medium"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-[#64748B] bg-[#0A0C10] border border-white/[0.08] rounded">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="p-2 overflow-y-auto space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#64748B]">
              No results found for "{search}"
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all ${
                    isSelected
                      ? 'bg-[#1C222E] text-white border border-white/[0.1]'
                      : 'text-[#94A3B8] hover:bg-[#161A23] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-[#0A0C10] border border-white/[0.06] shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0 truncate">
                      <div className="text-xs sm:text-sm font-semibold text-[#F8FAFC] truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#64748B] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className="text-[10px] font-mono text-[#64748B] uppercase">
                      {item.category}
                    </span>
                    <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'translate-x-0.5 text-emerald-400' : 'opacity-0'}`} />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-4 py-2.5 bg-[#0F1218] border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#64748B]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span>Arya Kulkarni OS</span>
        </div>
      </div>
    </div>
  );
};
