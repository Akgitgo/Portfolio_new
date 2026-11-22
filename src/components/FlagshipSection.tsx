import React, { useState } from 'react';
import { ArrowUpRight, Github, BookOpen, Sparkles, CheckCircle2, Layers } from 'lucide-react';
import { FLAGSHIP_PROJECTS, FlagshipProject } from '../data/portfolioData';
import { CaseStudyModal } from './CaseStudyModal';

export const FlagshipSection: React.FC = () => {
  const [activeModalProject, setActiveModalProject] = useState<FlagshipProject | null>(null);

  const getStatusBadge = (status: FlagshipProject['status']) => {
    switch (status) {
      case 'Deployed (Production Client)':
      case 'Deployed (Production)':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="status-dot-active" />
            <span>{status}</span>
          </span>
        );
      case 'Demonstration Ready':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>{status}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">
            <span>{status}</span>
          </span>
        );
    }
  };

  return (
    <section className="py-16 md:py-24 border-t border-white/[0.06]" id="flagships">
      <div className="container-bounded">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161A23] border border-white/[0.08] text-xs font-mono text-[#94A3B8] mb-3">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>CORE ARCHITECTURES</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
              Flagship Systems
            </h2>
            <p className="text-sm sm:text-base text-[#94A3B8] mt-2 max-w-xl">
              Four battle-tested production and research flagships demonstrating multi-agent orchestration, spatial computer vision, and document automation.
            </p>
          </div>
          <div className="text-xs font-mono text-[#64748B]">
            [04 CORE PRODUCTION IMPLEMENTATIONS]
          </div>
        </div>

        {/* 2-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {FLAGSHIP_PROJECTS.map((project, index) => (
            <div
              key={project.id}
              className="atelier-card p-6 sm:p-7 flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Top Row: Category & Status */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#94A3B8]">
                    0{index + 1} // {project.category.split('/')[0].trim()}
                  </span>
                  {getStatusBadge(project.status)}
                </div>

                {/* Title & Tagline */}
                <h3 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] group-hover:text-white transition-colors mb-2">
                  {project.title}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-emerald-400/90 mb-3">
                  {project.tagline}
                </p>
                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed mb-6">
                  {project.summary}
                </p>
              </div>

              {/* Verified Metrics Boxes (Exactly 2 Boxes) */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="p-3.5 rounded-xl bg-[#0A0C10] border border-white/[0.06] group-hover:border-white/[0.12] transition-colors"
                  >
                    <div className="text-2xl font-bold font-mono text-[#F8FAFC] mb-0.5">
                      {metric.value}
                    </div>
                    <div className="text-[11px] font-medium text-[#94A3B8] leading-tight">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Technologies Badges */}
              <div className="flex flex-wrap gap-1.5 mb-6">
                {project.technologies.slice(0, 5).map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#161A23] text-[#94A3B8] border border-white/[0.06]"
                  >
                    {tech}
                  </span>
                ))}
                {project.technologies.length > 5 && (
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#161A23] text-[#64748B] border border-white/[0.04]">
                    +{project.technologies.length - 5}
                  </span>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                <button
                  onClick={() => setActiveModalProject(project)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F8FAFC] hover:text-emerald-400 group/btn transition-colors focus:outline-none"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Read Architecture Case Study</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </button>

                <div className="flex items-center gap-2">
                  {project.liveDemo && (
                    <a
                      href={project.liveDemo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-[#94A3B8] hover:text-white rounded-lg hover:bg-[#161A23] transition-colors"
                      title="Open Live Deployment"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-[#94A3B8] hover:text-white rounded-lg hover:bg-[#161A23] transition-colors"
                    title="View GitHub Repository"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Case Study Modal */}
      <CaseStudyModal
        project={activeModalProject}
        onClose={() => setActiveModalProject(null)}
      />
    </section>
  );
};
