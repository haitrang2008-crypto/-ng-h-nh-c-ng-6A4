import React from 'react';
import { RichTextRun } from '../types';
import { parseRichPostPayload } from '../utils/richPost';
import { MediaVideo } from './MediaVideo';

interface RichPostContentProps {
  data: string;
  fallbackBody?: string;
  maxImageHeightClass?: string;
}

function renderRuns(runs: RichTextRun[], blockKey: string) {
  return runs.map((run, idx) => {
    let content: React.ReactNode = run.text;
    if (run.bold) {
      content = <strong>{content}</strong>;
    }
    if (run.italic) {
      content = <em>{content}</em>;
    }
    if (run.underline) {
      content = <u>{content}</u>;
    }
    return <React.Fragment key={`${blockKey}-r-${idx}`}>{content}</React.Fragment>;
  });
}

export const RichPostContent: React.FC<RichPostContentProps> = ({
  data,
  fallbackBody = '',
  maxImageHeightClass = 'max-h-[460px]',
}) => {
  const payload = parseRichPostPayload(data);

  if (!payload || payload.blocks.length === 0) {
    return (
      <p className="m-0 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
        {fallbackBody}
      </p>
    );
  }

  // Group consecutive list items into clean <ul> lists
  const rendered: React.ReactNode[] = [];
  let listBuffer: Array<{ runs: RichTextRun[]; idx: number }> = [];

  const flushList = (keySuffix: string) => {
    if (!listBuffer.length) return;
    rendered.push(
      <ul
        key={`list-${keySuffix}`}
        className="my-2 list-disc space-y-1.5 pl-6 text-[17px] leading-relaxed text-[#17324d]"
      >
        {listBuffer.map(({ runs, idx }) => (
          <li key={`li-${idx}`}>{renderRuns(runs, `li-${idx}`)}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  payload.blocks.forEach((block, idx) => {
    if (block.type === 'list-item') {
      listBuffer.push({ runs: block.runs, idx });
      return;
    }
    flushList(String(idx));

    if (block.type === 'heading') {
      rendered.push(
        <h5
          key={`h-${idx}`}
          className="mt-3 mb-1.5 text-[19px] font-bold leading-snug text-[#073b78]"
        >
          {renderRuns(block.runs, `h-${idx}`)}
        </h5>
      );
      return;
    }

    if (block.type === 'image') {
      rendered.push(
        <figure key={`img-${idx}`} className="my-4 text-center">
          <img
            src={block.src}
            alt={block.alt || 'Hình ảnh trong bài viết'}
            referrerPolicy="no-referrer"
            className={`mx-auto block ${maxImageHeightClass} max-w-full rounded-xl bg-[#eef4f8] object-contain`}
          />
          {block.alt && (
            <figcaption className="mx-auto mt-2 max-w-[92%] text-center text-[15px] italic leading-snug text-[#4f657a]">
              {block.alt}
            </figcaption>
          )}
        </figure>
      );
      return;
    }

    rendered.push(
      <p
        key={`p-${idx}`}
        className="my-2 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]"
      >
        {renderRuns(block.runs, `p-${idx}`)}
      </p>
    );
  });

  flushList('end');

  return (
    <div className="space-y-1">
      {rendered}
      {payload.videoUrl && (
        <MediaVideo
          src={payload.videoUrl}
          className={`mx-auto mt-4 block ${maxImageHeightClass} max-w-full rounded-xl bg-[#eef4f8]`}
        />
      )}
    </div>
  );
};
