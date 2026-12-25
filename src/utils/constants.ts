export interface PortfolioProject {
  title: string;
  year: string;
  link: string;
  description: string;
}

export interface ExperienceItem {
  company: string;
  companyUrl?: string;
  role: string;
  location?: string;
  period: string;
  summary: string;
  stack?: string[];
}

export const experiences: ExperienceItem[] = [
  {
    company: 'Spektra Systems',
    companyUrl: 'https://www.spektrasystems.com',
    role: 'AI Native Full Stack Developer',
    period: 'Dec 2026 – Present',
    summary:
      'Building AI-native full-stack applications and workflows across the stack.',
  },
  {
    company: 'Reveation Labs',
    companyUrl: 'https://www.reveation.io',
    role: 'Software Engineer (Full Stack)',
    location: 'Remote',
    period: 'Jan 2024 – Dec 2026',
    summary:
      'Owned the company site end-to-end with Next.js, Strapi, and GraphQL, focusing on reusable React UI and faster load times. Also worked on an AI proposal platform, building backend pipelines and agent workflows that parse lengthy documents into structured requirements, estimates, and drafts.',
    stack: ['Next.js', 'React', 'TypeScript', 'Strapi', 'GraphQL'],
  },
];

export const portfolioProjects: PortfolioProject[] = [];

export const stack = [
  'TypeScript',
  'React',
  'Next.js',
  'Tailwind CSS',
  'Node.js',
  'MongoDB',
  'Git',
];

export const footerLinks = [
  {
    title: 'GitHub',
    href: 'https://github.com/mohit-dayma',
  },
  {
    title: 'LinkedIn',
    href: 'https://www.linkedin.com/in/mohit-dayama/',
  },
  {
    title: 'X',
    href: 'https://x.com/mohitt_dayma',
  },
];
