import React, { useState } from 'react';
import qrCodeImg from '../assets/images/qr_6a4_github_pages.png';

export const PUBLIC_APP_URL =
  'https://haitrang2008-crypto.github.io/-ng-h-nh-c-ng-6A4/';

export const ShareQrCard: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_APP_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable; select fallback text manually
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

      // Clean white poster background with soft blue header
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

      // Soft card border around QR
      ctx.strokeStyle = '#cfe2f3';
      ctx.lineWidth = 4;
      ctx.strokeRect(110, 240, 780, 780);

      ctx.drawImage(img, 140, 270, 720, 720);

      // Bottom instructions
      ctx.fillStyle = '#073b78';
      ctx.font = 'bold 34px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.fillText('Quét mã QR để mở ngay trên điện thoại', canvas.width / 2, 1095);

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
    <section
      aria-label="Mã QR truy cập nhanh Góc đồng hành lớp 6A4"
      className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        <div className="shrink-0 rounded-2xl border-2 border-[#d7e7f5] bg-white p-3 shadow-xs">
          <img
            src={qrCodeImg}
            alt="Mã QR mở trang Góc đồng hành lớp 6A4"
            className="block h-[168px] w-[168px] rounded-lg"
          />
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <h4 className="m-0 text-xl font-bold text-[#073b78]">
            📱 Mã QR chia sẻ cho học sinh &amp; phụ huynh
          </h4>
          <p className="mt-2 mb-3 text-[15.5px] leading-relaxed text-[#4f657a]">
            Dùng camera điện thoại hoặc Zalo quét mã để vào thẳng{' '}
            <b>Góc đồng hành lớp 6A4</b> — không cần cài ứng dụng, không bị hỏi
            lại. Có thể tải về in dán tại bảng tin lớp.
          </p>
          <div className="mb-3 break-all rounded-xl border border-[#dce9f5] bg-[#f4faff] px-3.5 py-2 text-[13.5px] font-medium text-[#07569c]">
            {PUBLIC_APP_URL}
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 sm:justify-start">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPoster}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-4 py-2 text-[15px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
            >
              {downloading ? 'Đang tạo ảnh...' : '⬇️ Tải ảnh QR để in / gửi Zalo'}
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[15px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
            >
              {copied ? '✓ Đã sao chép link!' : '📋 Sao chép link'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
