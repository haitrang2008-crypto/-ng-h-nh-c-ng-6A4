import React, { useEffect, useRef, useState } from 'react';
import { compressImageDataUrl } from '../services/mediaUtils';
import { RichPostBlock, RichTextRun } from '../types';
import {
  countBlocksSummary,
  isRangeFullyStyled,
  normalizeRuns,
  parsePastedHtmlToBlocks,
  parsePlainTextToBlocks,
  runsPlainText,
  sliceRuns,
  toggleStyleOnRuns,
} from '../utils/richPost';

interface RichPostEditorProps {
  blocks: RichPostBlock[];
  onChange: (next: RichPostBlock[]) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

type PendingFocus =
  | { kind: 'text'; id: number; start: number; end: number }
  | { kind: 'caption'; id: number }
  | { kind: 'image'; id: number };

const MAX_ALT_CHARS = 200;

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function emptyParagraph(): RichPostBlock {
  return { type: 'paragraph', runs: [] };
}

function renderRunsToDom(el: HTMLElement, runs: RichTextRun[]) {
  const fragment = document.createDocumentFragment();
  for (const run of runs) {
    if (!run.text) continue;
    let node: Node = document.createTextNode(run.text);
    if (run.underline) {
      const u = document.createElement('u');
      u.appendChild(node);
      node = u;
    }
    if (run.italic) {
      const em = document.createElement('em');
      em.appendChild(node);
      node = em;
    }
    if (run.bold) {
      const strong = document.createElement('strong');
      strong.appendChild(node);
      node = strong;
    }
    fragment.appendChild(node);
  }
  el.replaceChildren(fragment);
}

function readDomToRuns(el: HTMLElement): RichTextRun[] {
  const runs: RichTextRun[] = [];

  const walk = (
    node: Node,
    style: { bold?: boolean; italic?: boolean; underline?: boolean }
  ) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent || '').replace(/\u00a0/g, ' ');
      if (text) {
        const clean: RichTextRun = { text };
        if (style.bold) clean.bold = true;
        if (style.italic) clean.italic = true;
        if (style.underline) clean.underline = true;
        runs.push(clean);
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const childEl = node as HTMLElement;
    const tag = childEl.tagName.toUpperCase();
    if (tag === 'BR') return;
    const inlineStyle = (childEl.getAttribute('style') || '').toLowerCase();
    const nextStyle = {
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
    Array.from(childEl.childNodes).forEach((child) => walk(child, nextStyle));
  };

  Array.from(el.childNodes).forEach((child) => walk(child, {}));
  return normalizeRuns(runs);
}

function getSelectionOffsets(el: HTMLElement): { start: number; end: number } {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) {
    const len = (el.textContent || '').length;
    return { start: len, end: len };
  }
  const range = sel.getRangeAt(0);
  if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) {
    const len = (el.textContent || '').length;
    return { start: len, end: len };
  }

  const preStart = range.cloneRange();
  preStart.selectNodeContents(el);
  preStart.setEnd(range.startContainer, range.startOffset);
  const start = preStart.toString().length;

  const preEnd = range.cloneRange();
  preEnd.selectNodeContents(el);
  preEnd.setEnd(range.endContainer, range.endOffset);
  const end = preEnd.toString().length;

  return start <= end ? { start, end } : { start: end, end: start };
}

function setSelectionOffsets(el: HTMLElement, start: number, end = start) {
  const sel = window.getSelection();
  if (!sel) return;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let pos = 0;
  let startNode: Node | null = null;
  let startOffset = 0;
  let endNode: Node | null = null;
  let endOffset = 0;

  let current = walker.nextNode();
  while (current) {
    const len = (current.textContent || '').length;
    if (!startNode && pos + len >= start) {
      startNode = current;
      startOffset = Math.max(0, start - pos);
    }
    if (!endNode && pos + len >= end) {
      endNode = current;
      endOffset = Math.max(0, end - pos);
      break;
    }
    pos += len;
    current = walker.nextNode();
  }

  const range = document.createRange();
  if (startNode && endNode) {
    range.setStart(startNode, startOffset);
    range.setEnd(endNode, endOffset);
  } else {
    range.selectNodeContents(el);
    range.collapse(false);
  }
  sel.removeAllRanges();
  sel.addRange(range);
}

interface RichTextLineProps {
  id: number;
  block: { type: 'paragraph' | 'heading' | 'list-item'; runs: RichTextRun[] };
  syncToken: number;
  placeholder: string;
  showPlaceholder: boolean;
  isActive: boolean;
  registerRef: (id: number, el: HTMLDivElement | null) => void;
  onFocusBlock: (id: number) => void;
  onRunsChange: (id: number, runs: RichTextRun[]) => void;
  onSelectionCheck: (id: number) => void;
  onEnter: (id: number, offset: number, endOffset: number) => void;
  onBackspaceAtStart: (id: number) => void;
  onArrowVertical: (id: number, dir: -1 | 1) => void;
  onPaste: (id: number, e: React.ClipboardEvent<HTMLDivElement>) => void;
}

const RichTextLine: React.FC<RichTextLineProps> = ({
  id,
  block,
  syncToken,
  placeholder,
  showPlaceholder,
  registerRef,
  onFocusBlock,
  onRunsChange,
  onSelectionCheck,
  onEnter,
  onBackspaceAtStart,
  onArrowVertical,
  onPaste,
}) => {
  const elRef = useRef<HTMLDivElement | null>(null);
  const composingRef = useRef(false);
  const lastTokenRef = useRef<number>(-1);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    if (lastTokenRef.current !== syncToken) {
      lastTokenRef.current = syncToken;
      renderRunsToDom(el, block.runs);
    }
  }, [syncToken, block.runs]);

  const setRef = (node: HTMLDivElement | null) => {
    elRef.current = node;
    registerRef(id, node);
  };

  const handleInput = () => {
    if (composingRef.current) return;
    const el = elRef.current;
    if (!el) return;
    onRunsChange(id, readDomToRuns(el));
    onSelectionCheck(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const el = elRef.current;
    if (!el || composingRef.current) return;

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const { start, end } = getSelectionOffsets(el);
      onEnter(id, start, end);
      return;
    }

    if (e.key === 'Backspace') {
      const { start, end } = getSelectionOffsets(el);
      if (start === 0 && end === 0) {
        e.preventDefault();
        onBackspaceAtStart(id);
        return;
      }
    }

    if (e.key === 'ArrowUp' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      const { start, end } = getSelectionOffsets(el);
      if (start === 0 && end === 0) {
        e.preventDefault();
        onArrowVertical(id, -1);
        return;
      }
    }

    if (e.key === 'ArrowDown' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      const { start, end } = getSelectionOffsets(el);
      const len = (el.textContent || '').length;
      if (start === len && end === len) {
        e.preventDefault();
        onArrowVertical(id, 1);
      }
    }
  };

  const textStyleClass =
    block.type === 'heading'
      ? 'text-[21px] font-bold leading-snug text-[#073b78] pt-2 pb-0.5'
      : 'text-[16.5px] leading-[1.7] text-[#17324d]';

  return (
    <div className={`relative flex items-start ${block.type === 'list-item' ? 'pl-6' : ''}`}>
      {block.type === 'list-item' && (
        <span
          aria-hidden="true"
          className="absolute top-[2px] left-1.5 select-none text-[19px] font-bold leading-[1.55] text-[#075da8]"
        >
          •
        </span>
      )}
      <div className="relative min-w-0 flex-1">
        {showPlaceholder && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 select-none text-[#8aa0b5] ${
              block.type === 'heading'
                ? 'pt-2 text-[21px] font-bold leading-snug'
                : 'text-[16.5px] leading-[1.7]'
            }`}
          >
            {placeholder}
          </span>
        )}
        <div
          ref={setRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          onFocus={() => {
            onFocusBlock(id);
            onSelectionCheck(id);
          }}
          onInput={handleInput}
          onCompositionStart={() => {
            composingRef.current = true;
          }}
          onCompositionEnd={() => {
            composingRef.current = false;
            handleInput();
          }}
          onMouseUp={() => onSelectionCheck(id)}
          onKeyUp={() => onSelectionCheck(id)}
          onKeyDown={handleKeyDown}
          onPaste={(e) => onPaste(id, e)}
          className={`min-h-[1.7em] w-full break-words whitespace-pre-wrap outline-none ${textStyleClass}`}
        />
      </div>
    </div>
  );
};

export const RichPostEditor: React.FC<RichPostEditorProps> = ({
  blocks,
  onChange,
  onNotify,
}) => {
  const nextIdRef = useRef(1);
  const makeId = () => nextIdRef.current++;

  // Internal parallel block list (always has at least 1 editable text line like Word)
  const [docBlocks, setDocBlocks] = useState<RichPostBlock[]>(() =>
    blocks.length > 0 ? blocks : [emptyParagraph()]
  );
  const [blockIds, setBlockIds] = useState<number[]>(() =>
    (blocks.length > 0 ? blocks : [emptyParagraph()]).map(() => makeId())
  );
  const [syncTokens, setSyncTokens] = useState<Record<number, number>>(() => ({}));

  const [activeId, setActiveId] = useState<number | null>(() => blockIds[0] ?? null);
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);
  const [toolbarState, setToolbarState] = useState({
    type: 'paragraph' as 'paragraph' | 'heading' | 'list-item',
    bold: false,
    italic: false,
    underline: false,
    isImage: false,
  });

  const [processing, setProcessing] = useState(false);
  const [skippedLocalWarning, setSkippedLocalWarning] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [imageInputKey, setImageInputKey] = useState(0);
  const [replacingImageId, setReplacingImageId] = useState<number | null>(null);

  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const captionRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const figureRefs = useRef<Record<number, HTMLElement | null>>({});
  const inlineFileRef = useRef<HTMLInputElement>(null);
  const replaceFileRef = useRef<HTMLInputElement>(null);
  const pendingFocusRef = useRef<PendingFocus | null>(null);
  const lastEmittedRef = useRef<RichPostBlock[]>(blocks);

  const blocksRef = useRef(docBlocks);
  const idsRef = useRef(blockIds);
  blocksRef.current = docBlocks;
  idsRef.current = blockIds;

  // Reset editor when parent explicitly clears blocks (e.g., after submit / cancel)
  useEffect(() => {
    if (blocks === lastEmittedRef.current) return;
    lastEmittedRef.current = blocks;
    const seeded = blocks.length > 0 ? blocks : [emptyParagraph()];
    const newIds = seeded.map(() => makeId());
    const nextTokens: Record<number, number> = {};
    newIds.forEach((id) => {
      nextTokens[id] = 1;
    });
    setDocBlocks(seeded);
    setBlockIds(newIds);
    setSyncTokens(nextTokens);
    setActiveId(newIds[0] ?? null);
    setSelectedImageId(null);
    setSkippedLocalWarning(0);
  }, [blocks]);

  const emitBlocks = (nextBlocks: RichPostBlock[]) => {
    lastEmittedRef.current = nextBlocks;
    onChange(nextBlocks);
  };

  const commitDoc = (
    nextBlocks: RichPostBlock[],
    nextIds: number[],
    bumpIds: number[] = [],
    focus?: PendingFocus
  ) => {
    let finalBlocks = nextBlocks;
    let finalIds = nextIds;
    if (finalBlocks.length === 0) {
      const id = makeId();
      finalBlocks = [emptyParagraph()];
      finalIds = [id];
      bumpIds = [...bumpIds, id];
      focus = focus || { kind: 'text', id, start: 0, end: 0 };
    }
    if (bumpIds.length > 0) {
      setSyncTokens((prev) => {
        const next = { ...prev };
        for (const id of bumpIds) {
          next[id] = (next[id] || 0) + 1;
        }
        return next;
      });
    }
    if (focus) {
      pendingFocusRef.current = focus;
    }
    blocksRef.current = finalBlocks;
    idsRef.current = finalIds;
    setDocBlocks(finalBlocks);
    setBlockIds(finalIds);
    emitBlocks(finalBlocks);
  };

  // Apply deferred focus/caret after React paints updated blocks
  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;

    if (pending.kind === 'text') {
      const el = lineRefs.current[pending.id];
      if (el) {
        el.focus();
        setSelectionOffsets(el, pending.start, pending.end);
        setActiveId(pending.id);
        setSelectedImageId(null);
      }
      return;
    }
    if (pending.kind === 'caption') {
      const input = captionRefs.current[pending.id];
      if (input) {
        input.focus();
        input.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setActiveId(pending.id);
        setSelectedImageId(pending.id);
      }
      return;
    }
    if (pending.kind === 'image') {
      const fig = figureRefs.current[pending.id];
      if (fig) {
        fig.focus();
        setActiveId(pending.id);
        setSelectedImageId(pending.id);
      }
    }
  }, [docBlocks, blockIds, syncTokens]);

  const refreshToolbarForId = (id: number) => {
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const blk = blocksRef.current[idx];
    if (!blk) return;
    if (blk.type === 'image') {
      setToolbarState({
        type: 'paragraph',
        bold: false,
        italic: false,
        underline: false,
        isImage: true,
      });
      return;
    }
    const el = lineRefs.current[id];
    const { start, end } = el ? getSelectionOffsets(el) : { start: 0, end: 0 };
    setToolbarState({
      type: blk.type,
      bold: isRangeFullyStyled(blk.runs, start, end, 'bold'),
      italic: isRangeFullyStyled(blk.runs, start, end, 'italic'),
      underline: isRangeFullyStyled(blk.runs, start, end, 'underline'),
      isImage: false,
    });
  };

  // Insert incoming blocks at a specific position (splitting active text line if cursor is inside it)
  const insertBlocksAtCursor = (
    targetId: number | null,
    incoming: RichPostBlock[],
    options?: {
      localSkipped?: number;
      focusNewImageCaption?: boolean;
      useCaretSplit?: boolean;
    }
  ) => {
    if (!incoming.length) return;

    const currentBlocks = [...blocksRef.current];
    const currentIds = [...idsRef.current];

    const availableImages = Math.max(
      0,
      15 - currentBlocks.filter((b) => b.type === 'image').length
    );
    let keptImages = 0;
    const filteredIncoming = incoming.filter((b) => {
      if (b.type !== 'image') return true;
      if (keptImages >= availableImages) return false;
      keptImages += 1;
      return true;
    });

    if (options?.localSkipped && options.localSkipped > 0) {
      setSkippedLocalWarning((prev) => prev + (options.localSkipped || 0));
    }

    if (!filteredIncoming.length) {
      onNotify('info', 'Mỗi bài viết chèn tối đa 15 ảnh trong nội dung.');
      return;
    }

    const activeIdx = targetId !== null ? currentIds.indexOf(targetId) : -1;
    const insertIds = filteredIncoming.map(() => makeId());
    const bumpIds = [...insertIds];
    let nextFocus: PendingFocus | undefined;

    const firstIncomingIsImage = filteredIncoming[0].type === 'image';
    const lastIncomingIdx = filteredIncoming.length - 1;
    const lastIncomingId = insertIds[lastIncomingIdx];
    const lastIncomingIsImage = filteredIncoming[lastIncomingIdx].type === 'image';

    if (
      activeIdx !== -1 &&
      currentBlocks[activeIdx].type !== 'image' &&
      options?.useCaretSplit
    ) {
      const targetBlock = currentBlocks[activeIdx] as {
        type: 'paragraph' | 'heading' | 'list-item';
        runs: RichTextRun[];
      };
      const el = lineRefs.current[currentIds[activeIdx]];
      const freshRuns = el ? readDomToRuns(el) : targetBlock.runs;
      const plainLen = runsPlainText(freshRuns).length;
      const { start, end } = el
        ? getSelectionOffsets(el)
        : { start: plainLen, end: plainLen };

      const beforeRuns = sliceRuns(freshRuns, 0, start);
      const afterRuns = sliceRuns(freshRuns, end);

      const hasBefore = beforeRuns.some((r) => r.text.length > 0);
      const hasAfter = afterRuns.some((r) => r.text.length > 0);

      const replacementBlocks: RichPostBlock[] = [];
      const replacementIds: number[] = [];

      if (hasBefore) {
        replacementBlocks.push({ ...targetBlock, runs: beforeRuns });
        replacementIds.push(currentIds[activeIdx]);
        bumpIds.push(currentIds[activeIdx]);
      }

      replacementBlocks.push(...filteredIncoming);
      replacementIds.push(...insertIds);

      if (hasAfter) {
        const afterId = hasBefore ? makeId() : currentIds[activeIdx];
        replacementBlocks.push({ ...targetBlock, runs: afterRuns });
        replacementIds.push(afterId);
        bumpIds.push(afterId);
      } else if (lastIncomingIsImage) {
        // Always leave a ready paragraph below the inserted image so the user can keep typing immediately
        const tailId = makeId();
        replacementBlocks.push(emptyParagraph());
        replacementIds.push(tailId);
        bumpIds.push(tailId);
        if (!options?.focusNewImageCaption) {
          nextFocus = { kind: 'text', id: tailId, start: 0, end: 0 };
        }
      }

      currentBlocks.splice(activeIdx, 1, ...replacementBlocks);
      currentIds.splice(activeIdx, 1, ...replacementIds);

      if (options?.focusNewImageCaption && firstIncomingIsImage) {
        nextFocus = { kind: 'caption', id: insertIds[0] };
      } else if (options?.focusNewImageCaption && lastIncomingIsImage) {
        nextFocus = { kind: 'caption', id: lastIncomingId };
      } else if (!nextFocus && !lastIncomingIsImage) {
        const lastLen = runsPlainText(
          (filteredIncoming[lastIncomingIdx] as { runs: RichTextRun[] }).runs
        ).length;
        nextFocus = { kind: 'text', id: lastIncomingId, start: lastLen, end: lastLen };
      }
    } else {
      const insertAt = activeIdx !== -1 ? activeIdx + 1 : currentBlocks.length;
      const toAdd = [...filteredIncoming];
      const toAddIds = [...insertIds];

      if (lastIncomingIsImage && insertAt >= currentBlocks.length) {
        const tailId = makeId();
        toAdd.push(emptyParagraph());
        toAddIds.push(tailId);
        bumpIds.push(tailId);
      }

      currentBlocks.splice(insertAt, 0, ...toAdd);
      currentIds.splice(insertAt, 0, ...toAddIds);

      if (options?.focusNewImageCaption && lastIncomingIsImage) {
        nextFocus = { kind: 'caption', id: lastIncomingId };
      } else if (lastIncomingIsImage) {
        const nextIdx = insertAt + insertIds.length;
        if (currentIds[nextIdx]) {
          nextFocus = { kind: 'text', id: currentIds[nextIdx], start: 0, end: 0 };
        }
      } else {
        const lastLen = runsPlainText(
          (filteredIncoming[lastIncomingIdx] as { runs: RichTextRun[] }).runs
        ).length;
        nextFocus = { kind: 'text', id: lastIncomingId, start: lastLen, end: lastLen };
      }
    }

    commitDoc(
      currentBlocks.slice(0, 120),
      currentIds.slice(0, 120),
      bumpIds,
      nextFocus
    );
  };

  const ingestImageFiles = async (
    files: File[],
    targetId: number | null = activeId,
    useCaretSplit = true
  ) => {
    const imageFiles = files.filter((f) =>
      /^image\/(jpeg|jpg|png|webp|gif)$/i.test(f.type)
    );
    if (!imageFiles.length) return 0;

    const currentImages = blocksRef.current.filter((b) => b.type === 'image').length;
    const room = Math.max(0, 15 - currentImages);
    if (room === 0) {
      onNotify('info', 'Mỗi bài viết chèn tối đa 15 ảnh trong nội dung.');
      return 0;
    }

    const toProcess = imageFiles.slice(0, room);
    setProcessing(true);
    try {
      const added: RichPostBlock[] = [];
      for (const file of toProcess) {
        if (file.size > 10 * 1024 * 1024) {
          onNotify('error', `Ảnh "${file.name}" vượt quá 10 MB.`);
          continue;
        }
        const raw = await readFileAsDataURL(file);
        const compressed = await compressImageDataUrl(raw, 1050, 240000);
        added.push({
          type: 'image',
          src: compressed,
          alt: '',
        });
      }
      if (added.length) {
        insertBlocksAtCursor(targetId, added, {
          useCaretSplit,
          focusNewImageCaption: true,
        });
        onNotify(
          'success',
          added.length === 1
            ? 'Đã dán ảnh vào bài! Em có thể gõ chú thích ngay bên dưới ảnh.'
            : `Đã chèn ${added.length} ảnh vào bài! Nhấp ngay dưới mỗi ảnh để thêm chú thích.`
        );
      }
      return added.length;
    } catch {
      onNotify('error', 'Không đọc được ảnh. Vui lòng thử ảnh khác.');
      return 0;
    } finally {
      setProcessing(false);
    }
  };

  const replaceImageWithFile = async (imageId: number, file: File) => {
    if (!/^image\/(jpeg|jpg|png|webp|gif)$/i.test(file.type)) {
      onNotify('error', 'Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onNotify('error', 'Ảnh vượt quá 10 MB.');
      return;
    }
    setProcessing(true);
    try {
      const raw = await readFileAsDataURL(file);
      const compressed = await compressImageDataUrl(raw, 1050, 240000);
      const idx = idsRef.current.indexOf(imageId);
      if (idx === -1) return;
      const prev = blocksRef.current[idx];
      if (!prev || prev.type !== 'image') return;
      const nextBlocks = [...blocksRef.current];
      nextBlocks[idx] = { ...prev, src: compressed };
      commitDoc(nextBlocks, [...idsRef.current], [], {
        kind: 'caption',
        id: imageId,
      });
      onNotify('success', 'Đã thay ảnh mới, chú thích bên dưới vẫn được giữ nguyên.');
    } catch {
      onNotify('error', 'Không thay được ảnh. Vui lòng thử ảnh khác.');
    } finally {
      setProcessing(false);
      setReplacingImageId(null);
    }
  };

  const handlePaste = async (
    targetId: number | null,
    e: React.ClipboardEvent<HTMLElement>,
    options?: { allowPlainTextDefault?: boolean; isCaptionField?: boolean }
  ) => {
    const clipboard = e.clipboardData;
    if (!clipboard) return;

    const html = clipboard.getData('text/html') || '';
    const plain = clipboard.getData('text/plain') || '';
    const fileItems: File[] = [];
    if (clipboard.items) {
      for (let i = 0; i < clipboard.items.length; i++) {
        const item = clipboard.items[i];
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) fileItems.push(f);
        }
      }
    }

    // If pasting directly inside a caption input: allow text paste, intercept pasted images cleanly
    if (options?.isCaptionField) {
      if (fileItems.length > 0) {
        e.preventDefault();
        await ingestImageFiles(fileItems, targetId, false);
      }
      return;
    }

    // Case 1: Rich HTML from Word / Google Docs / Web containing tags or images
    const looksRich =
      html.trim().length > 0 &&
      /(<img|<b\b|<strong\b|<i\b|<em\b|<u\b|<h[1-6]\b|<li\b|<p\b|font-weight\s*:|font-style\s*:)/i.test(
        html
      );

    if (looksRich) {
      e.preventDefault();
      setProcessing(true);
      try {
        const parsed = parsePastedHtmlToBlocks(html);
        const imgBlocksInHtml = parsed.blocks.filter((b) => b.type === 'image').length;

        if (parsed.blocks.length > 0) {
          const extraImageBlocks: RichPostBlock[] = [];
          if (imgBlocksInHtml === 0 && fileItems.length > 0) {
            for (const f of fileItems.slice(0, 5)) {
              const raw = await readFileAsDataURL(f);
              const compressed = await compressImageDataUrl(raw, 1050, 240000);
              extraImageBlocks.push({ type: 'image', src: compressed, alt: '' });
            }
          }
          const combined = [...parsed.blocks, ...extraImageBlocks];
          const finalCount = combined.filter((b) => b.type === 'image').length;
          insertBlocksAtCursor(targetId, combined, {
            useCaretSplit: true,
            localSkipped:
              imgBlocksInHtml > 0 || extraImageBlocks.length > 0
                ? 0
                : parsed.skippedLocalImages,
            focusNewImageCaption: combined.length === 1 && combined[0].type === 'image',
          });

          if (parsed.skippedLocalImages > 0 && extraImageBlocks.length === 0) {
            onNotify(
              'info',
              `Đã dán văn bản từ Word! Có ${parsed.skippedLocalImages} ảnh nội bộ chưa đọc trực tiếp được — xem hướng dẫn bên dưới để dán ảnh nhanh.`
            );
          } else {
            onNotify(
              'success',
              finalCount > 0
                ? `Đã dán bài viết kèm ${finalCount} ảnh và định dạng thành công!`
                : 'Đã dán bài viết và giữ nguyên định dạng!'
            );
          }
          return;
        }
      } finally {
        setProcessing(false);
      }
    }

    // Case 2: Raw image(s) pasted (Ctrl+C image in Word / Zalo / Screenshot Win+Shift+S / Browser)
    if (fileItems.length > 0) {
      e.preventDefault();
      if (plain.trim()) {
        insertBlocksAtCursor(targetId, parsePlainTextToBlocks(plain), {
          useCaretSplit: true,
        });
      }
      await ingestImageFiles(fileItems, targetId, true);
      return;
    }

    // Case 3: Multi-line plain text
    if (plain.includes('\n')) {
      e.preventDefault();
      const parsedPlain = parsePlainTextToBlocks(plain);
      if (parsedPlain.length) {
        insertBlocksAtCursor(targetId, parsedPlain, { useCaretSplit: true });
      }
      return;
    }

    // Case 4: Single-line plain text -> let browser insert right at cursor natively
    if (!options?.allowPlainTextDefault && plain.trim()) {
      e.preventDefault();
      insertBlocksAtCursor(targetId, parsePlainTextToBlocks(plain), {
        useCaretSplit: false,
      });
    }
  };

  const handleClipboardButton = async () => {
    try {
      if (navigator.clipboard?.read) {
        setProcessing(true);
        const items = await navigator.clipboard.read();
        let addedAny = false;
        let localSkipped = 0;

        for (const item of items) {
          if (item.types.includes('text/html')) {
            const blob = await item.getType('text/html');
            const html = await blob.text();
            const parsed = parsePastedHtmlToBlocks(html);
            if (parsed.blocks.length > 0) {
              insertBlocksAtCursor(activeId, parsed.blocks, {
                useCaretSplit: true,
                localSkipped: parsed.skippedLocalImages,
                focusNewImageCaption:
                  parsed.blocks.length === 1 && parsed.blocks[0].type === 'image',
              });
              addedAny = true;
              localSkipped += parsed.skippedLocalImages;
              continue;
            }
          }
          const imgType = item.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await item.getType(imgType);
            const file = new File([blob], 'pasted-image.png', { type: imgType });
            const count = await ingestImageFiles([file], activeId, true);
            if (count > 0) addedAny = true;
            continue;
          }
          if (item.types.includes('text/plain') && !addedAny) {
            const blob = await item.getType('text/plain');
            const text = await blob.text();
            if (text.trim()) {
              insertBlocksAtCursor(activeId, parsePlainTextToBlocks(text), {
                useCaretSplit: true,
              });
              addedAny = true;
            }
          }
        }

        if (addedAny) {
          if (localSkipped > 0) {
            onNotify(
              'info',
              `Đã dán nội dung! Có ${localSkipped} ảnh từ Word trên máy tính cần copy riêng ảnh rồi Ctrl+V hoặc bấm "📷 Chèn ảnh".`
            );
          } else {
            onNotify('success', 'Đã dán nội dung từ bộ nhớ tạm thành công!');
          }
          return;
        }
      }
    } catch {
      // Browser denied rich clipboard read permission — focus active line for manual Ctrl+V
    } finally {
      setProcessing(false);
    }

    const fallbackId = activeId ?? idsRef.current[0];
    if (fallbackId !== undefined) {
      lineRefs.current[fallbackId]?.focus();
    }
    onNotify(
      'info',
      'Nhấn Ctrl+V (máy tính) hoặc nhấn giữ → Dán (điện thoại) ngay trong trang giấy trắng để dán văn bản và ảnh.'
    );
  };

  const handleToggleBlockType = (nextType: 'paragraph' | 'heading' | 'list-item') => {
    const id = activeId;
    if (id === null) return;
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const blk = blocksRef.current[idx];
    if (!blk || blk.type === 'image') return;
    const el = lineRefs.current[id];
    const freshRuns = el ? readDomToRuns(el) : blk.runs;
    const { start, end } = el ? getSelectionOffsets(el) : { start: 0, end: 0 };
    const nextBlocks = [...blocksRef.current];
    nextBlocks[idx] = {
      type: nextType,
      runs: freshRuns,
    };
    commitDoc(nextBlocks, [...idsRef.current], [id], {
      kind: 'text',
      id,
      start,
      end,
    });
    setToolbarState((prev) => ({ ...prev, type: nextType }));
  };

  const handleToggleInlineStyle = (prop: 'bold' | 'italic' | 'underline') => {
    const id = activeId;
    if (id === null) return;
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const blk = blocksRef.current[idx];
    if (!blk || blk.type === 'image') return;

    const el = lineRefs.current[id];
    if (!el) return;
    const freshRuns = readDomToRuns(el);
    const { start, end } = getSelectionOffsets(el);
    if (!runsPlainText(freshRuns).length) {
      onNotify('info', 'Hãy gõ chữ hoặc bôi đen đoạn chữ muốn định dạng trước nhé.');
      return;
    }

    const updatedRuns = toggleStyleOnRuns(freshRuns, start, end, prop);
    const nextBlocks = [...blocksRef.current];
    nextBlocks[idx] = { ...blk, runs: updatedRuns };
    commitDoc(nextBlocks, [...idsRef.current], [id], {
      kind: 'text',
      id,
      start,
      end,
    });
    setToolbarState((prev) => ({
      ...prev,
      bold: isRangeFullyStyled(updatedRuns, start, end, 'bold'),
      italic: isRangeFullyStyled(updatedRuns, start, end, 'italic'),
      underline: isRangeFullyStyled(updatedRuns, start, end, 'underline'),
    }));
  };

  const handleRunsChange = (id: number, runs: RichTextRun[]) => {
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const blk = blocksRef.current[idx];
    if (!blk || blk.type === 'image') return;
    const nextBlocks = [...blocksRef.current];
    nextBlocks[idx] = { ...blk, runs };
    blocksRef.current = nextBlocks;
    setDocBlocks(nextBlocks);
    emitBlocks(nextBlocks);
  };

  const handleEnter = (id: number, start: number, end: number) => {
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const blk = blocksRef.current[idx];
    if (!blk || blk.type === 'image') return;

    const el = lineRefs.current[id];
    const freshRuns = el ? readDomToRuns(el) : blk.runs;
    const plain = runsPlainText(freshRuns);

    // Pressing Enter on an empty bullet exits the list just like Word
    if (blk.type === 'list-item' && !plain.trim()) {
      const nextBlocks = [...blocksRef.current];
      nextBlocks[idx] = emptyParagraph();
      commitDoc(nextBlocks, [...idsRef.current], [id], {
        kind: 'text',
        id,
        start: 0,
        end: 0,
      });
      return;
    }

    const beforeRuns = sliceRuns(freshRuns, 0, start);
    const afterRuns = sliceRuns(freshRuns, end);
    const nextLineType = blk.type === 'list-item' ? 'list-item' : 'paragraph';
    const newId = makeId();

    const nextBlocks = [...blocksRef.current];
    const nextIds = [...idsRef.current];
    nextBlocks[idx] = { ...blk, runs: beforeRuns };
    nextBlocks.splice(idx + 1, 0, { type: nextLineType, runs: afterRuns });
    nextIds.splice(idx + 1, 0, newId);

    commitDoc(nextBlocks, nextIds, [id, newId], {
      kind: 'text',
      id: newId,
      start: 0,
      end: 0,
    });
  };

  const handleBackspaceAtStart = (id: number) => {
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const blk = blocksRef.current[idx];
    if (!blk || blk.type === 'image') return;

    // First Backspace on heading or list-item converts it back to paragraph like Word
    if (blk.type === 'list-item' || blk.type === 'heading') {
      const nextBlocks = [...blocksRef.current];
      nextBlocks[idx] = { type: 'paragraph', runs: blk.runs };
      commitDoc(nextBlocks, [...idsRef.current], [id], {
        kind: 'text',
        id,
        start: 0,
        end: 0,
      });
      return;
    }

    if (idx === 0) return;

    const prevBlk = blocksRef.current[idx - 1];
    const prevId = idsRef.current[idx - 1];

    if (prevBlk.type === 'image') {
      // Select the image right above (just like Word)
      setSelectedImageId(prevId);
      setActiveId(prevId);
      figureRefs.current[prevId]?.focus();
      refreshToolbarForId(prevId);
      return;
    }

    const prevEl = lineRefs.current[prevId];
    const curEl = lineRefs.current[id];
    const prevRuns = prevEl ? readDomToRuns(prevEl) : prevBlk.runs;
    const curRuns = curEl ? readDomToRuns(curEl) : blk.runs;
    const joinOffset = runsPlainText(prevRuns).length;

    const nextBlocks = [...blocksRef.current];
    const nextIds = [...idsRef.current];
    nextBlocks[idx - 1] = {
      ...prevBlk,
      runs: normalizeRuns([...prevRuns, ...curRuns]),
    };
    nextBlocks.splice(idx, 1);
    nextIds.splice(idx, 1);

    commitDoc(nextBlocks, nextIds, [prevId], {
      kind: 'text',
      id: prevId,
      start: joinOffset,
      end: joinOffset,
    });
  };

  const handleArrowVertical = (id: number, dir: -1 | 1) => {
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= blocksRef.current.length) return;
    const targetBlk = blocksRef.current[targetIdx];
    const targetId = idsRef.current[targetIdx];
    if (targetBlk.type === 'image') {
      setSelectedImageId(targetId);
      setActiveId(targetId);
      figureRefs.current[targetId]?.focus();
      refreshToolbarForId(targetId);
    } else {
      const el = lineRefs.current[targetId];
      if (el) {
        const len = dir === -1 ? (el.textContent || '').length : 0;
        el.focus();
        setSelectionOffsets(el, len, len);
        setActiveId(targetId);
        setSelectedImageId(null);
      }
    }
  };

  const updateImageCaption = (imageId: number, alt: string) => {
    const idx = idsRef.current.indexOf(imageId);
    if (idx === -1) return;
    const blk = blocksRef.current[idx];
    if (!blk || blk.type !== 'image') return;
    const nextBlocks = [...blocksRef.current];
    nextBlocks[idx] = { ...blk, alt: alt.slice(0, MAX_ALT_CHARS) };
    blocksRef.current = nextBlocks;
    setDocBlocks(nextBlocks);
    emitBlocks(nextBlocks);
  };

  const moveBlockById = (id: number, delta: -1 | 1) => {
    const idx = idsRef.current.indexOf(id);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= blocksRef.current.length) return;
    const nextBlocks = [...blocksRef.current];
    const nextIds = [...idsRef.current];
    const [movedBlk] = nextBlocks.splice(idx, 1);
    const [movedId] = nextIds.splice(idx, 1);
    nextBlocks.splice(target, 0, movedBlk);
    nextIds.splice(target, 0, movedId);
    commitDoc(nextBlocks, nextIds, [], { kind: 'image', id: movedId });
  };

  const removeBlockById = (id: number) => {
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const nextBlocks = blocksRef.current.filter((_, i) => i !== idx);
    const nextIds = idsRef.current.filter((_, i) => i !== idx);
    let focus: PendingFocus | undefined;
    if (nextBlocks.length > 0) {
      const targetIdx = Math.min(idx, nextBlocks.length - 1);
      const tBlk = nextBlocks[targetIdx];
      const tId = nextIds[targetIdx];
      focus =
        tBlk.type === 'image'
          ? { kind: 'image', id: tId }
          : { kind: 'text', id: tId, start: 0, end: 0 };
    }
    setSelectedImageId(null);
    commitDoc(nextBlocks, nextIds, [], focus);
  };

  const focusOrCreateLineBelow = (id: number) => {
    const idx = idsRef.current.indexOf(id);
    if (idx === -1) return;
    const nextBlk = blocksRef.current[idx + 1];
    const nextId = idsRef.current[idx + 1];
    if (nextBlk && nextBlk.type !== 'image') {
      lineRefs.current[nextId]?.focus();
      const el = lineRefs.current[nextId];
      if (el) setSelectionOffsets(el, 0, 0);
      setActiveId(nextId);
      setSelectedImageId(null);
      return;
    }
    const createdId = makeId();
    const nextBlocks = [...blocksRef.current];
    const nextIds = [...idsRef.current];
    nextBlocks.splice(idx + 1, 0, emptyParagraph());
    nextIds.splice(idx + 1, 0, createdId);
    commitDoc(nextBlocks, nextIds, [createdId], {
      kind: 'text',
      id: createdId,
      start: 0,
      end: 0,
    });
  };

  const handlePaperBlankClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const lastIdx = blocksRef.current.length - 1;
    if (lastIdx < 0) return;
    const lastBlk = blocksRef.current[lastIdx];
    const lastId = idsRef.current[lastIdx];
    if (lastBlk.type === 'image') {
      focusOrCreateLineBelow(lastId);
      return;
    }
    const el = lineRefs.current[lastId];
    if (el) {
      el.focus();
      const len = (el.textContent || '').length;
      setSelectionOffsets(el, len, len);
      setActiveId(lastId);
      setSelectedImageId(null);
    }
  };

  const handleClearAll = () => {
    const freshId = makeId();
    commitDoc([emptyParagraph()], [freshId], [freshId], {
      kind: 'text',
      id: freshId,
      start: 0,
      end: 0,
    });
    setSelectedImageId(null);
    setSkippedLocalWarning(0);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) {
      await ingestImageFiles(files, activeId, true);
    }
  };

  const { textCount, imageCount } = countBlocksSummary(docBlocks);
  const hasAnyContent = textCount > 0 || imageCount > 0;
  const firstTextLineOnlyEmpty =
    docBlocks.length === 1 &&
    docBlocks[0].type !== 'image' &&
    runsPlainText(docBlocks[0].runs).length === 0;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[16px] font-semibold text-[#17324d]">
          Nội dung bài đăng (soạn thảo như Word – copy &amp; dán ảnh trực tiếp, chú thích ngay dưới ảnh)
        </span>
        {hasAnyContent && (
          <span className="text-[13px] font-semibold text-[#075da8] tabular-nums">
            {textCount} đoạn · {imageCount} ảnh
          </span>
        )}
      </div>

      {/* Warning if desktop Word referenced blocked local file:// images */}
      {skippedLocalWarning > 0 && (
        <div className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-[#f4dfad] bg-[#fff8e8] p-3.5 text-[14px] leading-relaxed text-[#17324d]">
          <span>
            <b>💡 Mẹo với ảnh từ Word trên máy tính:</b> Trình duyệt chặn đọc đường
            dẫn ảnh nội bộ của Word ({skippedLocalWarning} ảnh chưa kèm theo). Bạn
            chỉ cần <b>nhấp chuột phải vào ảnh trong Word → Sao chép → dán (Ctrl+V)</b>{' '}
            ngay vào vị trí mong muốn trong trang giấy, hoặc bấm <b>&ldquo;📷 Chèn ảnh&rdquo;</b>.
          </span>
          <button
            type="button"
            onClick={() => setSkippedLocalWarning(0)}
            className="cursor-pointer bg-transparent p-0 text-[18px] font-bold text-[#8a5700]"
            aria-label="Đóng lưu ý"
          >
            ×
          </button>
        </div>
      )}

      {/* Unified Word-style Document Frame */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`overflow-hidden rounded-2xl border-2 transition ${
          isDragging
            ? 'border-[#0877d9] bg-[#eef7ff] shadow-md'
            : 'border-[#c9d9e7] bg-white shadow-sm'
        }`}
      >
        {/* Word-style Top Ribbon Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#d7e7f5] bg-[#f4faff] px-3 py-2">
          {/* Block type group */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={toolbarState.isImage}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleToggleBlockType('paragraph')}
              className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 py-1 text-[13px] font-semibold transition disabled:opacity-40 ${
                !toolbarState.isImage && toolbarState.type === 'paragraph'
                  ? 'border-[#0877d9] bg-[#e2f1fd] text-[#073b78]'
                  : 'border-[#d7e7f5] bg-white text-[#4f657a] hover:bg-[#edf6fd]'
              }`}
              title="Đoạn văn thường"
            >
              ¶ Đoạn
            </button>
            <button
              type="button"
              disabled={toolbarState.isImage}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleToggleBlockType('heading')}
              className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 py-1 text-[13px] font-semibold transition disabled:opacity-40 ${
                !toolbarState.isImage && toolbarState.type === 'heading'
                  ? 'border-[#0877d9] bg-[#e2f1fd] text-[#073b78]'
                  : 'border-[#d7e7f5] bg-white text-[#4f657a] hover:bg-[#edf6fd]'
              }`}
              title="Tiêu đề mục"
            >
              H Tiêu đề
            </button>
            <button
              type="button"
              disabled={toolbarState.isImage}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleToggleBlockType('list-item')}
              className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 py-1 text-[13px] font-semibold transition disabled:opacity-40 ${
                !toolbarState.isImage && toolbarState.type === 'list-item'
                  ? 'border-[#0877d9] bg-[#e2f1fd] text-[#073b78]'
                  : 'border-[#d7e7f5] bg-white text-[#4f657a] hover:bg-[#edf6fd]'
              }`}
              title="Danh sách gạch đầu dòng"
            >
              • Danh sách
            </button>
          </div>

          <span className="mx-0.5 hidden h-5 w-px bg-[#c9d9e7] sm:inline-block" />

          {/* Inline B/I/U group */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={toolbarState.isImage}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleToggleInlineStyle('bold')}
              className={`min-h-[36px] min-w-[36px] cursor-pointer rounded-lg border px-2.5 py-1 text-[14px] font-bold transition disabled:opacity-40 ${
                !toolbarState.isImage && toolbarState.bold
                  ? 'border-[#0877d9] bg-[#e2f1fd] text-[#073b78]'
                  : 'border-[#d7e7f5] bg-white text-[#17324d] hover:bg-[#edf6fd]'
              }`}
              title="In đậm (bôi đen chữ rồi bấm)"
            >
              B
            </button>
            <button
              type="button"
              disabled={toolbarState.isImage}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleToggleInlineStyle('italic')}
              className={`min-h-[36px] min-w-[36px] cursor-pointer rounded-lg border px-2.5 py-1 text-[14px] italic transition disabled:opacity-40 ${
                !toolbarState.isImage && toolbarState.italic
                  ? 'border-[#0877d9] bg-[#e2f1fd] text-[#073b78]'
                  : 'border-[#d7e7f5] bg-white text-[#17324d] hover:bg-[#edf6fd]'
              }`}
              title="In nghiêng (bôi đen chữ rồi bấm)"
            >
              I
            </button>
            <button
              type="button"
              disabled={toolbarState.isImage}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleToggleInlineStyle('underline')}
              className={`min-h-[36px] min-w-[36px] cursor-pointer rounded-lg border px-2.5 py-1 text-[14px] underline transition disabled:opacity-40 ${
                !toolbarState.isImage && toolbarState.underline
                  ? 'border-[#0877d9] bg-[#e2f1fd] text-[#073b78]'
                  : 'border-[#d7e7f5] bg-white text-[#17324d] hover:bg-[#edf6fd]'
              }`}
              title="Gạch chân (bôi đen chữ rồi bấm)"
            >
              U
            </button>
          </div>

          <span className="mx-0.5 hidden h-5 w-px bg-[#c9d9e7] sm:inline-block" />

          {/* Paste & Insert Image */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={processing}
              onClick={handleClipboardButton}
              className="min-h-[36px] cursor-pointer rounded-lg bg-[#0877d9] px-3 py-1.5 text-[13px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
            >
              {processing ? 'Đang xử lý...' : '📋 Dán từ Word / Web'}
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => inlineFileRef.current?.click()}
              className="min-h-[36px] cursor-pointer rounded-lg border border-[#b9d9f3] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#073b78] transition hover:bg-[#e8f3fc] disabled:opacity-60"
            >
              📷 Chèn ảnh
            </button>
          </div>

          <input
            key={imageInputKey}
            ref={inlineFileRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={async (e) => {
              const files = Array.from(e.target.files || []);
              setImageInputKey((k) => k + 1);
              if (files.length) await ingestImageFiles(files, activeId, true);
            }}
          />
          <input
            ref={replaceFileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file && replacingImageId !== null) {
                await replaceImageWithFile(replacingImageId, file);
              }
            }}
          />

          {hasAnyContent && (
            <button
              type="button"
              onClick={handleClearAll}
              className="ml-auto min-h-[36px] cursor-pointer rounded-lg border border-[#f1c0c0] bg-[#fdeaea] px-2.5 py-1 text-[12px] font-semibold text-[#8a1f1f] hover:bg-[#fad8d8]"
            >
              Xóa hết
            </button>
          )}
        </div>

        {/* White Word Paper Canvas */}
        <div
          onClick={handlePaperBlankClick}
          className="min-h-[280px] cursor-text space-y-2.5 bg-white px-5 py-5 sm:px-8 sm:py-7"
        >
          {docBlocks.map((block, idx) => {
            const id = blockIds[idx];
            if (block.type === 'image') {
              const isSelected = selectedImageId === id;
              return (
                <figure
                  key={id}
                  ref={(el) => {
                    figureRefs.current[id] = el;
                  }}
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImageId(id);
                    setActiveId(id);
                    refreshToolbarForId(id);
                  }}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === 'Backspace' || e.key === 'Delete') {
                      e.preventDefault();
                      removeBlockById(id);
                    } else if (e.key === 'Enter') {
                      e.preventDefault();
                      focusOrCreateLineBelow(id);
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      handleArrowVertical(id, -1);
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      handleArrowVertical(id, 1);
                    }
                  }}
                  onPaste={(e) => {
                    if (e.target instanceof HTMLInputElement) return;
                    handlePaste(id, e, { allowPlainTextDefault: false });
                  }}
                  className={`group relative mx-auto my-4 cursor-default rounded-xl p-2 text-center transition outline-none ${
                    isSelected
                      ? 'bg-[#f4f9ff] ring-2 ring-[#0877d9] ring-offset-2'
                      : 'hover:bg-[#f8fbff] hover:ring-1 hover:ring-[#b9d9f3]'
                  }`}
                >
                  {/* Floating image action bar */}
                  <div
                    className={`mb-2 flex flex-wrap items-center justify-center gap-1.5 text-[12px] font-semibold transition sm:justify-end ${
                      isSelected
                        ? 'opacity-100'
                        : 'opacity-80 sm:opacity-0 sm:group-hover:opacity-100'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveBlockById(id, -1);
                      }}
                      className="cursor-pointer rounded-md border border-[#d7e7f5] bg-white px-2 py-1 text-[#073b78] shadow-xs disabled:opacity-40"
                      title="Đưa ảnh lên trên"
                    >
                      ↑ Lên
                    </button>
                    <button
                      type="button"
                      disabled={idx === docBlocks.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveBlockById(id, 1);
                      }}
                      className="cursor-pointer rounded-md border border-[#d7e7f5] bg-white px-2 py-1 text-[#073b78] shadow-xs disabled:opacity-40"
                      title="Đưa ảnh xuống dưới"
                    >
                      ↓ Xuống
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setReplacingImageId(id);
                        replaceFileRef.current?.click();
                      }}
                      className="cursor-pointer rounded-md border border-[#d7e7f5] bg-white px-2 py-1 text-[#073b78] shadow-xs"
                      title="Đổi sang ảnh khác"
                    >
                      🔄 Thay ảnh
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        focusOrCreateLineBelow(id);
                      }}
                      className="cursor-pointer rounded-md border border-[#b9d9f3] bg-[#e8f3fc] px-2 py-1 text-[#073b78] shadow-xs"
                      title="Viết đoạn mới ngay dưới ảnh"
                    >
                      ↵ Viết tiếp
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeBlockById(id);
                      }}
                      className="cursor-pointer rounded-md border border-[#f1c0c0] bg-[#fdeaea] px-2 py-1 text-[#8a1f1f] shadow-xs"
                      title="Xóa ảnh"
                    >
                      × Xóa
                    </button>
                  </div>

                  <img
                    src={block.src}
                    alt={block.alt || 'Hình ảnh trong bài viết'}
                    referrerPolicy="no-referrer"
                    className="mx-auto block max-h-[420px] max-w-full rounded-lg bg-[#eef4f8] object-contain"
                  />

                  {/* Word-style inline figure caption right beneath the photo */}
                  <figcaption className="mt-2.5 px-2">
                    <input
                      ref={(el) => {
                        captionRefs.current[id] = el;
                      }}
                      value={block.alt || ''}
                      maxLength={MAX_ALT_CHARS}
                      onFocus={() => {
                        setSelectedImageId(id);
                        setActiveId(id);
                        refreshToolbarForId(id);
                      }}
                      onChange={(e) => updateImageCaption(id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          focusOrCreateLineBelow(id);
                        }
                      }}
                      onPaste={(e) =>
                        handlePaste(id, e, { isCaptionField: true })
                      }
                      onClick={(e) => e.stopPropagation()}
                      placeholder="Nhấp vào đây để viết chú thích bên dưới ảnh (ví dụ: Hình 1. Tập thể lớp 6A4 tham gia hoạt động)..."
                      className={`mx-auto block w-full max-w-[95%] rounded-md border-0 border-b px-2 py-1 text-center text-[15px] italic leading-snug text-[#4f657a] transition placeholder:text-[#8aa0b5] focus:outline-none ${
                        isSelected
                          ? 'border-[#0877d9] bg-white'
                          : block.alt
                          ? 'border-transparent bg-transparent hover:border-[#c9d9e7] hover:bg-white'
                          : 'border-dashed border-[#c9d9e7] bg-[#f8fbff] hover:border-[#0877d9]'
                      }`}
                    />
                  </figcaption>
                </figure>
              );
            }

            const isEmpty = runsPlainText(block.runs).length === 0;
            const showPlaceholder =
              isEmpty &&
              (firstTextLineOnlyEmpty ||
                (activeId === id && docBlocks[idx - 1]?.type === 'image'));
            const placeholderText = firstTextLineOnlyEmpty
              ? 'Bắt đầu gõ bài viết như trong Word, hoặc dán (Ctrl+V) văn bản và hình ảnh trực tiếp vào đây...'
              : 'Gõ tiếp nội dung hoặc dán (Ctrl+V) thêm ảnh...';

            return (
              <RichTextLine
                key={id}
                id={id}
                block={block}
                syncToken={syncTokens[id] || 0}
                placeholder={placeholderText}
                showPlaceholder={showPlaceholder}
                isActive={activeId === id}
                registerRef={(lineId, el) => {
                  lineRefs.current[lineId] = el;
                }}
                onFocusBlock={(focusedId) => {
                  setActiveId(focusedId);
                  setSelectedImageId(null);
                }}
                onRunsChange={handleRunsChange}
                onSelectionCheck={refreshToolbarForId}
                onEnter={handleEnter}
                onBackspaceAtStart={handleBackspaceAtStart}
                onArrowVertical={handleArrowVertical}
                onPaste={(lineId, e) =>
                  handlePaste(lineId, e, { allowPlainTextDefault: true })
                }
              />
            );
          })}
        </div>

        {/* Quiet bottom helper bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e6f0f8] bg-[#fafdff] px-4 py-2 text-[12.5px] text-[#556b82]">
          <span>
            💡 <b>Ctrl+V</b> (hoặc nhấn giữ → Dán) trực tiếp ảnh vào giữa bài · Nhấp dưới ảnh để ghi chú thích · <b>Enter</b> để xuống dòng
          </span>
          {isDragging && (
            <span className="font-semibold text-[#075da8]">
              Thả ảnh vào đây để chèn ngay!
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
