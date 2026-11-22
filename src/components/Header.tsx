import React, { useState, useEffect } from 'react';
import { Command, FileDown, Menu, X, ArrowUpRight } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

interface HeaderProps {
  onOpenCommandPalette: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCommandPalette }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Work', href: '#flagships' },
    { label: 'Sandbox', href: '#sandbox' },
    { label: 'Lab', href: '#lab' },
    { label: 'Journey', href: '#journey' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-3 pb-3 pointer-events-none transition-all duration-300">
      <div className="container-bounded">
        <nav
          className={`pointer-events-auto flex items-center justify-between px-4 py-2.5 rounded-full transition-all duration-300 ${
            scrolled
              ? 'bg-[#0A0C10]/90 backdrop-blur-md border border-white/[0.12] shadow-2xl shadow-black/80'
              : 'bg-[#0A0C10]/70 backdrop-blur-md border border-white/[0.08]'
          }`}
          aria-label="Main Navigation"
        >
          {/* Brand Monogram & Status */}
          <a
            href="#"
            onClick={(e) => handleNavClick(e, '#root')}
            className="flex items-center gap-2.5 group focus:outline-none"
            title="Arya Kulkarni Portfolio"
          >
            <div className="w-8 h-8 rounded-full bg-[#161A23] border border-white/[0.12] flex items-center justify-center font-bold text-xs tracking-wider text-[#F8FAFC] group-hover:border-emerald-500/50 group-hover:text-emerald-400 transition-colors">
              AK
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-semibold tracking-tight text-[#F8FAFC] group-hover:text-white transition-colors">
                Arya Kulkarni
              </span>
              <span className="text-[10px] text-[#94A3B8] tracking-tight">
                AI & Systems
              </span>
            </div>
          </a>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="atelier-nav-pill text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] px-3 py-1.5 rounded-full transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Action Hub: ⌘K & Resume */}
          <div className="flex items-center gap-2">
            {/* Command Palette Trigger */}
            <button
              onClick={onOpenCommandPalette}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#94A3B8] bg-[#161A23]/80 hover:bg-[#1C222E] hover:text-[#F8FAFC] border border-white/[0.08] hover:border-white/[0.16] rounded-full transition-all focus:outline-none"
              title="Open Command Palette (⌘K or Ctrl+K)"
              aria-label="Open Command Palette"
            >
              <Command className="w-3.5 h-3.5 text-[#94A3B8]" />
              <span className="hidden sm:inline text-[11px] font-mono font-medium text-[#64748B]">⌘K</span>
            </button>

            {/* Resume Button */}
            <a
              href={PERSONAL_INFO.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0A0C10] bg-[#F8FAFC] hover:bg-white rounded-full shadow-sm hover:shadow-emerald-500/10 transition-all font-semibold"
              title="Download Arya Kulkarni Resume"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Resume</span>
            </a>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-[#94A3B8] hover:text-white rounded-lg focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto md:hidden mt-2 p-3 bg-[#11141B]/95 backdrop-blur-xl border border-white/[0.1] rounded-2xl shadow-2xl flex flex-col gap-1.5 animate-fadeIn">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="px-3 py-2 text-sm text-[#94A3B8] hover:text-white hover:bg-[#161A23] rounded-lg transition-colors flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-50" />
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
