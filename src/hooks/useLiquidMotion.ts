import { useEffect } from 'react';

const TILT_CARD_SELECTOR =
  '.feature-card, .program-card, .review-card, .step-card, .transformation-card, .experience-showcase, .core-program-box, .core-metric-card, .contact-form-card, .story-card, .final-cta-card';

const GLARE_SELECTOR =
  `${TILT_CARD_SELECTOR}, .pain-card, .pain-footer, .method-step-btn, .accordion-item, .contact-info-card, .hero-floating-demo`;

const RIPPLE_SELECTOR =
  '.btn, .story-step-tab, .experience-tab, .pain-card, .method-step-btn, .feature-card--interactive, .program-card, .floating-circle-btn, .header-wa-icon, .theme-pill-btn';

/**
 * Attaches compositor-friendly 3D perspective card tilt, specular pointer glare,
 * water-drop click ripples, and elastic spring bounce across the visitor site.
 */
export function useLiquidMotion(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let rafId = 0;
    let activeCard: HTMLElement | null = null;
    let lastX = 0;
    let lastY = 0;

    const resetTilt = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    };

    const flushFrame = () => {
      rafId = 0;
      if (!activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = lastX - rect.left;
      const y = lastY - rect.top;
      activeCard.style.setProperty('--mx', `${Math.round(x)}px`);
      activeCard.style.setProperty('--my', `${Math.round(y)}px`);

      if (activeCard.matches(TILT_CARD_SELECTOR)) {
        const px = (x / rect.width - 0.5) * 2;
        const py = (y / rect.height - 0.5) * 2;
        const maxDeg =
          activeCard.classList.contains('core-program-box') ||
          activeCard.classList.contains('final-cta-card')
            ? 1.5
            : 3.4;
        activeCard.style.setProperty('--rx', `${(-py * maxDeg).toFixed(2)}deg`);
        activeCard.style.setProperty('--ry', `${(px * maxDeg).toFixed(2)}deg`);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      const next = (event.target as Element | null)?.closest(GLARE_SELECTOR) as HTMLElement | null;
      if (activeCard && activeCard !== next) {
        resetTilt(activeCard);
      }
      if (!next) {
        activeCard = null;
        return;
      }
      activeCard = next;
      lastX = event.clientX;
      lastY = event.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flushFrame);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (motionQuery.matches) return;
      const target = (event.target as Element | null)?.closest(RIPPLE_SELECTOR) as HTMLElement | null;
      if (!target) return;

      target.classList.remove('is-liquid-bouncing');
      void target.offsetWidth;
      target.classList.add('is-liquid-bouncing');

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.1;
      const ripple = document.createElement('span');
      ripple.className = 'tsg-water-ripple';
      ripple.setAttribute('aria-hidden', 'true');
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      target.appendChild(ripple);
    };

    const handleAnimationEnd = (event: AnimationEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (event.animationName === 'tsg-jelly-pop') {
        target.classList.remove('is-liquid-bouncing');
      } else if (event.animationName === 'tsg-ripple-wave') {
        target.remove();
      }
    };

    const handleWindowBlur = () => {
      resetTilt(activeCard);
      activeCard = null;
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('animationend', handleAnimationEnd);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resetTilt(activeCard);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('animationend', handleAnimationEnd);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [enabled]);
}
