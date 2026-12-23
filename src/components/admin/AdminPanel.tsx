import { useMemo, useState, type FormEvent } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  Filter,
  Globe,
  IndianRupee,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import { WhatsAppIcon } from '../BrandIcons';
import { useTsgStore } from '../../context/TsgStoreContext';
import type { DemoRequestStatus, SessionSlot, StaffRecord, StudentRecord } from '../../types/tsg';
import { formatDateTime, getLocalDateKey } from '../../utils/videoStore';
import { AdminCmsTab } from '../cms/AdminCmsTab';
import { AdminDashboardCharts } from './AdminDashboardCharts';
import {
  StaffFormModal,
  StaffProfileModal,
  StudentFormModal,
} from './StudentAndStaffModals';
import { StudentProfileModal, type StudentProfileTab } from './StudentProfileModal';
import './admin.css';

type AdminTab = 'overview' | 'requests' | 'students' | 'staff' | 'cms' | 'settings';

const SESSION_SLOTS: SessionSlot[] = [
  'Morning (9 AM – 12 PM)',
  'Afternoon (12 PM – 4 PM)',
  'Evening (4 PM – 9 PM)',
];

const REQUEST_STATUS_CLASS: Record<DemoRequestStatus, string> = {
  New: 'status-pill--new',
  Scheduled: 'status-pill--scheduled',
  'Demo Done': 'status-pill--done',
  Enrolled: 'status-pill--enrolled',
  'Follow-up': 'status-pill--followup',
};

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n',
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

interface AdminPanelProps {
  onExitToSite: (enableLiveEdit: boolean) => void;
}

export function AdminPanel({ onExitToSite }: AdminPanelProps) {
  const {
    requests,
    updateRequestStatus,
    deleteDemoRequest,
    convertRequestToStudent,
    students,
    staff,
    videos,
    isAdminAuthenticated,
    adminPasscode,
    loginAdmin,
    quickDemoLogin,
    logoutAdmin,
    updateAdminPasscode,
    resetSiteContent,
    isVideoPortalLocked,
    clearVideoPortalLock,
    exportBackupJson,
    importBackupJson,
  } = useTsgStore();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sessionFilter, setSessionFilter] = useState<SessionSlot | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [requestStatusFilter, setRequestStatusFilter] = useState<DemoRequestStatus | 'ALL'>('ALL');

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedStudentTab, setSelectedStudentTab] = useState<StudentProfileTab>('overview');
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);

  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [staffFormOpen, setStaffFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffRecord | null>(null);

  const [newPin, setNewPin] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((r) => {
      if (sessionFilter !== 'ALL' && r.preferredSession !== sessionFilter) return false;
      if (requestStatusFilter !== 'ALL' && r.status !== requestStatusFilter) return false;
      if (q && !`${r.fullName} ${r.mobile} ${r.goalNote}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [requests, sessionFilter, requestStatusFilter, searchQuery]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (sessionFilter !== 'ALL' && s.sessionTime !== sessionFilter) return false;
      if (
        q &&
        !`${s.name} ${s.phone} ${s.courseType} ${s.city}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, sessionFilter, searchQuery]);

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staff.filter((m) => {
      if (sessionFilter !== 'ALL' && !m.sessionTimes.includes(sessionFilter)) return false;
      if (q && !`${m.name} ${m.role} ${m.specialization}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [staff, sessionFilter, searchQuery]);

  const todayDateKey = getLocalDateKey();
  const videosTodayCount = videos.filter((v) => v.dateKey === todayDateKey).length;
  const totalRemainingFees = filteredStudents.reduce(
    (sum, s) => sum + Math.max(0, s.totalFee - s.paidFee),
    0,
  );
  const newRequestsCount = filteredRequests.filter((r) => r.status === 'New').length;

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || null;
  const selectedStaff = staff.find((m) => m.id === selectedStaffId) || null;

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loginAdmin(pinInput)) {
      setPinError(`Incorrect passcode. Default demo passcode is ${adminPasscode}.`);
    } else {
      setPinError('');
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="admin-login-wrap">
        <div className="admin-login-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <span className="site-logo-mark" aria-hidden="true">
              TSG
            </span>
            <div>
              <h1 style={{ fontSize: '1.35rem', margin: 0 }}>Admin Panel Sign-In</h1>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                The Skill Gurukul Management Console
              </p>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
            <div>
              <label htmlFor="admin-pin" className="form-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
                Admin Passcode
              </label>
              <input
                id="admin-pin"
                type="password"
                inputMode="numeric"
                className="form-input"
                style={{ inlineSize: '100%' }}
                placeholder="Enter passcode (default: 1234)"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                autoFocus
              />
            </div>

            {pinError && (
              <p role="alert" style={{ margin: 0, color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 600 }}>
                {pinError}
              </p>
            )}

            <button type="submit" className="btn btn--primary" style={{ inlineSize: '100%' }}>
              <Lock size={16} aria-hidden="true" />
              <span>Unlock Admin Panel</span>
            </button>
          </form>

          <div
            style={{
              marginTop: '1rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              display: 'grid',
              gap: '0.6rem',
            }}
          >
            <button
              type="button"
              className="btn btn--outline"
              style={{ inlineSize: '100%' }}
              onClick={quickDemoLogin}
            >
              <span>Quick Demo Login (Passcode: 1234)</span>
            </button>
            <button
              type="button"
              className="btn btn--outline"
              style={{ inlineSize: '100%', borderColor: 'transparent' }}
              onClick={() => onExitToSite(false)}
            >
              <span>Back to Public Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'requests', label: 'Demo Requests', icon: ClipboardList, badge: newRequestsCount },
    { id: 'students', label: 'Students', icon: Users, badge: students.length },
    { id: 'staff', label: 'Staff', icon: UserCheck, badge: staff.length },
    { id: 'cms', label: 'Website CMS', icon: Globe },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span className="site-logo-mark" aria-hidden="true">
              TSG
            </span>
            <div>
              <strong style={{ display: 'block', color: '#ffffff', fontSize: '0.95rem' }}>
                TSG Admin
              </strong>
              <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Control Center</span>
            </div>
          </div>
        </div>

        <nav className="admin-nav-list" aria-label="Admin sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-btn ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    style={{
                      marginInlineStart: 'auto',
                      padding: '0.1rem 0.5rem',
                      borderRadius: '999px',
                      background: active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)',
                      fontSize: '0.72rem',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', display: 'grid', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn--primary"
            style={{ inlineSize: '100%', minBlockSize: '2.65rem', fontSize: '0.825rem' }}
            onClick={() => onExitToSite(true)}
          >
            <Pencil size={15} aria-hidden="true" />
            <span>Live Edit Website</span>
          </button>
          <button
            type="button"
            className="admin-nav-btn"
            style={{ inlineSize: '100%' }}
            onClick={() => onExitToSite(false)}
          >
            <Eye size={16} aria-hidden="true" />
            <span>View Public Site</span>
          </button>
          <button
            type="button"
            className="admin-nav-btn"
            style={{ inlineSize: '100%', color: '#fca5a5' }}
            onClick={() => {
              logoutAdmin();
              onExitToSite(false);
            }}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1 style={{ fontSize: '1.35rem', margin: 0 }}>
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Filter data by batch session or manage students, videos, staff, and live content.
            </p>
          </div>

          <div className="admin-filter-row">
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              <Filter size={15} color="var(--brand)" aria-hidden="true" />
              <select
                aria-label="Filter by session time"
                className="form-input"
                style={{ minBlockSize: '40px', padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                value={sessionFilter}
                onChange={(e) => setSessionFilter(e.target.value as SessionSlot | 'ALL')}
              >
                <option value="ALL">All Time Sessions</option>
                {SESSION_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>

            {activeTab !== 'cms' && activeTab !== 'settings' && (
              <label style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <Search
                  size={15}
                  style={{ position: 'absolute', left: '0.75rem', color: 'var(--text-subtle)' }}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  placeholder="Search name, phone..."
                  aria-label="Search records"
                  className="form-input"
                  style={{
                    minBlockSize: '40px',
                    paddingInlineStart: '2.2rem',
                    fontSize: '0.85rem',
                    inlineSize: 'min(14rem, 100%)',
                  }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </label>
            )}
          </div>
        </header>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <>
            <div className="admin-kpi-grid">
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Demo Requests</span>
                <span className="admin-kpi-value">{filteredRequests.length}</span>
                <span className="admin-kpi-sub">{newRequestsCount} new awaiting call</span>
              </div>
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Total Students</span>
                <span className="admin-kpi-value">{filteredStudents.length}</span>
                <span className="admin-kpi-sub">
                  {filteredStudents.filter((s) => s.status === 'Active').length} active learners
                </span>
              </div>
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Staff Mentors</span>
                <span className="admin-kpi-value">{filteredStaff.length}</span>
                <span className="admin-kpi-sub">
                  {filteredStaff.filter((m) => m.active).length} active trainers
                </span>
              </div>
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Remaining Fees</span>
                <span className="admin-kpi-value" style={{ color: totalRemainingFees > 0 ? '#b91c1c' : '#15803d' }}>
                  ₹{totalRemainingFees.toLocaleString('en-IN')}
                </span>
                <span className="admin-kpi-sub">Across filtered students</span>
              </div>
              <div className="admin-kpi-card">
                <span className="admin-kpi-label">Practice Videos Today</span>
                <span className="admin-kpi-value">{videosTodayCount}</span>
                <span className="admin-kpi-sub">{videos.length} total saved recordings</span>
              </div>
            </div>

            <AdminDashboardCharts
              students={filteredStudents}
              requests={filteredRequests}
              sessionFilter={sessionFilter}
            />

            <section className="admin-panel-card" aria-labelledby="recent-req-heading">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 id="recent-req-heading" style={{ fontSize: '1.05rem', margin: 0 }}>
                  Latest Demo Requests
                </h2>
                <button
                  type="button"
                  className="btn btn--outline"
                  style={{ minBlockSize: '36px', fontSize: '0.8rem' }}
                  onClick={() => setActiveTab('requests')}
                >
                  Manage All Requests
                </button>
              </div>
              <div style={{ display: 'grid', gap: '0.65rem' }}>
                {filteredRequests.slice(0, 4).map((req) => (
                  <div
                    key={req.id}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.8rem 1rem',
                      borderRadius: 'var(--radius-sm)',
                      background: '#f8fafc',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <strong style={{ display: 'block' }}>{req.fullName}</strong>
                      <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        {req.mobile} · {req.preferredSession} · {req.mode}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`status-pill ${REQUEST_STATUS_CLASS[req.status]}`}>
                        {req.status}
                      </span>
                      {req.status !== 'Enrolled' && (
                        <button
                          type="button"
                          className="btn btn--primary"
                          style={{ minBlockSize: '34px', padding: '0.3rem 0.75rem', fontSize: '0.78rem' }}
                          onClick={() => convertRequestToStudent(req.id)}
                        >
                          Enroll
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* DEMO REQUESTS TAB */}
        {activeTab === 'requests' && (
          <section className="admin-panel-card" aria-labelledby="requests-table-caption">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {(['ALL', 'New', 'Scheduled', 'Demo Done', 'Follow-up', 'Enrolled'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      className={`experience-tab ${requestStatusFilter === st ? 'is-active' : ''}`}
                      aria-selected={requestStatusFilter === st}
                      style={{ minBlockSize: '36px', padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}
                      onClick={() => setRequestStatusFilter(st)}
                    >
                      {st === 'ALL' ? 'All Statuses' : st}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                className="btn btn--outline"
                style={{ minBlockSize: '38px', fontSize: '0.825rem' }}
                onClick={() =>
                  downloadCsv(
                    'tsg-demo-requests.csv',
                    ['Name', 'Mobile', 'Session', 'Mode', 'Status', 'Goal', 'Requested At'],
                    filteredRequests.map((r) => [
                      r.fullName,
                      r.mobile,
                      r.preferredSession,
                      r.mode,
                      r.status,
                      r.goalNote,
                      formatDateTime(r.createdAt),
                    ]),
                  )
                }
              >
                <Download size={15} aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>

            <div tabIndex={0} role="region" aria-labelledby="requests-table-caption" className="table-wrapper">
              <table className="admin-table">
                <caption id="requests-table-caption" className="visually-hidden">
                  Demo Class Requests
                </caption>
                <thead>
                  <tr>
                    <th>Lead Name</th>
                    <th>Contact</th>
                    <th>Session &amp; Mode</th>
                    <th>Goal / Notes</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((req) => (
                    <tr key={req.id}>
                      <th>
                        <div>{req.fullName}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: 500 }}>
                          {formatDateTime(req.createdAt)}
                        </div>
                      </th>
                      <td data-label="Contact">{req.mobile}</td>
                      <td data-label="Session & Mode">
                        <div>{req.preferredSession}</div>
                        <span className="status-pill status-pill--new">{req.mode}</span>
                      </td>
                      <td data-label="Goal">{req.goalNote}</td>
                      <td data-label="Status">
                        <select
                          aria-label={`Status for ${req.fullName}`}
                          className="form-input"
                          style={{ minBlockSize: '36px', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                          value={req.status}
                          onChange={(e) =>
                            updateRequestStatus(req.id, e.target.value as DemoRequestStatus)
                          }
                        >
                          <option value="New">New</option>
                          <option value="Scheduled">Scheduled</option>
                          <option value="Demo Done">Demo Done</option>
                          <option value="Follow-up">Follow-up</option>
                          <option value="Enrolled">Enrolled</option>
                        </select>
                      </td>
                      <td data-label="Actions">
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <a
                            href={`https://wa.me/${req.mobile.replace(/\D/g, '')}?text=${encodeURIComponent(
                              `Hi ${req.fullName}, this is The Skill Gurukul team regarding your FREE 1-to-1 demo class (${req.preferredSession}).`,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn--whatsapp"
                            style={{ minBlockSize: '34px', padding: '0.25rem 0.65rem', fontSize: '0.75rem' }}
                          >
                            <WhatsAppIcon size={14} />
                            <span>WhatsApp</span>
                          </a>
                          {req.status !== 'Enrolled' && (
                            <button
                              type="button"
                              className="btn btn--primary"
                              style={{ minBlockSize: '34px', padding: '0.25rem 0.65rem', fontSize: '0.75rem' }}
                              onClick={() => convertRequestToStudent(req.id)}
                            >
                              <CheckCircle2 size={13} aria-hidden="true" />
                              <span>Enroll</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="tsg-modal-close"
                            style={{ minInlineSize: 34, minBlockSize: 34, color: 'var(--danger)' }}
                            aria-label={`Delete request from ${req.fullName}`}
                            onClick={() => deleteDemoRequest(req.id)}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* STUDENTS TAB */}
        {activeTab === 'students' && (
          <section style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Click any student card to view their full profile, fees balance, and daily practice
                videos (max 2/day).
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setEditingStudent(null);
                  setStudentFormOpen(true);
                }}
              >
                <UserPlus size={16} aria-hidden="true" />
                <span>Add New Student</span>
              </button>
            </div>

            <div className="directory-grid">
              {filteredStudents.map((stu) => {
                const remaining = Math.max(0, stu.totalFee - stu.paidFee);
                const vidCount = videos.filter((v) => v.studentId === stu.id).length;
                return (
                  <article key={stu.id} className="person-card">
                    <button
                      type="button"
                      className="person-card-trigger"
                      onClick={() => {
                        setSelectedStudentTab('overview');
                        setSelectedStudentId(stu.id);
                      }}
                    >
                      <div className="person-card-head">
                        <img src={stu.photoUrl} alt={stu.name} className="person-avatar" />
                        <div>
                          <strong style={{ display: 'block', fontSize: '1.025rem', color: 'var(--text-slate)' }}>
                            {stu.name}
                          </strong>
                          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 700 }}>
                            ID: {stu.studentCode}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {stu.courseType}
                          </span>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'grid', gap: '0.2rem' }}>
                        <span>Session: <strong>{stu.sessionTime}</strong></span>
                        <span>Joined: {stu.joiningDate} · {stu.courseDuration}</span>
                        <span>Phone: {stu.phone}</span>
                      </div>
                    </button>

                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', paddingTop: '0.4rem', borderTop: '1px solid var(--border-subtle)' }}>
                      <span
                        className={`status-pill ${remaining > 0 ? 'status-pill--due' : 'status-pill--enrolled'}`}
                      >
                        {remaining > 0 ? `Due: ₹${remaining.toLocaleString('en-IN')}` : 'Fees Paid'}
                      </span>
                      <button
                        type="button"
                        className="person-video-btn"
                        onClick={() => {
                          setSelectedStudentTab('videos');
                          setSelectedStudentId(stu.id);
                        }}
                      >
                        <Video size={13} aria-hidden="true" />
                        <span>
                          Video Gallery ({vidCount})
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* STAFF TAB */}
        {activeTab === 'staff' && (
          <section style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Click any staff trainer to view their profile, assigned batches, and students.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setEditingStaff(null);
                  setStaffFormOpen(true);
                }}
              >
                <Plus size={16} aria-hidden="true" />
                <span>Add Staff / Trainer</span>
              </button>
            </div>

            <div className="directory-grid">
              {filteredStaff.map((member) => {
                const count = students.filter((s) => s.assignedStaffId === member.id).length;
                return (
                  <button
                    key={member.id}
                    type="button"
                    className="person-card"
                    onClick={() => setSelectedStaffId(member.id)}
                  >
                    <div className="person-card-head">
                      <img src={member.photoUrl} alt={member.name} className="person-avatar" />
                      <div>
                        <strong style={{ display: 'block', fontSize: '1.025rem', color: 'var(--text-slate)' }}>
                          {member.name}
                        </strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--brand)', fontWeight: 700 }}>
                          {member.role}
                        </span>
                      </div>
                    </div>

                    <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {member.specialization}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {member.sessionTimes.map((slot) => (
                        <span key={slot} className="status-pill status-pill--new">
                          {slot.split(' ')[0]}
                        </span>
                      ))}
                      <span className="status-pill status-pill--active">{count} Students</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* WEBSITE CMS TAB */}
        {activeTab === 'cms' && (
          <AdminCmsTab onJumpToLiveEditor={() => onExitToSite(true)} />
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <section className="admin-panel-card" style={{ maxWidth: '42rem', display: 'grid', gap: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', margin: '0 0 0.25rem' }}>Admin Security &amp; Exports</h2>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Update your admin sign-in passcode, export records, or reset website text to defaults.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newPin.trim().length < 4) {
                  setSettingsMsg('Passcode must be at least 4 characters.');
                  return;
                }
                updateAdminPasscode(newPin);
                setNewPin('');
                setSettingsMsg('Admin passcode updated successfully.');
              }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'flex-end' }}
            >
              <label style={{ flex: '1 1 14rem' }}>
                <span className="form-label" style={{ display: 'block', marginBottom: '0.3rem' }}>
                  New Admin Passcode (current: {adminPasscode})
                </span>
                <input
                  type="text"
                  className="form-input"
                  style={{ inlineSize: '100%' }}
                  placeholder="Enter new 4+ digit PIN"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                />
              </label>
              <button type="submit" className="btn btn--primary">
                Update Passcode
              </button>
            </form>

            {settingsMsg && (
              <p role="status" style={{ margin: 0, fontWeight: 600, color: 'var(--brand)' }}>
                {settingsMsg}
              </p>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() =>
                  downloadCsv(
                    'tsg-students-fees.csv',
                    ['Student ID', 'Name', 'Phone', 'Course', 'Session', 'Joining Date', 'Total Fee', 'Paid Fee', 'Remaining Fee'],
                    students.map((s) => [
                      s.studentCode,
                      s.name,
                      s.phone,
                      s.courseType,
                      s.sessionTime,
                      s.joiningDate,
                      s.totalFee,
                      s.paidFee,
                      Math.max(0, s.totalFee - s.paidFee),
                    ]),
                  )
                }
              >
                <IndianRupee size={15} aria-hidden="true" />
                <span>Export Student &amp; Fee Report (CSV)</span>
              </button>

              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  const json = exportBackupJson();
                  const blob = new Blob([json], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `tsg-backup-${getLocalDateKey()}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  setSettingsMsg('Full backup downloaded.');
                }}
              >
                <Download size={15} aria-hidden="true" />
                <span>Download Full Backup (.json)</span>
              </button>

              <label className="btn btn--outline" style={{ cursor: 'pointer' }}>
                <span>Restore Backup (.json)</span>
                <input
                  type="file"
                  accept="application/json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const res = importBackupJson(String(reader.result || ''));
                      setSettingsMsg(
                        res.ok ? 'Backup restored cleanly!' : res.error || 'Failed to restore.',
                      );
                    };
                    reader.readAsText(file);
                  }}
                />
              </label>

              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  clearVideoPortalLock();
                  setSettingsMsg('Video portal lockout cleared (Students can access Videos again).');
                }}
              >
                {isVideoPortalLocked ? 'Unlock Video Portal (Locked for 2h)' : 'Reset Video Portal Attempts'}
              </button>

              <button
                type="button"
                className="btn btn--outline"
                style={{ color: 'var(--danger)', borderColor: '#fecaca' }}
                onClick={() => {
                  resetSiteContent();
                  setSettingsMsg('All website sections restored to default content.');
                }}
              >
                Reset Website Content to Default
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Modals */}
      <StudentProfileModal
        student={selectedStudent}
        initialTab={selectedStudentTab}
        onClose={() => setSelectedStudentId(null)}
        onEdit={(stu) => {
          setEditingStudent(stu);
          setStudentFormOpen(true);
        }}
      />

      <StudentFormModal
        isOpen={studentFormOpen}
        editingStudent={editingStudent}
        onClose={() => {
          setStudentFormOpen(false);
          setEditingStudent(null);
        }}
      />

      <StaffProfileModal
        member={selectedStaff}
        onClose={() => setSelectedStaffId(null)}
        onEdit={(mem) => {
          setEditingStaff(mem);
          setStaffFormOpen(true);
        }}
      />

      <StaffFormModal
        isOpen={staffFormOpen}
        editingStaff={editingStaff}
        onClose={() => {
          setStaffFormOpen(false);
          setEditingStaff(null);
        }}
      />
    </div>
  );
}
