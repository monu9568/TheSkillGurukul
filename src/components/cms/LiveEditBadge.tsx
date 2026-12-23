import { Pencil } from 'lucide-react';
import { useTsgStore } from '../../context/TsgStoreContext';
import type { SiteContent } from '../../types/tsg';

export type EditableSectionKey = keyof SiteContent;

interface LiveEditBadgeProps {
  sectionKey: EditableSectionKey;
  label: string;
  onEditSection: (key: EditableSectionKey) => void;
}

export function LiveEditBadge({ sectionKey, label, onEditSection }: LiveEditBadgeProps) {
  const { isAdminAuthenticated, isLiveEditMode } = useTsgStore();
  if (!isAdminAuthenticated || !isLiveEditMode) return null;

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'flex-end',
        marginBlockEnd: '0.75rem',
      }}
    >
      <button
        type="button"
        onClick={() => onEditSection(sectionKey)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.4rem 0.9rem',
          minBlockSize: '2.25rem',
          borderRadius: '999px',
          border: '1.5px dashed #1d4ed8',
          background: '#eff6ff',
          color: '#1d4ed8',
          fontWeight: 700,
          fontSize: '0.8125rem',
          cursor: 'pointer',
          boxShadow: '0 6px 18px -6px rgba(29, 78, 216, 0.3)',
        }}
      >
        <Pencil size={14} aria-hidden="true" />
        <span>Edit {label}</span>
      </button>
    </div>
  );
}

