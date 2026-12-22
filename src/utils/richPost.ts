import { compressImageDataUrl } from '../services/mediaUtils';
import { RichPostBlock, RichPostPayload, RichTextRun } from '../types';
import { normalizeExternalVideoUrl } from './videoLink';

const MAX_BLOCKS = 120;
const MAX_INLINE_IMAGES = 15;
const MAX_IMAGE_CHARS = 240000;
const MAX_ALT_CHARS = 200;
const MAX_TOTAL_RICH_CHARS = 4800000;

export function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeRuns(runs: RichTextRun[]): RichTextRun[] {
  const merged: RichTextRun[] = [];
  for (const run of runs) {
    if (!run.text) continue;
    const prev = merged[merged.length - 1];
    if (
      prev &&
      Boolean(prev.bold) === Boolean(run.bold) &&
      Boolean(prev.italic) === Boolean(run.italic) &&
      Boolean(prev.underline) === Boolean(run.underline)
    ) {
      prev.text += run.text;
    } else {
      const clean: RichTextRun = { text: run.text };
      if (run.bold) clean.bold = true;
      if (run.italic) clean.italic = true;
      if (run.underline) clean.underline = true;
      merged.push(clean);
    }
  }
  return merged;
}

export function runsPlainText(runs: RichTextRun[]): string {
  return runs.map((r) => r.text).join('');
}

export function sliceRuns(
  runs: RichTextRun[],
  start: number,
  end?: number
): RichTextRun[] {
  const result: RichTextRun[] = [];
  const totalLen = runsPlainText(runs).length;
  const clampedStart = Math.max(0, Math.min(start, totalLen));
  const clampedEnd =
    end === undefined ? totalLen : Math.max(clampedStart, Math.min(end, totalLen));
  if (clampedStart >= clampedEnd) return [];

  let cursor = 0;
  for (const run of runs) {
    const runStart = cursor;
    const runEnd = cursor + run.text.length;
    cursor = runEnd;
    if (runEnd <= clampedStart || runStart >= clampedEnd) continue;
    const sliceFrom = Math.max(0, clampedStart - runStart);
    const sliceTo = Math.min(run.text.length, clampedEnd - runStart);
    const piece = run.text.slice(sliceFrom, sliceTo);
    if (!piece) continue;
    const clean: RichTextRun = { text: piece };
    if (run.bold) clean.bold = true;
    if (run.italic) clean.italic = true;
    if (run.underline) clean.underline = true;
    result.push(clean);
  }
  return normalizeRuns(result);
}

export function isRangeFullyStyled(
  runs: RichTextRun[],
  start: number,
  end: number,
  prop: 'bold' | 'italic' | 'underline'
): boolean {
  const target = start < end ? sliceRuns(runs, start, end) : runs;
  const nonEmpty = target.filter((r) => r.text.length > 0);
  return nonEmpty.length > 0 && nonEmpty.every((r) => Boolean(r[prop]));
}

export function toggleStyleOnRuns(
  runs: RichTextRun[],
  start: number,
  end: number,
  prop: 'bold' | 'italic' | 'underline'
): RichTextRun[] {
  const plain = runsPlainText(runs);
  if (!plain.length) return runs;

  if (start >= end) {
    const turnOn = !isRangeFullyStyled(runs, 0, plain.length, prop);
    return normalizeRuns(
      runs.map((r) => {
        const next: RichTextRun = { ...r };
        if (turnOn) next[prop] = true;
        else delete next[prop];
        return next;
      })
    );
  }

  const turnOn = !isRangeFullyStyled(runs, start, end, prop);
  const before = sliceRuns(runs, 0, start);
  const middle = sliceRuns(runs, start, end).map((r) => {
    const next: RichTextRun = { ...r };
    if (turnOn) next[prop] = true;
    else delete next[prop];
    return next;
  });
  const after = sliceRuns(runs, end);
  return normalizeRuns([...before, ...middle, ...after]);
}

function cleanWordText(raw: string): string {
  return raw.replace(/\u00a0/g, ' ').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

export interface ParsedPasteResult {
  blocks: RichPostBlock[];
  skippedLocalImages: number;
}

export function parsePlainTextToBlocks(text: string): RichPostBlock[] {
  const cleaned = cleanWordText(text).trim();
  if (!cleaned) return [];
  return cleaned
    .split(/\n{1,}/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_BLOCKS)
    .map((line) => ({
      type: 'paragraph' as const,
      runs: [{ text: line }],
    }));
}

export function parsePastedHtmlToBlocks(html: string): ParsedPasteResult {
  const blocks: RichPostBlock[] = [];
  let skippedLocalImages = 0;

  // Strip Word conditional comments before parsing in an inert DOMParser document
  const safeInput = html
    .replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  const parser = new DOMParser();
  const doc = parser.parseFromString(safeInput, 'text/html');
  const root = doc.body;
  if (!root) return { blocks: [], skippedLocalImages: 0 };

  let currentRuns: RichTextRun[] = [];
  let currentType: 'paragraph' | 'heading' | 'list-item' = 'paragraph';

  const flushCurrent = (forceType?: 'paragraph' | 'heading' | 'list-item') => {
    const normalized = normalizeRuns(currentRuns);
    const joined = normalized.map((r) => r.text).join('').trim();
    if (joined && blocks.length < MAX_BLOCKS) {
      blocks.push({
        type: forceType || currentType,
        runs: normalized,
      });
    }
    currentRuns = [];
    currentType = 'paragraph';
  };

  const pushImage = (src: string, alt?: string) => {
    const trimmed = src.trim();
    if (!trimmed) return;
    if (/^(file|blob):/i.test(trimmed) || /^\/[a-z]:/i.test(trimmed)) {
      skippedLocalImages += 1;
      return;
    }
    if (!isSafeImageSrc(trimmed)) return;
    flushCurrent();
    const imgCount = blocks.filter((b) => b.type === 'image').length;
    if (imgCount < MAX_INLINE_IMAGES && blocks.length < MAX_BLOCKS) {
      blocks.push({
        type: 'image',
        src: trimmed,
        alt: (alt || '').slice(0, MAX_ALT_CHARS),
      });
    }
  };

  const IGNORED_TAGS = new Set([
    'SCRIPT',
    'STYLE',
    'NOSCRIPT',
    'IFRAME',
    'OBJECT',
    'EMBED',
    'META',
    'LINK',
    'TITLE',
    'SVG',
    'XML',
    'HEAD',
  ]);

  const BLOCK_TAGS = new Set([
    'P',
    'DIV',
    'SECTION',
    'ARTICLE',
    'BLOCKQUOTE',
    'PRE',
    'TR',
    'TABLE',
    'TBODY',
    'THEAD',
  ]);

  const HEADING_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6']);

  interface StyleFlags {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
  }

  const walk = (node: Node, style: StyleFlags) => {
    if (blocks.length >= MAX_BLOCKS) return;

    if (node.nodeType === Node.TEXT_NODE) {
      const text = cleanWordText(node.textContent || '');
      if (text) {
        currentRuns.push({
          text: text.replace(/\n+/g, ' '),
          bold: style.bold,
          italic: style.italic,
          underline: style.underline,
        });
      }
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();

    if (IGNORED_TAGS.has(tag)) return;

    if (tag === 'IMG') {
      pushImage(el.getAttribute('src') || '', el.getAttribute('alt') || '');
      return;
    }

    if (tag === 'BR') {
      flushCurrent();
      return;
    }

    // Read inline styling signals from Word / Google Docs HTML
    const inlineStyle = (el.getAttribute('style') || '').toLowerCase();
    const nextStyle: StyleFlags = {
      bold:
        style.bold ||
        tag === 'B' ||
        tag === 'STRONG' ||
        /font-weight\s*:\s*(bold|[6-9]00)/.test(inlineStyle),
      italic:
        style.italic ||
        tag === 'I' ||
        tag === 'EM' ||
        /font-style\s*:\s*italic/.test(inlineStyle),
      underline:
        style.underline ||
        tag === 'U' ||
        /text-decoration[^;]*underline/.test(inlineStyle),
    };

    if (HEADING_TAGS.has(tag)) {
      flushCurrent();
      currentType = 'heading';
      Array.from(el.childNodes).forEach((child) =>
        walk(child, { ...nextStyle, bold: true })
      );
      flushCurrent('heading');
      return;
    }

    if (tag === 'LI') {
      flushCurrent();
      currentType = 'list-item';
      Array.from(el.childNodes).forEach((child) => walk(child, nextStyle));
      flushCurrent('list-item');
      return;
    }

    if (BLOCK_TAGS.has(tag)) {
      flushCurrent();
      Array.from(el.childNodes).forEach((child) => walk(child, nextStyle));
      flushCurrent();
      return;
    }

    // Handle VML <v:imagedata> or Word image wrappers without throwing
    if (tag === 'V:IMAGEDATA' || tag.endsWith(':IMAGEDATA')) {
      const src = el.getAttribute('src') || '';
      if (src) pushImage(src, el.getAttribute('o:title') || '');
      return;
    }

    Array.from(el.childNodes).forEach((child) => walk(child, nextStyle));
  };

  Array.from(root.childNodes).forEach((child) => walk(child, {}));
  flushCurrent();

  return { blocks, skippedLocalImages };
}

export async function compressRichBlocks(
  blocks: RichPostBlock[]
): Promise<RichPostBlock[]> {
  const result: RichPostBlock[] = [];
  for (const block of blocks) {
    if (block.type === 'image') {
      if (!isSafeImageSrc(block.src)) continue;
      if (block.src.startsWith('data:image/')) {
        const compressed = await compressImageDataUrl(
          block.src,
          1050,
          MAX_IMAGE_CHARS
        );
        result.push({
          type: 'image',
          src: compressed,
          alt: (block.alt || '').slice(0, MAX_ALT_CHARS),
        });
      } else {
        result.push({
          type: 'image',
          src: block.src.trim(),
          alt: (block.alt || '').slice(0, MAX_ALT_CHARS),
        });
      }
    } else {
      const runs = normalizeRuns(block.runs);
      const text = runs.map((r) => r.text).join('').trim();
      if (text) {
        result.push({ type: block.type, runs });
      }
    }
  }
  return result;
}

export function extractPlainTextFromBlocks(blocks: RichPostBlock[]): string {
  const lines: string[] = [];
  for (const block of blocks) {
    if (block.type === 'image') continue;
    const text = block.runs.map((r) => r.text).join('').trim();
    if (!text) continue;
    lines.push(block.type === 'list-item' ? `• ${text}` : text);
  }
  return lines.join('\n').slice(0, 2000);
}

export function hasRichFeatures(blocks: RichPostBlock[]): boolean {
  return blocks.some((b) => {
    if (b.type === 'image' || b.type === 'heading' || b.type === 'list-item') {
      return true;
    }
    return b.runs.some((r) => r.bold || r.italic || r.underline);
  });
}

export function serializeRichPostPayload(
  blocks: RichPostBlock[],
  videoUrl?: string
): string {
  const validVideo = videoUrl ? normalizeExternalVideoUrl(videoUrl) : null;
  const payload: RichPostPayload = {
    v: 1,
    blocks,
    ...(validVideo ? { videoUrl: validVideo } : {}),
  };
  const json = JSON.stringify(payload);
  if (json.length > MAX_TOTAL_RICH_CHARS) {
    throw new Error(
      'Bài viết kèm nhiều ảnh quá nặng. Vui lòng giảm số lượng hoặc dung lượng ảnh.'
    );
  }
  return json;
}

export function parseRichPostPayload(raw: string): RichPostPayload | null {
  if (!raw || !raw.trim().startsWith('{')) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<RichPostPayload>;
    if (!parsed || !Array.isArray(parsed.blocks)) return null;

    const cleanBlocks: RichPostBlock[] = [];
    for (const b of parsed.blocks.slice(0, MAX_BLOCKS)) {
      if (!b || typeof b !== 'object') continue;
      if (b.type === 'image' && typeof b.src === 'string' && isSafeImageSrc(b.src)) {
        cleanBlocks.push({
          type: 'image',
          src: b.src,
          alt: typeof b.alt === 'string' ? b.alt.slice(0, MAX_ALT_CHARS) : '',
        });
      } else if (
        (b.type === 'paragraph' || b.type === 'heading' || b.type === 'list-item') &&
        Array.isArray(b.runs)
      ) {
        const cleanRuns: RichTextRun[] = [];
        for (const r of b.runs) {
          if (!r || typeof r !== 'object' || typeof r.text !== 'string') continue;
          const run: RichTextRun = { text: r.text };
          if (r.bold) run.bold = true;
          if (r.italic) run.italic = true;
          if (r.underline) run.underline = true;
          cleanRuns.push(run);
        }
        if (cleanRuns.length > 0) {
          cleanBlocks.push({
            type: b.type,
            runs: normalizeRuns(cleanRuns),
          });
        }
      }
    }

    const validVideo =
      typeof parsed.videoUrl === 'string'
        ? normalizeExternalVideoUrl(parsed.videoUrl) || undefined
        : undefined;

    return {
      v: 1,
      blocks: cleanBlocks,
      ...(validVideo ? { videoUrl: validVideo } : {}),
    };
  } catch {
    return null;
  }
}

export function blocksHaveContent(blocks: RichPostBlock[]): boolean {
  return blocks.some((b) => {
    if (b.type === 'image') return isSafeImageSrc(b.src);
    return b.runs.some((r) => r.text.trim().length > 0);
  });
}

export function countBlocksSummary(blocks: RichPostBlock[]): {
  textCount: number;
  imageCount: number;
} {
  let textCount = 0;
  let imageCount = 0;
  for (const b of blocks) {
    if (b.type === 'image') imageCount += 1;
    else if (b.runs.some((r) => r.text.trim().length > 0)) textCount += 1;
  }
  return { textCount, imageCount };
}
