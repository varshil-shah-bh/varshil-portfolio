/**
 * Education, most recent first. Years use the `YYYY` format.
 *
 * TODO: verify degree, field and years.
 */

export interface Education {
  institution: string;
  institutionUrl?: string;
  degree: string;
  field?: string;
  start: string;
  end: string | null;
  grade?: string;
  description?: string;
}

export const EDUCATION: Education[] = [
  {
    institution: 'Sardar Patel Institute of Technology, Mumbai',
    institutionUrl: 'https://www.spit.ac.in',
    degree: 'Bachelor of Technology',
    field: 'Computer Engineering',
    start: '2020',
    end: '2024',
  },
];
