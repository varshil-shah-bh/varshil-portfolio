/**
 * Central site configuration. Update personal details here — every page,
 * meta tag, sitemap entry and structured-data block reads from this file.
 *
 * Environment overrides are read from `process.env` so they work both in
 * `astro.config.ts` and at build time (set them in your shell or hosting provider).
 */

export interface SocialLink {
  /** Must match a key in `src/components/Icon.astro`. */
  icon: 'github' | 'linkedin' | 'x' | 'medium' | 'mail';
  label: string;
  url: string;
}

const GITHUB_USERNAME = process.env.GITHUB_USERNAME ?? 'varshil-shah';
const MEDIUM_USERNAME = process.env.MEDIUM_USERNAME ?? 'varshilshah.in';

export const SITE = {
  /** Canonical production URL (no trailing slash). */
  url: (process.env.SITE_URL ?? 'https://varshil-shah.netlify.app').replace(/\/+$/, ''),
  name: 'Varshil Shah',
  role: 'Backend Engineer',
  /** Used as the home page <title> and as the suffix for other pages. */
  title: 'Varshil Shah — Backend Engineer',
  description:
    'Varshil Shah is a backend engineer building scalable, cloud-native systems with Node.js, TypeScript and AWS. Explore his work experience, projects, blogs and resume.',
  /** Paragraphs shown under the name on the home page. */
  bio: [
    'I design and build scalable, reliable backend systems — APIs, event-driven pipelines and cloud infrastructure that quietly do their job.',
    'Most of my work lives in Node.js, TypeScript and AWS. I also write about what I learn on Medium.',
  ],
  location: 'Mumbai, India',
  /** Used in structured data (schema.org PostalAddress) for local search relevance. */
  address: { locality: 'Mumbai', region: 'Maharashtra', countryCode: 'IN' },
  locale: 'en_US',
  language: 'en',
  /** Public contact email, or null to hide email links. */
  email: 'varshilshah.in@gmail.com' as string | null,
  /** Place your resume at `public/resume.pdf` or point this to an external URL. */
  resumeUrl: '/resume.pdf',
  keywords: [
    'Varshil Shah',
    'Varshil Shah portfolio',
    'Varshil Shah backend engineer',
    'backend engineer Mumbai',
    'backend engineer',
    'software engineer',
    'Node.js developer',
    'AWS',
    'system design',
  ],
  /** X/Twitter handle without "@", or null. */
  twitterHandle: null as string | null,
  themeColor: '#ffffff',
};

export const SOCIAL_LINKS: SocialLink[] = [
  { icon: 'github', label: 'GitHub', url: `https://github.com/${GITHUB_USERNAME}` },
  // TODO: verify LinkedIn URL
  { icon: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/varshil-shah' },
  { icon: 'medium', label: 'Medium', url: `https://medium.com/@${MEDIUM_USERNAME}` },
  ...(SITE.email ? [{ icon: 'mail', label: 'Email', url: `mailto:${SITE.email}` } as const] : []),
];

export const NAV_LINKS = [
  { label: 'experience', href: '/#experience' },
  { label: 'projects', href: '/projects' },
  { label: 'blog', href: '/blog' },
  { label: 'resume', href: SITE.resumeUrl },
  { label: 'contact', href: '/#contact' },
] as const;

/** External data sources fetched at build time. */
export const DATA_SOURCES = {
  projectsApiUrl:
    process.env.PROJECTS_API_URL ??
    'https://viwop7qwok.execute-api.us-east-1.amazonaws.com/dev/user/varshil-shah',
  mediumUsername: MEDIUM_USERNAME,
  githubUsername: GITHUB_USERNAME,
  githubProfileUrl: `https://github.com/${GITHUB_USERNAME}`,
};
