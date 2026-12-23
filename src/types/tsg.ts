export type SessionSlot =
  | 'Morning (9 AM – 12 PM)'
  | 'Afternoon (12 PM – 4 PM)'
  | 'Evening (4 PM – 9 PM)';

export type DemoRequestStatus = 'New' | 'Scheduled' | 'Demo Done' | 'Enrolled' | 'Follow-up';

export interface DemoRequest {
  id: string;
  fullName: string;
  mobile: string;
  preferredSession: SessionSlot;
  mode: 'Online' | 'Offline';
  goalNote: string;
  status: DemoRequestStatus;
  createdAt: string;
}

export interface StudentVideo {
  id: string;
  studentId: string;
  title: string;
  note: string;
  uploadedAt: string; // ISO string with date & time
  dateKey: string; // YYYY-MM-DD local date
  fileName: string;
  fileSizeBytes: number;
  blobKey?: string; // IndexedDB key for real uploaded video files
  samplePreviewUrl?: string;
}

export interface StudentRecord {
  id: string;
  studentCode: string; // Assigned unique Student ID e.g. TSG-101
  name: string;
  photoUrl: string;
  phone: string;
  email: string;
  city: string;
  joiningDate: string; // YYYY-MM-DD
  courseDuration: string; // e.g. '90 Days'
  courseType: string;
  mode: 'Online' | 'Offline';
  sessionTime: SessionSlot;
  reasonOrGoal: string;
  assignedStaffId: string;
  totalFee: number;
  paidFee: number;
  status: 'Active' | 'Completed' | 'Paused';
}

export interface StaffRecord {
  id: string;
  name: string;
  photoUrl: string;
  role: string;
  specialization: string;
  phone: string;
  email: string;
  joiningDate: string;
  sessionTimes: SessionSlot[];
  monthlyPayout: number;
  bio: string;
  active: boolean;
}

export interface StoryChapterContent {
  id: string;
  stepLabel: string;
  badgeText: string;
  badgeTone: 'before' | 'demo' | 'practice' | 'after';
  image: string;
  alt: string;
  headline: string;
  quote: string;
}

export interface SiteContent {
  brand: {
    shortMark: string;
    nameTop: string;
    nameBottom: string;
    tagline: string;
    description: string;
  };
  hero: {
    badgeText: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    note: string;
    metaMode: string;
    metaLocation: string;
    metaCall: string;
    floatingDemoTitle: string;
    floatingDemoSub: string;
    storyChapters: StoryChapterContent[];
  };
  challenges: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    ctaLabel: string;
    items: string[];
  };
  demoWalkthrough: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    steps: { step: string; title: string; description: string }[];
  };
  skillsDeveloped: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: { num: string; title: string; description: string }[];
  };
  method: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    titleEnd: string;
    subtitle: string;
    ctaLabel: string;
    steps: {
      step: string;
      title: string;
      description: string;
      before: string;
      after: string;
      takeaway: string;
    }[];
  };
  coreProgram: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    highlights: { title: string; subtitle: string }[];
  };
  audience: {
    eyebrow: string;
    title: string;
    items: { title: string; description: string }[];
  };
  whyTsg: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    items: { title: string; description: string }[];
  };
  reviews: {
    eyebrow: string;
    title: string;
    subtitle: string;
    googleButtonLabel: string;
    googleReviewsUrl: string;
    items: {
      timeAgo: string;
      quote: string;
      body: string;
      author: string;
      initials: string;
    }[];
  };
  experience: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    items: {
      title: string;
      tag: string;
      detail: string;
      metric: string;
    }[];
  };
  programs: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cardCtaLabel: string;
    ieltsText: string;
    ieltsCtaLabel: string;
    items: {
      title: string;
      description: string;
      badge: string;
    }[];
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: { question: string; answer: string }[];
  };
  finalCta: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    note: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    phone: string;
    whatsappDigits: string;
    email: string;
    address: string;
    mapsUrl: string;
    hours: string;
    instagramHandle: string;
    instagramUrl: string;
    formHeading: string;
    formSubtitle: string;
    formButtonLabel: string;
  };
  visit: {
    eyebrow: string;
    title: string;
    addressLine: string;
    hoursLine: string;
    ctaLabel: string;
  };
  footer: {
    copyright: string;
    motto: string;
  };
}

