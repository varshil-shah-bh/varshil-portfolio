/** Skills grouped by category. Order is preserved in the UI. */

export interface SkillGroup {
  category: string;
  items: string[];
}

export const SKILLS: SkillGroup[] = [
  { category: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'Java', 'SQL'] },
  {
    category: 'Backend',
    items: ['Node.js', 'Express', 'REST APIs', 'GraphQL', 'Microservices', 'Event-driven architecture'],
  },
  { category: 'Databases', items: ['PostgreSQL', 'MongoDB', 'Redis', 'DynamoDB'] },
  { category: 'Cloud & DevOps', items: ['AWS (Lambda, S3, SQS, ECS)', 'Docker', 'CI/CD', 'Linux', 'Nginx'] },
  { category: 'Tools', items: ['Git', 'FFmpeg', 'Postman', 'Jest'] },
];
