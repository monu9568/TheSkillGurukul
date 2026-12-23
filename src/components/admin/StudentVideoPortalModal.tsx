import { useEffect, useRef, useState, type FormEvent } from 'react';
import { KeyRound, Lock, ShieldCheck, Upload, Video, X } from 'lucide-react';
import { useTsgStore } from '../../context/TsgStoreContext';
import { useModalDialog } from '../../hooks/useModalDialog';
import { formatDateTime } from '../../utils/videoStore';
import './admin.css';

interface StudentVideoPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StudentVideoPortalModal({ isOpen, onClose }: StudentVideoPortalModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const {
    students,
    videos,
    videoFailedAttempts,
    isVideoPortalLocked,
    verifyStudentForVideo,
    getStudentTodayVideoCount,
    uploadStudentVideo,
  } = useTsgStore();

  const [studentIdInput, setStudentIdInput] = useState('');
  const [verifiedStudentId, setVerifiedStudentId] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState('');

  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  useModalDialog(dialogRef, isOpen && !isVideoPortalLocked, onClose);

  // Reset verification when modal closes so next visitor must verify again
  useEffect(() => {
    if (!isOpen) {
      setStudentIdInput('');
      setVerifiedStudentId(null);
      setVerifyError('');
      setStatusMsg(null);
      setTitle('');
      setNote('');
      setFile(null);
    }
  }, [isOpen]);

  const verifiedStudent = verifiedStudentId
    ? students.find((s) => s.id === verifiedStudentId) || null
    : null;

  const todayCount = verifiedStudent ? getStudentTodayVideoCount(verifiedStudent.id) : 0;
  const recentVideos = verifiedStudent
    ? videos.filter((v) => v.studentId === verifiedStudent.id)
    : [];

  const handleVerifySubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = verifyStudentForVideo(studentIdInput);
    if (res.ok) {
      setVerifiedStudentId(res.student.id);
      setVerifyError('');
      setStudentIdInput('');
    } else if (res.locked) {
      setVerifiedStudentId(null);
      setVerifyError('');
      dialogRef.current?.close();
    } else {
      setVerifyError(
        `Invalid Student ID. ${res.attemptsLeft} attempt${res.attemptsLeft === 1 ? '' : 's'} remaining before video upload locks for 2 hours.`,
      );
    }
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!verifiedStudent) return;
    if (!file) {
      setStatusMsg({ type: 'err', text: 'Please select a practice video file to upload.' });
      return;
    }

    setUploading(true);
    const result = await uploadStudentVideo(verifiedStudent.id, file, title, note);
    setUploading(false);

    if (result.ok) {
      setStatusMsg({
        type: 'ok',
        text: `Uploaded! Saved to ${verifiedStudent.name}'s profile (${formatDateTime(result.video.uploadedAt)}).`,
      });
      setTitle('');
      setNote('');
      setFile(null);
    } else {
      setStatusMsg({ type: 'err', text: result.error });
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="tsg-modal"
      closedby="any"
      aria-labelledby="stu-portal-heading"
    >
      <div className="tsg-modal-head">
        <h1 id="stu-portal-heading">
          {verifiedStudent ? `Practice Upload — ${verifiedStudent.name}` : 'Verify Student ID'}
        </h1>
        <button
          type="button"
          className="tsg-modal-close"
          aria-label="Close practice video portal"
          onClick={() => dialogRef.current?.close()}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="tsg-modal-body">
        {!verifiedStudent ? (
          <form onSubmit={handleVerifySubmit} style={{ display: 'grid', gap: '0.95rem' }}>
            <div
              style={{
                padding: '0.95rem 1.05rem',
                borderRadius: 'var(--radius-sm)',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.7rem',
              }}
            >
              <KeyRound size={20} color="var(--brand)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <div style={{ fontSize: '0.875rem', color: 'var(--text-slate)' }}>
                <strong>Student Verification Required</strong>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>
                  Enter the unique Student ID assigned to you by The Skill Gurukul. After 3
                  incorrect attempts, the video option will lock and hide for 2 hours.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="verify-student-id"
                className="form-label"
                style={{ display: 'block', marginBottom: '0.35rem' }}
              >
                Student ID *
              </label>
              <input
                id="verify-student-id"
                type="text"
                required
                autoFocus
                autoComplete="off"
                className="form-input"
                style={{ inlineSize: '100%', textTransform: 'uppercase' }}
                placeholder="Enter your Student ID (e.g. TSG-101)"
                value={studentIdInput}
                onChange={(e) => setStudentIdInput(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>
                Attempts remaining: <strong>{Math.max(0, 3 - videoFailedAttempts)} / 3</strong>
              </span>
            </div>

            {verifyError && (
              <div
                role="alert"
                style={{
                  padding: '0.8rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <Lock size={16} aria-hidden="true" />
                <span>{verifyError}</span>
              </div>
            )}

            <button type="submit" className="btn btn--primary" style={{ inlineSize: '100%' }}>
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Verify Student ID</span>
            </button>
          </form>
        ) : (
          <>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-sm)',
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <img
                  src={verifiedStudent.photoUrl}
                  alt={verifiedStudent.name}
                  className="person-avatar"
                  style={{ inlineSize: '2.5rem', blockSize: '2.5rem' }}
                />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.95rem' }}>
                    {verifiedStudent.name} ({verifiedStudent.studentCode})
                  </strong>
                  <span style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: 600 }}>
                    Verified · {verifiedStudent.courseType}
                  </span>
                </div>
              </div>

              <span
                className={`status-pill ${todayCount >= 2 ? 'status-pill--due' : 'status-pill--new'}`}
              >
                Today: {todayCount} / 2 videos
              </span>
            </div>

            <form
              onSubmit={handleUploadSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
            >
              <div>
                <label
                  htmlFor="portal-title"
                  className="form-label"
                  style={{ display: 'block', marginBottom: '0.3rem' }}
                >
                  Practice Topic / Title *
                </label>
                <input
                  id="portal-title"
                  className="form-input"
                  style={{ inlineSize: '100%' }}
                  required
                  disabled={todayCount >= 2}
                  placeholder="e.g. Daily 2-minute topic: My Career Goal"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="portal-note"
                  className="form-label"
                  style={{ display: 'block', marginBottom: '0.3rem' }}
                >
                  Self-Reflection Note (optional)
                </label>
                <input
                  id="portal-note"
                  className="form-input"
                  style={{ inlineSize: '100%' }}
                  disabled={todayCount >= 2}
                  placeholder="What did you focus on today?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="portal-file"
                  className="form-label"
                  style={{ display: 'block', marginBottom: '0.3rem' }}
                >
                  Choose Recorded Video *
                </label>
                <input
                  id="portal-file"
                  type="file"
                  accept="video/*"
                  disabled={todayCount >= 2}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>

              {todayCount >= 2 && (
                <div
                  role="alert"
                  style={{
                    padding: '0.8rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#b91c1c',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                  }}
                >
                  You have reached today&apos;s maximum limit of 2 practice videos. Come back
                  tomorrow for your next upload!
                </div>
              )}

              {statusMsg && (
                <div
                  role="status"
                  style={{
                    padding: '0.8rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: statusMsg.type === 'ok' ? '#f0fdf4' : '#fef2f2',
                    border: `1px solid ${statusMsg.type === 'ok' ? '#bbf7d0' : '#fecaca'}`,
                    color: statusMsg.type === 'ok' ? '#15803d' : '#b91c1c',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                  }}
                >
                  {statusMsg.text}
                </div>
              )}

              <button
                type="submit"
                className="btn btn--primary"
                disabled={todayCount >= 2 || uploading}
              >
                <Upload size={16} aria-hidden="true" />
                <span>{uploading ? 'Saving to Profile...' : 'Upload Practice Video'}</span>
              </button>
            </form>

            {recentVideos.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
                <strong style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  Your Saved Videos ({recentVideos.length})
                </strong>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {recentVideos.map((v) => (
                    <div
                      key={v.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.6rem 0.85rem',
                        borderRadius: 'var(--radius-sm)',
                        background: '#f8fafc',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '0.825rem',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          fontWeight: 600,
                        }}
                      >
                        <Video size={14} color="var(--brand)" aria-hidden="true" />
                        <span>{v.title}</span>
                      </span>
                      <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatDateTime(v.uploadedAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
