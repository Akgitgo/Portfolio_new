import React, { useState } from 'react';
import { Mail, Phone, Copy, Check, ArrowUpRight, Github, Linkedin, FileText, Send, MessageSquare } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

export const ContactSection: React.FC = () => {
  const [copiedType, setCopiedType] = useState<'email' | 'phone' | null>(null);

  const copyToClipboard = (text: string, type: 'email' | 'phone') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedType(null);
    }, 2000);
  };

  return (
    <section className="py-16 md:py-24 border-t border-white/[0.06] relative" id="contact">
      <div className="container-bounded">
        <div className="atelier-card p-8 sm:p-12 relative overflow-hidden bg-gradient-to-b from-[#11141B] to-[#0A0C10] border border-white/[0.1]">
          {/* Subtle accent glow */}
          <div 
            className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/[0.03] blur-[100px] rounded-full pointer-events-none" 
            aria-hidden="true" 
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Heading & Availability */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161A23] border border-white/[0.08] text-xs font-mono text-[#94A3B8]">
                <span className="status-dot-active" />
                <span className="text-[#F8FAFC]">Direct Connection Hub</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
                Let's engineer something exceptional together.
              </h2>

              <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-xl">
                Currently open to full-time AI Automation / Applied AI / Software Engineering roles and select high-impact technical consulting engagements.
              </p>

              {/* Direct Mailto Launcher */}
              <div className="pt-2">
                <a
                  href={`mailto:${PERSONAL_INFO.email}?subject=Engineering%20Inquiry%20via%20Portfolio`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F8FAFC] text-[#0A0C10] font-semibold text-sm hover:bg-white transition-all shadow-lg shadow-black/40"
                >
                  <Send className="w-4 h-4" />
                  <span>Start Conversation</span>
                </a>
              </div>
            </div>

            {/* Right Column: Contact Cards with 1-Click Copy */}
            <div className="lg:col-span-5 space-y-3">
              {/* Email Card */}
              <div className="p-4 rounded-xl bg-[#0A0C10] border border-white/[0.08] flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-[#161A23] text-[#94A3B8] group-hover:text-emerald-400 transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase text-[#64748B]">
                      Primary Email
                    </div>
                    <div className="text-xs sm:text-sm font-mono font-medium text-[#F8FAFC]">
                      {PERSONAL_INFO.email}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => copyToClipboard(PERSONAL_INFO.email, 'email')}
                    className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#161A23] transition-colors"
                    title="Copy Email Address"
                    aria-label="Copy Email Address"
                  >
                    {copiedType === 'email' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <a
                    href={`mailto:${PERSONAL_INFO.email}`}
                    className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#161A23] transition-colors"
                    title="Open Mail Client"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Phone Card */}
              <div className="p-4 rounded-xl bg-[#0A0C10] border border-white/[0.08] flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-[#161A23] text-[#94A3B8] group-hover:text-cyan-400 transition-colors">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase text-[#64748B]">
                      Direct Telephone / WhatsApp
                    </div>
                    <div className="text-xs sm:text-sm font-mono font-medium text-[#F8FAFC]">
                      {PERSONAL_INFO.phone}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => copyToClipboard(PERSONAL_INFO.phone, 'phone')}
                    className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#161A23] transition-colors"
                    title="Copy Phone Number"
                    aria-label="Copy Phone Number"
                  >
                    {copiedType === 'phone' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <a
                    href={`tel:${PERSONAL_INFO.phone}`}
                    className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#161A23] transition-colors"
                    title="Call Phone Number"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Social Channels Row */}
              <div className="pt-2 flex items-center gap-2">
                <a
                  href={PERSONAL_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 p-3 rounded-xl bg-[#0A0C10] border border-white/[0.08] hover:border-white/[0.16] flex items-center justify-center gap-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                >
                  <Linkedin className="w-4 h-4 text-blue-400" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={PERSONAL_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 p-3 rounded-xl bg-[#0A0C10] border border-white/[0.08] hover:border-white/[0.16] flex items-center justify-center gap-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PERSONAL_INFO.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 p-3 rounded-xl bg-[#0A0C10] border border-white/[0.08] hover:border-white/[0.16] flex items-center justify-center gap-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                >
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Resume PDF</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
