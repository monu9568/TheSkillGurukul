import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Calendar,
  Clock,
  IndianRupee,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  Upload,
  User,
  Video,
  X,
} from 'lucide-react';
import { WhatsAppIcon } from '../BrandIcons';
import { useTsgStore } from '../../context/TsgStoreContext';
import { useModalDialog } from '../../hooks/useModalDialog';
import type { StudentRecord, StudentVideo } from '../../types/tsg';
import { formatDateTime, loadVideoBlobUrl } from '../../utils/videoStore';
import './admin.css';

export type StudentProfileTab = 'overview' | 'fees' | 'videos';

function VideoPlayerCard({
  video,
  onDelete,
}: {
  video: StudentVideo;
  onDelete: (id: string) => void;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (video.blobKey) {
      loadVideoBlobUrl(video.blobKey).then((url) => {
        if (active && url) {
          objectUrl = url;
          setBlobUrl(url);
        }
      });
    }

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [video.blobKey]);

  return (
    <article
      style={{
        padding: '0.9rem',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border-subtle)',
        background: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.55rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'start',
          gap: '0.5rem',
        }}
      >
        <div>
          <strong style={{ display: 'block', fontSize: '0.9375rem' }}>{video.title}</strong>
          <span style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 600 }}>
            Saved: {formatDateTime(video.uploadedAt)}
          </span>
        </div>
        <button
          type="button"
          className="tsg-modal-close"
          style={{ minInlineSize: 32, minBlockSize: 32, color: 'var(--danger)' }}
          aria-label={`Delete video ${video.title}`}
          onClick={() => onDelete(video.id)}
        >
          <Trash2 size={14} aria-hidden="true" />
        </button>
      </div>

      {video.note && (
        <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{video.note}</p>
      )}

      {blobUrl ? (
        <video
          controls
          preload="metadata"
          src={blobUrl}
          style={{
            inlineSize: '100%',
            maxBlockSize: '14rem',
            borderRadius: '0.5rem',
            background: '#0f172a',
          }}
        />
      ) : (
        <div
          style={{
            padding: '0.9rem',
            borderRadius: '0.5rem',
            background: '#e2e8f0',
            fontSize: '0.8rem',
            color: '#475569',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Video size={16} aria-hidden="true" />
          <span>
            {video.fileName} ({(video.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB) — Sample
            archive entry
          </span>
        </div>
      )}
    </article>
  );
}

interface StudentProfileModalProps {
  student: StudentRecord | null;
  initialTab?: StudentProfileTab;
  onClose: () => void;
  onEdit: (student: StudentRecord) => void;
}

export function StudentProfileModal({
  student,
  initialTab = 'overview',
  onClose,
  onEdit,
}: StudentProfileModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const {
    staff,
    videos,
    getStudentTodayVideoCount,
    uploadStudentVideo,
    deleteStudentVideo,
    recordStudentPayment,
    deleteStudent,
  } = useTsgStore();

  const [activeTab, setActiveTab] = useState<StudentProfileTab>(initialTab);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoNote, setVideoNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useModalDialog(dialogRef, student !== null, onClose);

  useEffect(() => {
    setActiveTab(initialTab);
    setUploadStatus(null);
    setPaymentAmount('');
    setVideoTitle('');
    setVideoNote('');
    setSelectedFile(null);
  }, [student?.id, initialTab]);

  if (!student) {
    return <dialog ref={dialogRef} className="tsg-modal" aria-label="Student profile" />;
  }

  const remainingFee = Math.max(0, student.totalFee - student.paidFee);
  const trainer = staff.find((m) => m.id === student.assignedStaffId);
  const studentVideos = videos.filter((v) => v.studentId === student.id);
  const todayCount = getStudentTodayVideoCount(student.id);
  const waDigits = student.phone.replace(/\D/g, '');

  const handlePaymentSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(paymentAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    recordStudentPayment(student.id, amt);
    setPaymentAmount('');
  };

  const handleVideoUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadStatus({ type: 'err', msg: 'Please choose a video file first.' });
      return;
    }
    setIsUploading(true);
    const res = await uploadStudentVideo(student.id, selectedFile, videoTitle, videoNote);
    setIsUploading(false);
    if (res.ok) {
      setUploadStatus({
        type: 'ok',
        msg: `Video saved with timestamp (${formatDateTime(res.video.uploadedAt)}).`,
      });
      setVideoTitle('');
      setVideoNote('');
      setSelectedFile(null);
    } else {
      setUploadStatus({ type: 'err', msg: res.error });
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="tsg-modal"
      closedby="any"
      aria-labelledby="student-profile-heading"
    >
      <div className="tsg-modal-head">
        <h1 id="student-profile-heading">
          {activeTab === 'videos' ? `${student.name} — Video Gallery` : 'Student Profile'}
        </h1>
        <button
          type="button"
          className="tsg-modal-close"
          aria-label="Close student profile"
          autoFocus
          onClick={() => dialogRef.current?.close()}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="tsg-modal-body">
        {/* Header Summary */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <img
              src={student.photoUrl}
              alt={student.name}
              className="person-avatar"
              style={{ inlineSize: '4rem', blockSize: '4rem' }}
            />
            <div>
              <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.25rem' }}>{student.name}</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                <span className="status-pill status-pill--new">ID: {student.studentCode}</span>
                <span className="status-pill status-pill--active">{student.status}</span>
                <span className="status-pill status-pill--new">{student.mode}</span>
                <span className="status-pill status-pill--done">{student.courseType}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn--outline"
              style={{ minBlockSize: '2.5rem', paddingInline: '0.9rem' }}
              onClick={() => {
                dialogRef.current?.close();
                onEdit(student);
              }}
            >
              <Pencil size={15} aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              className="btn btn--outline"
              style={{
                minBlockSize: '2.5rem',
                paddingInline: '0.9rem',
                color: 'var(--danger)',
                borderColor: '#fecaca',
              }}
              onClick={() => {
                deleteStudent(student.id);
                dialogRef.current?.close();
              }}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>

        {/* Dedicated Profile Section Tabs */}
        <div className="profile-tabs" role="tablist" aria-label="Student profile sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            className="experience-tab"
            style={{ minBlockSize: '40px', padding: '0.45rem 0.95rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={() => setActiveTab('overview')}
          >
            <User size={15} aria-hidden="true" />
            <span>Overview &amp; Details</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'fees'}
            className="experience-tab"
            style={{ minBlockSize: '40px', padding: '0.45rem 0.95rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={() => setActiveTab('fees')}
          >
            <IndianRupee size={15} aria-hidden="true" />
            <span>
              Fees {remainingFee > 0 ? `(Due ₹${remainingFee.toLocaleString('en-IN')})` : '(Paid)'}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'videos'}
            className="experience-tab"
            style={{ minBlockSize: '40px', padding: '0.45rem 0.95rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={() => setActiveTab('videos')}
          >
            <Video size={15} aria-hidden="true" />
            <span>Videos ({studentVideos.length})</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(13.5rem, 1fr))',
                gap: '0.85rem',
              }}
            >
              <div className="core-metric-card">
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  JOINING &amp; DURATION
                </span>
                <div style={{ marginTop: '0.35rem', fontSize: '0.9rem', fontWeight: 600 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Calendar size={14} color="var(--brand)" aria-hidden="true" />
                    <span>Joined: {student.joiningDate}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
                    <Clock size={14} color="var(--brand)" aria-hidden="true" />
                    <span>
                      {student.courseDuration} · {student.sessionTime}
                    </span>
                  </div>
                </div>
              </div>

              <div className="core-metric-card">
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  CONTACT DETAILS
                </span>
                <div style={{ marginTop: '0.35rem', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                    <Phone size={14} color="var(--brand)" aria-hidden="true" />
                    <a href={`tel:${student.phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {student.phone}
                    </a>
                  </div>
                  {student.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                      <Mail size={14} color="var(--brand)" aria-hidden="true" />
                      <span>{student.email}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                    <MapPin size={14} color="var(--brand)" aria-hidden="true" />
                    <span>{student.city}</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '0.95rem 1.1rem',
                borderRadius: 'var(--radius-sm)',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
              }}
            >
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  color: 'var(--brand)',
                  marginBottom: '0.25rem',
                }}
              >
                GOAL / REASON FOR JOINING
              </div>
              <p style={{ margin: '0 0 0.5rem', fontSize: '0.925rem', color: 'var(--text-slate)' }}>
                {student.reasonOrGoal}
              </p>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Assigned Mentor: <strong>{trainer ? trainer.name : 'Unassigned'}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn--primary"
                style={{ minBlockSize: '2.65rem', fontSize: '0.875rem' }}
                onClick={() => setActiveTab('videos')}
              >
                <Video size={16} aria-hidden="true" />
                <span>Open {student.name.split(' ')[0]}&apos;s Video Gallery ({studentVideos.length})</span>
              </button>
              <button
                type="button"
                className="btn btn--outline"
                style={{ minBlockSize: '2.65rem', fontSize: '0.875rem' }}
                onClick={() => setActiveTab('fees')}
              >
                <IndianRupee size={16} aria-hidden="true" />
                <span>Manage Fees</span>
              </button>
            </div>
          </>
        )}

        {/* TAB 2: FEES */}
        {activeTab === 'fees' && (
          <div
            style={{
              padding: '1rem 1.1rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              background: '#ffffff',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '0.85rem',
              }}
            >
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <IndianRupee size={16} color="var(--brand)" aria-hidden="true" />
                  <span>Fee Status</span>
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  Total: <strong>₹{student.totalFee.toLocaleString('en-IN')}</strong> · Paid:{' '}
                  <strong style={{ color: '#15803d' }}>
                    ₹{student.paidFee.toLocaleString('en-IN')}
                  </strong>
                </p>
              </div>

              <span
                className={`status-pill ${remainingFee > 0 ? 'status-pill--due' : 'status-pill--enrolled'}`}
                style={{ fontSize: '0.85rem', padding: '0.35rem 0.85rem' }}
              >
                {remainingFee > 0
                  ? `Remaining: ₹${remainingFee.toLocaleString('en-IN')}`
                  : 'Fees Fully Paid'}
              </span>
            </div>

            {remainingFee > 0 && (
              <form
                onSubmit={handlePaymentSubmit}
                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}
              >
                <input
                  type="number"
                  min={1}
                  max={remainingFee}
                  placeholder="Enter amount (₹)"
                  aria-label="Record fee payment amount"
                  className="form-input"
                  style={{ minBlockSize: '42px', flex: '1 1 10rem' }}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn--primary"
                  style={{ minBlockSize: '42px', paddingInline: '1rem' }}
                >
                  Record Payment
                </button>
                {waDigits && (
                  <a
                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                      `Hi ${student.name}, friendly reminder from The Skill Gurukul regarding your pending fee balance of ₹${remainingFee}.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--whatsapp"
                    style={{ minBlockSize: '42px', paddingInline: '1rem' }}
                  >
                    <WhatsAppIcon size={16} />
                    <span>Remind on WhatsApp</span>
                  </a>
                )}
              </form>
            )}
          </div>
        )}

        {/* TAB 3: DEDICATED PER-STUDENT VIDEO GALLERY */}
        {activeTab === 'videos' && (
          <section
            aria-labelledby="student-videos-heading"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div>
                <h3
                  id="student-videos-heading"
                  style={{
                    margin: 0,
                    fontSize: '1.05rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <Video size={18} color="var(--brand)" aria-hidden="true" />
                  <span>
                    {student.name}&apos;s Practice Video Gallery ({studentVideos.length})
                  </span>
                </h3>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Showing videos recorded by {student.name} only · Auto-saved with date &amp; time ·
                  Max 2 uploads/day
                </p>
              </div>
              <span
                className={`status-pill ${todayCount >= 2 ? 'status-pill--due' : 'status-pill--new'}`}
              >
                Today: {todayCount} / 2 uploaded
              </span>
            </div>

            <form
              onSubmit={handleVideoUpload}
              style={{
                padding: '0.95rem',
                borderRadius: 'var(--radius-sm)',
                background: '#f8fafc',
                border: '1px dashed #cbd5e1',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))',
                  gap: '0.6rem',
                }}
              >
                <input
                  type="text"
                  className="form-input"
                  style={{ minBlockSize: '42px' }}
                  placeholder="Video topic (e.g. Mock Interview Q1)"
                  aria-label="Practice video title"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  disabled={todayCount >= 2}
                />
                <input
                  type="text"
                  className="form-input"
                  style={{ minBlockSize: '42px' }}
                  placeholder="Short note (optional)"
                  aria-label="Practice video note"
                  value={videoNote}
                  onChange={(e) => setVideoNote(e.target.value)}
                  disabled={todayCount >= 2}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                <input
                  type="file"
                  accept="video/*"
                  aria-label="Choose practice video file"
                  disabled={todayCount >= 2}
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  style={{ flex: '1 1 12rem', fontSize: '0.875rem' }}
                />
                <button
                  type="submit"
                  className="btn btn--primary"
                  style={{ minBlockSize: '42px', paddingInline: '1rem' }}
                  disabled={todayCount >= 2 || isUploading}
                >
                  <Upload size={15} aria-hidden="true" />
                  <span>{isUploading ? 'Saving...' : 'Upload Video'}</span>
                </button>
              </div>

              {todayCount >= 2 && (
                <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--danger)', fontWeight: 600 }}>
                  Daily limit reached: {student.name} has already uploaded 2 practice videos today.
                </p>
              )}

              {uploadStatus && (
                <p
                  role="status"
                  style={{
                    margin: 0,
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: uploadStatus.type === 'ok' ? '#15803d' : 'var(--danger)',
                  }}
                >
                  {uploadStatus.msg}
                </p>
              )}
            </form>

            {studentVideos.length === 0 ? (
              <div
                style={{
                  padding: '1.5rem',
                  borderRadius: 'var(--radius-md)',
                  background: '#f8fafc',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '0.9rem',
                }}
              >
                No practice videos uploaded for {student.name} yet. Upload one above!
              </div>
            ) : (
              <div className="video-gallery-grid">
                {studentVideos.map((vid) => (
                  <VideoPlayerCard key={vid.id} video={vid} onDelete={deleteStudentVideo} />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </dialog>
  );
}
