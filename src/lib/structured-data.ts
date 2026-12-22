/**
 * schema.org JSON-LD builders. Structured data helps Google understand that this
 * site is the canonical profile of a person (enables rich results / knowledge panel signals).
 */
import { SITE, SOCIAL_LINKS } from '~/config/site';
import { EDUCATION } from '~/data/education';
import { EXPERIENCE } from '~/data/experience';
import { SKILLS } from '~/data/skills';

type JsonLd = Record<string, unknown>;

export const absoluteUrl = (path: string) => new URL(path, `${SITE.url}/`).toString();

const PERSON_ID = absoluteUrl('/#person');
const WEBSITE_ID = absoluteUrl('/#website');

export function personSchema(imageUrl: string): JsonLd {
  const current = EXPERIENCE.find((job) => job.end === null);

  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.name,
    url: absoluteUrl('/'),
    image: imageUrl,
    jobTitle: SITE.role,
    description: SITE.description,
    ...(SITE.email && { email: `mailto:${SITE.email}` }),
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      addressCountry: SITE.address.countryCode,
    },
    sameAs: SOCIAL_LINKS.filter((link) => link.url.startsWith('http')).map((link) => link.url),
    knowsAbout: SKILLS.flatMap((group) => group.items),
    alumniOf: EDUCATION.map((edu) => ({
      '@type': 'CollegeOrUniversity',
      name: edu.institution,
      ...(edu.institutionUrl && { url: edu.institutionUrl }),
    })),
    ...(current && {
      worksFor: {
        '@type': 'Organization',
        name: current.company,
        ...(current.companyUrl && { url: current.companyUrl }),
      },
    }),
  };
}

export function websiteSchema(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: absoluteUrl('/'),
    name: SITE.name,
    description: SITE.description,
    inLanguage: SITE.language,
    publisher: { '@id': PERSON_ID },
  };
}

export function profilePageSchema(): JsonLd {
  return {
    '@type': 'ProfilePage',
    '@id': absoluteUrl('/#profilepage'),
    url: absoluteUrl('/'),
    name: SITE.title,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': PERSON_ID },
    dateModified: new Date().toISOString(),
  };
}

export function collectionPageSchema(path: string, name: string, description: string): JsonLd {
  return {
    '@type': 'CollectionPage',
    '@id': absoluteUrl(path),
    url: absoluteUrl(path),
    name,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Wraps schema nodes in a single `@graph` document. */
export const graph = (...nodes: JsonLd[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
