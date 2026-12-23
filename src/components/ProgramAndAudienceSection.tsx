import {
  Briefcase,
  CalendarCheck,
  GraduationCap,
  HeartHandshake,
  MessageSquareText,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { useTsgStore } from '../context/TsgStoreContext';
import { buildDemoWhatsAppUrl, buildWhatsAppMessageUrl, copyMessageQuietly } from '../data/tsgContent';
import { LiveEditBadge, type EditableSectionKey } from './cms/LiveEditBadge';
import './sections.css';

const AUDIENCE_ICONS = [GraduationCap, Briefcase, TrendingUp, Sparkles];
const WHY_ICONS = [
  MessageSquareText,
  Users,
  UserCheck,
  Target,
  Briefcase,
  HeartHandshake,
];

interface ProgramAndAudienceSectionProps {
  onEditSection: (key: EditableSectionKey) => void;
}

export function ProgramAndAudienceSection({ onEditSection }: ProgramAndAudienceSectionProps) {
  const { siteContent } = useTsgStore();
  const { coreProgram, audience, whyTsg, contact } = siteContent;
  const demoUrl = buildDemoWhatsAppUrl(contact.whatsappDigits);
  const coreProgramMessage = `Hi The Skill Gurukul, I want to book my FREE 1-to-1 demo for the "${coreProgram.title}". Please share batch timings and fee details.`;
  const coreProgramUrl = buildWhatsAppMessageUrl(contact.whatsappDigits, coreProgramMessage);

  return (
    <>
      <section className="section section--white" aria-labelledby="core-program-heading">
        <div className="container">
          <LiveEditBadge
            sectionKey="coreProgram"
            label="90-Day Program"
            onEditSection={onEditSection}
          />
          <div className="core-program-box">
            <div className="core-program-top">
              <div>
                <span className="eyebrow">{coreProgram.eyebrow}</span>
                <h2 id="core-program-heading" className="section-title">
                  {coreProgram.title}
                </h2>
                <p className="section-subtitle">{coreProgram.subtitle}</p>
              </div>
              <a
                href={coreProgramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--full-mobile"
                onClick={() => copyMessageQuietly(coreProgramMessage)}
              >
                <CalendarCheck size={17} aria-hidden="true" />
                <span>{coreProgram.ctaLabel}</span>
              </a>
            </div>

            <div className="core-metrics-grid">
              {coreProgram.highlights.map((item) => (
                <div key={item.title} className="core-metric-card">
                  <span className="core-metric-title">{item.title}</span>
                  <span className="core-metric-sub">{item.subtitle}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--soft" aria-labelledby="who-heading">
        <div className="container">
          <LiveEditBadge sectionKey="audience" label="Who It Is For" onEditSection={onEditSection} />
          <header className="section-header">
            <span className="eyebrow">{audience.eyebrow}</span>
            <h2 id="who-heading" className="section-title">
              {audience.title}
            </h2>
          </header>

          <div className="card-grid-container">
            <div className="card-grid card-grid--4">
              {audience.items.map((group, idx) => {
                const Icon = AUDIENCE_ICONS[idx % AUDIENCE_ICONS.length];
                const groupMsg = `Hi The Skill Gurukul, I am looking for spoken English & communication classes (${group.title} — ${group.description}). Please share FREE 1-to-1 demo timings.`;
                const groupUrl = buildWhatsAppMessageUrl(contact.whatsappDigits, groupMsg);
                return (
                  <a
                    key={group.title}
                    href={groupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="feature-card feature-card--interactive reveal-item"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                    onClick={() => copyMessageQuietly(groupMsg)}
                  >
                    <span className="feature-icon-box" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <h3>{group.title}</h3>
                    <p>{group.description}</p>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="why" className="section section--white" aria-labelledby="why-heading">
        <div className="container">
          <LiveEditBadge sectionKey="whyTsg" label="Why TSG" onEditSection={onEditSection} />
          <header className="section-header">
            <span className="eyebrow">{whyTsg.eyebrow}</span>
            <h2 id="why-heading" className="section-title">
              {whyTsg.title}
            </h2>
            <p className="section-subtitle">{whyTsg.subtitle}</p>
          </header>

          <div className="card-grid-container">
            <div className="card-grid card-grid--3">
              {whyTsg.items.map((pillar, idx) => {
                const Icon = WHY_ICONS[idx % WHY_ICONS.length];
                return (
                  <article key={pillar.title} className="feature-card reveal-item">
                    <span className="feature-icon-box" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.description}</p>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="btn-row" style={{ marginBlockStart: '2rem' }}>
            <a
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--full-mobile"
            >
              <CalendarCheck size={17} aria-hidden="true" />
              <span>{whyTsg.ctaLabel}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
