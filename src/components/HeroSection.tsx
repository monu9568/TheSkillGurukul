import { ArrowRight, MapPin, MonitorSmartphone, Phone } from 'lucide-react';
import { WhatsAppIcon } from './BrandIcons';
import { useTsgStore } from '../context/TsgStoreContext';
import { buildChatWhatsAppUrl, buildDemoWhatsAppUrl } from '../data/tsgContent';
import { LiveEditBadge, type EditableSectionKey } from './cms/LiveEditBadge';
import { TransformationStoryCard } from './TransformationStoryCard';
import './hero.css';

interface HeroSectionProps {
  onEditSection: (key: EditableSectionKey) => void;
}

export function HeroSection({ onEditSection }: HeroSectionProps) {
  const { siteContent } = useTsgStore();
  const { hero, contact } = siteContent;
  const demoUrl = buildDemoWhatsAppUrl(contact.whatsappDigits);
  const chatUrl = buildChatWhatsAppUrl(contact.whatsappDigits);

  return (
    <section id="home" className="hero" aria-labelledby="hero-heading">
      <div className="container">
        <LiveEditBadge sectionKey="hero" label="Hero & Story" onEditSection={onEditSection} />
        <div className="hero-grid">
          <div>
            <a href="#contact" className="hero-badge">
              <span className="hero-badge-dot" aria-hidden="true" />
              <span>{hero.badgeText}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </a>

            <h1 id="hero-heading" className="hero-title">
              {hero.titleStart} <span className="brand-accent">{hero.titleAccent}</span>
            </h1>

            <p className="hero-subtitle">{hero.subtitle}</p>

            <div className="btn-row">
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--full-mobile"
              >
                <span>{hero.primaryCta}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </a>

              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp btn--full-mobile"
              >
                <WhatsAppIcon size={18} />
                <span>{hero.secondaryCta}</span>
              </a>
            </div>

            <p className="hero-note">{hero.note}</p>

            <div className="hero-meta-bar">
              <span className="hero-meta-item">
                <MonitorSmartphone size={16} color="var(--brand)" aria-hidden="true" />
                <span>{hero.metaMode}</span>
              </span>
              <span className="hero-meta-divider" aria-hidden="true" />
              <a href="#contact" className="hero-meta-item">
                <MapPin size={16} color="var(--brand)" aria-hidden="true" />
                <span>{hero.metaLocation}</span>
              </a>
              <span className="hero-meta-divider" aria-hidden="true" />
              <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="hero-meta-item">
                <Phone size={16} color="var(--brand)" aria-hidden="true" />
                <span>{hero.metaCall}</span>
              </a>
            </div>
          </div>

          <TransformationStoryCard />
        </div>
      </div>
    </section>
  );
}
