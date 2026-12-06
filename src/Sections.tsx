import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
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
  stack,
} from './data';

const Title = ({ children }: { children: string }) => (
  <h2 className="section-title build-target">
    <span className="mask">
      <span className="rise">{children}</span>
    </span>
  </h2>
);

type LabCategory = 'All' | 'AI & Agents' | 'Full-Stack' | 'Hardware/Systems';

export default function Sections() {
  const ref = useRef<HTMLDivElement>(null);
  const [openAcc, setOpenAcc] = useState<number>(0);
  const [paused, setPaused] = useState(false);
  const [sent, setSent] = useState('');
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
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

  // Notify the Figma swarm to scan & build any newly rendered lab cards when filter changes
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('swarm:scan'));
  }, [labFilter]);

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

      // Counter-directional certification marquees
      gsap.utils.toArray<HTMLElement>('.marquee-track').forEach((track, i) => {
        gsap.to(track, {
          xPercent: i % 2 ? 50 : -50,
          duration: 42,
          ease: 'none',
          repeat: -1,
          ...(i % 2 ? { startAt: { xPercent: -50 } } : {}),
        });
      });

      // Trigger count-up & segment bar when the impact card itself is built by an agent
      const onBuilt = (evt: Event) => {
        const target = (evt as CustomEvent<HTMLElement>).detail;
        if (!target) return;

        if (target.classList.contains('lc-card')) {
          target.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
            const goal = Number(el.dataset.count || 0);
            const suffix = el.dataset.suffix || '';
            const prefix = el.dataset.prefix || '';
            const counter = { v: 0 };
            gsap.to(counter, {
              v: goal,
              duration: 1.3,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = `${prefix}${Math.round(counter.v).toLocaleString()}${suffix}`;
              },
            });
          });
          gsap.from(target.querySelectorAll('.seg'), {
            scaleX: 0,
            transformOrigin: 'left',
            stagger: 0.14,
            duration: 0.85,
            ease: 'power3.out',
          });
        }
      };

      window.addEventListener('swarm:built', onBuilt);
      return () => {
        window.removeEventListener('swarm:built', onBuilt);
      };
    },
    { scope: ref }
  );

  // Pause / play certification marquees
  useGSAP(() => {
    gsap.getTweensOf('.marquee-track').forEach((t) => t.timeScale(paused ? 0 : 1));
  }, [paused]);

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

  const handleCopy = (val: string, type: 'email' | 'phone') => {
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
      <section id="home" className="hero" data-swarm-section="hero">
        <div className="hero-eyebrow build-target">
          <span className="mono">{profile.role}</span>
          <span className="status-pill">
            <i className="status-dot" aria-hidden="true" />
            {profile.availability}
          </span>
        </div>

        <h1 className="build-target">
          <span className="mask">
            <span className="rise">{profile.name}</span>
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
      <section id="projects" className="wrap" data-swarm-section="projects">
        <Title>Featured projects</Title>
        <div className="grid2">
          {projects.map((p) => (
            <article key={p.id} className="card tilt proj-card build-target">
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
            </article>
          ))}
        </div>
        <a className="link build-target" href={profile.links.github} target="_blank" rel="noreferrer">
          View all projects on GitHub →
        </a>
      </section>

      {/* 3. VERIFIED IMPACT & SYSTEMS LAB */}
      <section id="impact" className="wrap" data-swarm-section="impact">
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
              <article key={item.id} className="card lab-card build-target">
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
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. EXPERIENCE */}
      <section id="experience" className="wrap" data-swarm-section="experience">
        <Title>Experience</Title>
        <div className="timeline">
          <div className="rail" aria-hidden="true">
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
      <section id="certifications" className="full" data-swarm-section="certifications">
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

        <div className="build-target">
          {[0, 1].map((rowIdx) => (
            <div
              className="marquee"
              key={rowIdx}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div className="marquee-track">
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
      <section id="stack" className="wrap stack" data-swarm-section="stack">
        <Title>Tools, technologies &amp; frameworks</Title>
        {Object.entries(stack).map(([group, items]) => (
          <div key={group} className="group build-target">
            <h4 className="mono">{group}</h4>
            <ul className="pills big interactive">
              {items.map((tech) => (
                <li className="pill" key={tech}>
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* 7. ACHIEVEMENTS & ACADEMICS ACCORDION */}
      <section id="extras" className="wrap" data-swarm-section="extras">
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
      <section id="resume" className="wrap" data-swarm-section="resume">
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
      <section id="contact" className="wrap" data-swarm-section="contact">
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
                <span className="mono">Direct Phone / WhatsApp</span>
                <strong>{profile.phone}</strong>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => handleCopy(profile.phone, 'phone')}
              >
                {copied === 'phone' ? 'Copied' : 'Copy'}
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
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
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
