export interface GitHubOpenGraphMeta {
  slug: string;
  ogImage: string;
  ogTitle: string;
  ogDescription: string;
  repoUrl: string;
  source: 'extracted' | 'fallback';
}

const SLUG_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

const ORG_REPO_FALLBACKS: Record<string, string> = {
  'ARK-OS-Swift-and-Linux': 'ARK-OS-Swift-and-Linux/libark',
  ARKHandlesMusic: 'ARKHandlesMusic/Characters',
};

export function resolveGitHubRepoSlug(rawRepo: string): string | null {
  const trimmed = rawRepo
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\/+$/, '');
  const mapped = ORG_REPO_FALLBACKS[trimmed] ?? trimmed;
  if (!SLUG_RE.test(mapped)) {
    return null;
  }
  return mapped;
}

export function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim();
}

function extractMetaContent(html: string, key: string): string {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patternA = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
    'i',
  );
  const patternB = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`,
    'i',
  );
  const match = html.match(patternA) ?? html.match(patternB);
  return match?.[1] ? decodeHtmlEntities(match[1]) : '';
}

export function extractGitHubOpenGraphMeta(
  html: string,
  slug: string,
): GitHubOpenGraphMeta {
  const fallbackImage = `https://opengraph.githubassets.com/1/${slug}`;
  const ogImageRaw = extractMetaContent(html, 'og:image');
  const ogTitleRaw = extractMetaContent(html, 'og:title');
  const ogDescRaw = extractMetaContent(html, 'og:description');
  const ogUrlRaw = extractMetaContent(html, 'og:url');

  const safeImage =
    ogImageRaw.startsWith('https://opengraph.githubassets.com/') ||
    ogImageRaw.startsWith('https://repository-images.githubusercontent.com/') ||
    ogImageRaw.startsWith('https://avatars.githubusercontent.com/')
      ? ogImageRaw
      : fallbackImage;

  const cleanTitle =
    ogTitleRaw
      .replace(/^GitHub\s*-\s*/i, '')
      .split(':')[0]
      ?.trim() || slug;

  const cleanDesc = ogDescRaw
    .replace(
      new RegExp(`\\s*-\\s*${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      '',
    )
    .trim();

  return {
    slug,
    ogImage: safeImage,
    ogTitle: cleanTitle,
    ogDescription: cleanDesc,
    repoUrl: ogUrlRaw.startsWith('https://github.com/')
      ? ogUrlRaw
      : `https://github.com/${slug}`,
    source: ogImageRaw ? 'extracted' : 'fallback',
  };
}
