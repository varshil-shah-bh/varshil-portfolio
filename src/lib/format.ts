import type { YearMonth } from '~/data/experience';

const ACRONYMS = new Set(['api', 'aws', 'cli', 'sdk', 'ui', 'ux', 'hls', 'ai', 'ml', 'llm', 'db', 'sql', 'jwt']);

/** "video-transcoding-service-backend" → "Video Transcoding Service Backend", "tours-api" → "Tours API". */
export function humanizeSlug(slug: string): string {
  return slug
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) =>
      ACRONYMS.has(word.toLowerCase()) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(' ');
}

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function parseYearMonth(value: YearMonth): Date {
  const [year, month] = value.split('-').map(Number);
  return new Date(Date.UTC(year!, month! - 1, 1));
}

/** "2024-07" → "Jul 2024". */
export const formatYearMonth = (value: YearMonth) => monthYear.format(parseYearMonth(value));

/** Date → "Dec 22, 2026". */
export const formatDate = (date: Date) => fullDate.format(date);

const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`;

/** Inclusive duration between two months, e.g. "1 yr 6 mos". `end = null` means "present". */
export function formatDuration(start: YearMonth, end: YearMonth | null, now = new Date()): string {
  const from = parseYearMonth(start);
  const to = end ? parseYearMonth(end) : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const totalMonths = Math.max(
    1,
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth()) + 1,
  );
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  return [years && plural(years, 'yr'), months && plural(months, 'mo')].filter(Boolean).join(' ');
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

export function decodeHtmlEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === '#') {
      const code = entity[1]?.toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

/** Truncates at a word boundary and appends an ellipsis. */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:!?-]+$/, '')}…`;
}
