import { useState } from 'react';
import { ArrowRight, CalendarCheck, Check } from 'lucide-react';
import { useTsgStore } from '../context/TsgStoreContext';
import {
  buildChatWhatsAppUrl,
  buildDemoWhatsAppUrl,
  buildWhatsAppMessageUrl,
  copyMessageQuietly,
} from '../data/tsgContent';
import { WhatsAppIcon } from './BrandIcons';
import { LiveEditBadge, type EditableSectionKey } from './cms/LiveEditBadge';
import './sections.css';

interface ChallengesAndDemoSectionProps {
  onEditSection: (key: EditableSectionKey) => void;
}

export function ChallengesAndDemoSection({ onEditSection }: ChallengesAndDemoSectionProps) {
  const { siteContent } = useTsgStore();
  const { challenges, demoWalkthrough, contact } = siteContent;
  const [selectedIndexes, setSelectedIndexes] = useState<number[]>([0, 1]);

  const selectedStatements = challenges.items.filter((_, idx) => selectedIndexes.includes(idx));
  const selectedChallengesMessage =
    selectedStatements.length > 0
      ? `Hi The Skill Gurukul, I want to book my FREE 1-to-1 demo. My main speaking challenges are:\n${selectedStatements
          .map((s) => `• ${s}`)
          .join('\n')}\nPlease share available timings.`
      : 'Hi The Skill Gurukul, I want to book my FREE 1-to-1 demo. Please share available timings.';

  const selectedChallengesUrl = buildWhatsAppMessageUrl(
    contact.whatsappDigits,
    selectedChallengesMessage,
  );
  const demoUrl = buildDemoWhatsAppUrl(contact.whatsappDigits);
  const chatUrl = buildChatWhatsAppUrl(contact.whatsappDigits);

  const toggleChallenge = (index: number) => {
    setSelectedIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  return (
    <>
      <section className="section section--soft" aria-labelledby="challenges-heading">
        <div className="container">
          <LiveEditBadge
            sectionKey="challenges"
            label="Challenges Section"
            onEditSection={onEditSection}
          />
          <header className="section-header">
            <span className="eyebrow">{challenges.eyebrow}</span>
            <h2 id="challenges-heading" className="section-title">
              {challenges.titleStart}{' '}
              <span className="brand-accent">{challenges.titleAccent}</span>
            </h2>
            <p className="section-subtitle">{challenges.subtitle}</p>
          </header>

          <div className="pain-grid" role="group" aria-label="Common speaking challenges">
            {challenges.items.map((statement, idx) => {
              const isSelected = selectedIndexes.includes(idx);
              const singleMsg = `Hi The Skill Gurukul, I relate to: "${statement}". I want to book my FREE 1-to-1 demo — please share available timings.`;
              const singleUrl = buildWhatsAppMessageUrl(contact.whatsappDigits, singleMsg);

              return (
                <div
                  key={`${idx}-${statement}`}
                  className={`pain-card reveal-item ${isSelected ? 'is-selected' : ''}`}
                  style={{ justifyContent: 'space-between', padding: 0 }}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleChallenge(idx)}
                    style={{
                      flex: 1,
                      minInlineSize: 0,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.85rem',
                      padding: '1rem 0.75rem 1rem 1.15rem',
                      border: 0,
                      background: 'transparent',
                      textAlign: 'start',
                      font: 'inherit',
                      color: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    <span className="pain-check" aria-hidden="true">
                      <Check size={15} strokeWidth={3} />
                    </span>
                    <span className="pain-text">{statement}</span>
                  </button>

                  <a
                    href={singleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Enquire on WhatsApp about: ${statement}`}
                    title="Copy & send on WhatsApp"
                    onClick={() => copyMessageQuietly(singleMsg)}
                    style={{
                      display: 'inline-grid',
                      placeItems: 'center',
                      alignSelf: 'center',
                      marginInlineEnd: '0.85rem',
                      inlineSize: '2.25rem',
                      blockSize: '2.25rem',
                      borderRadius: '50%',
                      background: '#dcfce7',
                      color: '#16a34a',
                      flexShrink: 0,
                      textDecoration: 'none',
                    }}
                  >
                    <WhatsAppIcon size={16} />
                  </a>
                </div>
              );
            })}
          </div>

          <div className="pain-footer">
            <p className="pain-selection-note">
              {selectedIndexes.length > 0
                ? `${selectedIndexes.length} focus area${selectedIndexes.length > 1 ? 's' : ''} selected — we address these directly in your free demo.`
                : 'Select any challenges above or book your free 1-to-1 assessment.'}
            </p>
            <a
              href={selectedChallengesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--full-mobile"
              onClick={() => copyMessageQuietly(selectedChallengesMessage)}
            >
              <CalendarCheck size={17} aria-hidden="true" />
              <span>{challenges.ctaLabel}</span>
            </a>
          </div>
        </div>
      </section>

      <section
        id="demo-walkthrough"
        className="section section--white"
        aria-labelledby="demo-steps-heading"
      >
        <div className="container">
          <LiveEditBadge
            sectionKey="demoWalkthrough"
            label="Demo Walkthrough"
            onEditSection={onEditSection}
          />
          <header className="section-header">
            <span className="eyebrow">{demoWalkthrough.eyebrow}</span>
            <h2 id="demo-steps-heading" className="section-title">
              {demoWalkthrough.title}
            </h2>
            <p className="section-subtitle">{demoWalkthrough.subtitle}</p>
          </header>

          <div className="demo-steps-grid">
            {demoWalkthrough.steps.map((item) => (
              <article key={item.step} className="step-card reveal-item">
                <span className="step-number" aria-hidden="true">
                  {item.step}
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>

          <div className="btn-row">
            <a
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--full-mobile"
              onClick={() =>
                copyMessageQuietly(
                  'Hi, I want to book my FREE 1-to-1 demo with The Skill Gurukul. Please share the available timings.',
                )
              }
            >
              <span>{demoWalkthrough.primaryCta}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a
              href={chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--whatsapp btn--full-mobile"
            >
              <WhatsAppIcon size={18} />
              <span>{demoWalkthrough.secondaryCta}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
