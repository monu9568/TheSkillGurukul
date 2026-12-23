import { useState } from 'react';
import { CalendarCheck, ExternalLink, Presentation, Star, Users } from 'lucide-react';
import { useTsgStore } from '../context/TsgStoreContext';
import { buildWhatsAppMessageUrl, copyMessageQuietly } from '../data/tsgContent';
import { GoogleGIcon, WhatsAppIcon } from './BrandIcons';
import { LiveEditBadge, type EditableSectionKey } from './cms/LiveEditBadge';
import './sections.css';

interface StoriesAndExperienceSectionProps {
  onEditSection: (key: EditableSectionKey) => void;
}

export function StoriesAndExperienceSection({ onEditSection }: StoriesAndExperienceSectionProps) {
  const { siteContent } = useTsgStore();
  const { reviews, experience, programs, contact } = siteContent;
  const [activeExpIndex, setActiveExpIndex] = useState(0);

  const safeIdx = activeExpIndex < experience.items.length ? activeExpIndex : 0;
  const activeExp = experience.items[safeIdx];

  const expMessage = activeExp
    ? `Hi The Skill Gurukul, I want to experience "${activeExp.title}" (${activeExp.tag}) in a FREE 1-to-1 demo. Please share available timings.`
    : 'Hi The Skill Gurukul, I want to book my FREE 1-to-1 demo.';
  const expUrl = buildWhatsAppMessageUrl(contact.whatsappDigits, expMessage);

  const ieltsMessage =
    'Hi The Skill Gurukul, I want to book my FREE 1-to-1 demo and enquire about IELTS Preparation. Please share batch timings and fee details.';
  const ieltsUrl = buildWhatsAppMessageUrl(contact.whatsappDigits, ieltsMessage);

  return (
    <>
      <section id="stories" className="section section--soft" aria-labelledby="reviews-heading">
        <div className="container">
          <LiveEditBadge sectionKey="reviews" label="Testimonials" onEditSection={onEditSection} />
          <div className="faq-header-row">
            <div>
              <span className="eyebrow">
                <GoogleGIcon size={14} />
                <span>{reviews.eyebrow}</span>
              </span>
              <h2 id="reviews-heading" className="section-title">
                {reviews.title}
              </h2>
              <p className="section-subtitle">{reviews.subtitle}</p>
            </div>
            <a
              href={reviews.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline btn--full-mobile"
            >
              <GoogleGIcon size={16} />
              <span>{reviews.googleButtonLabel}</span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>

          <div
            className="snap-track snap-track--grid-desktop"
            role="region"
            aria-label="Student testimonials from Google Reviews"
            tabIndex={0}
          >
            {reviews.items.map((review) => (
              <article key={review.author} className="review-card">
                <div>
                  <div className="review-stars" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={16} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  <h3 className="review-headline">&ldquo;{review.quote}&rdquo;</h3>
                  <p className="review-body">{review.body}</p>
                </div>

                <div className="review-author-row">
                  <span className="review-avatar" aria-hidden="true">
                    {review.initials}
                  </span>
                  <span>
                    <span className="review-author-name">{review.author}</span>
                    <span className="review-author-meta">
                      Google Review · {review.timeAgo}
                    </span>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white" aria-labelledby="experience-heading">
        <div className="container">
          <LiveEditBadge
            sectionKey="experience"
            label="TSG Experience"
            onEditSection={onEditSection}
          />
          <header className="section-header">
            <span className="eyebrow">{experience.eyebrow}</span>
            <h2 id="experience-heading" className="section-title">
              {experience.title}
            </h2>
            <p className="section-subtitle">{experience.subtitle}</p>
          </header>

          <div className="experience-tabs" role="tablist" aria-label="Inside TSG highlights">
            {experience.items.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                role="tab"
                aria-selected={safeIdx === idx}
                className="experience-tab"
                onClick={() => setActiveExpIndex(idx)}
              >
                {item.title}
              </button>
            ))}
          </div>

          {activeExp && (
            <div className="experience-showcase" role="tabpanel" aria-label={activeExp.title}>
              <div>
                <span className="eyebrow">{activeExp.tag}</span>
                <h3 className="section-title">{activeExp.title}</h3>
                <p className="section-subtitle" style={{ marginBlockEnd: '1.5rem' }}>
                  {activeExp.detail}
                </p>
                <a
                  href={expUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary btn--full-mobile"
                  onClick={() => copyMessageQuietly(expMessage)}
                >
                  <CalendarCheck size={17} aria-hidden="true" />
                  <span>{experience.ctaLabel}</span>
                </a>
              </div>

              <div className="experience-visual">
                <img
                  src={
                    safeIdx % 2 === 0
                      ? '/images/story-3-practice.jpg'
                      : '/images/story-4-confident.jpg'
                  }
                  alt={`${activeExp.title} at The Skill Gurukul`}
                  loading="lazy"
                  width={560}
                  height={420}
                  style={{ borderRadius: '0.75rem', width: '100%', height: 'auto' }}
                />
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBlockStart: '0.85rem',
                    fontSize: '0.875rem',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Users size={15} color="var(--brand)" aria-hidden="true" />
                    Small Batch Focus
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Presentation size={15} color="var(--whatsapp)" aria-hidden="true" />
                    {activeExp.metric}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="programs" className="section section--soft" aria-labelledby="programs-heading">
        <div className="container">
          <LiveEditBadge sectionKey="programs" label="Programs" onEditSection={onEditSection} />
          <header className="section-header">
            <span className="eyebrow">{programs.eyebrow}</span>
            <h2 id="programs-heading" className="section-title">
              {programs.title}
            </h2>
            <p className="section-subtitle">{programs.subtitle}</p>
          </header>

          <div className="card-grid-container">
            <div className="card-grid card-grid--3">
              {programs.items.map((program) => {
                const progMsg = `Hi The Skill Gurukul, I want to enquire about the "${program.title}" program (${program.badge}) and book my FREE 1-to-1 demo. Please share available timings.`;
                const progUrl = buildWhatsAppMessageUrl(contact.whatsappDigits, progMsg);

                return (
                  <article key={program.title} className="program-card reveal-item">
                    <div>
                      <span className="program-badge">{program.badge}</span>
                      <h3 style={{ marginBlock: '0.75rem 0.5rem', fontSize: '1.2rem' }}>
                        {program.title}
                      </h3>
                      <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                        {program.description}
                      </p>
                    </div>
                    <a
                      href={progUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline"
                      onClick={() => copyMessageQuietly(progMsg)}
                    >
                      <WhatsAppIcon size={16} />
                      <span>{programs.cardCtaLabel}</span>
                    </a>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="ielts-callout">
            <span>{programs.ieltsText}</span>
            <a
              href={ieltsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary btn--full-mobile"
              onClick={() => copyMessageQuietly(ieltsMessage)}
            >
              <span>{programs.ieltsCtaLabel}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
