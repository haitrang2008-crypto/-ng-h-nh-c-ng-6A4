import { Check, Copy, Download, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import qrCodeImg from '../assets/images/qr_6a4_github_pages.png';

export const PUBLIC_APP_URL =
  'https://haitrang2008-crypto.github.io/-ng-h-nh-c-ng-6A4/';

const ShareQrBody: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_APP_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable; user can copy the visible link manually
      setCopied(false);
    }
  };

  const handleDownloadPoster = async () => {
    setDownloading(true);
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Không tải được ảnh QR'));
        img.src = qrCodeImg;
      });

      const canvas = document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 1220;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Không tạo được canvas');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#0877d9';
      ctx.fillRect(0, 0, canvas.width, 190);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 48px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('GÓC ĐỒNG HÀNH LỚP 6A4', canvas.width / 2, 88);

      ctx.font = '500 28px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillStyle = '#e5f2ff';
      ctx.fillText(
        'Trường THCS Nậm Tăm · Hiểu cảm xúc – Ứng xử tích cực',
        canvas.width / 2,
        142
      );

      ctx.strokeStyle = '#cfe2f3';
      ctx.lineWidth = 4;
      ctx.strokeRect(110, 240, 780, 780);

      ctx.drawImage(img, 140, 270, 720, 720);

      ctx.fillStyle = '#073b78';
      ctx.font = 'bold 34px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(
        'Quét mã QR để mở ngay trên điện thoại',
        canvas.width / 2,
        1095
      );

      ctx.fillStyle = '#4f657a';
      ctx.font = '500 22px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText(PUBLIC_APP_URL, canvas.width / 2, 1148);

      const link = document.createElement('a');
      link.download = 'QR-Goc-Dong-Hanh-Lop-6A4.png';
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className={`flex flex-col items-center gap-5 ${
        compact ? 'text-center' : 'sm:flex-row sm:items-center sm:gap-6'
      }`}
    >
      <div className="shrink-0 rounded-xl border border-[#e8eff6] bg-[#f8fbff] p-3">
        <img
          src={qrCodeImg}
          alt="Mã QR mở trang Góc đồng hành lớp 6A4"
          className={`block rounded-lg ${
            compact ? 'h-[192px] w-[192px]' : 'h-[160px] w-[160px]'
          }`}
        />
      </div>

      <div
        className={`min-w-0 flex-1 ${
          compact ? 'text-center' : 'text-center sm:text-left'
        }`}
      >
        {!compact && (
          <h4 className="m-0 text-[20px] font-bold tracking-tight text-[#073b78]">
            Mã QR chia sẻ cho học sinh &amp; phụ huynh
          </h4>
        )}
        <p
          className={`mb-3.5 text-[14.5px] leading-relaxed text-[#5f7489] ${
            compact ? 'mt-0' : 'mt-2'
          }`}
        >
          Dùng camera điện thoại hoặc Zalo quét mã để mở thẳng{' '}
          <b className="text-[#23415c]">Góc đồng hành lớp 6A4</b> — không cần
          cài ứng dụng. Có thể tải về in dán tại bảng tin lớp.
        </p>
        <div className="mb-4 break-all rounded-lg bg-[#f4f8fc] px-3.5 py-2 text-[13px] font-medium text-[#35536d]">
          {PUBLIC_APP_URL}
        </div>
        <div
          className={`flex flex-wrap gap-2.5 ${
            compact ? 'justify-center' : 'justify-center sm:justify-start'
          }`}
        >
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPoster}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#0877d9] px-4 py-2.5 text-[14.5px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>
              {downloading ? 'Đang tạo ảnh...' : 'Tải ảnh QR để in / gửi Zalo'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#e4edf6] bg-[#f4f8fc] px-4 py-2.5 text-[14.5px] font-semibold text-[#073b78] transition hover:bg-[#e8f2fc]"
          >
            {copied ? (
              <Check className="h-4 w-4 shrink-0 text-[#0d7a4f]" />
            ) : (
              <Copy className="h-4 w-4 shrink-0" />
            )}
            <span>{copied ? 'Đã sao chép link' : 'Sao chép link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const ShareQrCard: React.FC = () => (
  <section
    aria-label="Mã QR truy cập nhanh Góc đồng hành lớp 6A4"
    className="rounded-2xl border border-[#e4edf6] bg-white p-6 shadow-[0_2px_12px_rgba(7,59,120,0.04)] sm:p-7"
  >
    <ShareQrBody />
  </section>
);

interface ShareQrModalProps {
  open: boolean;
  onClose: () => void;
}

export const ShareQrModal: React.FC<ShareQrModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-qr-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#062b57]/45 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#e4edf6] bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3
            id="share-qr-modal-title"
            className="m-0 text-[18px] font-bold text-[#073b78]"
          >
            Chia sẻ &amp; Mã QR lớp 6A4
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ mã QR"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#f4f8fc] text-[#4f657a] transition hover:bg-[#e8f2fc] hover:text-[#073b78]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        <ShareQrBody compact />
      </div>
    </div>
  );
};
