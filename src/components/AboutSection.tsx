import React from 'react';
import { Cpu, Activity, Bot, ShieldCheck, Code2, Server, Database, Wrench, HardDrive, Terminal } from 'lucide-react';
import { SKILLS_DATA, ENGINEERING_PRINCIPLES } from '../data/portfolioData';

export const AboutSection: React.FC = () => {
  const getPrincipleIcon = (name: string) => {
    switch (name) {
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-emerald-400" />;
      case 'Activity':
        return <Activity className="w-5 h-5 text-cyan-400" />;
      case 'Bot':
        return <Bot className="w-5 h-5 text-purple-400" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-5 h-5 text-amber-400" />;
      default:
        return <Cpu className="w-5 h-5 text-emerald-400" />;
    }
  };

  const skillGroups = [
    {
      title: 'Languages',
      icon: <Code2 className="w-4 h-4 text-emerald-400" />,
      skills: SKILLS_DATA.languages,
    },
    {
      title: 'AI & Multi-Agent Orchestration',
      icon: <Bot className="w-4 h-4 text-cyan-400" />,
      skills: SKILLS_DATA.aiAndAgents,
    },
    {
      title: 'Backend & Web Systems',
      icon: <Server className="w-4 h-4 text-purple-400" />,
      skills: SKILLS_DATA.backendAndWeb,
    },
    {
      title: 'Databases & Infrastructure',
      icon: <Database className="w-4 h-4 text-amber-400" />,
      skills: SKILLS_DATA.databasesAndCloud,
    },
    {
      title: 'Data Engineering & Testing',
      icon: <Wrench className="w-4 h-4 text-sky-400" />,
      skills: SKILLS_DATA.dataAndTools,
    },
    {
      title: 'Hardware & Embedded Instrumentation',
      icon: <HardDrive className="w-4 h-4 text-rose-400" />,
      skills: SKILLS_DATA.hardwareAndEmbedded,
    },
  ];

  return (
    <section className="py-16 md:py-24 border-t border-white/[0.06]" id="about">
      <div className="container-bounded">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161A23] border border-white/[0.08] text-xs font-mono text-[#94A3B8] mb-3">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>CAPABILITIES & ARCHITECTURAL FOUNDATION</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
              Engineering Architecture & Skills
            </h2>
            <p className="text-sm sm:text-base text-[#94A3B8] mt-2 max-w-xl">
              A comprehensive breakdown of technical proficiencies across modern agentic stacks, low-level microcontrollers, and full-stack cloud backends.
            </p>
          </div>
        </div>

        {/* 3-Column Skills Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="atelier-card p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/[0.06]">
                  {group.icon}
                  <h3 className="text-xs font-mono uppercase tracking-wider text-[#F8FAFC]">
                    {group.title}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-md text-xs font-mono bg-[#0A0C10] text-[#94A3B8] hover:text-[#F8FAFC] border border-white/[0.04] hover:border-white/[0.1] transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4 Core Engineering Principles */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Core Engineering Principles</span>
            </h3>
            <span className="text-[11px] font-mono text-[#64748B]">
              PRODUCTION-FIRST MENTALITY
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ENGINEERING_PRINCIPLES.map((principle, index) => (
              <div
                key={principle.title}
                className="atelier-card p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2 rounded-lg bg-[#0A0C10] border border-white/[0.06]">
                      {getPrincipleIcon(principle.iconName)}
                    </div>
                    <span className="text-[11px] font-mono text-[#64748B]">
                      0{index + 1}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-[#F8FAFC] mb-2 group-hover:text-white transition-colors">
                    {principle.title}
                  </h4>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {principle.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
