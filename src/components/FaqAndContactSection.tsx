import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CalendarCheck,
  Clock,
  ExternalLink,
  Mail,
  Phone,
} from 'lucide-react';
import { GoogleMapsPinIcon, WhatsAppIcon } from './BrandIcons';
import { useTsgStore } from '../context/TsgStoreContext';
import {
  buildChatWhatsAppUrl,
  buildDemoWhatsAppUrl,
  buildPersonalizedDemoWhatsAppUrl,
} from '../data/tsgContent';
import type { SessionSlot } from '../types/tsg';
import { LiveEditBadge, type EditableSectionKey } from './cms/LiveEditBadge';
import './sections.css';

interface FaqAndContactSectionProps {
  onEditSection: (key: EditableSectionKey) => void;
}

export function FaqAndContactSection({ onEditSection }: FaqAndContactSectionProps) {
  const { siteContent, addDemoRequest } = useTsgStore();
  const { faq, finalCta, contact } = siteContent;

  const [allExpanded, setAllExpanded] = useState(false);
  const accordionRef = useRef<HTMLElement>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [preferredSession, setPreferredSession] = useState<SessionSlot>('Evening (4 PM – 9 PM)');
  const [mode, setMode] = useState<'Offline' | 'Online'>('Offline');
  const [submittedInfo, setSubmittedInfo] = useState<{ name: string; mobile: string } | null>(null);

  const demoUrl = buildDemoWhatsAppUrl(contact.whatsappDigits);
  const chatUrl = buildChatWhatsAppUrl(contact.whatsappDigits);

  const handleToggleAllFaqs = () => {
    const container = accordionRef.current;
    if (!container) return;
    const nextState = !allExpanded;
    container.querySelectorAll('details').forEach((details) => {
      details.open = nextState;
    });
    setAllExpanded(nextState);
  };

  useEffect(() => {
    const container = accordionRef.current;
    if (!container) return;
    const onToggle = () => {
      const items = Array.from(container.querySelectorAll('details'));
      setAllExpanded(items.length > 0 && items.every((d) => d.open));
    };
    container.addEventListener('toggle', onToggle, { capture: true });
    return () => container.removeEventListener('toggle', onToggle, { capture: true });
  }, []);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap<Element, { interacted: boolean; blurred: boolean }>();

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.append(announcer);

    let announceTimer: number | undefined;
    let announcedField: Element | undefined;

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const spokenText = (node: HTMLElement) => {
      const copy = node.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy
        .querySelectorAll('[role="img"][aria-label]')
        .forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
      return (copy.textContent || '').replace(/\s+/g, ' ').trim();
    };

    const announceError = (el: HTMLInputElement) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const errorEl = document.getElementById(errorId);
      if (!errorEl) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      window.clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = window.setTimeout(() => {
        announcer.textContent = label + spokenText(errorEl);
      }, 500);
    };

    const syncField = (el: EventTarget | null, announce = false, forceFallbackCheck = false) => {
      if (!(el instanceof HTMLInputElement)) return;
      let isInvalid = false;

      if (supportsUserInvalid) {
        isInvalid = el.matches(':user-invalid');
      } else if (forceFallbackCheck) {
        isInvalid = !el.validity.valid;
        el.classList.toggle('user-invalid-fallback', isInvalid);
      }

      if (isInvalid) {
        if (announce) announceError(el);
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
      } else {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        if (announcedField === el) {
          window.clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    form.querySelectorAll('input').forEach((el) => syncField(el));

    const onBlur = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      const st = dirtyState.get(target) || { interacted: false, blurred: false };
      st.blurred = true;
      dirtyState.set(target, st);
      syncField(target, true, st.interacted);
    };

    const onInput = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      const st = dirtyState.get(target) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyState.set(target, st);
      if (target.hasAttribute('aria-invalid')) {
        syncField(target, false, st.blurred);
      }
    };

    const onInvalid = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement)) return;
      dirtyState.set(target, { interacted: true, blurred: true });
      syncField(target, false, true);
    };

    form.addEventListener('blur', onBlur, true);
    form.addEventListener('input', onInput);
    form.addEventListener('invalid', onInvalid, true);

    return () => {
      window.clearTimeout(announceTimer);
      announcer.remove();
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('invalid', onInvalid, true);
    };
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLInputElement>(':invalid');
      firstInvalid?.focus();
      form.reportValidity();
      return;
    }
    const cleanName = fullName.trim();
    const cleanMobile = mobile.trim();
    addDemoRequest({
      fullName: cleanName,
      mobile: cleanMobile,
      preferredSession,
      mode,
    });
    setSubmittedInfo({ name: cleanName, mobile: cleanMobile });
    setFullName('');
    setMobile('');
  };

  return (
    <>
      <section
        id="faq"
        ref={accordionRef}
        className="section section--white accordion"
        aria-labelledby="faq-heading"
      >
        <div className="container">
          <LiveEditBadge sectionKey="faq" label="FAQ Section" onEditSection={onEditSection} />
          <div className="faq-header-row">
            <div>
              <span className="eyebrow">{faq.eyebrow}</span>
              <h2 id="faq-heading" className="section-title">
                {faq.title}
              </h2>
              <p className="section-subtitle">{faq.subtitle}</p>
            </div>

            <div className="btn-row">
              <button
                type="button"
                className="btn btn--outline"
                aria-expanded={allExpanded}
                onClick={handleToggleAllFaqs}
              >
                {allExpanded ? 'Collapse all' : 'Expand all'}
              </button>
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp"
              >
                <WhatsAppIcon size={18} />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="accordion-list">
            {faq.items.map((item, idx) => (
              <details key={`${idx}-${item.question}`} className="accordion-item" open={idx === 0}>
                <summary className="accordion-summary">{item.question}</summary>
                <div className="accordion-body">
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="final-cta-heading">
        <div className="container">
          <LiveEditBadge sectionKey="finalCta" label="Final CTA" onEditSection={onEditSection} />
          <div className="final-cta-card">
            <h2
              id="final-cta-heading"
              className="section-title"
              style={{ maxWidth: '28ch', marginInline: 'auto' }}
            >
              {finalCta.title}
            </h2>
            <p
              className="section-subtitle"
              style={{ marginInline: 'auto', marginBlockEnd: '1.75rem' }}
            >
              {finalCta.subtitle}
            </p>
            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--full-mobile"
              >
                <CalendarCheck size={17} aria-hidden="true" />
                <span>{finalCta.primaryCta}</span>
              </a>
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp btn--full-mobile"
              >
                <WhatsAppIcon size={18} />
                <span>{finalCta.secondaryCta}</span>
              </a>
            </div>
            <p style={{ marginBlockStart: '0.875rem', fontSize: '0.9rem', color: 'var(--text-subtle)' }}>
              {finalCta.note}
            </p>
          </div>
        </div>
      </section>

      <section id="contact" className="section section--soft" aria-labelledby="contact-heading">
        <div className="container">
          <LiveEditBadge
            sectionKey="contact"
            label="Contact & Form"
            onEditSection={onEditSection}
          />
          <header className="section-header">
            <span className="eyebrow">{contact.eyebrow}</span>
            <h2 id="contact-heading" className="section-title">
              {contact.title}
            </h2>
            <p className="section-subtitle">{contact.subtitle}</p>
          </header>

          <div className="contact-grid">
            <div className="contact-info-list">
              <h3 style={{ marginBlockEnd: '0.25rem' }}>Visit or talk to us</h3>

              <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="contact-info-card">
                <span className="feature-icon-box" aria-hidden="true">
                  <Phone size={19} />
                </span>
                <span>
                  <strong style={{ display: 'block' }}>Phone</strong>
                  <span>{contact.phone}</span>
                </span>
              </a>

              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-info-card"
              >
                <span className="feature-icon-box" style={{ background: '#dcfce7', color: '#16a34a' }} aria-hidden="true">
                  <WhatsAppIcon size={20} />
                </span>
                <span>
                  <strong style={{ display: 'block' }}>WhatsApp</strong>
                  <span>{contact.phone}</span>
                </span>
              </a>

              <a href={`mailto:${contact.email}`} className="contact-info-card">
                <span className="feature-icon-box" aria-hidden="true">
                  <Mail size={19} />
                </span>
                <span>
                  <strong style={{ display: 'block' }}>Email</strong>
                  <span>{contact.email}</span>
                </span>
              </a>

              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-info-card"
              >
                <span className="feature-icon-box" style={{ background: '#f8fafc', border: '1px solid var(--border-subtle)' }} aria-hidden="true">
                  <GoogleMapsPinIcon size={20} />
                </span>
                <span>
                  <strong style={{ display: 'block' }}>Address</strong>
                  <span>{contact.address}</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      marginTop: '0.35rem',
                      color: 'var(--brand)',
                      fontWeight: 700,
                      fontSize: '0.875rem',
                    }}
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </span>
                </span>
              </a>

              <div className="contact-info-card">
                <span className="feature-icon-box" aria-hidden="true">
                  <Clock size={19} />
                </span>
                <span>
                  <strong style={{ display: 'block' }}>Business Hours</strong>
                  <span>{contact.hours}</span>
                </span>
              </div>
            </div>

            <div className="contact-form-card">
              <h3 id="demo-form-heading" style={{ marginBlockEnd: '0.25rem' }}>
                {contact.formHeading}
              </h3>
              <p style={{ marginBlockEnd: '0.5rem', color: 'var(--text-muted)' }}>
                {contact.formSubtitle}
              </p>
              <p className="form-required-note">Fields marked * are required.</p>

              <form ref={formRef} aria-labelledby="demo-form-heading" onSubmit={handleSubmit}>
                <div className="form-field">
                  <label htmlFor="demo-name" className="form-label">
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="demo-name"
                    name="fullName"
                    type="text"
                    className="form-input"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    enterKeyHint="next"
                    placeholder="Enter your full name"
                    data-error="demo-name-error"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                  <div id="demo-name-error" className="error-msg">
                    <span role="img" aria-label="Error" className="error-badge">
                      !
                    </span>
                    <span>Please enter your full name (at least 2 characters).</span>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="demo-mobile" className="form-label">
                    Mobile Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="demo-mobile"
                    name="mobile"
                    type="tel"
                    className="form-input"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="done"
                    pattern="[0-9+\-\s()]{10,16}"
                    placeholder="e.g. 98765 43210"
                    data-error="demo-mobile-error"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                  />
                  <div id="demo-mobile-error" className="error-msg">
                    <span role="img" aria-label="Error" className="error-badge">
                      !
                    </span>
                    <span>Please enter a valid 10-digit mobile number.</span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))',
                    gap: '0.75rem',
                    marginBlockEnd: '1.25rem',
                  }}
                >
                  <div>
                    <label htmlFor="demo-session" className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
                      Preferred Session
                    </label>
                    <select
                      id="demo-session"
                      className="form-input"
                      style={{ inlineSize: '100%' }}
                      value={preferredSession}
                      onChange={(e) => setPreferredSession(e.target.value as SessionSlot)}
                    >
                      <option value="Morning (9 AM – 12 PM)">Morning (9 AM – 12 PM)</option>
                      <option value="Afternoon (12 PM – 4 PM)">Afternoon (12 PM – 4 PM)</option>
                      <option value="Evening (4 PM – 9 PM)">Evening (4 PM – 9 PM)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="demo-mode" className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
                      Class Mode
                    </label>
                    <select
                      id="demo-mode"
                      className="form-input"
                      style={{ inlineSize: '100%' }}
                      value={mode}
                      onChange={(e) => setMode(e.target.value as 'Offline' | 'Online')}
                    >
                      <option value="Offline">Offline (Aliganj)</option>
                      <option value="Online">Online Live</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn--primary btn--full-mobile"
                  style={{ inlineSize: '100%' }}
                >
                  <CalendarCheck size={18} aria-hidden="true" />
                  <span>{contact.formButtonLabel}</span>
                </button>
              </form>

              {submittedInfo && (
                <div className="form-success-banner" role="status">
                  <strong>Thank you, {submittedInfo.name}!</strong>
                  <span>
                    Your request ({submittedInfo.mobile}) has been saved to our team queue. Tap
                    below for instant slot confirmation on WhatsApp:
                  </span>
                  <a
                    href={buildPersonalizedDemoWhatsAppUrl(
                      contact.whatsappDigits,
                      submittedInfo.name,
                      submittedInfo.mobile,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--whatsapp"
                  >
                    <WhatsAppIcon size={18} />
                    <span>Confirm Slot on WhatsApp</span>
                  </a>
                </div>
              )}

              <div
                style={{
                  marginBlockStart: '1.5rem',
                  paddingTop: '1.25rem',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.625rem',
                }}
              >
                <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                  Prefer a quick response?
                </span>
                <a
                  href={chatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--whatsapp"
                >
                  <WhatsAppIcon size={18} />
                  <span>CHAT ON WHATSAPP</span>
                </a>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  No obligation. Your first 1-to-1 demo class is completely free.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
