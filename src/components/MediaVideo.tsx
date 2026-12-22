import React, { useEffect, useMemo, useState } from 'react';
import { parseVideoSource } from '../utils/videoLink';

interface MediaVideoProps {
  src: string;
  className?: string;
}

export const MediaVideo: React.FC<MediaVideoProps> = ({ src, className }) => {
  const parsed = useMemo(() => parseVideoSource(src), [src]);
  const [blobUrl, setBlobUrl] = useState<string>('');

  useEffect(() => {
    if (parsed.type !== 'media' || !parsed.src) {
      setBlobUrl('');
      return;
    }
    if (!parsed.src.startsWith('data:')) {
      setBlobUrl(parsed.src);
      return;
    }

    let objectUrl = '';
    try {
      const commaIdx = parsed.src.indexOf(',');
      if (commaIdx === -1) {
        setBlobUrl(parsed.src);
        return;
      }
      const header = parsed.src.slice(0, commaIdx);
      const base64 = parsed.src.slice(commaIdx + 1);
      const mimeMatch = header.match(/data:([^;]+);base64/i);
      const mimeType = mimeMatch ? mimeMatch[1] : 'video/mp4';
      const binaryStr = atob(base64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mimeType });
      objectUrl = URL.createObjectURL(blob);
      setBlobUrl(objectUrl);
    } catch {
      setBlobUrl(parsed.src);
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [parsed]);

  if (!src) return null;

  if (
    parsed.type === 'drive' ||
    parsed.type === 'youtube' ||
    parsed.type === 'facebook'
  ) {
    const isDrive = parsed.type === 'drive';
    const isFacebook = parsed.type === 'facebook';
    const title = isDrive
      ? 'Video Google Drive'
      : isFacebook
      ? 'Video Facebook'
      : 'Video YouTube';
    const helperText = isDrive
      ? 'Nếu không phát được trong khung, đảm bảo file Drive đã bật "Bất kỳ ai có đường liên kết đều xem được".'
      : isFacebook
      ? 'Nếu video Facebook chưa phát trong khung (do link rút gọn hoặc đặt riêng tư), hãy bấm "Mở trên Facebook" để xem.'
      : 'Video phát trực tiếp từ YouTube.';
    const linkLabel = isDrive
      ? 'Mở trên Google Drive ↗'
      : isFacebook
      ? 'Mở trên Facebook ↗'
      : 'Mở trên YouTube ↗';

    return (
      <div className="mt-4 space-y-2">
        <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#d7e7f5] bg-[#0c1d2e]">
          <iframe
            src={parsed.embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share"
            allowFullScreen
            referrerPolicy="no-referrer"
            className="h-full w-full border-0"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[14px] text-[#4f657a]">
          <span>{helperText}</span>
          <a
            href={parsed.viewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0877d9] underline"
          >
            {linkLabel}
          </a>
        </div>
      </div>
    );
  }

  if (!blobUrl) return null;

  return (
    <video
      controls
      playsInline
      preload="metadata"
      src={blobUrl}
      className={className}
    />
  );
};
