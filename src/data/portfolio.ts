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
  issuerBadge: 'ibm' | 'aws' | 'coursera';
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
}

export interface SkillGroup {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export const PROFILE = {
  name: 'Sayali Lakhe',
  initials: 'SL',
  title: 'Computer Engineering Student | AI Developer',
  shortTitle: 'Computer Engineering & AI Developer',
  intro:
    'Computer Engineering undergraduate building responsive web experiences, clean Java software, and applied AI workflows—combining disciplined engineering with thoughtful UI/UX.',
  aboutLead:
    'I am a Bachelor of Engineering student in Computer Engineering at Savitribai Phule Pune University (2024–2028), focused on building reliable software, user-centered interfaces, and practical AI-assisted systems.',
  aboutDetails:
    'Across client web launches, Core Java and full-stack product development at the DYPCOEI Incubation Centre, freelance application builds, and 7 hackathons—including placing 2nd Runner-Up out of 1,500+ participants at Breakpoint Hackathon 2026 and reaching Top 10 college-level selection for Eureka! – IIT Bombay—I focus on turning complex problem statements into clean, shipping solutions.',
  email: 'sayalilakhe.work@gmail.com',
  phone: '+91 9637407511',
  phoneHref: 'tel:+919637407511',
  linkedin: 'https://www.linkedin.com/in/sayali-lakhe',
  location: 'Pune, India · SPPU',
};

export const HERO_METRICS = [
  { label: 'Full-Stack & AI', detail: 'Live Client Web, Cisco AI & Core Java' },
  { label: '7 Hackathons', detail: '2nd Runner-Up · Breakpoint 2026 (1,500+)' },
  { label: 'Eureka! IIT Bombay', detail: 'Top 10 College-Level Selection' },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'web-dev-preschool',
    role: 'Web Developer',
    organization: 'Little Scholar Preschool Website',
    date: '2026',
    type: 'Client Project',
    heroSummary: 'Responsive client website built & launched live with Google Maps.',
    bullets: [
      'Built a phone-responsive website for a preschool client using HTML, CSS, JavaScript, and Bootstrap, ensuring smooth performance across mobile, tablet, and laptop displays.',
      'Designed a user-friendly interface with intuitive navigation and Google Maps integration to help visitors easily explore locations.',
      'Launched the website live for public access, delivering a complete end-to-end solution.',
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Google Maps'],
  },
  {
    id: 'cisco-ai-intern',
    role: 'Cisco Virtual Internship',
    organization: 'Cisco',
    date: 'June–August 2026',
    type: 'Virtual Internship',
    heroSummary: 'Artificial Intelligence basics & enterprise-aligned applied workflows.',
    bullets: [
      'Focused on Artificial Intelligence fundamentals and applied real-world workflows.',
      'Built strong familiarity with enterprise-aligned AI concepts, tools, and problem-solving workflows through established modules and hands-on activities.',
    ],
    tech: ['Artificial Intelligence', 'Applied AI Workflows', 'Problem Solving'],
  },
  {
    id: 'freelance-dev',
    role: 'Web & App Developer',
    organization: 'Freelance',
    date: '2025 – Present',
    type: 'Freelance',
    heroSummary: 'Cross-platform client applications and iterative UX improvements.',
    bullets: [
      'Developed and maintained applications for clients, ensuring consistent performance across platforms.',
      'Built and refined application features to continuously improve functionality and user experience.',
    ],
    tech: ['Web Development', 'App Development', 'UI/UX', 'API Integration'],
  },
  {
    id: 'java-dev-dypcoei',
    role: 'Java Developer',
    organization: 'DYPCOEI Incubation Centre',
    date: '2025',
    type: 'Incubation Centre',
    heroSummary: 'Core Java / OOP systems & end-to-end e-commerce development.',
    bullets: [
      'Developed Java applications using Core Java and OOP principles to build modular, reusable code.',
      'Improved code quality and reliability through debugging, testing, and clean coding practices.',
      'Contributed to end-to-end e-commerce development, working on both frontend and backend functionality.',
      'Collaborated on feature updates, UI improvements, and bug fixes to enhance the shopping experience.',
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
      'Knowledge of core Artificial Intelligence concepts, practical applications, and responsible AI use.',
  },
  {
    id: 'ibm-cybersecurity',
    title: 'Cybersecurity Fundamentals',
    issuer: 'IBM SkillsBuild',
    category: 'Security',
    issuerBadge: 'ibm',
    description:
      'Foundational cybersecurity principles, threat awareness, and secure software and system practices.',
  },
  {
    id: 'aws-educate-ibm',
    title: 'AWS Educate',
    issuer: 'IBM SkillsBuild',
    category: 'Cloud & AWS',
    issuerBadge: 'aws',
    description:
      'Core cloud computing architecture concepts and foundational Amazon Web Services (AWS) capabilities.',
  },
  {
    id: 'coursera-genai',
    title: 'Generative AI Content',
    issuer: 'Coursera',
    category: 'Generative AI',
    issuerBadge: 'coursera',
    description:
      'Exploration of generative AI workflows, prompt engineering patterns, and AI-assisted content creation.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'little-scholar-preschool',
    title: 'Little Scholar Preschool Website',
    period: '2026',
    category: 'Web & Client',
    subtitle: 'Live Client Web Launch & Location Experience',
    summary:
      'Designed, engineered, and publicly launched a responsive multi-device website for Little Scholar Preschool with accessible navigation and Google Maps location integration.',
    highlights: [
      'Crafted a mobile-first layout using HTML, CSS, JavaScript, and Bootstrap tested across phone, tablet, and laptop viewports.',
      'Integrated interactive Google Maps directions and clear navigation architecture so parents can explore the campus effortlessly.',
      'Managed end-to-end delivery from interface design through live public deployment.',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap', 'Google Maps API'],
    outcomeBadge: 'Live Production Launch',
  },
  {
    id: 'ecommerce-platform',
    title: 'E-Commerce Platform',
    period: '2025',
    category: 'Full-Stack',
    subtitle: 'Product Development · DYPCOEI Incubation Centre',
    summary:
      'Contributed to end-to-end product engineering on an e-commerce platform, pairing frontend usability refinements with backend feature development and security/malicious-issue fixes.',
    highlights: [
      'Implemented frontend and backend functionality to support complete purchasing flows.',
      'Partnered on feature rollouts, UI/UX enhancements, and usability improvements across core storefronts.',
      'Resolved bugs and malicious program vulnerabilities to deliver a clean, dependable shopping experience.',
    ],
    technologies: ['Core Java', 'OOP', 'Frontend UI', 'Backend Logic', 'Testing & Security'],
    outcomeBadge: 'End-to-End Delivery',
  },
  {
    id: 'hackathons-innovation',
    title: 'Hackathons & Rapid Prototypes',
    period: '2025 – 2026',
    category: 'Hackathons & AI',
    subtitle: '7 Hackathons · Breakpoint 2026 & Eureka! IIT Bombay',
    summary:
      'Collaborated across 7 competitive hackathons delivering functional prototypes under tight deadlines, earning national-scale recognition for technical execution and product thinking.',
    highlights: [
      'Placed 2nd Runner-Up at Breakpoint Hackathon 2026 competing against 1,500+ participants.',
      'Selected among the Top 10 teams at the college-level screening for Eureka! – IIT Bombay.',
      'Led rapid prototyping, problem framing, and iterative UI/AI feature integration within multidisciplinary teams.',
    ],
    technologies: ['Rapid Prototyping', 'Applied AI', 'API Integration', 'UI/UX', 'Teamwork'],
    outcomeBadge: '2nd Runner-Up · 1,500+',
  },
  {
    id: 'freelance-builds',
    title: 'Freelance Web & App Solutions',
    period: '2025 – Present',
    category: 'Web & Client',
    subtitle: 'Ongoing Client Engineering & UX Maintenance',
    summary:
      'Building and maintaining custom web and application solutions for clients with emphasis on cross-platform consistency, performance, and intuitive user journeys.',
    highlights: [
      'Engineered and maintained cross-platform client applications with reliable runtime performance.',
      'Delivered ongoing feature enhancements and UI refinements driven by client and user feedback.',
      'Applied modular coding standards and structured debugging workflows to keep releases stable.',
    ],
    technologies: ['Web & App Dev', 'UI/UX', 'API Integration', 'Firebase', 'Git & GitHub'],
    outcomeBadge: 'Active Client Work',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'development',
    title: 'Development & Engineering',
    subtitle: 'Core CS foundations, full-stack web & software craft',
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
    title: 'Engineering & Design Tools',
    subtitle: 'Daily toolchain for building, testing & shipping',
    items: ['IntelliJ IDEA', 'Git', 'GitHub', 'Postman', 'Firebase', 'Docker', 'Figma'],
  },
  {
    id: 'ai-ecosystem',
    title: 'AI & Agentic Workflow Tools',
    subtitle: 'Modern AI models and agentic coding environments',
    items: [
      'ChatGPT',
      'Gemini',
      'Claude',
      'GitHub Copilot',
      'Cursor',
      'Antigravity',
      'Kiro',
      'OpenCode',
    ],
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Engineering (B.E.) in Computer Engineering',
  university: 'Savitribai Phule Pune University (SPPU)',
  campusNote: 'DYPCOEI Incubation Centre Contributor',
  period: '2024 – 2028',
  cgpa: '9.05',
  cgpaScale: '10.00',
  focusAreas: [
    'Object-Oriented Programming & Core Java',
    'Algorithms, Data Structures & Logical Problem Solving',
    'Web Engineering, API Integration & UI/UX Systems',
    'Applied Artificial Intelligence & Cloud Foundations',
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
