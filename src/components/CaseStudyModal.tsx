import React, { useEffect } from 'react';
import { X, ExternalLink, Github, CheckCircle2, AlertTriangle, Layers, Cpu, ArrowUpRight } from 'lucide-react';
import { FlagshipProject } from '../data/portfolioData';

interface CaseStudyModalProps {
  project: FlagshipProject | null;
  onClose: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({ project, onClose }) => {
  // ESC key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] bg-[#11141B] border border-white/[0.12] rounded-2xl shadow-2xl overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 px-6 py-4 bg-[#11141B]/95 backdrop-blur-md border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            <div>
              <span className="text-xs font-mono text-[#94A3B8] uppercase tracking-wider">
                Architecture & Engineering Case Study
              </span>
              <h3 id="case-study-title" className="text-lg font-bold text-[#F8FAFC]">
                {project.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#161A23] border border-white/[0.06] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Top Metadata & Verified Metrics */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/[0.08]">
            <div>
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-[#161A23] text-emerald-400 border border-white/[0.08] mb-2">
                {project.category}
              </span>
              <h4 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] mb-2">
                {project.tagline}
              </h4>
              <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
                {project.summary}
              </p>
            </div>

            {/* Metrics Boxes */}
            <div className="flex sm:flex-col gap-3 min-w-[200px]">
              {project.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="p-3.5 rounded-xl bg-[#0A0C10] border border-white/[0.08] flex-1"
                >
                  <div className="text-2xl font-bold font-mono text-[#F8FAFC]">
                    {metric.value}
                  </div>
                  <div className="text-xs font-medium text-[#94A3B8]">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Problem & Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-[#0A0C10]/60 border border-white/[0.06]">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span>The Problem Statement</span>
              </div>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                {project.problem}
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#0A0C10]/60 border border-white/[0.06]">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>The Engineering Solution</span>
              </div>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                {project.solution}
              </p>
            </div>
          </div>

          {/* ASCII System Architecture Diagram */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#94A3B8]">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>End-to-End System Architecture</span>
              </div>
              <span className="text-[11px] font-mono text-[#64748B]">Zero-Latency Pipeline</span>
            </div>
            <div className="p-4 rounded-xl bg-[#0A0C10] border border-white/[0.08] overflow-x-auto">
              <pre className="font-mono text-[11px] sm:text-xs text-[#94A3B8] leading-snug">
                {project.architectureDiagram || project.architecture}
              </pre>
            </div>
          </div>

          {/* Engineering Challenges & Solutions */}
          {project.challenges && project.challenges.length > 0 && (
            <div>
              <h4 className="text-sm font-mono uppercase tracking-wider text-[#94A3B8] mb-3 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span>Key Technical Challenges Solved</span>
              </h4>
              <div className="space-y-2.5">
                {project.challenges.map((challenge, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-[#0A0C10]/40 border border-white/[0.06] text-xs sm:text-sm text-[#94A3B8] leading-relaxed flex items-start gap-3"
                  >
                    <span className="font-mono text-emerald-400 font-bold text-xs mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{challenge}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Features */}
          {project.keyFeatures && (
            <div>
              <h4 className="text-sm font-mono uppercase tracking-wider text-[#94A3B8] mb-3">
                Production Capabilities
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {project.keyFeatures.map((feat, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#0A0C10] border border-white/[0.04] text-xs text-[#94A3B8] flex items-center gap-2.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Technologies Used */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#64748B] mb-2.5">
              Production Tech Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-md text-xs font-mono bg-[#161A23] text-[#F8FAFC] border border-white/[0.08]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="sticky bottom-0 px-6 py-4 bg-[#11141B]/95 backdrop-blur-md border-t border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] bg-[#161A23] border border-white/[0.08] transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub Repo</span>
            </a>
            {project.liveDemo && (
              <a
                href={project.liveDemo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#0A0C10] bg-emerald-400 hover:bg-emerald-300 font-semibold transition-colors"
              >
                <span>Live Client Deployment</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-[#94A3B8] hover:text-white rounded-lg bg-[#161A23] hover:bg-[#1C222E] border border-white/[0.08] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
