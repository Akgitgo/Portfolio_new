import React from 'react';
import { Briefcase, GraduationCap, Award, Calendar, MapPin, CheckCircle2, Sparkles, ExternalLink } from 'lucide-react';
import { EXPERIENCE_ITEMS, EDUCATION_DATA, CERTIFICATIONS } from '../data/portfolioData';

export const ExperienceSection: React.FC = () => {
  return (
    <section className="py-16 md:py-24 border-t border-white/[0.06]" id="journey">
      <div className="container-bounded">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161A23] border border-white/[0.08] text-xs font-mono text-[#94A3B8] mb-3">
              <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
              <span>CAREER CHRONOLOGY & FOUNDATIONS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
              Engineering Journey
            </h2>
            <p className="text-sm sm:text-base text-[#94A3B8] mt-2 max-w-xl">
              From hardware signal conditioning and embedded microcontrollers to building autonomous LLM agents and enterprise financial automation platforms.
            </p>
          </div>
          <div className="text-xs font-mono text-[#64748B]">
            PUNE • HYDERABAD • REMOTE USA
          </div>
        </div>

        {/* 2-Column Layout: Left Timeline, Right Education & Credentials */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Work Experience Timeline (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Professional Roles & Fellowships</span>
            </h3>

            <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-white/[0.08]">
              {EXPERIENCE_ITEMS.map((item, index) => (
                <div key={item.company + item.period} className="relative group">
                  {/* Glowing Status Node */}
                  <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#11141B] border border-white/[0.2] flex items-center justify-center group-hover:border-emerald-400 transition-colors">
                    <span className={`w-1.5 h-1.5 rounded-full ${index === 0 ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : 'bg-slate-400'}`} />
                  </div>

                  {/* Card Content */}
                  <div className="atelier-card p-5 sm:p-6 transition-all group-hover:border-white/[0.16]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-sm sm:text-base font-bold text-[#F8FAFC]">
                        {item.role}
                      </span>
                      <span className="text-xs font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                        {item.period}
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-[#94A3B8] mb-3 flex items-center gap-1.5">
                      <span>{item.company}</span>
                      <span className="text-[#64748B]">&bull;</span>
                      <span className="text-[#64748B] flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {item.location}
                      </span>
                    </div>

                    <ul className="space-y-2 mb-4">
                      {item.bullets.map((bullet, idx) => (
                        <li key={idx} className="text-xs text-[#94A3B8] leading-relaxed flex items-start gap-2">
                          <span className="text-emerald-400 font-bold mt-0.5">&bull;</span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Skill Badges */}
                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/[0.04]">
                      {item.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#0A0C10] text-[#94A3B8] border border-white/[0.04]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Education & Certifications (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Education Card */}
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-4 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-cyan-400" />
                <span>Academic Degree</span>
              </h3>

              <div className="atelier-card p-6 border-white/[0.1] bg-[#11141B]">
                <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] mb-2">
                  <span>VIIT PUNE</span>
                  <span className="px-2 py-0.5 rounded bg-[#161A23] text-[#F8FAFC] border border-white/[0.08]">
                    {EDUCATION_DATA.period}
                  </span>
                </div>

                <h4 className="text-base font-bold text-[#F8FAFC] mb-1">
                  {EDUCATION_DATA.institution}
                </h4>
                <p className="text-xs text-[#94A3B8] mb-4">
                  {EDUCATION_DATA.degree}
                </p>

                {/* Academic Metric Box */}
                <div className="p-3.5 rounded-xl bg-[#0A0C10] border border-white/[0.08] mb-4">
                  <div className="text-xs font-mono uppercase text-[#64748B] mb-1">
                    Graduation Standing (2026)
                  </div>
                  <div className="text-lg font-mono font-bold text-emerald-400">
                    {EDUCATION_DATA.metrics}
                  </div>
                </div>

                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  {EDUCATION_DATA.highlights}
                </p>
              </div>
            </div>

            {/* Industry Certifications */}
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Industry Certifications</span>
              </h3>

              <div className="atelier-card p-5 space-y-3 bg-[#11141B]">
                {CERTIFICATIONS.map((cert) => (
                  <div
                    key={cert.name}
                    className="p-3 rounded-xl bg-[#0A0C10] border border-white/[0.04] hover:border-white/[0.1] transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#F8FAFC]">
                        {cert.name}
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">
                        {cert.issuer}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400/90 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                      {cert.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
