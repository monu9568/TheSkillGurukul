import { useRef } from 'react';
import { X } from 'lucide-react';
import { useModalDialog } from '../../hooks/useModalDialog';
import type { EditableSectionKey } from './LiveEditBadge';
import { SECTION_LABELS, SectionEditorForm } from './SectionEditorForm';
import '../admin/admin.css';

interface LiveSectionEditorModalProps {
  sectionKey: EditableSectionKey | null;
  onClose: () => void;
}

export function LiveSectionEditorModal({ sectionKey, onClose }: LiveSectionEditorModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useModalDialog(dialogRef, sectionKey !== null, onClose);

  if (!sectionKey) {
    return <dialog ref={dialogRef} className="tsg-modal" aria-label="Edit website section" />;
  }

  return (
    <dialog
      ref={dialogRef}
      className="tsg-modal"
      closedby="any"
      aria-labelledby="live-editor-title"
    >
      <div className="tsg-modal-head">
        <h1 id="live-editor-title">Edit: {SECTION_LABELS[sectionKey]}</h1>
        <button
          type="button"
          className="tsg-modal-close"
          aria-label="Close section editor"
          autoFocus
          onClick={() => dialogRef.current?.close()}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="tsg-modal-body">
        <SectionEditorForm key={sectionKey} sectionKey={sectionKey} />
      </div>
    </dialog>
  );
}
