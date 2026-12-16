import React, { useEffect, useState } from 'react';
import { ConfirmModalState } from '../types';

interface ConfirmModalProps {
  modal: ConfirmModalState | null;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ modal, onClose }) => {
  const [inputValue, setInputValue] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (modal) {
      setInputValue(modal.inputDefault || '');
      setSubmitting(false);
    }
  }, [modal]);

  if (!modal) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await modal.onConfirm(modal.withInput ? inputValue : undefined);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#062e52]/60 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-xl">
        <h3 className="m-0 text-xl font-bold text-[#073b78]">{modal.title}</h3>
        <p className="mt-3 whitespace-pre-wrap text-[17px] leading-relaxed text-[#17324d]">
          {modal.message}
        </p>

        {modal.withInput && (
          <div className="mt-4">
            <label className="block text-[16px] font-semibold text-[#17324d]">
              {modal.inputLabel || 'Ghi chú'}
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                rows={3}
                className="mt-2 w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-5 py-2.5 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb] disabled:opacity-60"
          >
            {modal.cancelLabel || 'Hủy'}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
          >
            {submitting ? 'Đang xử lý...' : modal.confirmLabel || 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  );
};
