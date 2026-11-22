import React, { useState, useMemo } from 'react';
import { Search, Filter, ChevronDown, ChevronUp, Cpu, Sparkles, Terminal, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { LAB_PROJECTS, LabProject } from '../data/portfolioData';

type CategoryFilter = 'All' | 'AI & Agents' | 'Full-Stack' | 'Hardware/Systems';

export const LabSection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories: CategoryFilter[] = ['All', 'AI & Agents', 'Full-Stack', 'Hardware/Systems'];

  const filteredProjects = useMemo(() => {
    return LAB_PROJECTS.filter((project) => {
      const matchesCategory =
        selectedCategory === 'All' || project.category === selectedCategory;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        query === '' ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.technologies.some((t) => t.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="py-16 md:py-24 border-t border-white/[0.06]" id="lab">
      <div className="container-bounded">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161A23] border border-white/[0.08] text-xs font-mono text-[#94A3B8] mb-3">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>SYSTEMS & EXPERIMENTAL ARCHIVES</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
              The Systems Lab
            </h2>
            <p className="text-sm sm:text-base text-[#94A3B8] mt-2 max-w-xl">
              12 specialized systems spanning enterprise automation pipelines, quantitative tick processing, hardware instrumentation, and control system simulations.
            </p>
          </div>

          <div className="text-xs font-mono text-[#64748B]">
            SHOWING {filteredProjects.length} OF {LAB_PROJECTS.length} LAB SYSTEMS
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#11141B] border border-white/[0.08] rounded-xl">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#1C222E] text-[#F8FAFC] border border-white/[0.12] shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#161A23]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative sm:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by keyword or stack..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-[#11141B] border border-white/[0.08] focus:border-emerald-500/50 rounded-xl text-[#F8FAFC] placeholder-[#64748B] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* 3-Column Lab Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const isExpanded = expandedId === project.id;
            return (
              <div
                key={project.id}
                className={`atelier-card p-5 flex flex-col justify-between transition-all ${
                  isExpanded ? 'ring-1 ring-emerald-500/40 bg-[#141822]' : ''
                }`}
              >
                <div>
                  {/* Category & Status */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
                      {project.rawCategory}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161A23] text-[#94A3B8] border border-white/[0.06]">
                      {project.status}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base font-bold text-[#F8FAFC] mb-2 leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-xs text-[#94A3B8] leading-relaxed mb-4">
                    {project.description}
                  </p>
                </div>

                {/* Tech Stack */}
                <div className="pt-2">
                  <div className="flex flex-wrap gap-1 mb-4">
                    {project.technologies.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#0A0C10] text-[#94A3B8] border border-white/[0.04]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Expandable Technical Drawer Trigger */}
                  <button
                    onClick={() => toggleExpand(project.id)}
                    className="w-full flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors focus:outline-none"
                  >
                    <span>{isExpanded ? 'Hide Architecture Spec' : 'Expand Technical Spec'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {/* Expanded Technical Details */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-white/[0.06] text-xs space-y-2.5 animate-fadeIn">
                      {project.architectureDetails && (
                        <div>
                          <span className="font-mono text-[10px] uppercase text-[#64748B] block mb-1">
                            // Implementation Architecture
                          </span>
                          <p className="text-[11px] text-[#94A3B8] bg-[#0A0C10] p-2.5 rounded-lg border border-white/[0.04] leading-relaxed">
                            {project.architectureDetails}
                          </p>
                        </div>
                      )}
                      {project.keyOutcomes && (
                        <div>
                          <span className="font-mono text-[10px] uppercase text-emerald-400/80 block mb-1">
                            // Verified Outcome
                          </span>
                          <p className="text-[11px] text-[#F8FAFC] bg-[#0A0C10] p-2.5 rounded-lg border border-white/[0.04] leading-relaxed flex items-start gap-2">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{project.keyOutcomes}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-16 atelier-card p-8">
            <p className="text-sm text-[#94A3B8]">No lab systems match your search query.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-3 text-xs text-emerald-400 hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
