import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Calendar, Mail, Pencil, Phone, Trash2, X } from 'lucide-react';
import { useTsgStore } from '../../context/TsgStoreContext';
import { useModalDialog } from '../../hooks/useModalDialog';
import type { SessionSlot, StaffRecord, StudentRecord } from '../../types/tsg';
import { compressImageFile } from '../../utils/imageUtils';
import { getLocalDateKey } from '../../utils/videoStore';
import './admin.css';

const SESSION_SLOTS: SessionSlot[] = [
  'Morning (9 AM – 12 PM)',
  'Afternoon (12 PM – 4 PM)',
  'Evening (4 PM – 9 PM)',
];

interface StudentFormModalProps {
  isOpen: boolean;
  editingStudent: StudentRecord | null;
  onClose: () => void;
}

export function StudentFormModal({ isOpen, editingStudent, onClose }: StudentFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { staff, siteContent, addStudent, updateStudent } = useTsgStore();

  const [name, setName] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Aliganj, Lucknow');
  const [joiningDate, setJoiningDate] = useState(getLocalDateKey());
  const [courseDuration, setCourseDuration] = useState('90 Days');
  const [courseType, setCourseType] = useState('Spoken English & Communication');
  const [mode, setMode] = useState<'Offline' | 'Online'>('Offline');
  const [sessionTime, setSessionTime] = useState<SessionSlot>('Morning (9 AM – 12 PM)');
  const [reasonOrGoal, setReasonOrGoal] = useState('');
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [totalFee, setTotalFee] = useState('12000');
  const [paidFee, setPaidFee] = useState('4000');
  const [status, setStatus] = useState<'Active' | 'Completed' | 'Paused'>('Active');

  useModalDialog(dialogRef, isOpen, onClose);

  useEffect(() => {
    if (editingStudent) {
      setName(editingStudent.name);
      setStudentCode(editingStudent.studentCode);
      setPhotoUrl(editingStudent.photoUrl);
      setPhone(editingStudent.phone);
      setEmail(editingStudent.email);
      setCity(editingStudent.city);
      setJoiningDate(editingStudent.joiningDate);
      setCourseDuration(editingStudent.courseDuration);
      setCourseType(editingStudent.courseType);
      setMode(editingStudent.mode);
      setSessionTime(editingStudent.sessionTime);
      setReasonOrGoal(editingStudent.reasonOrGoal);
      setAssignedStaffId(editingStudent.assignedStaffId);
      setTotalFee(String(editingStudent.totalFee));
      setPaidFee(String(editingStudent.paidFee));
      setStatus(editingStudent.status);
    } else {
      setName('');
      setStudentCode('');
      setPhotoUrl('');
      setPhone('');
      setEmail('');
      setCity('Aliganj, Lucknow');
      setJoiningDate(getLocalDateKey());
      setCourseDuration('90 Days');
      setCourseType(siteContent.programs.items[0]?.title || 'Spoken English & Communication');
      setMode('Offline');
      setSessionTime('Morning (9 AM – 12 PM)');
      setReasonOrGoal('');
      setAssignedStaffId(staff[0]?.id || '');
      setTotalFee('12000');
      setPaidFee('4000');
      setStatus('Active');
    }
  }, [editingStudent, isOpen, siteContent.programs.items, staff]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await compressImageFile(file, 360, 360, 0.82);
    setPhotoUrl(url);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      studentCode: studentCode.trim().toUpperCase(),
      photoUrl,
      phone: phone.trim(),
      email: email.trim(),
      city: city.trim(),
      joiningDate,
      courseDuration: courseDuration.trim(),
      courseType,
      mode,
      sessionTime,
      reasonOrGoal: reasonOrGoal.trim() || 'Improve spoken English & confidence.',
      assignedStaffId,
      totalFee: Math.max(0, Number(totalFee) || 0),
      paidFee: Math.max(0, Number(paidFee) || 0),
      status,
    };
    if (editingStudent) {
      updateStudent(editingStudent.id, payload);
    } else {
      addStudent(payload);
    }
    dialogRef.current?.close();
  };

  return (
    <dialog ref={dialogRef} className="tsg-modal" closedby="any" aria-labelledby="stu-form-title">
      <div className="tsg-modal-head">
        <h1 id="stu-form-title">{editingStudent ? 'Update Student' : 'Add New Student'}</h1>
        <button
          type="button"
          className="tsg-modal-close"
          aria-label="Close student form"
          onClick={() => dialogRef.current?.close()}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form className="tsg-modal-body" onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))', gap: '0.85rem' }}>
          <div>
            <label className="form-label" htmlFor="stu-name">Full Name *</label>
            <input id="stu-name" className="form-input" style={{ inlineSize: '100%' }} required value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-code">Student ID (for video upload)</label>
            <input id="stu-code" className="form-input" style={{ inlineSize: '100%', textTransform: 'uppercase' }} placeholder="Auto-assigned e.g. TSG-106" value={studentCode} onChange={(e) => setStudentCode(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-phone">Mobile Number *</label>
            <input id="stu-phone" className="form-input" style={{ inlineSize: '100%' }} required value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-email">Email</label>
            <input id="stu-email" type="email" className="form-input" style={{ inlineSize: '100%' }} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-city">City / Area</label>
            <input id="stu-city" className="form-input" style={{ inlineSize: '100%' }} value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-join">Joining Date</label>
            <input id="stu-join" type="date" className="form-input" style={{ inlineSize: '100%' }} value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-duration">Course Duration</label>
            <input id="stu-duration" className="form-input" style={{ inlineSize: '100%' }} value={courseDuration} onChange={(e) => setCourseDuration(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-course">Course Type</label>
            <select id="stu-course" className="form-input" style={{ inlineSize: '100%' }} value={courseType} onChange={(e) => setCourseType(e.target.value)}>
              {siteContent.programs.items.map((p) => (
                <option key={p.title} value={p.title}>{p.title}</option>
              ))}
              <option value="IELTS Preparation">IELTS Preparation</option>
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="stu-session">Session Time</label>
            <select id="stu-session" className="form-input" style={{ inlineSize: '100%' }} value={sessionTime} onChange={(e) => setSessionTime(e.target.value as SessionSlot)}>
              {SESSION_SLOTS.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="stu-mode">Mode</label>
            <select id="stu-mode" className="form-input" style={{ inlineSize: '100%' }} value={mode} onChange={(e) => setMode(e.target.value as 'Offline' | 'Online')}>
              <option value="Offline">Offline</option>
              <option value="Online">Online</option>
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="stu-trainer">Assigned Mentor</label>
            <select id="stu-trainer" className="form-input" style={{ inlineSize: '100%' }} value={assignedStaffId} onChange={(e) => setAssignedStaffId(e.target.value)}>
              {staff.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="stu-total-fee">Total Fees (₹)</label>
            <input id="stu-total-fee" type="number" min={0} className="form-input" style={{ inlineSize: '100%' }} value={totalFee} onChange={(e) => setTotalFee(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-paid-fee">Paid Fees (₹)</label>
            <input id="stu-paid-fee" type="number" min={0} className="form-input" style={{ inlineSize: '100%' }} value={paidFee} onChange={(e) => setPaidFee(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stu-status">Status</label>
            <select id="stu-status" className="form-input" style={{ inlineSize: '100%' }} value={status} onChange={(e) => setStatus(e.target.value as StudentRecord['status'])}>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Paused">Paused</option>
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="stu-photo">Student Photo</label>
            <input id="stu-photo" type="file" accept="image/*" onChange={handlePhotoUpload} style={{ fontSize: '0.85rem', marginTop: '0.4rem' }} />
          </div>
        </div>

        <div>
          <label className="form-label" htmlFor="stu-reason">Reason / Learning Goal</label>
          <textarea
            id="stu-reason"
            className="form-input"
            style={{ inlineSize: '100%', minBlockSize: '5rem' }}
            value={reasonOrGoal}
            onChange={(e) => setReasonOrGoal(e.target.value)}
            placeholder="e.g. Campus interview readiness & fluent daily English"
          />
        </div>

        <div className="btn-row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn--outline" onClick={() => dialogRef.current?.close()}>Cancel</button>
          <button type="submit" className="btn btn--primary">
            {editingStudent ? 'Save Changes' : 'Add Student'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

interface StaffProfileModalProps {
  member: StaffRecord | null;
  onClose: () => void;
  onEdit: (member: StaffRecord) => void;
}

export function StaffProfileModal({ member, onClose, onEdit }: StaffProfileModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { students, deleteStaff } = useTsgStore();

  useModalDialog(dialogRef, member !== null, onClose);

  if (!member) {
    return <dialog ref={dialogRef} className="tsg-modal" aria-label="Staff profile" />;
  }

  const assignedStudents = students.filter((s) => s.assignedStaffId === member.id);

  return (
    <dialog ref={dialogRef} className="tsg-modal" closedby="any" aria-labelledby="staff-prof-heading">
      <div className="tsg-modal-head">
        <h1 id="staff-prof-heading">Staff Profile</h1>
        <button type="button" className="tsg-modal-close" aria-label="Close staff profile" autoFocus onClick={() => dialogRef.current?.close()}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="tsg-modal-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <img src={member.photoUrl} alt={member.name} className="person-avatar" style={{ inlineSize: '4rem', blockSize: '4rem' }} />
            <div>
              <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.25rem' }}>{member.name}</h2>
              <p style={{ margin: 0, color: 'var(--brand)', fontWeight: 700, fontSize: '0.9rem' }}>{member.role}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn--outline"
              style={{ minBlockSize: '2.5rem', paddingInline: '0.9rem' }}
              onClick={() => {
                dialogRef.current?.close();
                onEdit(member);
              }}
            >
              <Pencil size={15} aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              className="btn btn--outline"
              style={{ minBlockSize: '2.5rem', paddingInline: '0.9rem', color: 'var(--danger)', borderColor: '#fecaca' }}
              onClick={() => {
                deleteStaff(member.id);
                dialogRef.current?.close();
              }}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(13rem, 1fr))', gap: '0.85rem' }}>
          <div className="core-metric-card">
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>SPECIALIZATION &amp; PAYOUT</span>
            <p style={{ margin: '0.3rem 0', fontWeight: 600 }}>{member.specialization}</p>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--brand)', fontWeight: 700 }}>
              Monthly Payout: ₹{member.monthlyPayout.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="core-metric-card">
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>CONTACT &amp; JOINING</span>
            <div style={{ marginTop: '0.3rem', fontSize: '0.85rem', display: 'grid', gap: '0.2rem' }}>
              <span><Phone size={13} style={{ display: 'inline', marginRight: 6 }} />{member.phone}</span>
              <span><Mail size={13} style={{ display: 'inline', marginRight: 6 }} />{member.email}</span>
              <span><Calendar size={13} style={{ display: 'inline', marginRight: 6 }} />Joined: {member.joiningDate}</span>
            </div>
          </div>
        </div>

        <div>
          <strong style={{ fontSize: '0.875rem' }}>Assigned Sessions:</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.4rem' }}>
            {member.sessionTimes.map((slot) => (
              <span key={slot} className="status-pill status-pill--new">{slot}</span>
            ))}
          </div>
        </div>

        <p style={{ margin: 0, fontSize: '0.925rem', color: 'var(--text-muted)' }}>{member.bio}</p>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
          <strong style={{ fontSize: '0.9rem' }}>Assigned Students ({assignedStudents.length})</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.5rem' }}>
            {assignedStudents.length === 0 ? (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No students assigned yet.</span>
            ) : (
              assignedStudents.map((s) => (
                <span key={s.id} className="status-pill status-pill--active">{s.name}</span>
              ))
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

interface StaffFormModalProps {
  isOpen: boolean;
  editingStaff: StaffRecord | null;
  onClose: () => void;
}

export function StaffFormModal({ isOpen, editingStaff, onClose }: StaffFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { addStaff, updateStaff } = useTsgStore();

  const [name, setName] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [role, setRole] = useState('Communication Trainer');
  const [specialization, setSpecialization] = useState('Spoken English & Fluency');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [joiningDate, setJoiningDate] = useState(getLocalDateKey());
  const [sessionTimes, setSessionTimes] = useState<SessionSlot[]>(['Morning (9 AM – 12 PM)']);
  const [monthlyPayout, setMonthlyPayout] = useState('32000');
  const [bio, setBio] = useState('');
  const [active, setActive] = useState(true);

  useModalDialog(dialogRef, isOpen, onClose);

  useEffect(() => {
    if (editingStaff) {
      setName(editingStaff.name);
      setPhotoUrl(editingStaff.photoUrl);
      setRole(editingStaff.role);
      setSpecialization(editingStaff.specialization);
      setPhone(editingStaff.phone);
      setEmail(editingStaff.email);
      setJoiningDate(editingStaff.joiningDate);
      setSessionTimes(editingStaff.sessionTimes);
      setMonthlyPayout(String(editingStaff.monthlyPayout));
      setBio(editingStaff.bio);
      setActive(editingStaff.active);
    } else {
      setName('');
      setStudentCode('');
      setPhotoUrl('');
      setRole('Communication Trainer');
      setSpecialization('Spoken English & Fluency');
      setPhone('');
      setEmail('');
      setJoiningDate(getLocalDateKey());
      setSessionTimes(['Morning (9 AM – 12 PM)']);
      setMonthlyPayout('32000');
      setBio('');
      setActive(true);
    }
  }, [editingStaff, isOpen]);

  const toggleSlot = (slot: SessionSlot) => {
    setSessionTimes((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUrl(await compressImageFile(file, 360, 360, 0.82));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      studentCode: studentCode.trim().toUpperCase(),
      photoUrl,
      role: role.trim(),
      specialization: specialization.trim(),
      phone: phone.trim(),
      email: email.trim(),
      joiningDate,
      sessionTimes: sessionTimes.length > 0 ? sessionTimes : ['Morning (9 AM – 12 PM)' as SessionSlot],
      monthlyPayout: Math.max(0, Number(monthlyPayout) || 0),
      bio: bio.trim(),
      active,
    };
    if (editingStaff) {
      updateStaff(editingStaff.id, payload);
    } else {
      addStaff(payload);
    }
    dialogRef.current?.close();
  };

  return (
    <dialog ref={dialogRef} className="tsg-modal" closedby="any" aria-labelledby="stf-form-title">
      <div className="tsg-modal-head">
        <h1 id="stf-form-title">{editingStaff ? 'Update Staff Member' : 'Add Staff Member'}</h1>
        <button type="button" className="tsg-modal-close" aria-label="Close staff form" onClick={() => dialogRef.current?.close()}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form className="tsg-modal-body" onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))', gap: '0.85rem' }}>
          <div>
            <label className="form-label" htmlFor="stf-name">Full Name *</label>
            <input id="stf-name" className="form-input" style={{ inlineSize: '100%' }} required value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </div>
          <div>
            <label className="form-label" htmlFor="stf-role">Role *</label>
            <input id="stf-role" className="form-input" style={{ inlineSize: '100%' }} required value={role} onChange={(e) => setRole(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stf-spec">Specialization</label>
            <input id="stf-spec" className="form-input" style={{ inlineSize: '100%' }} value={specialization} onChange={(e) => setSpecialization(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stf-phone">Phone *</label>
            <input id="stf-phone" className="form-input" style={{ inlineSize: '100%' }} required value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stf-email">Email</label>
            <input id="stf-email" type="email" className="form-input" style={{ inlineSize: '100%' }} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stf-join">Joining Date</label>
            <input id="stf-join" type="date" className="form-input" style={{ inlineSize: '100%' }} value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stf-pay">Monthly Payout (₹)</label>
            <input id="stf-pay" type="number" min={0} className="form-input" style={{ inlineSize: '100%' }} value={monthlyPayout} onChange={(e) => setMonthlyPayout(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="stf-photo">Staff Photo</label>
            <input id="stf-photo" type="file" accept="image/*" onChange={handlePhotoUpload} style={{ fontSize: '0.85rem', marginTop: '0.4rem' }} />
          </div>
        </div>

        <fieldset style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem' }}>
          <legend style={{ fontWeight: 700, fontSize: '0.85rem', paddingInline: '0.35rem' }}>Assigned Session Slots</legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            {SESSION_SLOTS.map((slot) => (
              <label key={slot} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={sessionTimes.includes(slot)} onChange={() => toggleSlot(slot)} />
                <span>{slot}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="form-label" htmlFor="stf-bio">Bio / Notes</label>
          <textarea id="stf-bio" className="form-input" style={{ inlineSize: '100%', minBlockSize: '4.5rem' }} value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          <span>Active Trainer</span>
        </label>

        <div className="btn-row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn--outline" onClick={() => dialogRef.current?.close()}>Cancel</button>
          <button type="submit" className="btn btn--primary">
            {editingStaff ? 'Save Staff' : 'Add Staff'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
