import { CalendarCheck, ExternalLink, Phone } from 'lucide-react';
import { GoogleGIcon, GoogleMapsPinIcon, InstagramIcon, WhatsAppIcon } from './BrandIcons';
import { useTsgStore } from '../context/TsgStoreContext';
import { buildChatWhatsAppUrl, buildDemoWhatsAppUrl, NAV_LINKS } from '../data/tsgContent';
import { LiveEditBadge, type EditableSectionKey } from './cms/LiveEditBadge';
import './sections.css';

interface FooterAndMobileBarProps {
  onEditSection: (key: EditableSectionKey) => void;
}

export function FooterAndMobileBar({ onEditSection }: FooterAndMobileBarProps) {
  const { siteContent, isAdminAuthenticated } = useTsgStore();
  const { brand, visit, contact, programs, reviews, footer } = siteContent;
  const demoUrl = buildDemoWhatsAppUrl(contact.whatsappDigits);
  const chatUrl = buildChatWhatsAppUrl(contact.whatsappDigits);

  return (
    <>
      <section className="section section--white" aria-labelledby="visit-heading">
        <div className="container">
          <LiveEditBadge sectionKey="visit" label="Visit Institute" onEditSection={onEditSection} />
          <div className="core-program-box" style={{ paddingBlock: '2rem' }}>
            <div className="core-program-top" style={{ marginBlockEnd: 0 }}>
              <div>
                <span className="eyebrow">{visit.eyebrow}</span>
                <h2 id="visit-heading" className="section-title">
                  {visit.title}
                </h2>
                <p style={{ marginBlockEnd: '0.35rem', color: 'var(--text-slate)', fontWeight: 500 }}>
                  {visit.addressLine}
                </p>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
                  {visit.hoursLine}
                </p>
              </div>
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--full-mobile"
              >
                <GoogleMapsPinIcon size={18} />
                <span>{visit.ctaLabel}</span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container">
          <LiveEditBadge sectionKey="brand" label="Brand & Footer" onEditSection={onEditSection} />
          <div className="footer-grid">
            <div>
              <div className="site-logo" style={{ marginBlockEnd: '0.875rem', color: '#ffffff' }}>
                <span className="site-logo-mark" aria-hidden="true">
                  {brand.shortMark}
                </span>
                <span className="site-logo-text">
                  <span>{brand.nameTop}</span>
                  <span className="site-logo-sub" style={{ color: '#94a3b8' }}>
                    {brand.nameBottom}
                  </span>
                </span>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#94a3b8', maxWidth: '34ch' }}>
                {brand.description}
              </p>
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp"
                style={{ marginBlockStart: '0.5rem' }}
              >
                <WhatsAppIcon size={17} />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            <div>
              <h3 className="footer-heading">Quick Links</h3>
              <ul className="footer-links">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">Programs</h3>
              <ul className="footer-links">
                {programs.items.map((prog) => (
                  <li key={prog.title}>
                    <a href="#programs">{prog.title}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">Contact</h3>
              <ul className="footer-links">
                <li>
                  <a href={`tel:${contact.phone.replace(/\s+/g, '')}`}>
                    <Phone size={14} style={{ marginInlineEnd: '0.45rem' }} aria-hidden="true" />
                    <span>{contact.phone}</span>
                  </a>
                </li>
                <li>
                  <a href={chatUrl} target="_blank" rel="noopener noreferrer" style={{ gap: '0.45rem' }}>
                    <WhatsAppIcon size={15} />
                    <span>WhatsApp Us</span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
                <li>
                  <a href={contact.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ gap: '0.45rem' }}>
                    <GoogleMapsPinIcon size={15} />
                    <span>{contact.address}</span>
                  </a>
                </li>
                <li>
                  <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" style={{ gap: '0.45rem' }}>
                    <InstagramIcon size={15} />
                    <span>{contact.instagramHandle}</span>
                  </a>
                </li>
                <li>
                  <a href={reviews.googleReviewsUrl} target="_blank" rel="noopener noreferrer" style={{ gap: '0.45rem' }}>
                    <GoogleGIcon size={15} />
                    <span>Google Reviews</span>
                  </a>
                </li>
                <li style={{ color: '#94a3b8', fontSize: '0.85rem', paddingTop: '0.35rem' }}>
                  {contact.hours}
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>{footer.copyright}</span>
            <span>{footer.motto}</span>
          </div>
        </div>
      </footer>

      <div className="mobile-sticky-bar" role="region" aria-label="Quick booking actions">
        <a
          href={demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--primary"
        >
          <CalendarCheck size={16} aria-hidden="true" />
          <span>Book Free Demo</span>
        </a>
        <a
          href={chatUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--whatsapp"
        >
          <WhatsAppIcon size={17} />
          <span>WhatsApp</span>
        </a>
      </div>

      {!isAdminAuthenticated && (
        <div className="desktop-floating-actions" role="region" aria-label="Quick contact actions">
          <a
            href={`tel:${contact.phone.replace(/\s+/g, '')}`}
            className="floating-circle-btn floating-circle-btn--call"
            aria-label={`Call ${contact.phone}`}
            title={`Call ${contact.phone}`}
          >
            <Phone size={20} aria-hidden="true" />
          </a>
          <a
            href={chatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="floating-circle-btn floating-circle-btn--wa"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
          >
            <WhatsAppIcon size={22} />
          </a>
        </div>
      )}
    </>
  );
}
