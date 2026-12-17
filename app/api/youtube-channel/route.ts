import { NextResponse } from 'next/server';

const CHANNEL_URL = 'https://www.youtube.com/@HandleITP';
const SEED_AVATAR_URL =
  'https://yt3.googleusercontent.com/2N_IlsfXnh82Jx8VPhCarxpuaalw_rJapWRPOCDD2_77jFYvRINtNsQXqHc1Klyf4iUBFF38gEw=s900-c-k-c0x00ffffff-no-rj';

function readMetaTag(html: string, key: string): string | null {
  const esc = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const p1 = new RegExp(
    `<meta[^>]+(?:property|name)=["']${esc}["'][^>]+content=["']([^"']+)["']`,
    'i',
  );
  const m1 = html.match(p1);
  if (m1?.[1]) return m1[1];

  const p2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${esc}["']`,
    'i',
  );
  const m2 = html.match(p2);
  return m2?.[1] ?? null;
}

export async function GET() {
  try {
    const res = await fetch(CHANNEL_URL, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; PortfolioPreviewFetcher/1.0)',
        Accept: 'text/html',
      },
      next: { revalidate: 3600 },
    });

    if (res.ok) {
      const html = await res.text();
      const avatarUrl =
        readMetaTag(html, 'og:image') ??
        html.match(/https:\/\/yt3\.googleusercontent\.com\/[^"'\s<>]+/)?.[0] ??
        SEED_AVATAR_URL;
      const title = readMetaTag(html, 'og:title') ?? 'ARKHandlesIt (@HandleITP)';
      const description =
        readMetaTag(html, 'og:description') ??
        'Original synth-pop tracks paired with custom TypeScript Remotion & Three.js visuals.';

      return NextResponse.json({
        handle: '@HandleITP',
        name: 'ARKHandlesIt',
        title,
        description,
        avatarUrl,
        ogImage: avatarUrl,
        channelUrl: CHANNEL_URL,
        source: 'extracted',
      });
    }
  } catch {
    // Serve verified seed avatar below
  }

  return NextResponse.json({
    handle: '@HandleITP',
    name: 'ARKHandlesIt',
    title: 'ARKHandlesIt (@HandleITP)',
    description:
      'Original synth-pop tracks paired with custom TypeScript Remotion & Three.js visuals.',
    avatarUrl: SEED_AVATAR_URL,
    ogImage: SEED_AVATAR_URL,
    channelUrl: CHANNEL_URL,
    source: 'fallback',
  });
}
