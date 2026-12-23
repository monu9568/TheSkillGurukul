import type { DemoRequest, SiteContent, StaffRecord, StudentRecord, StudentVideo } from '../types/tsg';
import { getLocalDateKey } from '../utils/videoStore';

export function makeAvatarSvgDataUrl(initials: string, bg: string, fg = '#ffffff'): string {
  const safe = initials.slice(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="${bg}"/><text x="60" y="68" text-anchor="middle" font-family="system-ui,sans-serif" font-size="42" font-weight="700" fill="${fg}">${safe}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    shortMark: 'TSG',
    nameTop: 'THE SKILL',
    nameBottom: 'GURUKUL',
    tagline: 'Building Skills. Shaping Futures.',
    description:
      'A premium skill development institute in Lucknow helping students and professionals become confident communicators and future-ready leaders.',
  },
  hero: {
    badgeText: 'Admissions Open • FREE 1-to-1 Demo',
    titleStart: 'Speak English Confidently.',
    titleAccent: 'Build Your Career.',
    subtitle:
      'Practical spoken English and communication training for students, job seekers and working professionals who want to speak with confidence in real-life and professional situations.',
    primaryCta: 'Book Your FREE 1-to-1 Demo',
    secondaryCta: 'Chat on WhatsApp',
    note: 'Get course details after your FREE demo.',
    metaMode: 'Online + Offline',
    metaLocation: 'Aliganj, Lucknow',
    metaCall: 'Call Now',
    floatingDemoTitle: 'FREE 1-to-1 Demo',
    floatingDemoSub: 'Assessment + speaking practice',
    storyChapters: [
      {
        id: 'chapter-1',
        stepLabel: '01 Struggle',
        badgeText: 'Before TSG · Hesitation',
        badgeTone: 'before',
        image: '/images/story-1-struggle.jpg',
        alt: 'Young learner sitting nervously with a resume, hesitating to speak English',
        headline: 'Before TSG:',
        quote: '“I knew my subject well, but froze in interviews and kept translating from Hindi.”',
      },
      {
        id: 'chapter-2',
        stepLabel: '02 1-to-1 Demo',
        badgeText: 'Day 1 · Free 1-to-1 Demo',
        badgeTone: 'demo',
        image: '/images/story-2-demo.jpg',
        alt: 'Young learner speaking comfortably with a supportive TSG mentor during a 1-to-1 assessment',
        headline: 'First Step:',
        quote: '“In my free 1-to-1 demo, a mentor pinpointed my exact gaps without any judgment.”',
      },
      {
        id: 'chapter-3',
        stepLabel: '03 Practice',
        badgeText: '90 Days · Daily Speaking',
        badgeTone: 'practice',
        image: '/images/story-3-practice.jpg',
        alt: 'Young learner speaking and gesturing naturally with peers in a small TSG batch',
        headline: 'Daily Practice:',
        quote: '“6 days a week of real conversations and trainer feedback made speaking feel natural.”',
      },
      {
        id: 'chapter-4',
        stepLabel: '04 Confident',
        badgeText: 'Today · Career Ready',
        badgeTone: 'after',
        image: '/images/story-4-confident.jpg',
        alt: 'Confident communicator in a blazer presenting clearly in front of an interview panel',
        headline: 'Now at Work:',
        quote: '“I tackle interviews, meetings, and stage presentations with complete confidence.”',
      },
    ],
  },
  challenges: {
    eyebrow: 'Sound familiar?',
    titleStart: "English Isn't Your Problem.",
    titleAccent: 'Lack of Practice Is.',
    subtitle:
      'You may understand English, but speaking confidently is a different skill. Tap the challenges you relate to most:',
    ctaLabel: 'Book Your FREE 1-to-1 Demo',
    items: [
      'I understand English but hesitate to speak.',
      'I translate my thoughts from Hindi before speaking.',
      'I struggle during interviews.',
      "I don't feel confident speaking in front of others.",
      "I know what I want to say, but I can't express it naturally.",
      'I want to communicate better at work or college.',
    ],
  },
  demoWalkthrough: {
    eyebrow: 'Your first step',
    title: 'What Happens in Your FREE 1-to-1 Demo?',
    subtitle: 'No obligation. Just a practical conversation about your communication goals.',
    primaryCta: 'Book Your FREE 1-to-1 Demo',
    secondaryCta: 'Chat on WhatsApp',
    steps: [
      {
        step: '1',
        title: 'Communication Assessment',
        description: 'Understand your current speaking and communication level.',
      },
      {
        step: '2',
        title: 'Speaking Practice',
        description: 'Have a real conversation with a mentor.',
      },
      {
        step: '3',
        title: 'Personal Feedback',
        description: 'Understand your specific improvement areas.',
      },
      {
        step: '4',
        title: 'Identify Your Gaps',
        description: 'Find out what is holding back your confidence and communication.',
      },
      {
        step: '5',
        title: 'Understand the Program',
        description: 'Get course details and understand how TSG can help you.',
      },
    ],
  },
  skillsDeveloped: {
    eyebrow: 'What you will develop',
    title: 'More Than Just Spoken English',
    subtitle: 'Build real-world communication, clarity, and leadership presence across every setting.',
    items: [
      {
        num: '01',
        title: 'Spoken English',
        description: 'Speak more naturally and confidently in everyday conversations.',
      },
      {
        num: '02',
        title: 'Confidence',
        description: 'Express your thoughts without constantly worrying about mistakes.',
      },
      {
        num: '03',
        title: 'Public Speaking',
        description: 'Speak clearly in classrooms, groups and professional situations.',
      },
      {
        num: '04',
        title: 'Interview Skills',
        description: 'Communicate your skills and answers confidently during interviews.',
      },
      {
        num: '05',
        title: 'Personality Development',
        description: 'Build better communication, presence and interpersonal skills.',
      },
      {
        num: '06',
        title: 'Corporate Communication',
        description: 'Develop communication skills needed in professional environments.',
      },
    ],
  },
  method: {
    eyebrow: 'How TSG teaches',
    titleStart: 'Learn. Practice.',
    titleAccent: 'Speak.',
    titleEnd: 'Improve.',
    subtitle:
      "At TSG, you don't just learn about English. You actually use it. Tap any step to see how hesitation turns into everyday confidence.",
    ctaLabel: 'Try This Method in a FREE 1-to-1 Demo',
    steps: [
      {
        step: 'Step 1',
        title: 'Learn',
        description: 'Understand the concept.',
        before: 'Memorizing grammar rules from books without knowing how to use them in real talk.',
        after: 'Clear, simple spoken patterns you immediately understand and recognize in conversation.',
        takeaway: 'Concept clarity in 15 minutes — zero rote memorization.',
      },
      {
        step: 'Step 2',
        title: 'Practice',
        description: 'Use it in guided exercises.',
        before: 'Reading English silently in your head but freezing when asked a simple question.',
        after: 'Guided pair drills and role-plays that train your mouth and mind to respond smoothly.',
        takeaway: 'Safe, structured warm-ups before open conversation.',
      },
      {
        step: 'Step 3',
        title: 'Speak',
        description: 'Apply it in real conversations and speaking activities.',
        before: 'Translating every Hindi sentence word-by-word before speaking out loud.',
        after: 'Thinking and responding naturally in English during real-time group discussions.',
        takeaway: 'Active speaking every single day in small batches.',
      },
      {
        step: 'Step 4',
        title: 'Get Feedback',
        description: 'Understand mistakes and improvement areas.',
        before: 'Never knowing why you hesitate or which phrasing sounds unnatural in interviews.',
        after: 'Gentle, specific trainer corrections on tone, clarity, vocabulary, and confidence.',
        takeaway: 'Personalized feedback after every session.',
      },
      {
        step: 'Step 5',
        title: 'Improve',
        description: 'Build confidence through repeated practice.',
        before: 'Avoiding stage presentations, college seminars, or HR rounds out of fear.',
        after: 'Tackling interviews, meetings, and public speaking with calm, practiced poise.',
        takeaway: 'Measurable confidence built across 90 days.',
      },
    ],
  },
  coreProgram: {
    eyebrow: 'Core program',
    title: '90-Day Communication & Personality Development Program',
    subtitle: 'Get course details after your FREE demo.',
    ctaLabel: 'Book Your FREE 1-to-1 Demo',
    highlights: [
      { title: '90 Days', subtitle: 'Structured learning journey' },
      { title: '6 Days / Week', subtitle: 'Consistent practice' },
      { title: '90 Min / Class', subtitle: 'Learn + practice + speak' },
      { title: 'Small Batches', subtitle: 'More opportunities to participate' },
      { title: 'Online + Offline', subtitle: 'Choose the format that works for you' },
      { title: 'Personalized Feedback', subtitle: 'Understand where and how to improve' },
    ],
  },
  audience: {
    eyebrow: 'Who it is for',
    title: 'Built for People Who Want to Speak Up',
    items: [
      {
        title: 'Students',
        description: 'Improve classroom communication, presentations and confidence.',
      },
      {
        title: 'Job Seekers',
        description: 'Prepare for interviews and communicate your strengths better.',
      },
      {
        title: 'Working Professionals',
        description: 'Communicate more effectively in professional situations.',
      },
      {
        title: 'Anyone Who Wants to Speak With Confidence',
        description: 'Improve everyday communication and self-expression.',
      },
    ],
  },
  whyTsg: {
    eyebrow: 'Why TSG',
    title: 'Why Learn With TSG?',
    subtitle:
      'A practical, speaking-first approach in small batches — so you get real time to use English, not just study it.',
    ctaLabel: 'Book Your FREE 1-to-1 Demo',
    items: [
      { title: 'Practical Learning', description: 'Learn through speaking, activities and real situations.' },
      { title: 'Small Batches', description: 'More opportunities to speak and participate.' },
      { title: 'Personalized Attention', description: 'Understand your individual strengths and gaps.' },
      { title: 'Speaking-Focused Practice', description: "Don't just study English. Use it." },
      {
        title: 'Career-Focused Communication',
        description: 'Build skills useful for interviews, college and work.',
      },
      {
        title: 'Supportive Learning Environment',
        description: 'Practice without fear of being judged for mistakes.',
      },
    ],
  },
  reviews: {
    eyebrow: 'Google Reviews',
    title: 'What Our Students Say',
    subtitle: 'Real experiences from learners at TSG.',
    googleButtonLabel: 'Read More Reviews on Google',
    googleReviewsUrl: 'https://share.google/9Bp9QVld2K5MkcQk0',
    items: [
      {
        timeAgo: '2 weeks ago',
        quote: 'They focus on daily speaking practice.',
        body: 'If you are looking for spoken English classes near you, especially in Aliganj, The Skill Gurukul is the right place. I liked how they focus on daily speaking practice. I feel much more confident now while talking to others. Highly recommended.',
        author: 'Shri Visht',
        initials: 'SV',
      },
      {
        timeAgo: '2 weeks ago',
        quote: 'I have seen a real transformation in myself.',
        body: 'This is one of the best English speaking institutes in Lucknow. I have seen a real transformation in myself. Earlier, I used to avoid speaking in English, but now I feel comfortable and confident. The support from trainers is amazing. I owe everything to The Skill Gurukul.',
        author: 'Aditi Mehrotra',
        initials: 'AM',
      },
      {
        timeAgo: '5 weeks ago',
        quote: 'A complete personality development experience.',
        body: "TSG is not just about spoken English classes in Lucknow, it's a complete personality development experience. I have improved not only my English but also my confidence and overall communication skills. The trainers genuinely care about each student.",
        author: 'Ashutosh Verma',
        initials: 'AV',
      },
      {
        timeAgo: '7 weeks ago',
        quote: 'The way they teach is very simple and practical.',
        body: 'I was looking for a good English speaking course near me, and TSG turned out to be perfect. The way they teach is very simple and practical. I can now speak English with much more confidence. Thank you to the entire team.',
        author: 'Gauri Singh',
        initials: 'GS',
      },
      {
        timeAgo: '8 weeks ago',
        quote: "One of the best decisions I've made.",
        body: "I joined TSG for spoken English classes in Lucknow, and honestly, it has been one of the best decisions I've made. Earlier, I used to hesitate a lot while speaking, but now I feel much more confident. The trainers are very supportive and focus on real-life communication, not just theory. Highly recommended for anyone looking to improve their English.",
        author: 'Shreyanshi Gupta',
        initials: 'SG',
      },
    ],
  },
  experience: {
    eyebrow: 'The TSG experience',
    title: 'Inside The Skill Gurukul',
    subtitle:
      'Guided speaking practice, presentations and practical exercises — every class gets you speaking.',
    ctaLabel: 'Experience a Live Session Free',
    items: [
      {
        title: 'Classroom Activities',
        tag: 'Interactive Drills',
        detail: 'Structured role-plays, situational dialogues, and real-world conversation prompts.',
        metric: 'Every session',
      },
      {
        title: 'Students Speaking',
        tag: 'Active Participation',
        detail: 'Small batch sizes guarantee dedicated speaking minutes for every learner.',
        metric: 'Small batches',
      },
      {
        title: 'Presentations',
        tag: 'Stage Presence',
        detail: 'Structured topic delivery, posture coaching, and confident eye contact practice.',
        metric: 'Weekly stage time',
      },
      {
        title: 'Speaking Activities',
        tag: 'Think in English',
        detail: 'Guided exercises that eliminate Hindi-to-English mental translation.',
        metric: '90-min format',
      },
      {
        title: 'Workshops',
        tag: 'Career Readiness',
        detail: 'Focused sessions on group discussions, HR interviews, and workplace etiquette.',
        metric: 'Hands-on labs',
      },
      {
        title: 'Our Classroom',
        tag: 'Aliganj, Lucknow',
        detail: 'Supportive, judgment-free studio at B-149 Sector-Q + live online cohorts.',
        metric: 'Online + Offline',
      },
    ],
  },
  programs: {
    eyebrow: 'Programs',
    title: 'What We Teach',
    subtitle: 'Every program starts with a FREE 1-to-1 demo.',
    cardCtaLabel: 'Book Your FREE 1-to-1 Demo',
    ieltsText: 'Also available: IELTS preparation — ask us during your demo.',
    ieltsCtaLabel: 'Ask About IELTS in Demo',
    items: [
      {
        title: 'Spoken English & Communication',
        description:
          'Speak naturally and confidently through daily speaking practice and real-life conversations.',
        badge: 'Core Foundation',
      },
      {
        title: 'Personality Development',
        description: 'Build presence, body language and interpersonal skills.',
        badge: 'Presence & Poise',
      },
      {
        title: 'Interview Preparation',
        description: 'Mock interviews, HR questions and communicating your strengths.',
        badge: 'Career Launch',
      },
      {
        title: 'Public Speaking',
        description: 'Speak clearly in front of classrooms, groups and audiences.',
        badge: 'Stage Confidence',
      },
      {
        title: 'Corporate Communication',
        description: 'Communication skills for meetings and professional settings.',
        badge: 'Executive Edge',
      },
    ],
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Questions, answered',
    subtitle: "Can't find your answer? Ask us directly on WhatsApp.",
    items: [
      {
        question: 'Is the program suitable for beginners?',
        answer:
          'Yes. Sessions start from your current level and build step by step through guided practice.',
      },
      {
        question: 'Do I need good English before joining?',
        answer:
          'No. Even if you understand English but hesitate to speak or translate from Hindi, your free 1-to-1 demo assesses your starting level so mentors can guide you comfortably.',
      },
      {
        question: 'Is the program online or offline?',
        answer:
          'Both formats are available. You can attend offline classes in Aliganj, Lucknow or join live interactive online batches from anywhere.',
      },
      {
        question: 'Where are the offline classes conducted?',
        answer:
          'Offline classes are conducted at B-149 Sector-Q, near Central Bank of India, Aliganj, Lucknow, Uttar Pradesh.',
      },
      {
        question: 'How long is the program?',
        answer:
          'Our core Communication & Personality Development Program is a structured 90-day learning journey.',
      },
      {
        question: 'How many days a week are classes?',
        answer:
          'Classes run 6 days a week for 90 minutes per class, combining concept learning, guided practice, and active speaking.',
      },
      {
        question: 'What happens in the FREE demo?',
        answer:
          'You get a 1-to-1 Communication Assessment, real speaking practice with a mentor, personal feedback on your gaps, and full clarity on how the TSG program fits your goals.',
      },
      {
        question: 'Will I get course and fee details during the demo?',
        answer:
          'Yes. After evaluating your current level and goals during the free 1-to-1 demo, our team shares the recommended program structure, batch timings, and fee details.',
      },
      {
        question: 'Is this useful for working professionals?',
        answer:
          'Yes. We specifically train working professionals in corporate communication, meetings, presentations, and confident day-to-day workplace interaction.',
      },
      {
        question: 'Do you teach grammar?',
        answer:
          'We focus on practical, spoken-first English rather than memorizing abstract rules—teaching functional grammar as you actively use it in real conversations.',
      },
      {
        question: 'Can I join if I am preparing for interviews?',
        answer:
          'Yes. Interview Preparation is a key pillar at TSG, covering mock interviews, HR questions, body language, and clearly communicating your strengths.',
      },
    ],
  },
  finalCta: {
    title: 'Ready to Speak English With Confidence?',
    subtitle:
      'Start with a FREE 1-to-1 demo and understand exactly how TSG can help you improve your communication.',
    primaryCta: 'Book Your FREE 1-to-1 Demo',
    secondaryCta: 'Chat on WhatsApp',
    note: 'Get course details after your FREE demo.',
  },
  contact: {
    eyebrow: 'Online + Offline Classes Available',
    title: 'Book Your FREE 1-to-1 Demo',
    subtitle: 'Share a few details and our team will connect with you to schedule your session.',
    phone: '+91 9936765931',
    whatsappDigits: '919936765931',
    email: 'theskillgurukulway@gmail.com',
    address: 'B-149 Sector-Q, near Central Bank of India, Aliganj, Lucknow',
    mapsUrl: 'https://maps.app.goo.gl/47zV3UUsbwGgFoPo7',
    hours: 'Mon–Sat • 9 AM – 9 PM',
    instagramHandle: '@theskillgurukul',
    instagramUrl: 'https://www.instagram.com/theskillgurukul/',
    formHeading: 'Request your FREE demo',
    formSubtitle: "Just two details — we'll take it from there.",
    formButtonLabel: 'Request your FREE demo',
  },
  visit: {
    eyebrow: 'Visit Our Institute',
    title: 'Come see us in Aliganj, Lucknow',
    addressLine: 'B-149 Sector-Q, near Central Bank of India, Aliganj, Lucknow, Uttar Pradesh',
    hoursLine: 'Mon–Sat • 9 AM – 9 PM · Walk in for a FREE 1-to-1 demo class.',
    ctaLabel: 'Get Directions',
  },
  footer: {
    copyright: '© 2026 The Skill Gurukul. All rights reserved.',
    motto: 'Building Skills. Shaping Futures.',
  },
};

export const INITIAL_STAFF: StaffRecord[] = [
  {
    id: 'stf-1',
    name: 'Ananya Sharma',
    photoUrl: makeAvatarSvgDataUrl('AS', '#1d4ed8'),
    role: 'Lead Communication Mentor',
    specialization: 'Spoken English & Fluency Coaching',
    phone: '+91 98390 11223',
    email: 'ananya.tsg@theskillgurukul.in',
    joiningDate: '2024-03-10',
    sessionTimes: ['Morning (9 AM – 12 PM)', 'Evening (4 PM – 9 PM)'],
    monthlyPayout: 38000,
    bio: '8+ years coaching students and job seekers to overcome hesitation and think directly in English.',
    active: true,
  },
  {
    id: 'stf-2',
    name: 'Vikramaditya Joshi',
    photoUrl: makeAvatarSvgDataUrl('VJ', '#0f766e'),
    role: 'Corporate & Interview Coach',
    specialization: 'Interview Prep & Corporate Communication',
    phone: '+91 99194 44556',
    email: 'vikram.tsg@theskillgurukul.in',
    joiningDate: '2024-07-01',
    sessionTimes: ['Afternoon (12 PM – 4 PM)', 'Evening (4 PM – 9 PM)'],
    monthlyPayout: 42000,
    bio: 'Former HR panelist specializing in mock interviews, executive presence, and structured storytelling.',
    active: true,
  },
  {
    id: 'stf-3',
    name: 'Priya Tiwari',
    photoUrl: makeAvatarSvgDataUrl('PT', '#7c3aed'),
    role: 'Personality & Public Speaking Trainer',
    specialization: 'Stage Confidence & IELTS Speaking',
    phone: '+91 97932 77889',
    email: 'priya.tsg@theskillgurukul.in',
    joiningDate: '2025-01-15',
    sessionTimes: ['Morning (9 AM – 12 PM)', 'Afternoon (12 PM – 4 PM)'],
    monthlyPayout: 32000,
    bio: 'Guides stage presentations, body language drills, and IELTS speaking band improvement.',
    active: true,
  },
];

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: 'stu-1',
    studentCode: 'TSG-101',
    name: 'Rohan Verma',
    photoUrl: makeAvatarSvgDataUrl('RV', '#2563eb'),
    phone: '+91 98765 43210',
    email: 'rohan.verma@example.com',
    city: 'Aliganj, Lucknow',
    joiningDate: '2026-10-12',
    courseDuration: '90 Days',
    courseType: 'Spoken English & Communication',
    mode: 'Offline',
    sessionTime: 'Morning (9 AM – 12 PM)',
    reasonOrGoal: 'Overcome Hindi translation habit & crack campus placement interviews.',
    assignedStaffId: 'stf-1',
    totalFee: 12000,
    paidFee: 8000,
    status: 'Active',
  },
  {
    id: 'stu-2',
    studentCode: 'TSG-102',
    name: 'Aditi Mehrotra',
    photoUrl: makeAvatarSvgDataUrl('AM', '#16a34a'),
    phone: '+91 97921 55412',
    email: 'aditi.m@example.com',
    city: 'Gomti Nagar, Lucknow',
    joiningDate: '2026-10-28',
    courseDuration: '90 Days',
    courseType: 'Personality Development',
    mode: 'Offline',
    sessionTime: 'Afternoon (12 PM – 4 PM)',
    reasonOrGoal: 'Build stage confidence for college seminars and group discussions.',
    assignedStaffId: 'stf-3',
    totalFee: 12000,
    paidFee: 12000,
    status: 'Active',
  },
  {
    id: 'stu-3',
    studentCode: 'TSG-103',
    name: 'Ashutosh Tiwari',
    photoUrl: makeAvatarSvgDataUrl('AT', '#0284c7'),
    phone: '+91 94501 23890',
    email: 'ashutosh.t@example.com',
    city: 'Indira Nagar, Lucknow',
    joiningDate: '2026-11-05',
    courseDuration: '90 Days',
    courseType: 'Corporate Communication',
    mode: 'Online',
    sessionTime: 'Evening (4 PM – 9 PM)',
    reasonOrGoal: 'Lead client meetings and speak fluently with senior management.',
    assignedStaffId: 'stf-2',
    totalFee: 14500,
    paidFee: 10000,
    status: 'Active',
  },
  {
    id: 'stu-4',
    studentCode: 'TSG-104',
    name: 'Shreyanshi Gupta',
    photoUrl: makeAvatarSvgDataUrl('SG', '#db2777'),
    phone: '+91 91254 66780',
    email: 'shreyanshi.g@example.com',
    city: 'Vikas Nagar, Lucknow',
    joiningDate: '2026-11-18',
    courseDuration: '90 Days',
    courseType: 'Interview Preparation',
    mode: 'Offline',
    sessionTime: 'Morning (9 AM – 12 PM)',
    reasonOrGoal: 'Prepare for banking & private sector HR interview rounds.',
    assignedStaffId: 'stf-2',
    totalFee: 12000,
    paidFee: 6000,
    status: 'Active',
  },
  {
    id: 'stu-5',
    studentCode: 'TSG-105',
    name: 'Karanveer Singh',
    photoUrl: makeAvatarSvgDataUrl('KS', '#ea580c'),
    phone: '+91 88402 91023',
    email: 'karanveer.s@example.com',
    city: 'Kanpur (Online)',
    joiningDate: '2026-11-25',
    courseDuration: '60 Days',
    courseType: 'Public Speaking',
    mode: 'Online',
    sessionTime: 'Evening (4 PM – 9 PM)',
    reasonOrGoal: 'Improve vocal clarity, storytelling, and presentation confidence.',
    assignedStaffId: 'stf-3',
    totalFee: 9500,
    paidFee: 9500,
    status: 'Active',
  },
];

export const INITIAL_REQUESTS: DemoRequest[] = [
  {
    id: 'req-1',
    fullName: 'Sakshi Mishra',
    mobile: '+91 98381 22410',
    preferredSession: 'Morning (9 AM – 12 PM)',
    mode: 'Offline',
    goalNote: 'B.Tech final year student — wants placement interview confidence.',
    status: 'New',
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 'req-2',
    fullName: 'Harshvardhan Pandey',
    mobile: '+91 94152 88741',
    preferredSession: 'Evening (4 PM – 9 PM)',
    mode: 'Online',
    goalNote: 'Working sales executive looking for corporate communication batch.',
    status: 'Scheduled',
    createdAt: new Date(Date.now() - 19 * 3600 * 1000).toISOString(),
  },
  {
    id: 'req-3',
    fullName: 'Neha Yadav',
    mobile: '+91 91409 33112',
    preferredSession: 'Afternoon (12 PM – 4 PM)',
    mode: 'Offline',
    goalNote: 'Understands English but hesitates when speaking in groups.',
    status: 'Demo Done',
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
  },
  {
    id: 'req-4',
    fullName: 'Aman Srivastava',
    mobile: '+91 95590 44219',
    preferredSession: 'Evening (4 PM – 9 PM)',
    mode: 'Offline',
    goalNote: 'Preparing for IELTS speaking module & MBA interviews.',
    status: 'Follow-up',
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
  },
];

const yesterday = new Date(Date.now() - 24 * 3600 * 1000);

export const INITIAL_VIDEOS: StudentVideo[] = [
  {
    id: 'vid-1',
    studentId: 'stu-1',
    title: 'Self-Introduction Practice (Day 14)',
    note: 'Recorded 2-minute mock HR introduction without translating.',
    uploadedAt: yesterday.toISOString(),
    dateKey: getLocalDateKey(yesterday),
    fileName: 'rohan-day14-intro.mp4',
    fileSizeBytes: 3420000,
  },
  {
    id: 'vid-2',
    studentId: 'stu-2',
    title: 'Impromptu Topic: Leadership in College',
    note: 'Stage posture and eye-contact drill.',
    uploadedAt: yesterday.toISOString(),
    dateKey: getLocalDateKey(yesterday),
    fileName: 'aditi-impromptu.mp4',
    fileSizeBytes: 2890000,
  },
];

