import React from 'react';
import { ArrowDownRight, Terminal, Sparkles, Layers, ShieldCheck, MapPin } from 'lucide-react';
import { PERSONAL_INFO, VERIFIED_METRICS } from '../data/portfolioData';

export const HeroSection: React.FC = () => {
  const scrollTo = (id: string) => {
    const element = document.querySelector(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="pt-28 pb-16 md:pt-36 md:pb-24 relative overflow-hidden" id="hero">
      {/* Background ambient lighting - restrained Dark Atelier subtle glow */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-emerald-500/[0.03] blur-[120px] rounded-full pointer-events-none -z-10" 
        aria-hidden="true" 
      />

      <div className="container-bounded">
        {/* Availability Badge */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11141B] border border-white/[0.08] text-xs font-medium text-[#94A3B8]">
            <span className="status-dot-active" aria-hidden="true" />
            <span className="text-[#F8FAFC]">{PERSONAL_INFO.availability}</span>
          </div>
          <div className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#64748B]">
            <MapPin className="w-3.5 h-3.5 text-[#94A3B8]" />
            <span>Pune, India • VIIT '26</span>
          </div>
        </div>

        {/* Headline */}
        <div className="max-w-4xl">
          <p className="text-xs sm:text-sm font-mono uppercase tracking-widest text-[#94A3B8] mb-3">
            AI Automation Engineer &bull; Systems Developer
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F8FAFC] leading-[1.1] mb-6">
            Building intelligent systems that turn{' '}
            <span className="text-[#94A3B8]">complex workflows</span> into working software.
          </h1>
          <p className="text-base sm:text-lg text-[#94A3B8] leading-relaxed max-w-2xl mb-8 font-normal">
            {PERSONAL_INFO.subheadline}
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center gap-3.5 mb-16">
          <button
            onClick={() => scrollTo('#flagships')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F8FAFC] text-[#0A0C10] font-medium text-sm hover:bg-white shadow-lg shadow-black/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <span>Explore Flagships</span>
            <ArrowDownRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => scrollTo('#sandbox')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#161A23] text-[#F8FAFC] font-medium text-sm border border-white/[0.1] hover:border-white/[0.2] hover:bg-[#1C222E] transition-all"
          >
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Interactive Sandbox</span>
          </button>
          <button
            onClick={() => scrollTo('#contact')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
          >
            <span>Get in Touch</span>
          </button>
        </div>

        {/* Verified Metrics 4-Box Bento Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {VERIFIED_METRICS.map((metric, index) => (
            <div
              key={metric.label}
              className="atelier-card p-4 sm:p-5 flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748B] group-hover:text-[#94A3B8] transition-colors">
                  0{index + 1} // METRIC
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] mb-1 font-mono">
                  {metric.value}
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#F8FAFC] mb-0.5">
                  {metric.label}
                </div>
                {metric.detail && (
                  <p className="text-[11px] text-[#94A3B8] leading-snug line-clamp-2">
                    {metric.detail}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
