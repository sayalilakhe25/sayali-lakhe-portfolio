export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  date: string;
  type: string;
  heroSummary: string;
  bullets: string[];
  tech: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  category: string;
  issuerBadge: 'ibm' | 'aws' | 'coursera' | 'cisco' | 'award';
  description: string;
}

export type ProjectCategory = 'All' | 'Web & Client' | 'Full-Stack' | 'Hackathons & AI';

export interface ProjectItem {
  id: string;
  title: string;
  period: string;
  category: Exclude<ProjectCategory, 'All'>;
  subtitle: string;
  summary: string;
  highlights: string[];
  technologies: string[];
  outcomeBadge: string;
  githubUrl?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export const PROFILE = {
  name: 'Sayali Lakhe',
  title: 'Computer Engineering Student | AI Developer',
  shortTitle: 'Computer Engineering & AI Developer',
  intro:
    'I build responsive websites, Java apps, and practical AI projects.',
  aboutLead:
    "I'm a Computer Engineering student at Savitribai Phule Pune University (2024–2028) who enjoys building real web apps, Java projects, and useful AI tools.",
  aboutDetails:
    "I've launched live websites for clients, worked on Java and full-stack e-commerce features at the DYPCOEI Incubation Centre, and built freelance apps. Outside of coursework, I've joined 7 hackathons so far, finishing 2nd Runner-Up out of 1,500+ participants at Breakpoint Hackathon 2026 and making the Top 10 college-level selection for Eureka! at IIT Bombay.",
  email: 'sayalilakhe.work@gmail.com',
  phone: '+91 9637407511',
  phoneHref: 'tel:+919637407511',
  linkedin: 'https://www.linkedin.com/in/sayali-lakhe',
  github: 'https://github.com/sayalilakhe25',
  location: 'Pune, India · SPPU',
  web3formsKey: '',
};

export const HERO_METRICS = [
  { label: 'Full-Stack & AI', detail: 'Web, Java & Applied AI' },
  { label: '7 Hackathons', detail: "2nd Runner-Up · Breakpoint '26" },
  { label: 'Eureka! IIT Bombay', detail: 'Top 10 Selection' },
  { label: 'Cisco AI Intern', detail: 'Applied AI · Virtual Internship' },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'web-dev-preschool',
    role: 'Web Developer',
    organization: 'Little Scholar Preschool Website',
    date: '2026',
    type: 'Client Project',
    heroSummary: 'Mobile-friendly preschool website built and launched live with Google Maps.',
    bullets: [
      'Built a responsive website for Little Scholar Preschool with HTML, CSS, JavaScript, and Bootstrap that works smoothly on phones, tablets, and laptops.',
      'Added clear navigation and embedded Google Maps so parents can find the campus easily.',
      'Handled the build from layout to live launch.',
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Google Maps'],
  },
  {
    id: 'cisco-ai-intern',
    role: 'Cisco Virtual Internship',
    organization: 'Cisco',
    date: 'June–August 2026',
    type: 'Virtual Internship',
    heroSummary: 'Hands-on virtual internship covering AI basics and real-world use cases.',
    bullets: [
      'Worked through AI fundamentals and practical case studies during the virtual internship.',
      'Practiced solving real-world problems with modern AI tools and guided hands-on modules.',
    ],
    tech: ['Artificial Intelligence', 'Applied AI Workflows', 'Problem Solving'],
  },
  {
    id: 'freelance-dev',
    role: 'Web & App Developer',
    organization: 'Freelance',
    date: '2025 – Present',
    type: 'Freelance',
    heroSummary: 'Building and updating websites and apps for freelance clients.',
    bullets: [
      'Build and maintain web and mobile apps for clients, keeping them fast and reliable across devices.',
      'Ship new features and UI fixes based on direct client and user feedback.',
    ],
    tech: ['Web Development', 'App Development', 'UI/UX', 'API Integration'],
  },
  {
    id: 'java-dev-dypcoei',
    role: 'Java Developer',
    organization: 'DYPCOEI Incubation Centre',
    date: '2025',
    type: 'Incubation Centre',
    heroSummary: 'Core Java development and full-stack work on an e-commerce project.',
    bullets: [
      'Wrote clean, modular Java code using Core Java and object-oriented programming.',
      'Fixed bugs and improved stability through regular testing and debugging.',
      'Worked on both frontend and backend features for an e-commerce site.',
      'Teamed up with others on UI updates, new features, and fixes to make shopping smoother.',
    ],
    tech: ['Core Java', 'OOP', 'Frontend & Backend', 'Debugging & Testing'],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'ibm-ai-literacy',
    title: 'AI Literacy',
    issuer: 'IBM SkillsBuild',
    category: 'Artificial Intelligence',
    issuerBadge: 'ibm',
    description:
      'Covers how AI works, where it is used in practice, and how to use it responsibly.',
  },
  {
    id: 'ibm-cybersecurity',
    title: 'Cybersecurity Fundamentals',
    issuer: 'IBM SkillsBuild',
    category: 'Security',
    issuerBadge: 'ibm',
    description:
      'Covers security basics, common threats, and habits for writing safer software.',
  },
  {
    id: 'aws-educate-ibm',
    title: 'AWS Educate',
    issuer: 'IBM SkillsBuild',
    category: 'Cloud & AWS',
    issuerBadge: 'aws',
    description:
      'Covers cloud computing basics and core Amazon Web Services (AWS) tools.',
  },
  {
    id: 'coursera-genai',
    title: 'Generative AI Content',
    issuer: 'Coursera',
    category: 'Generative AI',
    issuerBadge: 'coursera',
    description:
      'Covers generative AI tools, writing better prompts, and creating content with AI.',
  },
  {
    id: 'cisco-ai-credential',
    title: 'Cisco Virtual Internship — AI',
    issuer: 'Cisco',
    category: 'Virtual Internship',
    issuerBadge: 'cisco',
    description:
      'Completed Cisco’s virtual internship covering AI fundamentals, practical tools, and guided hands-on problem-solving modules.',
  },
  {
    id: 'hackathon-eureka-recognition',
    title: 'Breakpoint 2026 & Eureka! IIT Bombay',
    issuer: 'Competition Award',
    category: 'Recognition',
    issuerBadge: 'award',
    description:
      'Finished 2nd Runner-Up out of 1,500+ participants at Breakpoint Hackathon 2026 and made the Top 10 college-level selection for Eureka! at IIT Bombay.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'little-scholar-preschool',
    title: 'Little Scholar Preschool Website',
    period: '2026',
    category: 'Web & Client',
    subtitle: 'Client Website · Live Launch',
    summary:
      'Designed, built, and launched a mobile-friendly website for Little Scholar Preschool with simple navigation and Google Maps directions.',
    highlights: [
      'Built a responsive layout with HTML, CSS, JavaScript, and Bootstrap and tested it across phones, tablets, and laptops.',
      'Added interactive Google Maps directions and clear menus so parents can quickly find campus details.',
      'Took the project all the way from design to live public launch.',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap', 'Google Maps API'],
    outcomeBadge: 'Live Website',
  },
  {
    id: 'ecommerce-platform',
    title: 'E-Commerce Platform',
    period: '2025',
    category: 'Full-Stack',
    subtitle: 'Full-Stack Work · DYPCOEI Incubation Centre',
    summary:
      'Worked on both frontend and backend features for an e-commerce site, cleaning up the UI and fixing bugs and security issues.',
    highlights: [
      'Built frontend and backend parts of the core shopping and checkout flow.',
      'Rolled out new features and UI tweaks to make browsing and buying easier.',
      'Tracked down bugs and security issues to keep the store safe and reliable.',
    ],
    technologies: ['Core Java', 'OOP', 'Frontend UI', 'Backend Logic', 'Testing & Security'],
    outcomeBadge: 'Full-Stack Build',
  },
  {
    id: 'hackathons-innovation',
    title: 'Hackathons & Rapid Prototypes',
    period: '2025 – 2026',
    category: 'Hackathons & AI',
    subtitle: '7 Hackathons · Breakpoint 2026 & Eureka! IIT Bombay',
    summary:
      'Teamed up across 7 hackathons to build working prototypes on tight deadlines, including a podium finish at Breakpoint 2026 and a Top 10 pitch selection for Eureka!.',
    highlights: [
      'Finished 2nd Runner-Up at Breakpoint Hackathon 2026 out of 1,500+ participants.',
      'Made the Top 10 teams in the college-level selection for Eureka! – IIT Bombay.',
      'Handled fast prototyping, UI work, and AI/API integrations alongside teammates.',
    ],
    technologies: ['Rapid Prototyping', 'Applied AI', 'API Integration', 'UI/UX', 'Teamwork'],
    outcomeBadge: '2nd Runner-Up · 1,500+',
  },
  {
    id: 'freelance-builds',
    title: 'Freelance Web & App Solutions',
    period: '2025 – Present',
    category: 'Web & Client',
    subtitle: 'Client Websites & App Maintenance',
    summary:
      'Building and maintaining custom websites and apps for freelance clients, keeping things fast, clean, and easy to use.',
    highlights: [
      'Build and maintain client apps so they run smoothly across devices.',
      'Ship regular feature updates and UI improvements based on client feedback.',
      'Keep code clean and easy to debug across releases.',
    ],
    technologies: ['Web & App Dev', 'UI/UX', 'API Integration', 'Firebase', 'Git & GitHub'],
    outcomeBadge: 'Ongoing Work',
  },
  {
    id: 'voxera-voice-agent',
    title: 'VOXERA — Real-Time AI Voice Agent',
    period: '2026',
    category: 'Hackathons & AI',
    subtitle: 'WebSocket Voice Agent · Gemini Live API',
    summary:
      'Built a low-latency voice agent that streams live browser audio over WebSockets to the Gemini Live API, with interruption handling and live transcripts.',
    highlights: [
      'Streamed microphone audio in real time using Web Audio API, AudioWorklet, and a persistent Node.js WebSocket server.',
      'Added barge-in support so local playback stops immediately when the user speaks or says "stop".',
      'Kept API keys server-side and tracked per-turn audio latency alongside live user and assistant transcripts.',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'WebSockets', 'Gemini Live API'],
    outcomeBadge: 'Real-Time Voice AI',
    githubUrl: 'https://github.com/sayalilakhe25/VOXERA',
  },
  {
    id: 'meetsphere-ui',
    title: 'MeetSphere Video Conferencing UI',
    period: '2026',
    category: 'Web & Client',
    subtitle: 'Video Meeting Interface · React & TypeScript',
    summary:
      'Built a modern video conferencing web interface with meeting controls, responsive layouts, and reusable UI components translated from a Figma design.',
    highlights: [
      'Implemented the meeting interface in React, TypeScript, Vite, and Tailwind CSS with accessible Radix UI primitives.',
      'Added smooth motion transitions and modular panels for calls, participants, and controls.',
      'Structured the frontend for clean component reuse and responsive viewing across desktop and tablet screens.',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Radix UI'],
    outcomeBadge: 'Open Source UI',
    githubUrl: 'https://github.com/sayalilakhe25/Meetspherevideoconferencingui',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'development',
    title: 'Development',
    subtitle: 'Languages, web dev, and core CS skills',
    items: [
      'Web & App Development',
      'Software Development',
      'Core Java & OOP',
      'API Integration',
      'Algorithm Design',
      'Problem Solving',
      'Logical Thinking',
      'Debugging & Testing',
      'UI/UX Design',
      'HTML / CSS / JS',
      'Bootstrap',
    ],
  },
  {
    id: 'tools',
    title: 'Tools & Platforms',
    subtitle: 'What I use day to day to build and ship',
    items: [
      'IntelliJ IDEA',
      'VS Code',
      'Git',
      'GitHub',
      'GitHub Actions',
      'Postman',
      'Firebase',
      'Docker',
      'Vite',
      'Node.js & npm',
      'AWS',
      'Vercel',
      'Figma',
      'Canva',
    ],
  },
  {
    id: 'ai-ecosystem',
    title: 'AI Tools',
    subtitle: 'AI assistants and coding tools I work with',
    items: [
      'ChatGPT',
      'Gemini',
      'Claude',
      'GitHub Copilot',
      'Cursor',
      'Antigravity',
      'Kiro',
      'OpenCode',
      'Claude Code',
      'Windsurf',
      'Perplexity',
      'Gemini Live API',
    ],
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Engineering (B.E.) in Computer Engineering',
  university: 'Savitribai Phule Pune University (SPPU)',
  campusNote: 'Member, DYPCOEI Incubation Centre',
  period: '2024 – 2028',
  cgpa: '9.05',
  cgpaScale: '10.00',
  focusAreas: [
    'Core Java & Object-Oriented Programming',
    'Data Structures, Algorithms & Problem Solving',
    'Web Development, APIs & UI/UX',
    'Artificial Intelligence & Cloud Basics',
  ],
};

export const RESUME_URL = './Sayali_Lakhe_Resume.pdf';

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];
