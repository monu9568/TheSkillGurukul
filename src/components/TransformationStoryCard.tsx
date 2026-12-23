import { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play } from 'lucide-react';
import { useTsgStore } from '../context/TsgStoreContext';
import './hero.css';

export function TransformationStoryCard() {
  const { siteContent } = useTsgStore();
  const chapters = siteContent.hero.storyChapters;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const safeIndex = activeIndex < chapters.length ? activeIndex : 0;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotion || chapters.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % chapters.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, chapters.length]);

  const handleSelect = (idx: number) => {
    setActiveIndex(idx);
    setIsPaused(true);
    tabRefs.current[idx]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const activeChapter = chapters[safeIndex];
  if (!activeChapter) return null;

  return (
    <div className="story-card-shell">
      <div className="story-card" aria-label="Student transformation story from hesitation to confidence">
        <div className="story-card-top">
          <span className={`story-chapter-pill story-chapter-pill--${activeChapter.badgeTone}`}>
            {activeChapter.badgeText}
          </span>

          <button
            type="button"
            className="story-play-btn"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused || prefersReducedMotion ? 'Play story' : 'Pause story'}
          >
            {isPaused || prefersReducedMotion ? (
              <>
                <Play size={13} aria-hidden="true" />
                <span>Play story</span>
              </>
            ) : (
              <>
                <Pause size={13} aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>

        <div className="story-stage-media">
          {chapters.map((chapter, idx) => {
            const isActive = idx === safeIndex;
            return (
              <div
                key={chapter.id}
                role="tabpanel"
                id={chapter.id}
                aria-labelledby={`${chapter.id}-tab`}
                hidden={!isActive}
                style={{ width: '100%', height: '100%' }}
              >
                <img
                  src={chapter.image}
                  alt={chapter.alt}
                  width={1200}
                  height={900}
                  className="story-stage-img"
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  loading={idx === 0 ? undefined : 'lazy'}
                />
              </div>
            );
          })}
        </div>

        <div className="story-caption-box">
          <p className="story-quote" aria-live="polite">
            <strong>{activeChapter.headline}</strong> {activeChapter.quote}
          </p>

          <div className="story-stepper" role="tablist" aria-label="Transformation story chapters">
            {chapters.map((chapter, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={chapter.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`${chapter.id}-tab`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className="story-step-tab"
                  onClick={() => handleSelect(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      const next = (idx + 1) % chapters.length;
                      handleSelect(next);
                      tabRefs.current[next]?.focus();
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      const prev = (idx - 1 + chapters.length) % chapters.length;
                      handleSelect(prev);
                      tabRefs.current[prev]?.focus();
                    }
                  }}
                >
                  {chapter.stepLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <a href="#demo-walkthrough" className="hero-floating-demo">
        <span className="hero-floating-icon" aria-hidden="true">
          <Mic size={18} />
        </span>
        <span>
          <span className="hero-floating-title">{siteContent.hero.floatingDemoTitle}</span>
          <span className="hero-floating-sub">{siteContent.hero.floatingDemoSub}</span>
        </span>
      </a>
    </div>
  );
}
