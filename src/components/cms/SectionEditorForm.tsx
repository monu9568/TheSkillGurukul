import { useEffect, useState, type ChangeEvent } from 'react';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useTsgStore } from '../../context/TsgStoreContext';
import type { SiteContent } from '../../types/tsg';
import { compressImageFile } from '../../utils/imageUtils';
import type { EditableSectionKey } from './LiveEditBadge';

export const SECTION_LABELS: Record<EditableSectionKey, string> = {
  brand: 'Brand & Logo',
  hero: 'Hero & Transformation Story',
  challenges: 'Sound Familiar / Challenges',
  demoWalkthrough: 'Free 1-to-1 Demo Steps',
  skillsDeveloped: 'Skills Developed (01–06)',
  method: 'How TSG Teaches (Method)',
  coreProgram: '90-Day Core Program',
  audience: 'Who It Is For',
  whyTsg: 'Why Learn With TSG',
  reviews: 'Google Reviews / Testimonials',
  experience: 'Inside TSG Experience Tabs',
  programs: 'Programs & IELTS',
  faq: 'FAQ Questions & Answers',
  finalCta: 'Final CTA Banner',
  contact: 'Contact Details & Form',
  visit: 'Visit Institute Card',
  footer: 'Footer Copyright & Motto',
};

function FieldInput({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
}) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-slate)' }}>
        {label}
      </span>
      {multiline ? (
        <textarea
          className="form-input"
          style={{ inlineSize: '100%', minBlockSize: '4.25rem', fontSize: '0.9rem' }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type="text"
          className="form-input"
          style={{ inlineSize: '100%', minBlockSize: '42px', fontSize: '0.9rem' }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}

interface SectionEditorFormProps {
  sectionKey: EditableSectionKey;
  onSaved?: () => void;
}

export function SectionEditorForm({ sectionKey, onSaved }: SectionEditorFormProps) {
  const { siteContent, updateSiteContent, resetSiteContent } = useTsgStore();
  const [draftState, setDraftState] = useState<{
    key: EditableSectionKey;
    value: SiteContent[EditableSectionKey];
  }>(() => ({
    key: sectionKey,
    value: structuredClone(siteContent[sectionKey]),
  }));
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraftState({
      key: sectionKey,
      value: structuredClone(siteContent[sectionKey]),
    });
    setSavedNotice(false);
  }, [sectionKey, siteContent]);

  // Always guarantee draft matches the active sectionKey synchronously on render
  const draft =
    draftState.key === sectionKey ? draftState.value : structuredClone(siteContent[sectionKey]);

  const setDraft = (nextValue: SiteContent[EditableSectionKey]) => {
    setDraftState({ key: sectionKey, value: nextValue });
    setSavedNotice(false);
  };

  const commitDraft = () => {
    updateSiteContent((prev) => ({
      ...prev,
      [sectionKey]: draft,
    }));
    setSavedNotice(true);
    onSaved?.();
  };

  const handleImageUpload = async (chapterIdx: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressedUrl = await compressImageFile(file, 1200, 900, 0.85);
    const h = draft as SiteContent['hero'];
    const next = [...h.storyChapters];
    next[chapterIdx] = { ...next[chapterIdx], image: compressedUrl };
    setDraft({ ...h, storyChapters: next });
  };

  const renderFields = () => {
    switch (sectionKey) {
      case 'brand': {
        const d = draft as SiteContent['brand'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Logo Monogram" value={d.shortMark} onChange={(v) => setDraft({ ...d, shortMark: v })} />
            <FieldInput label="Brand Line 1" value={d.nameTop} onChange={(v) => setDraft({ ...d, nameTop: v })} />
            <FieldInput label="Brand Line 2" value={d.nameBottom} onChange={(v) => setDraft({ ...d, nameBottom: v })} />
            <FieldInput label="Tagline" value={d.tagline} onChange={(v) => setDraft({ ...d, tagline: v })} />
            <FieldInput label="Institute Description" value={d.description} multiline onChange={(v) => setDraft({ ...d, description: v })} />
          </div>
        );
      }

      case 'hero': {
        const d = draft as SiteContent['hero'];
        return (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <FieldInput label="Top Badge Text" value={d.badgeText} onChange={(v) => setDraft({ ...d, badgeText: v })} />
            <FieldInput label="Headline Start" value={d.titleStart} onChange={(v) => setDraft({ ...d, titleStart: v })} />
            <FieldInput label="Headline Accent (Blue)" value={d.titleAccent} onChange={(v) => setDraft({ ...d, titleAccent: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} multiline onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))', gap: '0.7rem' }}>
              <FieldInput label="Primary CTA" value={d.primaryCta} onChange={(v) => setDraft({ ...d, primaryCta: v })} />
              <FieldInput label="Secondary CTA" value={d.secondaryCta} onChange={(v) => setDraft({ ...d, secondaryCta: v })} />
            </div>
            <FieldInput label="Note Under Buttons" value={d.note} onChange={(v) => setDraft({ ...d, note: v })} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))', gap: '0.7rem' }}>
              <FieldInput label="Meta Pill 1" value={d.metaMode} onChange={(v) => setDraft({ ...d, metaMode: v })} />
              <FieldInput label="Meta Pill 2" value={d.metaLocation} onChange={(v) => setDraft({ ...d, metaLocation: v })} />
              <FieldInput label="Meta Pill 3" value={d.metaCall} onChange={(v) => setDraft({ ...d, metaCall: v })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
              <FieldInput label="Floating Badge Title" value={d.floatingDemoTitle} onChange={(v) => setDraft({ ...d, floatingDemoTitle: v })} />
              <FieldInput label="Floating Badge Subtext" value={d.floatingDemoSub} onChange={(v) => setDraft({ ...d, floatingDemoSub: v })} />
            </div>

            <h3 style={{ margin: '0.5rem 0 0', fontSize: '0.95rem' }}>4-Chapter Transformation Story</h3>
            {d.storyChapters.map((ch, idx) => (
              <div
                key={ch.id}
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                  background: '#f8fafc',
                  display: 'grid',
                  gap: '0.55rem',
                }}
              >
                <strong style={{ fontSize: '0.85rem', color: 'var(--brand)' }}>
                  Chapter {idx + 1}: {ch.stepLabel}
                </strong>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  <FieldInput
                    label="Tab Label"
                    value={ch.stepLabel}
                    onChange={(v) => {
                      const next = [...d.storyChapters];
                      next[idx] = { ...ch, stepLabel: v };
                      setDraft({ ...d, storyChapters: next });
                    }}
                  />
                  <FieldInput
                    label="Top Badge"
                    value={ch.badgeText}
                    onChange={(v) => {
                      const next = [...d.storyChapters];
                      next[idx] = { ...ch, badgeText: v };
                      setDraft({ ...d, storyChapters: next });
                    }}
                  />
                </div>
                <FieldInput
                  label="Lead Prefix"
                  value={ch.headline}
                  onChange={(v) => {
                    const next = [...d.storyChapters];
                    next[idx] = { ...ch, headline: v };
                    setDraft({ ...d, storyChapters: next });
                  }}
                />
                <FieldInput
                  label="Story Caption"
                  value={ch.quote}
                  multiline
                  onChange={(v) => {
                    const next = [...d.storyChapters];
                    next[idx] = { ...ch, quote: v };
                    setDraft({ ...d, storyChapters: next });
                  }}
                />
                <label style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                  Replace Chapter Illustration (optional):
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(idx, e)}
                    style={{ display: 'block', marginTop: '0.25rem' }}
                  />
                </label>
              </div>
            ))}
          </div>
        );
      }

      case 'challenges': {
        const d = draft as SiteContent['challenges'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title Start" value={d.titleStart} onChange={(v) => setDraft({ ...d, titleStart: v })} />
            <FieldInput label="Title Accent" value={d.titleAccent} onChange={(v) => setDraft({ ...d, titleAccent: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} multiline onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <FieldInput label="Button Text" value={d.ctaLabel} onChange={(v) => setDraft({ ...d, ctaLabel: v })} />
            <strong style={{ fontSize: '0.875rem' }}>Challenge Checklist Statements</strong>
            {d.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1, minBlockSize: '40px' }}
                  value={item}
                  onChange={(e) => {
                    const next = [...d.items];
                    next[idx] = e.target.value;
                    setDraft({ ...d, items: next });
                  }}
                />
                <button
                  type="button"
                  className="tsg-modal-close"
                  aria-label="Remove item"
                  onClick={() => setDraft({ ...d, items: d.items.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn--outline"
              style={{ minBlockSize: '40px' }}
              onClick={() => setDraft({ ...d, items: [...d.items, 'New speaking challenge...'] })}
            >
              <Plus size={15} /> Add Challenge Item
            </button>
          </div>
        );
      }

      case 'demoWalkthrough': {
        const d = draft as SiteContent['demoWalkthrough'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} multiline onChange={(v) => setDraft({ ...d, subtitle: v })} />
            {d.steps.map((st, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.5rem' }}>
                <FieldInput
                  label={`Step ${st.step} Title`}
                  value={st.title}
                  onChange={(v) => {
                    const next = [...d.steps];
                    next[idx] = { ...st, title: v };
                    setDraft({ ...d, steps: next });
                  }}
                />
                <FieldInput
                  label={`Step ${st.step} Description`}
                  value={st.description}
                  onChange={(v) => {
                    const next = [...d.steps];
                    next[idx] = { ...st, description: v };
                    setDraft({ ...d, steps: next });
                  }}
                />
              </div>
            ))}
          </div>
        );
      }

      case 'skillsDeveloped': {
        const d = draft as SiteContent['skillsDeveloped'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} multiline onChange={(v) => setDraft({ ...d, subtitle: v })} />
            {d.items.map((item, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.5rem' }}>
                <FieldInput
                  label={`Skill ${item.num} Title`}
                  value={item.title}
                  onChange={(v) => {
                    const next = [...d.items];
                    next[idx] = { ...item, title: v };
                    setDraft({ ...d, items: next });
                  }}
                />
                <FieldInput
                  label="Description"
                  value={item.description}
                  onChange={(v) => {
                    const next = [...d.items];
                    next[idx] = { ...item, description: v };
                    setDraft({ ...d, items: next });
                  }}
                />
              </div>
            ))}
          </div>
        );
      }

      case 'method': {
        const d = draft as SiteContent['method'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
              <FieldInput label="Title Start" value={d.titleStart} onChange={(v) => setDraft({ ...d, titleStart: v })} />
              <FieldInput label="Accent" value={d.titleAccent} onChange={(v) => setDraft({ ...d, titleAccent: v })} />
              <FieldInput label="End" value={d.titleEnd} onChange={(v) => setDraft({ ...d, titleEnd: v })} />
            </div>
            <FieldInput label="Subtitle" value={d.subtitle} multiline onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <FieldInput label="CTA Label" value={d.ctaLabel} onChange={(v) => setDraft({ ...d, ctaLabel: v })} />
            {d.steps.map((st, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.5rem' }}>
                <strong>{st.step}</strong>
                <FieldInput label="Title" value={st.title} onChange={(v) => { const n = [...d.steps]; n[idx] = { ...st, title: v }; setDraft({ ...d, steps: n }); }} />
                <FieldInput label="Short Description" value={st.description} onChange={(v) => { const n = [...d.steps]; n[idx] = { ...st, description: v }; setDraft({ ...d, steps: n }); }} />
                <FieldInput label="Before TSG" value={st.before} multiline onChange={(v) => { const n = [...d.steps]; n[idx] = { ...st, before: v }; setDraft({ ...d, steps: n }); }} />
                <FieldInput label="With TSG" value={st.after} multiline onChange={(v) => { const n = [...d.steps]; n[idx] = { ...st, after: v }; setDraft({ ...d, steps: n }); }} />
              </div>
            ))}
          </div>
        );
      }

      case 'coreProgram': {
        const d = draft as SiteContent['coreProgram'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <FieldInput label="CTA Label" value={d.ctaLabel} onChange={(v) => setDraft({ ...d, ctaLabel: v })} />
            {d.highlights.map((h, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <FieldInput label={`Metric ${idx + 1}`} value={h.title} onChange={(v) => { const n = [...d.highlights]; n[idx] = { ...h, title: v }; setDraft({ ...d, highlights: n }); }} />
                <FieldInput label="Subtitle" value={h.subtitle} onChange={(v) => { const n = [...d.highlights]; n[idx] = { ...h, subtitle: v }; setDraft({ ...d, highlights: n }); }} />
              </div>
            ))}
          </div>
        );
      }

      case 'audience': {
        const d = draft as SiteContent['audience'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            {d.items.map((item, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.45rem' }}>
                <FieldInput label="Group Title" value={item.title} onChange={(v) => { const n = [...d.items]; n[idx] = { ...item, title: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Description" value={item.description} onChange={(v) => { const n = [...d.items]; n[idx] = { ...item, description: v }; setDraft({ ...d, items: n }); }} />
              </div>
            ))}
          </div>
        );
      }

      case 'whyTsg': {
        const d = draft as SiteContent['whyTsg'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} multiline onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <FieldInput label="CTA Label" value={d.ctaLabel} onChange={(v) => setDraft({ ...d, ctaLabel: v })} />
            {d.items.map((item, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.45rem' }}>
                <FieldInput label={`Pillar ${idx + 1} Title`} value={item.title} onChange={(v) => { const n = [...d.items]; n[idx] = { ...item, title: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Description" value={item.description} onChange={(v) => { const n = [...d.items]; n[idx] = { ...item, description: v }; setDraft({ ...d, items: n }); }} />
              </div>
            ))}
          </div>
        );
      }

      case 'reviews': {
        const d = draft as SiteContent['reviews'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <FieldInput label="Google Reviews URL" value={d.googleReviewsUrl} onChange={(v) => setDraft({ ...d, googleReviewsUrl: v })} />
            {d.items.map((rev, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{rev.author}</strong>
                  <button type="button" className="tsg-modal-close" onClick={() => setDraft({ ...d, items: d.items.filter((_, i) => i !== idx) })}>
                    <Trash2 size={14} />
                  </button>
                </div>
                <FieldInput label="Author Name" value={rev.author} onChange={(v) => { const n = [...d.items]; n[idx] = { ...rev, author: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Headline Quote" value={rev.quote} onChange={(v) => { const n = [...d.items]; n[idx] = { ...rev, quote: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Full Review" value={rev.body} multiline onChange={(v) => { const n = [...d.items]; n[idx] = { ...rev, body: v }; setDraft({ ...d, items: n }); }} />
              </div>
            ))}
            <button
              type="button"
              className="btn btn--outline"
              onClick={() =>
                setDraft({
                  ...d,
                  items: [
                    ...d.items,
                    { timeAgo: 'Just now', quote: 'Great confidence boost.', body: 'Student review text...', author: 'New Student', initials: 'NS' },
                  ],
                })
              }
            >
              <Plus size={15} /> Add Student Review
            </button>
          </div>
        );
      }

      case 'experience': {
        const d = draft as SiteContent['experience'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} multiline onChange={(v) => setDraft({ ...d, subtitle: v })} />
            {d.items.map((item, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.45rem' }}>
                <FieldInput label="Tab Title" value={item.title} onChange={(v) => { const n = [...d.items]; n[idx] = { ...item, title: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Tag" value={item.tag} onChange={(v) => { const n = [...d.items]; n[idx] = { ...item, tag: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Detail" value={item.detail} multiline onChange={(v) => { const n = [...d.items]; n[idx] = { ...item, detail: v }; setDraft({ ...d, items: n }); }} />
              </div>
            ))}
          </div>
        );
      }

      case 'programs': {
        const d = draft as SiteContent['programs'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <FieldInput label="IELTS Callout Text" value={d.ieltsText} onChange={(v) => setDraft({ ...d, ieltsText: v })} />
            {d.items.map((prog, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{prog.title}</strong>
                  <button type="button" className="tsg-modal-close" onClick={() => setDraft({ ...d, items: d.items.filter((_, i) => i !== idx) })}>
                    <Trash2 size={14} />
                  </button>
                </div>
                <FieldInput label="Program Name" value={prog.title} onChange={(v) => { const n = [...d.items]; n[idx] = { ...prog, title: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Badge" value={prog.badge} onChange={(v) => { const n = [...d.items]; n[idx] = { ...prog, badge: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Description" value={prog.description} multiline onChange={(v) => { const n = [...d.items]; n[idx] = { ...prog, description: v }; setDraft({ ...d, items: n }); }} />
              </div>
            ))}
            <button
              type="button"
              className="btn btn--outline"
              onClick={() =>
                setDraft({
                  ...d,
                  items: [...d.items, { title: 'New Program', badge: 'New Batch', description: 'Program summary...' }],
                })
              }
            >
              <Plus size={15} /> Add Program
            </button>
          </div>
        );
      }

      case 'faq': {
        const d = draft as SiteContent['faq'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} onChange={(v) => setDraft({ ...d, subtitle: v })} />
            {d.items.map((q, idx) => (
              <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', display: 'grid', gap: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>FAQ #{idx + 1}</strong>
                  <button type="button" className="tsg-modal-close" onClick={() => setDraft({ ...d, items: d.items.filter((_, i) => i !== idx) })}>
                    <Trash2 size={14} />
                  </button>
                </div>
                <FieldInput label="Question" value={q.question} onChange={(v) => { const n = [...d.items]; n[idx] = { ...q, question: v }; setDraft({ ...d, items: n }); }} />
                <FieldInput label="Answer" value={q.answer} multiline onChange={(v) => { const n = [...d.items]; n[idx] = { ...q, answer: v }; setDraft({ ...d, items: n }); }} />
              </div>
            ))}
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setDraft({ ...d, items: [...d.items, { question: 'New question?', answer: 'Answer here.' }] })}
            >
              <Plus size={15} /> Add FAQ
            </button>
          </div>
        );
      }

      case 'finalCta': {
        const d = draft as SiteContent['finalCta'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Headline" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} multiline onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <FieldInput label="Primary CTA" value={d.primaryCta} onChange={(v) => setDraft({ ...d, primaryCta: v })} />
            <FieldInput label="Secondary CTA" value={d.secondaryCta} onChange={(v) => setDraft({ ...d, secondaryCta: v })} />
            <FieldInput label="Footnote" value={d.note} onChange={(v) => setDraft({ ...d, note: v })} />
          </div>
        );
      }

      case 'contact': {
        const d = draft as SiteContent['contact'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Heading" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Subtitle" value={d.subtitle} onChange={(v) => setDraft({ ...d, subtitle: v })} />
            <FieldInput label="Display Phone" value={d.phone} onChange={(v) => setDraft({ ...d, phone: v })} />
            <FieldInput label="WhatsApp Number (digits with country code)" value={d.whatsappDigits} onChange={(v) => setDraft({ ...d, whatsappDigits: v })} />
            <FieldInput label="Email" value={d.email} onChange={(v) => setDraft({ ...d, email: v })} />
            <FieldInput label="Address" value={d.address} multiline onChange={(v) => setDraft({ ...d, address: v })} />
            <FieldInput label="Google Maps URL" value={d.mapsUrl} onChange={(v) => setDraft({ ...d, mapsUrl: v })} />
            <FieldInput label="Business Hours" value={d.hours} onChange={(v) => setDraft({ ...d, hours: v })} />
            <FieldInput label="Instagram Handle" value={d.instagramHandle} onChange={(v) => setDraft({ ...d, instagramHandle: v })} />
            <FieldInput label="Instagram URL" value={d.instagramUrl} onChange={(v) => setDraft({ ...d, instagramUrl: v })} />
            <FieldInput label="Form Title" value={d.formHeading} onChange={(v) => setDraft({ ...d, formHeading: v })} />
            <FieldInput label="Form Button Text" value={d.formButtonLabel} onChange={(v) => setDraft({ ...d, formButtonLabel: v })} />
          </div>
        );
      }

      case 'visit': {
        const d = draft as SiteContent['visit'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Eyebrow" value={d.eyebrow} onChange={(v) => setDraft({ ...d, eyebrow: v })} />
            <FieldInput label="Title" value={d.title} onChange={(v) => setDraft({ ...d, title: v })} />
            <FieldInput label="Address Line" value={d.addressLine} multiline onChange={(v) => setDraft({ ...d, addressLine: v })} />
            <FieldInput label="Hours Line" value={d.hoursLine} onChange={(v) => setDraft({ ...d, hoursLine: v })} />
            <FieldInput label="Button Label" value={d.ctaLabel} onChange={(v) => setDraft({ ...d, ctaLabel: v })} />
          </div>
        );
      }

      case 'footer': {
        const d = draft as SiteContent['footer'];
        return (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <FieldInput label="Copyright Line" value={d.copyright} onChange={(v) => setDraft({ ...d, copyright: v })} />
            <FieldInput label="Footer Motto" value={d.motto} onChange={(v) => setDraft({ ...d, motto: v })} />
          </div>
        );
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {renderFields()}

      {savedNotice && (
        <div
          role="status"
          style={{
            padding: '0.65rem 0.9rem',
            borderRadius: 'var(--radius-sm)',
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#15803d',
            fontWeight: 600,
            fontSize: '0.875rem',
          }}
        >
          Saved! Live frontend website updated immediately.
        </div>
      )}

      <div className="btn-row" style={{ justifyContent: 'space-between', paddingTop: '0.5rem' }}>
        <button
          type="button"
          className="btn btn--outline"
          onClick={() => {
            resetSiteContent();
            setSavedNotice(false);
          }}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset All to Default</span>
        </button>

        <button type="button" className="btn btn--primary" onClick={commitDraft}>
          <Save size={16} aria-hidden="true" />
          <span>Save Live Changes</span>
        </button>
      </div>
    </div>
  );
}

