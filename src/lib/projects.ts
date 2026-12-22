import { z } from 'astro/zod';
import { DATA_SOURCES } from '~/config/site';
import { humanizeSlug } from './format';
import { fetchJson, once, withFallback } from './http';

const ApiProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullish(),
  repositoryLink: z.url(),
  stars: z.number().int().nonnegative().nullish(),
  forkCount: z.number().int().nonnegative().nullish(),
  projectLink: z.url().nullish(),
  githubBannerImage: z.url().nullish(),
  primaryLanguage: z
    .object({ name: z.string(), color: z.string().nullish() })
    .nullish(),
});

const ApiResponseSchema = z.object({
  status: z.string(),
  data: z.array(z.unknown()),
});

export interface Project {
  id: string;
  title: string;
  description: string;
  repoUrl: string;
  liveUrl: string | null;
  stars: number;
  forks: number;
  imageUrl: string | null;
  language: { name: string; color: string } | null;
}

function toProject(raw: z.infer<typeof ApiProjectSchema>): Project {
  return {
    id: raw.name,
    title: humanizeSlug(raw.name),
    description: raw.description?.trim() || 'No description provided.',
    repoUrl: raw.repositoryLink,
    liveUrl: raw.projectLink ?? null,
    stars: raw.stars ?? 0,
    forks: raw.forkCount ?? 0,
    imageUrl: raw.githubBannerImage ?? null,
    language: raw.primaryLanguage
      ? { name: raw.primaryLanguage.name, color: raw.primaryLanguage.color ?? '#8b8b8b' }
      : null,
  };
}

async function fetchProjects(): Promise<Project[]> {
  const body = ApiResponseSchema.parse(await fetchJson(DATA_SOURCES.projectsApiUrl));

  if (body.status !== 'success') {
    throw new Error(`Projects API returned status "${body.status}"`);
  }

  // Validate items individually so one malformed entry doesn't hide the rest.
  return body.data.flatMap((item, index) => {
    const parsed = ApiProjectSchema.safeParse(item);
    if (!parsed.success) {
      console.warn(`[data] Skipping invalid project at index ${index}: ${parsed.error.message}`);
      return [];
    }
    return [toProject(parsed.data)];
  });
}

/** Projects from the external API, fetched once per build. Returns `[]` if the API is unavailable. */
export const getProjects = once(() => withFallback('Projects API', fetchProjects, []));
