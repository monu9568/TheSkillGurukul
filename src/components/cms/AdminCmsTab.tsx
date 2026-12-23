import { useState } from 'react';
import { Eye, Pencil } from 'lucide-react';
import type { EditableSectionKey } from './LiveEditBadge';
import { SECTION_LABELS, SectionEditorForm } from './SectionEditorForm';
import '../admin/admin.css';

interface AdminCmsTabProps {
  onJumpToLiveEditor: () => void;
}

const SECTION_KEYS = Object.keys(SECTION_LABELS) as EditableSectionKey[];

export function AdminCmsTab({ onJumpToLiveEditor }: AdminCmsTabProps) {
  const [selectedSection, setSelectedSection] = useState<EditableSectionKey>('hero');

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div
        className="admin-panel-card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.15rem' }}>
            Live Website Content Manager (All 17 Sections)
          </h2>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Select any section below to edit headlines, stories, programs, reviews, FAQs, or
            contact details — or edit directly on the live frontend.
          </p>
        </div>

        <button type="button" className="btn btn--primary" onClick={onJumpToLiveEditor}>
          <Eye size={16} aria-hidden="true" />
          <span>Edit Directly on Live Frontend</span>
        </button>
      </div>

      <div className="cms-layout">
        <div className="admin-panel-card cms-sidebar-card">
          <strong
            style={{
              display: 'block',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              marginBottom: '0.5rem',
              letterSpacing: '0.03em',
            }}
          >
            SELECT SECTION TO EDIT
          </strong>

          {/* Mobile quick section picker */}
          <select
            aria-label="Choose section to edit"
            className="form-input cms-mobile-select"
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value as EditableSectionKey)}
          >
            {SECTION_KEYS.map((key) => (
              <option key={key} value={key}>
                {SECTION_LABELS[key]}
              </option>
            ))}
          </select>

          <div className="cms-section-list">
            {SECTION_KEYS.map((key) => {
              const active = selectedSection === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedSection(key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    inlineSize: '100%',
                    padding: '0.58rem 0.8rem',
                    minBlockSize: '40px',
                    borderRadius: 'var(--radius-sm)',
                    border: active ? '1.5px solid var(--brand)' : '1px solid transparent',
                    background: active ? 'var(--bg-accent-wash)' : 'transparent',
                    color: active ? 'var(--brand)' : 'var(--text-slate)',
                    fontWeight: active ? 700 : 500,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    textAlign: 'start',
                  }}
                >
                  <span>{SECTION_LABELS[key]}</span>
                  <Pencil size={13} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="admin-panel-card">
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>
            Editing: {SECTION_LABELS[selectedSection]}
          </h3>
          <SectionEditorForm key={selectedSection} sectionKey={selectedSection} />
        </div>
      </div>
    </div>
  );
}
