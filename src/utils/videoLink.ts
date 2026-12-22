export type ParsedVideoSource =
  | { type: 'drive'; fileId: string; embedUrl: string; viewUrl: string }
  | { type: 'youtube'; videoId: string; embedUrl: string; viewUrl: string }
  | { type: 'facebook'; embedUrl: string; viewUrl: string }
  | { type: 'media'; src: string };

export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== 'drive.google.com' && host !== 'docs.google.com') {
    return null;
  }

  const pathMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (pathMatch) return pathMatch[1];

  const idParam = parsed.searchParams.get('id');
  if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
    return idParam;
  }

  return null;
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtu.be') {
    const seg = parsed.pathname.split('/').filter(Boolean)[0];
    return seg && /^[a-zA-Z0-9_-]{6,20}$/.test(seg) ? seg : null;
  }
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (parsed.pathname === '/watch') {
      const v = parsed.searchParams.get('v');
      return v && /^[a-zA-Z0-9_-]{6,20}$/.test(v) ? v : null;
    }
    const embedMatch = parsed.pathname.match(
      /^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{6,20})/
    );
    if (embedMatch) return embedMatch[1];
  }
  return null;
}

export function extractFacebookVideoUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'fb.watch') {
    const seg = parsed.pathname.split('/').filter(Boolean)[0];
    return seg ? `https://fb.watch/${seg}/` : null;
  }

  if (
    host !== 'facebook.com' &&
    host !== 'm.facebook.com' &&
    host !== 'mbasic.facebook.com' &&
    host !== 'web.facebook.com'
  ) {
    return null;
  }

  if (parsed.pathname === '/plugins/video.php') {
    const innerHref = parsed.searchParams.get('href');
    if (innerHref) {
      return extractFacebookVideoUrl(innerHref);
    }
    return null;
  }

  const path = parsed.pathname.replace(/\/+$/, '');
  if (!path) return null;

  if (path === '/watch' || path === '/video.php') {
    const v = parsed.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]+$/.test(v)) {
      return `https://www.facebook.com/watch/?v=${encodeURIComponent(v)}`;
    }
    return null;
  }

  if (
    /\/videos\/[a-zA-Z0-9._-]+/.test(path) ||
    /^\/reel\/[a-zA-Z0-9._-]+/.test(path) ||
    /^\/share\/(?:v|r)\/[a-zA-Z0-9._-]+/.test(path) ||
    /^\/share\/[a-zA-Z0-9._-]+/.test(path)
  ) {
    return `https://www.facebook.com${path}`;
  }

  return null;
}

export function normalizeExternalVideoUrl(rawUrl: string): string | null {
  const driveId = extractGoogleDriveFileId(rawUrl);
  if (driveId) {
    return `https://drive.google.com/file/d/${driveId}/view`;
  }
  const ytId = extractYouTubeVideoId(rawUrl);
  if (ytId) {
    return `https://www.youtube.com/watch?v=${ytId}`;
  }
  const fbUrl = extractFacebookVideoUrl(rawUrl);
  if (fbUrl) {
    return fbUrl;
  }
  return null;
}

export function parseVideoSource(src: string): ParsedVideoSource {
  const driveId = extractGoogleDriveFileId(src);
  if (driveId) {
    return {
      type: 'drive',
      fileId: driveId,
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      viewUrl: `https://drive.google.com/file/d/${driveId}/view`,
    };
  }
  const ytId = extractYouTubeVideoId(src);
  if (ytId) {
    return {
      type: 'youtube',
      videoId: ytId,
      embedUrl: `https://www.youtube.com/embed/${ytId}`,
      viewUrl: `https://www.youtube.com/watch?v=${ytId}`,
    };
  }
  const fbUrl = extractFacebookVideoUrl(src);
  if (fbUrl) {
    return {
      type: 'facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        fbUrl
      )}&show_text=false&t=0`,
      viewUrl: fbUrl,
    };
  }
  return { type: 'media', src };
}
