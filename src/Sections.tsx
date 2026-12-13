import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import OrchestrationGraph from './hero/OrchestrationGraph';
import DecryptText from './DecryptText';
import SpotlightCard from './SpotlightCard';
import StackMarquee from './StackMarquee';
import DocTimelineDemo, { APEXMEDLAW_SAMPLE_EVENTS } from './DocTimelineDemo';
import GitHubHeatmap from './GitHubHeatmap';
import HandHud from './HandHud';
import {
  achievements,
  badges,
  education,
  experience,
  impactMetrics,
  labProjects,
  principles,
  profile,
  projects,
  ProjectItem,
} from './data';

const Title = ({ children }: { children: string }) => (
  <h2 className="section-title build-target">
    <span className="mask">
      <span className="rise">
        <DecryptText text={children} speed={760} trigger="both" />
      </span>
    </span>
  </h2>
);

// Projects whose case study carries the hand-tracking HUD, with their pinchable targets
const HUD_ACTIONS: Record<string, string[]> = {
  jarvis: ['Dispatch task', 'Open vault', 'Mute voice'],
  nexusglass: ['Zoom graph', 'Pan graph', 'Lock node'],
};

type LabCategory = 'All' | 'AI & Agents' | 'Full-Stack' | 'Hardware/Systems';

export default function Sections() {
  const ref = useRef<HTMLDivElement>(null);
  const [openAcc, setOpenAcc] = useState<number>(0);
  const [paused, setPaused] = useState(false);
  const [sent, setSent] = useState('');
  const [copied, setCopied] = useState<'email' | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [labFilter, setLabFilter] = useState<LabCategory>('All');
  const [expandedLabId, setExpandedLabId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const aiCount = labProjects.filter((p) => p.category === 'AI & Agents').length + 2;
    const fullStackCount = labProjects.filter((p) => p.category === 'Full-Stack').length + 1;
    const hardwareCount = labProjects.filter((p) => p.category === 'Hardware/Systems').length + 1;
    return {
      ai: aiCount,
      fullstack: fullStackCount,
      hardware: hardwareCount,
      total: projects.length + labProjects.length,
    };
  }, []);

  const filteredLab = useMemo(() => {
    if (labFilter === 'All') return labProjects;
    return labProjects.filter((item) => item.category === labFilter);
  }, [labFilter]);

  useEffect(() => {
    const onShowAll = () => setLabFilter('All');
    window.addEventListener('lab:show-all', onShowAll);
    return () => window.removeEventListener('lab:show-all', onShowAll);
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  useGSAP(
    () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Rotating typed phrase in Hero
      const word = document.querySelector<HTMLElement>('.phrase');
      if (word && !reduced) {
        const loop = gsap.timeline({ repeat: -1 });
        profile.phrases.forEach((p) => {
          loop
            .to(word, {
              duration: p.length * 0.08,
              text: p,
              ease: 'none',
            })
            .to({}, { duration: 1.4 });
        });
        ScrollTrigger.create({
          trigger: '#home',
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => loop.paused(!self.isActive),
        });
      }

      if (reduced) return;

      // Experience rail fill scrubs smoothly with scroll
      gsap.fromTo(
        '.rail-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top',
          scrollTrigger: {
            trigger: '.timeline',
            start: 'top 72%',
            end: 'bottom 62%',
            scrub: true,
          },
        }
      );

      // 3D tilt cards (max 6 deg, GPU-composited)
      if (matchMedia('(pointer: fine)').matches) {
        gsap.utils.toArray<HTMLElement>('.tilt').forEach((card) => {
          gsap.set(card, { transformPerspective: 900, force3D: true });
          const rx = gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: 'power3.out' });
          const ry = gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: 'power3.out' });
          const onMove = (e: MouseEvent) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 12);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
          };
          const onLeave = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener('mousemove', onMove);
          card.addEventListener('mouseleave', onLeave);
        });
      }

      // Count-up numbers + segment bar when the impact card scrolls into view
      const card = document.querySelector<HTMLElement>('.lc-card');
      if (card) {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            card.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
              const goal = Number(el.dataset.count || 0);
              const suffix = el.dataset.suffix || '';
              const prefix = el.dataset.prefix || '';
              const c = { v: 0 };
              gsap.to(c, {
                v: goal, duration: 1.3, ease: 'power2.out',
                onUpdate: () => { el.textContent = `${prefix}${Math.round(c.v).toLocaleString()}${suffix}`; },
              });
            });
            gsap.from(card.querySelectorAll('.seg'), { scaleX: 0, transformOrigin: 'left', stagger: 0.14, duration: 0.85, ease: 'power3.out' });
          },
        });
      }
    },
    { scope: ref }
  );

  // Accordion GSAP height tween
  useGSAP(() => {
    document.querySelectorAll<HTMLElement>('.ach-body').forEach((el, i) => {
      gsap.to(el, {
        height: openAcc === i ? 'auto' : 0,
        duration: 0.4,
        ease: 'power3.inOut',
      });
    });
  }, [openAcc]);

  const handleCopy = (val: string, type: 'email') => {
    navigator.clipboard?.writeText(val);
    setCopied(type);
    setTimeout(() => setCopied(null), 1800);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formspreeId = import.meta.env.VITE_FORMSPREE_ID as string | undefined;

    if (!formspreeId || formspreeId === 'your_form_id') {
      const data = new FormData(form);
      const name = String(data.get('name') || '');
      const senderEmail = String(data.get('email') || '');
      const message = String(data.get('message') || '');
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${senderEmail})\n\n${message}`);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      setSent('Opening your mail client to send directly to Arya.');
      return;
    }

    setSent('Sending...');
    try {
      const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      if (res.ok) {
        setSent("Thanks! I'll reply soon.");
        form.reset();
      } else {
        setSent(`Something went wrong. Please email ${profile.email}.`);
      }
    } catch {
      setSent(`Network issue. Please email ${profile.email}.`);
    }
  };

  const marqueeRow = [...badges, ...badges, ...badges, ...badges];

  return (
    <div ref={ref}>
      {/* 1. HERO */}
      <section id="home" className="hero">
        <OrchestrationGraph className="hero-graph build-target" />
        <div className="hero-eyebrow build-target">
          <span className="mono">
            <DecryptText text={profile.role} speed={820} delay={120} trigger="both" />
          </span>
          <span className="status-pill">
            <i className="status-dot" aria-hidden="true" />
            {profile.availability}
          </span>
        </div>

        <h1 className="build-target">
          <span className="mask">
            <span className="rise">
              <DecryptText text={profile.name} speed={680} trigger="both" />
            </span>
          </span>
          <em>.</em>
        </h1>

        <p className="always build-target">
          Always <span className="phrase">building</span>
          <i className="caret" aria-hidden="true" />
        </p>

        <p className="bio build-target">{profile.bio}</p>

        <div className="cta build-target">
          <a href="#contact" className="btn magnetic">
            Contact
          </a>
          <a href="#resume" className="btn ghost magnetic">
            Resume
          </a>
        </div>

        <p className="hero-hint build-target">
          Have a role or project in mind? <a href="#contact">Let&apos;s talk →</a>
        </p>
      </section>

      {/* 2. FEATURED PROJECTS */}
      <section id="projects" className="wrap">
        <Title>Featured projects</Title>
        <div className="grid2">
          {projects.map((p) => (
            <SpotlightCard key={p.id} id={`proj-${p.id}`} className="card tilt proj-card build-target">
              <div>
                <div className="proj-meta">
                  <span className="mono">{p.period}</span>
                  <span className="proj-status">{p.status}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.blurb}</p>

                <div className="proj-metrics">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="proj-metric">
                      <b>{m.value}</b>
                      <span>{m.label}</span>
                    </div>
                  ))}
                </div>

                <ul className="pills">
                  {p.tech.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>

              <div className="proj-actions">
                <button
                  type="button"
                  className="proj-trigger"
                  onClick={() => setSelectedProject(p)}
                >
                  Read case study →
                </button>
                <div style={{ display: 'flex', gap: '14px', fontFamily: 'var(--mf)', fontSize: '12px' }}>
                  <a href={p.github} target="_blank" rel="noreferrer" className="link" style={{ marginTop: 0 }}>
                    GitHub
                  </a>
                  {p.liveDemo && (
                    <a href={p.liveDemo} target="_blank" rel="noreferrer" className="link" style={{ marginTop: 0 }}>
                      Live ↗
                    </a>
                  )}
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
        <a className="link build-target" href={profile.links.github} target="_blank" rel="noreferrer">
          View all projects on GitHub →
        </a>
      </section>

      {/* 3. VERIFIED IMPACT & SYSTEMS LAB */}
      <section id="impact" className="wrap">
        <Title>A few more things I&apos;ve built.</Title>
        <div className="card lc-card build-target">
          <div className="lc-top">
            <span className="mono">
              {profile.fullName} · {education.institution}
            </span>
            <a className="link" href={profile.links.github} target="_blank" rel="noreferrer">
              GitHub · Akgitgo ↗
            </a>
          </div>

          <div className="lc-stats">
            <div>
              <b data-count={impactMetrics.manualReduction} data-prefix="-" data-suffix="%">
                0%
              </b>
              <span>Manual case review cut (ApexMedLaw &amp; JARVIS)</span>
            </div>
            <div>
              <b data-count={impactMetrics.gisPincodes}>0</b>
              <span>GIS dealership pincodes mapped (Hyderabad)</span>
            </div>
            <div>
              <b data-count={categoryCounts.total}>0</b>
              <span>Production &amp; Systems Lab builds</span>
            </div>
          </div>

          <div className="lc-bar" aria-label="Systems breakdown by domain">
            <i className="seg ai" style={{ flex: categoryCounts.ai }} />
            <i className="seg fullstack" style={{ flex: categoryCounts.fullstack }} />
            <i className="seg hardware" style={{ flex: categoryCounts.hardware }} />
          </div>

          <div className="lc-legend mono">
            <span>
              <i className="dot ai" /> AI &amp; Agents ({categoryCounts.ai})
            </span>
            <span>
              <i className="dot fullstack" /> Full-Stack &amp; Data ({categoryCounts.fullstack})
            </span>
            <span>
              <i className="dot hardware" /> Hardware &amp; Systems ({categoryCounts.hardware})
            </span>
          </div>
          <small className="mono">{impactMetrics.snapshot}</small>
        </div>

        <GitHubHeatmap />

        <div className="lab-controls build-target" role="tablist" aria-label="Filter systems lab projects">
          {(['All', 'AI & Agents', 'Full-Stack', 'Hardware/Systems'] as LabCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={labFilter === cat}
              className={`filter-pill ${labFilter === cat ? 'active' : ''}`}
              onClick={() => setLabFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid3">
          {filteredLab.map((item) => {
            const isOpen = expandedLabId === item.id;
            return (
              <SpotlightCard key={item.id} id={`lab-${item.id}`} className="card lab-card build-target">
                <div>
                  <div className="proj-meta">
                    <span className="mono">{item.rawCategory}</span>
                    <span className="proj-status">{item.status}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <ul className="pills">
                    {item.tech.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  {isOpen && (
                    <div className="lab-extra">
                      <p style={{ marginBottom: '6px' }}>
                        <strong style={{ color: 'var(--fg)' }}>Architecture:</strong> {item.architectureDetails}
                      </p>
                      <p>
                        <strong style={{ color: 'var(--fg)' }}>Outcome:</strong> {item.keyOutcomes}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="proj-trigger"
                  onClick={() => setExpandedLabId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                >
                  {isOpen ? 'Hide details −' : 'View specs +'}
                </button>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* 4. EXPERIENCE */}
      <section id="experience" className="wrap">
        <Title>Experience</Title>
        <div className="timeline">
          <div className="rail build-target" aria-hidden="true">
            <i className="rail-fill" />
          </div>
          {experience.map((e) => (
            <article key={`${e.org}-${e.when}`} className="exp build-target">
              <h3>{e.role}</h3>
              <p className="exp-org">
                {e.org} · {e.location}
              </p>
              <span className="mono">{e.when}</span>
              <ul className="exp-bullets">
                {e.bullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
              <ul className="pills">
                {e.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* 5. CERTIFICATIONS MARQUEE */}
      <section id="certifications" className="full">
        <div className="wrap" style={{ paddingTop: 0 }}>
          <div className="section-head">
            <Title>Badges &amp; certifications</Title>
            <button
              type="button"
              className="btn ghost sm build-target"
              onClick={() => setPaused((prev) => !prev)}
            >
              {paused ? 'Play' : 'Pause'} badges
            </button>
          </div>
        </div>

        <div>
          {[0, 1].map((rowIdx) => (
            <div
              className="marquee build-target"
              key={rowIdx}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div className={`marquee-track ${paused ? 'is-paused' : ''}`}>
                {(rowIdx ? [...marqueeRow].reverse() : marqueeRow).map(([title, issuer, date], idx) => (
                  <div className="badge" key={`${rowIdx}-${idx}`}>
                    <b>{title}</b>
                    <span>{issuer}</span>
                    <small className="mono">{date}</small>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. TECH STACK */}
      <section id="stack" className="full stack">
        <div className="wrap" style={{ paddingTop: 0 }}>
          <Title>Tools, technologies &amp; frameworks</Title>
        </div>
        <StackMarquee />
      </section>

      {/* 7. ACHIEVEMENTS & ACADEMICS ACCORDION */}
      <section id="extras" className="wrap">
        <Title>Academics, leadership &amp; research</Title>
        {achievements.map((a, i) => (
          <div className="card ach build-target" key={a.title}>
            <button
              type="button"
              onClick={() => setOpenAcc(openAcc === i ? -1 : i)}
              aria-expanded={openAcc === i}
            >
              <h3>{a.title}</h3>
              <span className="mono">{a.date}</span>
              <em aria-hidden="true">{openAcc === i ? '−' : '+'}</em>
            </button>
            <div className="ach-body" style={{ height: i === 0 ? 'auto' : 0, overflow: 'hidden' }}>
              <p>{a.body}</p>
            </div>
          </div>
        ))}
      </section>

      {/* 8. RESUME & CORE PRINCIPLES */}
      <section id="resume" className="wrap">
        <Title>Resume &amp; engineering principles</Title>

        <a
          className="card resume magnetic build-target"
          href={profile.resumePath}
          target="_blank"
          rel="noreferrer"
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '16px', alignItems: 'center' }}>
            <div>
              <span className="mono">Official Resume · PDF</span>
              <h3 style={{ marginTop: '6px' }}>{profile.fullName} — Master Resume</h3>
              <p>
                {education.degree} · {education.institution} ({education.cgpa} CGPA, {education.sem7Sgpa} Sem 7 SGPA)
              </p>
            </div>
            <span className="btn sm">Open PDF ↗</span>
          </div>
        </a>

        <div className="grid4">
          {principles.map((pr, idx) => (
            <article key={pr.title} className="card principle-card build-target">
              <span className="mono" style={{ display: 'block', marginBottom: '10px' }}>
                0{idx + 1}
              </span>
              <h3>{pr.title}</h3>
              <p>{pr.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 9. CONTACT */}
      <section id="contact" className="wrap">
        <Title>Have a role or project in mind?</Title>
        <div className="contact-grid">
          <form className="card form build-target" onSubmit={handleSubmit}>
            <input name="name" placeholder="Name" aria-label="Your name" required />
            <input name="email" type="email" placeholder="Email" aria-label="Your email" required />
            <textarea name="message" rows={5} placeholder="Message" aria-label="Your message" required />
            <button type="submit" className="btn magnetic">
              Send message
            </button>
            <small role="status" className="mono">
              {sent}
            </small>
          </form>

          <div className="contact-cards">
            <div className="card contact-item build-target">
              <div>
                <span className="mono">Primary Email</span>
                <strong>{profile.email}</strong>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => handleCopy(profile.email, 'email')}
              >
                {copied === 'email' ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="card contact-item build-target">
              <div>
                <span className="mono">Location</span>
                <strong>{profile.location}</strong>
              </div>
              <span className="mono" style={{ color: 'var(--acc)' }}>
                2026 Grad
              </span>
            </div>
          </div>
        </div>

        <div className="socials build-target">
          <a href={`mailto:${profile.email}`}>Email</a>
          <a href={profile.links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={profile.resumePath} target="_blank" rel="noreferrer">
            Resume PDF
          </a>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="wrap foot build-target">
        <p>{profile.tagline}</p>
        <p className="mono">
          {profile.location} · {profile.availability}
        </p>
        <small>© {new Date().getFullYear()} {profile.fullName}</small>
      </footer>

      {/* Case Study Modal */}
      {selectedProject && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          onClick={() => setSelectedProject(null)}
        >
          <div className="modal-panel" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="mono">
                  {selectedProject.category} · {selectedProject.period}
                </span>
                <h3 style={{ fontSize: '28px', marginTop: '6px' }}>{selectedProject.title}</h3>
                <p style={{ color: 'var(--mut)', marginTop: '6px' }}>{selectedProject.tagline}</p>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setSelectedProject(null)}
                aria-label="Close case study"
              >
                Close ✕
              </button>
            </div>

            <div className="modal-block">
              <h4>Problem</h4>
              <p style={{ color: 'var(--mut)' }}>{selectedProject.problem}</p>
            </div>

            <div className="modal-block">
              <h4>Solution</h4>
              <p style={{ color: 'var(--mut)' }}>{selectedProject.solution}</p>
            </div>

            <div className="modal-block">
              <h4>System Architecture</h4>
              <div className="modal-arch">{selectedProject.architecture}</div>
            </div>

            {HUD_ACTIONS[selectedProject.id] && (
              <div className="modal-block">
                <h4>Hand-Tracking HUD</h4>
                <HandHud key={selectedProject.id} actions={HUD_ACTIONS[selectedProject.id]} />
              </div>
            )}

            {selectedProject.id === 'apexmedlaw' && (
              <div className="modal-block">
                <h4>Document → Timeline Extraction</h4>
                <DocTimelineDemo events={APEXMEDLAW_SAMPLE_EVENTS} />
              </div>
            )}

            <div className="proj-metrics">
              {selectedProject.metrics.map((m) => (
                <div key={m.label} className="proj-metric">
                  <b>{m.value}</b>
                  <span>{m.label}</span>
                </div>
              ))}
            </div>

            <ul className="pills" style={{ marginTop: 0 }}>
              {selectedProject.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
