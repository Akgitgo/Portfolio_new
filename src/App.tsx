import React, { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AgentSandbox } from './components/AgentSandbox';
import { FlagshipSection } from './components/FlagshipSection';
import { CaseStudyModal } from './components/CaseStudyModal';
import { LabSection } from './components/LabSection';
import { ExperienceSection } from './components/ExperienceSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { FlagshipProject } from './data/portfolioData';

export const App: React.FC = () => {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [modalProject, setModalProject] = useState<FlagshipProject | null>(null);

  const handleSelectProjectFromPalette = (project: FlagshipProject) => {
    setModalProject(project);
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] text-[#F8FAFC] selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* Floating Pill Navigation */}
      <Header onOpenCommandPalette={() => setCommandPaletteOpen(true)} />

      {/* Main Content Sections */}
      <main>
        {/* Hero Section with 48px+ headline & verified metrics */}
        <HeroSection />

        {/* Interactive Multi-Agent macOS Terminal Sandbox */}
        <AgentSandbox />

        {/* Flagship Architectures (Bento 2-Col Grid) */}
        <FlagshipSection />

        {/* 12 Filterable Systems Lab */}
        <LabSection />

        {/* Career Timeline, Education & Certifications */}
        <ExperienceSection />

        {/* Skills Matrix & 4 Core Engineering Principles */}
        <AboutSection />

        {/* Contact Hub with 1-Click Copy */}
        <ContactSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Global Command Palette (⌘K) */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectProject={handleSelectProjectFromPalette}
      />

      {/* Case Study Modal (Shared for Command Palette trigger) */}
      <CaseStudyModal
        project={modalProject}
        onClose={() => setModalProject(null)}
      />
    </div>
  );
};

export default App;
