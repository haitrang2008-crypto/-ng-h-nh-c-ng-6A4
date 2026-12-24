import { Camera, RotateCcw } from 'lucide-react';
import React, { useRef, useState } from 'react';

interface PostImageReplaceControlsProps {
  postKey: string;
  hasCustomImage: boolean;
  onReplaceImage: (postKey: string, dataUrl: string) => Promise<void>;
  onResetImage: (postKey: string) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
  /** Positioning mode for card overlays vs modal headers */
  variant?: 'overlay-top-right' | 'overlay-top-left' | 'inline';
}

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const PostImageReplaceControls: React.FC<
  PostImageReplaceControlsProps
> = ({
  postKey,
  hasCustomImage,
  onReplaceImage,
  onResetImage,
  onNotify,
  variant = 'overlay-top-right',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      onNotify('error', 'Vui lòng chọn ảnh định dạng PNG, JPG hoặc WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify('error', 'Ảnh vượt quá 5 MB. Vui lòng chọn ảnh nhẹ hơn.');
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await readFileAsDataURL(file);
      await onReplaceImage(postKey, dataUrl);
    } catch {
      onNotify('error', 'Không thể đọc hoặc lưu ảnh mới lúc này.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setBusy(true);
    try {
      await onResetImage(postKey);
    } catch {
      onNotify('error', 'Không thể khôi phục ảnh gốc lúc này.');
    } finally {
      setBusy(false);
    }
  };

  const containerClass =
    variant === 'overlay-top-right'
      ? 'absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5'
      : variant === 'overlay-top-left'
      ? 'absolute top-3 left-3 z-10 flex items-center gap-1.5'
      : 'flex flex-wrap items-center gap-2';

  return (
    <div className={containerClass} onClick={(e) => e.stopPropagation()}>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
      <button
        type="button"
        disabled={busy}
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.click();
        }}
        title="Thay đổi ảnh minh họa bài viết"
        className={
          variant === 'inline'
            ? 'inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#b9daf6] bg-[#eef6ff] px-3 py-1.5 text-[13px] font-semibold text-[#073b78] transition hover:bg-[#dceeff] disabled:opacity-60'
            : 'inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/70 bg-[#073b78]/85 px-2.5 py-1.5 text-[12.5px] font-semibold text-white shadow-sm backdrop-blur-xs transition hover:bg-[#0877d9] disabled:opacity-60'
        }
      >
        <Camera className="h-3.5 w-3.5 shrink-0" />
        <span>{busy ? 'Đang lưu...' : 'Thay ảnh'}</span>
      </button>
      {hasCustomImage && (
        <button
          type="button"
          disabled={busy}
          onClick={handleReset}
          title="Khôi phục ảnh gốc ban đầu"
          aria-label="Khôi phục ảnh gốc"
          className={
            variant === 'inline'
              ? 'inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#e4edf6] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#4f657a] transition hover:bg-[#f2f7fc] hover:text-[#073b78] disabled:opacity-60'
              : 'inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-lg border border-white/70 bg-white/92 text-[#073b78] shadow-sm backdrop-blur-xs transition hover:bg-white disabled:opacity-60'
          }
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          {variant === 'inline' && <span>Ảnh gốc</span>}
        </button>
      )}
    </div>
  );
};
