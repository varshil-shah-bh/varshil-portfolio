/**
 * Build-time image generation with sharp: the social share card (Open Graph / Twitter)
 * and the Apple touch icon, both derived from the profile photo and site config so
 * they never go out of sync.
 */
import path from 'node:path';
import sharp from 'sharp';
import { SITE } from '~/config/site';

/** Resolved from the project root because bundled endpoints can't rely on `import.meta.url`. */
const PROFILE_IMAGE_PATH = path.join(process.cwd(), 'src', 'assets', 'profile.jpg');

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`);

async function circularAvatar(size: number): Promise<Buffer> {
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`,
  );
  return sharp(PROFILE_IMAGE_PATH)
    .resize(size, size, { fit: 'cover' })
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

export async function renderOgImage(): Promise<Buffer> {
  const width = 1200;
  const height = 630;
  const avatarSize = 260;
  const host = new URL(SITE.url).host;

  const background = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#ffffff"/>
      <rect x="40" y="40" width="${width - 80}" height="${height - 80}" fill="none" stroke="#e4e4e7" stroke-width="2"/>
      <circle cx="${110 + avatarSize / 2}" cy="${height / 2}" r="${avatarSize / 2 + 2}" fill="#e4e4e7"/>
      <g font-family="Geist, Inter, 'Segoe UI', Helvetica, Arial, sans-serif">
        <text x="420" y="280" font-size="68" font-weight="600" fill="#18181b">${escapeXml(SITE.name)}</text>
        <text x="420" y="345" font-size="36" fill="#52525b">${escapeXml(SITE.role)}</text>
      </g>
      <text x="420" y="460" font-size="26" fill="#a1a1aa" font-family="'Geist Mono', Consolas, Menlo, monospace">${escapeXml(host)}</text>
    </svg>`);

  return sharp(background)
    .composite([{ input: await circularAvatar(avatarSize), left: 110, top: (height - avatarSize) / 2 }])
    .png()
    .toBuffer();
}

export async function renderAppleTouchIcon(): Promise<Buffer> {
  return sharp(PROFILE_IMAGE_PATH).resize(180, 180, { fit: 'cover' }).png().toBuffer();
}
