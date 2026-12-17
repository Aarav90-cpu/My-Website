import { NextRequest, NextResponse } from 'next/server';
import {
  extractGitHubOpenGraphMeta,
  resolveGitHubRepoSlug,
  type GitHubOpenGraphMeta,
} from '@/lib/github-og';

interface CacheEntry {
  data: GitHubOpenGraphMeta;
  expiresAt: number;
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const ogCache = new Map<string, CacheEntry>();

export async function GET(req: NextRequest) {
  const rawRepo = req.nextUrl.searchParams.get('repo') ?? '';
  const slug = resolveGitHubRepoSlug(rawRepo);

  if (!slug) {
    return NextResponse.json(
      { error: 'Invalid GitHub repository slug' },
      { status: 400 },
    );
  }

  const now = Date.now();
  const cached = ogCache.get(slug);
  if (cached && cached.expiresAt > now) {
    return NextResponse.json(cached.data, {
      headers: { 'Cache-Control': 'public, max-age=300' },
    });
  }

  const repoUrl = `https://github.com/${slug}`;
  let result: GitHubOpenGraphMeta = {
    slug,
    ogImage: `https://opengraph.githubassets.com/1/${slug}`,
    ogTitle: slug,
    ogDescription: '',
    repoUrl,
    source: 'fallback',
  };

  try {
    const res = await fetch(repoUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioPreview/1.0)',
        Accept: 'text/html',
      },
      signal: AbortSignal.timeout(4500),
      next: { revalidate: 900 },
    });
    if (res.ok) {
      const html = await res.text();
      result = extractGitHubOpenGraphMeta(html, slug);
    }
  } catch {
    // Graceful fallback to deterministic opengraph.githubassets.com card
  }

  ogCache.set(slug, { data: result, expiresAt: now + CACHE_TTL_MS });

  return NextResponse.json(result, {
    headers: { 'Cache-Control': 'public, max-age=300' },
  });
}
