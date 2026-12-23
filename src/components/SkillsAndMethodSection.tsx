import { useState } from 'react';
import { CalendarCheck, ChevronRight } from 'lucide-react';
import { useTsgStore } from '../context/TsgStoreContext';
import { buildWhatsAppMessageUrl, copyMessageQuietly } from '../data/tsgContent';
import { LiveEditBadge, type EditableSectionKey } from './cms/LiveEditBadge';
import './sections.css';

interface SkillsAndMethodSectionProps {
  onEditSection: (key: EditableSectionKey) => void;
}

export function SkillsAndMethodSection({ onEditSection }: SkillsAndMethodSectionProps) {
  const { siteContent } = useTsgStore();
  const { skillsDeveloped, method, contact } = siteContent;
  const [activeMethodStep, setActiveMethodStep] = useState(0);

  const safeStep = activeMethodStep < method.steps.length ? activeMethodStep : 0;
  const activeStepData = method.steps[safeStep];

  const methodMessage = activeStepData
    ? `Hi The Skill Gurukul, I want to try your "${activeStepData.step}: ${activeStepData.title}" method in a FREE 1-to-1 demo. Please share available timings.`
    : 'Hi The Skill Gurukul, I want to book my FREE 1-to-1 demo.';
  const methodUrl = buildWhatsAppMessageUrl(contact.whatsappDigits, methodMessage);

  return (
    <>
      <section className="section section--soft" aria-labelledby="develop-heading">
        <div className="container">
          <LiveEditBadge
            sectionKey="skillsDeveloped"
            label="Skills Developed"
            onEditSection={onEditSection}
          />
          <header className="section-header">
            <span className="eyebrow">{skillsDeveloped.eyebrow}</span>
            <h2 id="develop-heading" className="section-title">
              {skillsDeveloped.title}
            </h2>
            <p className="section-subtitle">{skillsDeveloped.subtitle}</p>
          </header>

          <div className="card-grid-container">
            <div className="card-grid card-grid--3">
              {skillsDeveloped.items.map((skill) => {
                const skillMsg = `Hi The Skill Gurukul, I want to improve my "${skill.title}" (${skill.description}) and book a FREE 1-to-1 demo. Please share available timings.`;
                const skillUrl = buildWhatsAppMessageUrl(contact.whatsappDigits, skillMsg);
                return (
                  <a
                    key={skill.num}
                    href={skillUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="feature-card feature-card--interactive reveal-item"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                    onClick={() => copyMessageQuietly(skillMsg)}
                  >
                    <span className="feature-num">{skill.num}</span>
                    <h3>{skill.title}</h3>
                    <p>{skill.description}</p>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="method" className="section section--tint" aria-labelledby="method-heading">
        <div className="container">
          <LiveEditBadge sectionKey="method" label="How TSG Teaches" onEditSection={onEditSection} />
          <header className="section-header">
            <span className="eyebrow">{method.eyebrow}</span>
            <h2 id="method-heading" className="section-title">
              {method.titleStart} <span className="brand-accent">{method.titleAccent}</span>{' '}
              {method.titleEnd}
            </h2>
            <p className="section-subtitle">{method.subtitle}</p>
          </header>

          <div className="method-layout">
            <div className="method-steps" role="group" aria-label="TSG 5-step teaching cycle">
              {method.steps.map((item, idx) => {
                const isActive = safeStep === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    className={`method-step-btn ${isActive ? 'is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveMethodStep(idx)}
                  >
                    <span className="method-step-left">
                      <span className="method-step-badge">{item.step}</span>
                      <span>
                        <span className="method-step-title">{item.title}</span>
                        <span className="method-step-desc">{item.description}</span>
                      </span>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            {activeStepData && (
              <div className="transformation-card" aria-live="polite">
                <div>
                  <span className="eyebrow" style={{ marginBlockEnd: '0.5rem' }}>
                    {activeStepData.step}: {activeStepData.title}
                  </span>
                  <h3 style={{ fontSize: '1.35rem', marginBlockEnd: '0.35rem' }}>
                    How this step transforms your speaking
                  </h3>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    {activeStepData.takeaway}
                  </p>
                </div>

                <div className="transformation-compare">
                  <div className="compare-box compare-box--before">
                    <span className="compare-label">Before TSG</span>
                    <p style={{ margin: 0 }}>{activeStepData.before}</p>
                  </div>
                  <div className="compare-box compare-box--after">
                    <span className="compare-label">With TSG</span>
                    <p style={{ margin: 0 }}>{activeStepData.after}</p>
                  </div>
                </div>

                <a
                  href={methodUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary"
                  onClick={() => copyMessageQuietly(methodMessage)}
                >
                  <CalendarCheck size={17} aria-hidden="true" />
                  <span>{method.ctaLabel}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
