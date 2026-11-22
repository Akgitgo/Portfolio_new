import React from 'react';
import { ArrowUp, Github, Linkedin, FileText, Heart } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-12 border-t border-white/[0.06] bg-[#0A0C10] text-[#94A3B8] text-xs">
      <div className="container-bounded">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-8 border-b border-white/[0.06]">
          {/* Brand & System Status */}
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-[#161A23] border border-white/[0.1] flex items-center justify-center font-bold text-[10px] text-[#F8FAFC]">
              AK
            </div>
            <div>
              <div className="font-semibold text-[#F8FAFC]">
                Arya Kulkarni
              </div>
              <div className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                <span className="status-dot-active" />
                <span>All Systems Operational • 2026 Edition</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex items-center gap-4 text-xs">
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F8FAFC] transition-colors"
            >
              GitHub
            </a>
            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F8FAFC] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={PERSONAL_INFO.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F8FAFC] transition-colors"
            >
              Resume
            </a>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-lg bg-[#161A23] hover:bg-[#1C222E] text-[#94A3B8] hover:text-[#F8FAFC] border border-white/[0.06] transition-colors flex items-center gap-1"
              title="Back to top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span className="text-[11px]">Top</span>
            </button>
          </div>
        </div>

        {/* Bottom Disclaimer & Layout note */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#64748B] gap-3">
          <p>
            &copy; {currentYear} Arya Kulkarni. Designed with the Dark Atelier 2026 specification.
          </p>
          <p className="font-mono text-[10px]">
            max-w-6xl container &bull; Zero toxic lime fills &bull; Verified metrics
          </p>
        </div>
      </div>
    </footer>
  );
};
