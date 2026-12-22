/**
 * Work experience, most recent first.
 * Dates use the `YYYY-MM` format; set `end: null` for a current role.
 *
 * TODO: replace the placeholder entries below with your real experience.
 */

export type YearMonth = `${number}-${number}`;

export interface Experience {
  company: string;
  companyUrl?: string;
  role: string;
  employmentType?: 'Full-time' | 'Part-time' | 'Internship' | 'Contract' | 'Freelance';
  location?: string;
  start: YearMonth;
  end: YearMonth | null;
  summary: string;
  highlights?: string[];
  tech?: string[];
}

export const EXPERIENCE: Experience[] = [
  {
    company: 'Your Current Company',
    companyUrl: 'https://example.com',
    role: 'Backend Engineer',
    employmentType: 'Full-time',
    location: 'India',
    start: '2024-07',
    end: null,
    summary: 'Building and operating backend services and APIs that power core product workflows.',
    highlights: [
      'Designed event-driven microservices on AWS (Lambda, SQS, SNS) handling millions of events per day.',
      'Reduced p95 API latency by 40% through query optimisation and Redis caching.',
      'Owned CI/CD pipelines and observability (logs, metrics, alerts) for the team’s services.',
    ],
    tech: ['Node.js', 'TypeScript', 'AWS', 'PostgreSQL', 'Redis', 'Docker'],
  },
  {
    company: 'Previous Company',
    companyUrl: 'https://example.com',
    role: 'Software Engineering Intern',
    employmentType: 'Internship',
    location: 'Remote',
    start: '2023-06',
    end: '2023-12',
    summary: 'Worked on REST APIs and internal tooling for the platform team.',
    highlights: [
      'Built a video transcoding pipeline using FFmpeg and HLS on AWS.',
      'Wrote integration tests that raised service coverage from 45% to 80%.',
    ],
    tech: ['Node.js', 'Express', 'MongoDB', 'AWS S3'],
  },
];
