import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  DEFAULT_SITE_CONTENT,
  INITIAL_REQUESTS,
  INITIAL_STAFF,
  INITIAL_STUDENTS,
  INITIAL_VIDEOS,
  makeAvatarSvgDataUrl,
} from '../data/defaultAdminSeed';
import type {
  DemoRequest,
  DemoRequestStatus,
  SessionSlot,
  SiteContent,
  StaffRecord,
  StudentRecord,
  StudentVideo,
} from '../types/tsg';
import {
  getLocalDateKey,
  loadAppSnapshot,
  removeVideoBlob,
  saveAppSnapshot,
  saveVideoBlob,
} from '../utils/videoStore';

const KEYS = {
  siteContent: 'tsg_v1_site_content',
  requests: 'tsg_v1_demo_requests',
  students: 'tsg_v1_students',
  staff: 'tsg_v1_staff',
  videos: 'tsg_v1_student_videos',
  passcode: 'tsg_v1_admin_passcode',
  auth: 'tsg_v1_admin_auth',
  videoAttempts: 'tsg_v1_video_attempts',
  videoLockUntil: 'tsg_v1_video_lock_until',
};

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const MAX_VIDEO_ATTEMPTS = 3;

function nextStudentCode(existing: StudentRecord[]): string {
  const maxNum = existing.reduce((max, s) => {
    const match = s.studentCode?.match(/(\d+)$/);
    const n = match ? Number(match[1]) : 100;
    return Math.max(max, Number.isFinite(n) ? n : 100);
  }, 100);
  return `TSG-${maxNum + 1}`;
}

function mergeSiteContent(stored: Partial<SiteContent>): SiteContent {
  return {
    ...DEFAULT_SITE_CONTENT,
    ...stored,
    brand: { ...DEFAULT_SITE_CONTENT.brand, ...stored.brand },
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...stored.hero },
    challenges: { ...DEFAULT_SITE_CONTENT.challenges, ...stored.challenges },
    demoWalkthrough: { ...DEFAULT_SITE_CONTENT.demoWalkthrough, ...stored.demoWalkthrough },
    skillsDeveloped: { ...DEFAULT_SITE_CONTENT.skillsDeveloped, ...stored.skillsDeveloped },
    method: { ...DEFAULT_SITE_CONTENT.method, ...stored.method },
    coreProgram: { ...DEFAULT_SITE_CONTENT.coreProgram, ...stored.coreProgram },
    audience: { ...DEFAULT_SITE_CONTENT.audience, ...stored.audience },
    whyTsg: { ...DEFAULT_SITE_CONTENT.whyTsg, ...stored.whyTsg },
    reviews: { ...DEFAULT_SITE_CONTENT.reviews, ...stored.reviews },
    experience: { ...DEFAULT_SITE_CONTENT.experience, ...stored.experience },
    programs: { ...DEFAULT_SITE_CONTENT.programs, ...stored.programs },
    faq: { ...DEFAULT_SITE_CONTENT.faq, ...stored.faq },
    finalCta: { ...DEFAULT_SITE_CONTENT.finalCta, ...stored.finalCta },
    contact: { ...DEFAULT_SITE_CONTENT.contact, ...stored.contact },
    visit: { ...DEFAULT_SITE_CONTENT.visit, ...stored.visit },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...stored.footer },
  };
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function persistNow<T>(key: string, value: T, mirrorToIdb = false): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Fallback handled by IndexedDB snapshot
  }
  if (mirrorToIdb) {
    void saveAppSnapshot(key, value);
  }
}

interface TsgStoreContextValue {
  siteContent: SiteContent;
  updateSiteContent: (updater: (prev: SiteContent) => SiteContent) => void;
  resetSiteContent: () => void;

  requests: DemoRequest[];
  addDemoRequest: (input: {
    fullName: string;
    mobile: string;
    preferredSession?: SessionSlot;
    mode?: 'Online' | 'Offline';
    goalNote?: string;
  }) => DemoRequest;
  updateRequestStatus: (id: string, status: DemoRequestStatus) => void;
  deleteDemoRequest: (id: string) => void;
  convertRequestToStudent: (requestId: string) => StudentRecord | null;

  students: StudentRecord[];
  addStudent: (
    student: Omit<StudentRecord, 'id' | 'studentCode'> & { studentCode?: string },
  ) => StudentRecord;
  updateStudent: (id: string, patch: Partial<StudentRecord>) => void;
  deleteStudent: (id: string) => void;
  recordStudentPayment: (id: string, amount: number) => void;

  staff: StaffRecord[];
  addStaff: (member: Omit<StaffRecord, 'id'>) => StaffRecord;
  updateStaff: (id: string, patch: Partial<StaffRecord>) => void;
  deleteStaff: (id: string) => void;

  videos: StudentVideo[];
  getStudentTodayVideoCount: (studentId: string) => number;
  uploadStudentVideo: (
    studentId: string,
    file: File,
    title: string,
    note: string,
  ) => Promise<{ ok: true; video: StudentVideo } | { ok: false; error: string }>;
  deleteStudentVideo: (videoId: string) => Promise<void>;

  videoFailedAttempts: number;
  videoLockUntil: number | null;
  isVideoPortalLocked: boolean;
  verifyStudentForVideo: (
    studentCode: string,
  ) =>
    | { ok: true; student: StudentRecord }
    | { ok: false; locked: boolean; attemptsLeft: number; lockUntil: number | null };
  clearVideoPortalLock: () => void;

  isAdminAuthenticated: boolean;
  isLiveEditMode: boolean;
  adminPasscode: string;
  loginAdmin: (pin: string) => boolean;
  quickDemoLogin: () => void;
  logoutAdmin: () => void;
  setLiveEditMode: (enabled: boolean) => void;
  updateAdminPasscode: (newPin: string) => void;
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => { ok: boolean; error?: string };
}

const TsgStoreContext = createContext<TsgStoreContextValue | null>(null);

export function TsgStoreProvider({ children }: { children: ReactNode }) {
  const [siteContent, setSiteContent] = useState<SiteContent>(() =>
    mergeSiteContent(readStorage<Partial<SiteContent>>(KEYS.siteContent, {})),
  );
  const [requests, setRequests] = useState<DemoRequest[]>(() =>
    readStorage(KEYS.requests, INITIAL_REQUESTS),
  );
  const [students, setStudents] = useState<StudentRecord[]>(() => {
    const stored = readStorage<StudentRecord[]>(KEYS.students, INITIAL_STUDENTS);
    return stored.map((s, idx) => ({
      ...s,
      studentCode: s.studentCode || `TSG-${101 + idx}`,
    }));
  });
  const [staff, setStaff] = useState<StaffRecord[]>(() => readStorage(KEYS.staff, INITIAL_STAFF));
  const [videos, setVideos] = useState<StudentVideo[]>(() =>
    readStorage(KEYS.videos, INITIAL_VIDEOS),
  );
  const [adminPasscode, setAdminPasscode] = useState<string>(() =>
    readStorage(KEYS.passcode, '1234'),
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    readStorage(KEYS.auth, false),
  );
  const [isLiveEditMode, setIsLiveEditMode] = useState(false);
  const [videoFailedAttempts, setVideoFailedAttempts] = useState<number>(() =>
    readStorage(KEYS.videoAttempts, 0),
  );
  const [videoLockUntil, setVideoLockUntil] = useState<number | null>(() => {
    const saved = readStorage<number | null>(KEYS.videoLockUntil, null);
    return saved && saved > Date.now() ? saved : null;
  });

  // Hydrate from IndexedDB only for keys missing in localStorage (protects against quota/clear)
  useEffect(() => {
    let active = true;
    async function hydrateMissingFromIdb() {
      if (!localStorage.getItem(KEYS.students)) {
        const idbStudents = await loadAppSnapshot<StudentRecord[]>(KEYS.students);
        if (active && idbStudents && idbStudents.length > 0) {
          setStudents(idbStudents);
          persistNow(KEYS.students, idbStudents);
        }
      }
      if (!localStorage.getItem(KEYS.staff)) {
        const idbStaff = await loadAppSnapshot<StaffRecord[]>(KEYS.staff);
        if (active && idbStaff && idbStaff.length > 0) {
          setStaff(idbStaff);
          persistNow(KEYS.staff, idbStaff);
        }
      }
      if (!localStorage.getItem(KEYS.requests)) {
        const idbReqs = await loadAppSnapshot<DemoRequest[]>(KEYS.requests);
        if (active && idbReqs) {
          setRequests(idbReqs);
          persistNow(KEYS.requests, idbReqs);
        }
      }
      if (!localStorage.getItem(KEYS.videos)) {
        const idbVideos = await loadAppSnapshot<StudentVideo[]>(KEYS.videos);
        if (active && idbVideos) {
          setVideos(idbVideos);
          persistNow(KEYS.videos, idbVideos);
        }
      }
      if (!localStorage.getItem(KEYS.siteContent)) {
        const idbContent = await loadAppSnapshot<Partial<SiteContent>>(KEYS.siteContent);
        if (active && idbContent) {
          const merged = mergeSiteContent(idbContent);
          setSiteContent(merged);
          persistNow(KEYS.siteContent, merged);
        }
      }
    }
    void hydrateMissingFromIdb();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => persistNow(KEYS.siteContent, siteContent, true), [siteContent]);
  useEffect(() => persistNow(KEYS.requests, requests, true), [requests]);
  useEffect(() => persistNow(KEYS.students, students, true), [students]);
  useEffect(() => persistNow(KEYS.staff, staff, true), [staff]);
  useEffect(() => persistNow(KEYS.videos, videos, true), [videos]);
  useEffect(() => persistNow(KEYS.passcode, adminPasscode), [adminPasscode]);
  useEffect(() => persistNow(KEYS.auth, isAdminAuthenticated), [isAdminAuthenticated]);
  useEffect(() => persistNow(KEYS.videoAttempts, videoFailedAttempts), [videoFailedAttempts]);
  useEffect(() => persistNow(KEYS.videoLockUntil, videoLockUntil), [videoLockUntil]);

  useEffect(() => {
    if (!videoLockUntil) return;
    const remaining = videoLockUntil - Date.now();
    if (remaining <= 0) {
      setVideoLockUntil(null);
      setVideoFailedAttempts(0);
      return;
    }
    const timer = window.setTimeout(() => {
      setVideoLockUntil(null);
      setVideoFailedAttempts(0);
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [videoLockUntil]);

  const updateSiteContent = (updater: (prev: SiteContent) => SiteContent) => {
    setSiteContent((prev) => {
      const next = updater(prev);
      persistNow(KEYS.siteContent, next, true);
      return next;
    });
  };

  const resetSiteContent = () => {
    persistNow(KEYS.siteContent, DEFAULT_SITE_CONTENT, true);
    setSiteContent(DEFAULT_SITE_CONTENT);
  };

  const addDemoRequest: TsgStoreContextValue['addDemoRequest'] = (input) => {
    const created: DemoRequest = {
      id: `req-${Date.now()}`,
      fullName: input.fullName.trim(),
      mobile: input.mobile.trim(),
      preferredSession: input.preferredSession ?? 'Evening (4 PM – 9 PM)',
      mode: input.mode ?? 'Offline',
      goalNote: input.goalNote?.trim() || 'Requested FREE 1-to-1 demo via website form.',
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    setRequests((prev) => {
      const next = [created, ...prev];
      persistNow(KEYS.requests, next, true);
      return next;
    });
    return created;
  };

  const updateRequestStatus = (id: string, status: DemoRequestStatus) => {
    setRequests((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, status } : r));
      persistNow(KEYS.requests, next, true);
      return next;
    });
  };

  const deleteDemoRequest = (id: string) => {
    setRequests((prev) => {
      const next = prev.filter((r) => r.id !== id);
      persistNow(KEYS.requests, next, true);
      return next;
    });
  };

  const addStudent: TsgStoreContextValue['addStudent'] = (student) => {
    const initials = student.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('');
    let createdRecord!: StudentRecord;
    setStudents((prev) => {
      createdRecord = {
        ...student,
        id: `stu-${Date.now()}`,
        studentCode: student.studentCode?.trim().toUpperCase() || nextStudentCode(prev),
        photoUrl: student.photoUrl || makeAvatarSvgDataUrl(initials || 'TS', '#2563eb'),
      };
      const next = [createdRecord, ...prev];
      persistNow(KEYS.students, next, true);
      return next;
    });
    return createdRecord;
  };

  const convertRequestToStudent = (requestId: string) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return null;
    updateRequestStatus(requestId, 'Enrolled');
    return addStudent({
      name: req.fullName,
      photoUrl: '',
      phone: req.mobile,
      email: '',
      city: req.mode === 'Offline' ? 'Aliganj, Lucknow' : 'Online',
      joiningDate: getLocalDateKey(),
      courseDuration: '90 Days',
      courseType: 'Spoken English & Communication',
      mode: req.mode,
      sessionTime: req.preferredSession,
      reasonOrGoal: req.goalNote,
      assignedStaffId: staff[0]?.id ?? '',
      totalFee: 12000,
      paidFee: 4000,
      status: 'Active',
    });
  };

  const updateStudent = (id: string, patch: Partial<StudentRecord>) => {
    setStudents((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...patch } : s));
      persistNow(KEYS.students, next, true);
      return next;
    });
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => {
      const next = prev.filter((s) => s.id !== id);
      persistNow(KEYS.students, next, true);
      return next;
    });
    setVideos((prev) => {
      const next = prev.filter((v) => v.studentId !== id);
      persistNow(KEYS.videos, next, true);
      return next;
    });
  };

  const recordStudentPayment = (id: string, amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    setStudents((prev) => {
      const next = prev.map((s) =>
        s.id === id ? { ...s, paidFee: Math.min(s.totalFee, s.paidFee + amount) } : s,
      );
      persistNow(KEYS.students, next, true);
      return next;
    });
  };

  const addStaff: TsgStoreContextValue['addStaff'] = (member) => {
    const initials = member.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('');
    const created: StaffRecord = {
      ...member,
      id: `stf-${Date.now()}`,
      photoUrl: member.photoUrl || makeAvatarSvgDataUrl(initials || 'ST', '#0f766e'),
    };
    setStaff((prev) => {
      const next = [created, ...prev];
      persistNow(KEYS.staff, next, true);
      return next;
    });
    return created;
  };

  const updateStaff = (id: string, patch: Partial<StaffRecord>) => {
    setStaff((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, ...patch } : m));
      persistNow(KEYS.staff, next, true);
      return next;
    });
  };

  const deleteStaff = (id: string) => {
    setStaff((prev) => {
      const next = prev.filter((m) => m.id !== id);
      persistNow(KEYS.staff, next, true);
      return next;
    });
  };

  const getStudentTodayVideoCount = (studentId: string) => {
    const todayKey = getLocalDateKey();
    return videos.filter((v) => v.studentId === studentId && v.dateKey === todayKey).length;
  };

  const uploadStudentVideo: TsgStoreContextValue['uploadStudentVideo'] = async (
    studentId,
    file,
    title,
    note,
  ) => {
    const todayKey = getLocalDateKey();
    const todayCount = videos.filter(
      (v) => v.studentId === studentId && v.dateKey === todayKey,
    ).length;

    if (todayCount >= 2) {
      return {
        ok: false,
        error: 'Daily limit reached: A student can upload a maximum of 2 practice videos per day.',
      };
    }

    const blobKey = `vid-blob-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await saveVideoBlob(blobKey, file);

    const newVideo: StudentVideo = {
      id: `vid-${Date.now()}`,
      studentId,
      title: title.trim() || file.name.replace(/\.[^/.]+$/, ''),
      note: note.trim(),
      uploadedAt: new Date().toISOString(),
      dateKey: todayKey,
      fileName: file.name,
      fileSizeBytes: file.size,
      blobKey,
    };

    setVideos((prev) => {
      const next = [newVideo, ...prev];
      persistNow(KEYS.videos, next, true);
      return next;
    });
    return { ok: true, video: newVideo };
  };

  const deleteStudentVideo = async (videoId: string) => {
    const target = videos.find((v) => v.id === videoId);
    if (target?.blobKey) {
      await removeVideoBlob(target.blobKey);
    }
    setVideos((prev) => {
      const next = prev.filter((v) => v.id !== videoId);
      persistNow(KEYS.videos, next, true);
      return next;
    });
  };

  const isVideoPortalLocked = videoLockUntil !== null && videoLockUntil > Date.now();

  const verifyStudentForVideo: TsgStoreContextValue['verifyStudentForVideo'] = (studentCode) => {
    const now = Date.now();
    if (videoLockUntil && videoLockUntil > now) {
      return { ok: false, locked: true, attemptsLeft: 0, lockUntil: videoLockUntil };
    }

    const normalized = studentCode.trim().toUpperCase();
    const matched = students.find(
      (s) => s.studentCode.trim().toUpperCase() === normalized && normalized.length > 0,
    );

    if (matched) {
      setVideoFailedAttempts(0);
      setVideoLockUntil(null);
      return { ok: true, student: matched };
    }

    const nextAttempts = videoFailedAttempts + 1;
    if (nextAttempts >= MAX_VIDEO_ATTEMPTS) {
      const lockExpiry = now + TWO_HOURS_MS;
      setVideoFailedAttempts(nextAttempts);
      setVideoLockUntil(lockExpiry);
      return { ok: false, locked: true, attemptsLeft: 0, lockUntil: lockExpiry };
    }

    setVideoFailedAttempts(nextAttempts);
    return {
      ok: false,
      locked: false,
      attemptsLeft: MAX_VIDEO_ATTEMPTS - nextAttempts,
      lockUntil: null,
    };
  };

  const clearVideoPortalLock = () => {
    setVideoFailedAttempts(0);
    setVideoLockUntil(null);
  };

  const loginAdmin = (pin: string) => {
    if (pin.trim() === adminPasscode) {
      setIsAdminAuthenticated(true);
      return true;
    }
    return false;
  };

  const quickDemoLogin = () => {
    setIsAdminAuthenticated(true);
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    setIsLiveEditMode(false);
  };

  const updateAdminPasscode = (newPin: string) => {
    if (newPin.trim().length >= 4) {
      setAdminPasscode(newPin.trim());
    }
  };

  const exportBackupJson = () => {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        siteContent,
        requests,
        students,
        staff,
        videos,
      },
      null,
      2,
    );
  };

  const importBackupJson = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<{
        siteContent: Partial<SiteContent>;
        requests: DemoRequest[];
        students: StudentRecord[];
        staff: StaffRecord[];
        videos: StudentVideo[];
      }>;
      if (parsed.siteContent) {
        const merged = mergeSiteContent(parsed.siteContent);
        persistNow(KEYS.siteContent, merged, true);
        setSiteContent(merged);
      }
      if (Array.isArray(parsed.requests)) {
        persistNow(KEYS.requests, parsed.requests, true);
        setRequests(parsed.requests);
      }
      if (Array.isArray(parsed.students)) {
        persistNow(KEYS.students, parsed.students, true);
        setStudents(parsed.students);
      }
      if (Array.isArray(parsed.staff)) {
        persistNow(KEYS.staff, parsed.staff, true);
        setStaff(parsed.staff);
      }
      if (Array.isArray(parsed.videos)) {
        persistNow(KEYS.videos, parsed.videos, true);
        setVideos(parsed.videos);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid backup JSON file.' };
    }
  };

  return (
    <TsgStoreContext.Provider
      value={{
        siteContent,
        updateSiteContent,
        resetSiteContent,
        requests,
        addDemoRequest,
        updateRequestStatus,
        deleteDemoRequest,
        convertRequestToStudent,
        students,
        addStudent,
        updateStudent,
        deleteStudent,
        recordStudentPayment,
        staff,
        addStaff,
        updateStaff,
        deleteStaff,
        videos,
        getStudentTodayVideoCount,
        uploadStudentVideo,
        deleteStudentVideo,
        videoFailedAttempts,
        videoLockUntil,
        isVideoPortalLocked,
        verifyStudentForVideo,
        clearVideoPortalLock,
        isAdminAuthenticated,
        isLiveEditMode,
        adminPasscode,
        loginAdmin,
        quickDemoLogin,
        logoutAdmin,
        setLiveEditMode: setIsLiveEditMode,
        updateAdminPasscode,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </TsgStoreContext.Provider>
  );
}

export function useTsgStore(): TsgStoreContextValue {
  const ctx = useContext(TsgStoreContext);
  if (!ctx) throw new Error('useTsgStore must be used inside TsgStoreProvider');
  return ctx;
}
