# ARYA KULKARNI — 2026 PORTFOLIO MASTER ARCHITECTURAL BLUEPRINT

> **Author**: Google Senior Software Engineer & Principal Designer  
> **Subject**: Arya Kulkarni — AI Automation Engineer & Systems Developer  
> **Target Era**: 2026 Modern Web Standards (Linear / Vercel / Raycast Dark Atelier)

---

## 1. Executive Positioning & Identity

Arya Kulkarni is an **AI Automation Engineer & Systems Developer** (2026 VIIT B.Tech Graduate, 8.4 CGPA, 10.0 Sem 7 SGPA, MCCIA Fellow). 

His work spans:
1. **Multi-Agent Orchestration**: Autonomous agent pools with Redis state synchronization, real-time tool calling, and IPC execution.
2. **Computer Vision & Spatial HCI**: MediaPipe 21-point hand tracking, contactless desktop gesture control, spatial knowledge graph interaction.
3. **Document-Processing Automation**: Production RAG systems, PyMuPDF OCR parsing, clinical/legal report synthesis with verifiable page provenance.
4. **Enterprise Full-Stack**: High-throughput FastAPI/Flask microservices, PostgreSQL schemas, real-time WebSocket communication, React/Next.js interfaces.

### Truthful Verified Metrics (Never Fabricated)
- **-70% Manual Case Review Overhead**: ApexMedLaw legal-medical timeline synthesis.
- **6 Autonomous Agents Pool**: JARVIS desktop orchestrator (CEO, Engineer, Voice Commander, Executor, Researcher, QA).
- **679 Dealership Pincodes**: GIS spatial normalization and deduplication in Hyderabad.
- **8.4 / 10.0 CGPA**: VIIT Pune Electronics & Telecommunications (10.0 SGPA in Sem 7).
- **-90% Operational Overhead / +35% Revenue Tracking**: Epic Leads production CRM.

---

## 2. Design System: "The Dark Atelier"

### Core Rules
- **Zero Toxic Colors**: NEVER use raw `#C6FF5E` (acid lime) as large font fills or card backgrounds. Headlines must be crisp white (`#F8FAFC`) with silver accents (`#94A3B8`). Acid lime is strictly limited to 4–6px status dots or micro-badges.
- **Fixed Container Geometry**: Every single section and subpage MUST use `max-w-6xl mx-auto px-6 sm:px-8` (`1152px` max width). This prevents headline clipping at screen edges on 1440p/4K monitors.
- **Surfaces**: Canvas is `#0A0C10`, card surfaces are `#11141B`, card hover is `#161A23`, borders are `rgba(255, 255, 255, 0.08)`.
- **Restrained Accents**: Emerald (`#10B981`) for operational telemetry, cyan (`#06B6D4`) for agentic tool calls, amber (`#F59E0B`) for warnings.

---

## 3. Information Architecture & Page Hierarchy

```text
┌────────────────────────────────────────────────────────────────────────┐
│ STICKY HEADER: Monogram [AK] | Nav Pills (Work, Lab, Journey, About, Contact) | ⌘K Search | Resume Button │
├────────────────────────────────────────────────────────────────────────┤
│ HERO SECTION:                                                          │
│ - Status Badge: "Available for Full-time Roles & High-Impact Contracts"│
│ - Headline (48px crisp white): "Engineering intelligence into systems" │
│ - Verified Metrics Bento: -70% Manual Cut | 6 Agents | 679 GIS Pincodes│
├────────────────────────────────────────────────────────────────────────┤
│ INTERACTIVE AGENT SANDBOX:                                             │
│ - macOS Terminal Window (red/yellow/green dots, active scenario pills) │
│ - Scenarios: JARVIS Workspace | ApexMedLaw OCR | MCCIA Financial Rec   │
│ - Live Agent Stream: Step-by-step reasoning, tool dispatch, JSON state │
├────────────────────────────────────────────────────────────────────────┤
│ FLAGSHIP SYSTEMS (Bento 2-Col Grid):                                   │
│ 1. JARVIS (6-Agent Multimodal Assistant & Gesture HUD)                 │
│ 2. ApexMedLaw (AI Legal-Medical Timeline Synthesis)                    │
│ 3. Epic Leads CRM (Enterprise Lead Intelligence & OCR)                 │
│ 4. Nexus Glass (Contactless Spatial Graph Controller)                  │
│ * Each card has exactly 2 clean metric boxes + "Read Case Study" modal │
├────────────────────────────────────────────────────────────────────────┤
│ SYSTEMS LAB (Filterable 3-Col Grid):                                   │
│ - 12 systems (TDS Reconciler, EV Selector, STM8 Multimeter, VSG, etc.)│
│ - Filter pills: All | AI & Agents | Full-Stack | Systems & Hardware    │
│ - Clickable expandable tech spec drawers                               │
├────────────────────────────────────────────────────────────────────────┤
│ JOURNEY & CAREER TIMELINE:                                             │
│ - Left: Vertical timeline (MCCIA Fellow, NLC USA, WEBFUDGE, RAAM Merc) │
│ - Right: Side-by-side Education (VIIT 8.4) & Certifications (Anthropic)│
├────────────────────────────────────────────────────────────────────────┤
│ SKILLS MATRIX & ENGINEERING PRINCIPLES:                                │
│ - 3-Col Bento Matrix: Languages, AI/Agents, Backend, Cloud, Data, Embed│
│ - 4 Principles: Ship Working Systems, Measure Impact, Multimodal First │
├────────────────────────────────────────────────────────────────────────┤
│ CONTACT HUB & FOOTER:                                                  │
│ - 1-Click Copy Buttons (Email, Phone), Direct Mailto launcher, Socials │
│ - Operational status, copyright, and instant jump back to top          │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Component-by-Component Specifications

### A. `Header.tsx` (Floating Pill Navigation)
- Fixed at top (`top-4 z-50 w-full`).
- Container: `max-w-6xl mx-auto px-6`.
- Frosted glass effect (`backdrop-blur-md bg-[#0A0C10]/80 border border-white/[0.08] rounded-full`).
- Includes keyboard shortcut button for Command Palette (`⌘K` / `Ctrl+K`).
- High-contrast white/slate "Resume" button opening `/Arya_Kulkarni_Resume_14.pdf`.

### B. `HeroSection.tsx`
- Eyebrow: `AI AUTOMATION ENGINEER • SYSTEMS DEVELOPER`.
- Headline: "Engineering intelligence into real-world systems." (`text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white`).
- Subtitle: Clear 2-sentence summary of Arya's real capabilities.
- Primary CTA: "Explore Flagships" (smooth scroll to `#flagships`).
- Secondary CTA: "Interactive Sandbox" (smooth scroll to `#sandbox`).
- Metrics Bar: 4 balanced cards displaying `-70%`, `6`, `679`, `8.4`.

### C. `AgentSandbox.tsx` (Interactive AI Telemetry)
- Simulates real-time agent execution without requiring live API keys.
- Provides 3 selectable scenarios:
  1. **JARVIS Multimodal**: Hand landmark extraction -> Intent classification -> Task dispatch to CEO agent.
  2. **ApexMedLaw Clinical OCR**: 500-page PDF OCR -> Clinical entity extraction -> Citation anchor verification.
  3. **MCCIA Financial Reconciliation**: Tally ERP ledger parsing -> Government 26AS matching -> Mismatch flagging.
- macOS window header with real-time log output, animated typing, and latency counter.

### D. `FlagshipSection.tsx` & `CaseStudyModal.tsx`
- Asymmetrical 2-column bento layout.
- Cards feature: Title, Category pill, 1-line outcome, 2 clean metric boxes, tech stack pills, and interactive "Explore Architecture & Case Study" trigger.
- Clicking opens `CaseStudyModal.tsx` showing: Problem, Solution, ASCII Architecture Diagram, Engineering Challenges, and Verified Metrics.

### E. `LabSection.tsx`
- Search bar + 4 category filter buttons (All, AI & Agents, Full-Stack, Hardware/Systems).
- 12 technical projects rendered as compact cards.
- Clicking any card expands a drawer detailing architecture and technical notes.

### F. `ExperienceSection.tsx`
- Chronological timeline with glowing emerald node indicators.
- Roles: MCCIA Youth Fellowship (Pune), Neurology Legal Consulting (USA), WEBFUDGE, RAAM Mercedes-Benz.
- Parallel cards for Education (VIIT 8.4 CGPA) and Industry Certifications (Anthropic, IBM, NVIDIA).

### G. `CommandPalette.tsx`
- Modal dialog triggered by `Cmd+K` or `Ctrl+K`.
- Instant search across all projects, experience items, resume, and external links.
- Full keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).

---

## 5. Build & Delivery Verification Checklist

- [x] Zero TypeScript compilation errors (`tsc --noEmit`).
- [x] Zero Next.js turbopack build errors (`npm run build`).
- [x] Responsive on mobile (375px), tablet (768px), laptop (1280px), and ultrawide (1920px+).
- [x] No horizontal scroll or container overflow.
- [x] Accessible contrast ratios (all text passes WCAG AA on `#0A0C10`).
