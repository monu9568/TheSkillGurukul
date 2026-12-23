import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  CalendarCheck,
  ChevronRight,
  Menu,
  Phone,
  Video,
  X,
} from 'lucide-react';
import { WhatsAppIcon } from './BrandIcons';
import { useTsgStore } from '../context/TsgStoreContext';
import { buildChatWhatsAppUrl, buildDemoWhatsAppUrl, NAV_LINKS } from '../data/tsgContent';
import './navbar.css';

interface NavbarProps {
  onOpenAdmin: () => void;
  onOpenStudentPortal: () => void;
}

const GESTURE_WINDOW_MS = 6000;

export function Navbar({ onOpenAdmin, onOpenStudentPortal }: NavbarProps) {
  const { siteContent, isVideoPortalLocked } = useTsgStore();
  const [activeHash, setActiveHash] = useState('#home');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const drawerRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);

  // Secret gesture refs: 3 clicks on Logo + 2 clicks on Home within a few seconds
  const logoClicksRef = useRef<number[]>([]);
  const armedAtRef = useRef<number | null>(null);
  const homeClicksRef = useRef<number[]>([]);

  const demoUrl = buildDemoWhatsAppUrl(siteContent.contact.whatsappDigits);
  const chatUrl = buildChatWhatsAppUrl(siteContent.contact.whatsappDigits);

  const handleLogoGestureClick = (e: MouseEvent<HTMLAnchorElement>) => {
    setActiveHash('#home');
    const now = Date.now();
    const recent = logoClicksRef.current.filter((t) => now - t <= GESTURE_WINDOW_MS);
    recent.push(now);
    logoClicksRef.current = recent;

    if (recent.length >= 3) {
      e.preventDefault();
      armedAtRef.current = now;
      logoClicksRef.current = [];
      homeClicksRef.current = [];
    }
  };

  const handleHomeGestureClick = (e: MouseEvent<HTMLAnchorElement>, fromDrawer = false) => {
    setActiveHash('#home');
    const now = Date.now();
    if (armedAtRef.current && now - armedAtRef.current <= GESTURE_WINDOW_MS) {
      e.preventDefault();
      const recentHome = homeClicksRef.current.filter((t) => now - t <= GESTURE_WINDOW_MS);
      recentHome.push(now);
      homeClicksRef.current = recentHome;

      if (recentHome.length >= 2) {
        armedAtRef.current = null;
        homeClicksRef.current = [];
        logoClicksRef.current = [];
        if (fromDrawer) {
          closeDrawer();
        }
        onOpenAdmin();
        return;
      }
    } else {
      armedAtRef.current = null;
      homeClicksRef.current = [];
      if (fromDrawer) {
        closeDrawer();
      }
    }
  };

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.slice(1));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHash(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const openDrawer = useCallback(async () => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller) return;

    if (!drawer.open) {
      drawer.showModal();
    }

    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' as ScrollBehavior });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }

    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }, []);

  const closeDrawer = useCallback(() => {
    const scroller = scrollerRef.current;
    const drawer = drawerRef.current;
    if (!scroller || !drawer || !drawer.open) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;

    const visibleThreshold = 1 / Math.max(window.innerWidth, 320);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && drawer.open) {
          drawer.close();
          setIsDrawerOpen(false);
        } else if (entry.intersectionRatio === 1) {
          setIsDrawerOpen(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] },
    );
    observer.observe(sheet);

    let cleanupScrollListener: (() => void) | undefined;
    if (!CSS.supports('animation-timeline: scroll()')) {
      const onScroll = () => {
        const width = sheet.offsetWidth || 1;
        const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
        drawer.style.setProperty('--drawer-backdrop', String(ratio));
      };
      scroller.addEventListener('scroll', onScroll, { passive: true });
      cleanupScrollListener = () => scroller.removeEventListener('scroll', onScroll);
    }

    const onCancel = (e: Event) => {
      if (e.cancelable) {
        e.preventDefault();
        closeDrawer();
      }
    };
    drawer.addEventListener('cancel', onCancel);

    return () => {
      observer.disconnect();
      cleanupScrollListener?.();
      drawer.removeEventListener('cancel', onCancel);
    };
  }, [closeDrawer]);

  const handleLinkClick = (href: string) => {
    setActiveHash(href);
    closeDrawer();
  };

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="site-logo" href="#home" onClick={handleLogoGestureClick}>
            <span className="site-logo-mark" aria-hidden="true">
              {siteContent.brand.shortMark}
            </span>
            <span className="site-logo-text">
              <span>{siteContent.brand.nameTop}</span>
              <span className="site-logo-sub">{siteContent.brand.nameBottom}</span>
            </span>
          </a>

          <nav className="site-nav-desktop" aria-label="Primary">
            <ul className="site-nav-list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="site-nav-link"
                    aria-current={activeHash === link.href ? 'page' : undefined}
                    onClick={(e) => {
                      if (link.href === '#home') {
                        handleHomeGestureClick(e, false);
                      } else {
                        setActiveHash(link.href);
                      }
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            {!isVideoPortalLocked && (
              <button
                type="button"
                className="menu-trigger"
                onClick={onOpenStudentPortal}
                title="Student Practice Video Upload"
              >
                <Video size={15} aria-hidden="true" />
                <span className="hide-xs">Videos</span>
              </button>
            )}

            <a
              href={chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="header-wa-icon"
              aria-label="Chat on WhatsApp"
            >
              <WhatsAppIcon size={19} />
            </a>

            <a
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary header-cta-desktop"
            >
              <span>{siteContent.hero.primaryCta}</span>
            </a>

            <button
              type="button"
              className="menu-trigger menu-trigger--mobile-only"
              aria-label="Open navigation menu"
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={openDrawer}
            >
              <Menu size={18} aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        className="Drawer"
        aria-label="Mobile navigation drawer"
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
            closeDrawer();
          }
        }}
      >
        <div ref={scrollerRef} className="Drawer-scroller">
          <nav ref={sheetRef} className="Drawer-sheet" aria-label="Mobile Primary">
            <div className="Drawer-header">
              <a className="site-logo" href="#home" onClick={handleLogoGestureClick}>
                <span className="site-logo-mark" aria-hidden="true">
                  {siteContent.brand.shortMark}
                </span>
                <span className="site-logo-text">
                  <span>{siteContent.brand.nameTop}</span>
                  <span className="site-logo-sub">{siteContent.brand.nameBottom}</span>
                </span>
              </a>
              <button
                type="button"
                className="Drawer-close"
                aria-label="Close navigation menu"
                autoFocus
                onClick={closeDrawer}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <ul className="Drawer-links">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="Drawer-link"
                    aria-current={activeHash === link.href ? 'page' : undefined}
                    onClick={(e) => {
                      if (link.href === '#home') {
                        handleHomeGestureClick(e, true);
                      } else {
                        handleLinkClick(link.href);
                      }
                    }}
                  >
                    <span>{link.label}</span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="Drawer-footer">
              {!isVideoPortalLocked && (
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => {
                    closeDrawer();
                    onOpenStudentPortal();
                  }}
                >
                  <Video size={17} aria-hidden="true" />
                  <span>Upload Practice Video</span>
                </button>
              )}
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary"
                onClick={closeDrawer}
              >
                <CalendarCheck size={17} aria-hidden="true" />
                <span>{siteContent.hero.primaryCta}</span>
              </a>
              <a
                href={`tel:${siteContent.contact.phone.replace(/\s+/g, '')}`}
                className="btn btn--outline"
              >
                <Phone size={16} aria-hidden="true" />
                <span>Call {siteContent.contact.phone}</span>
              </a>
              <p className="Drawer-meta">
                {siteContent.contact.hours} · {siteContent.hero.metaMode}
              </p>
            </div>
          </nav>
        </div>
      </dialog>
    </>
  );
}
