import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Đã xảy ra lỗi không mong muốn.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-[#f2f8fd] p-6 text-[#17324d]">
          <div className="w-full max-w-lg rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-md">
            <h2 className="m-0 mb-3 text-2xl font-bold text-[#073b78]">
              Hệ thống tạm thời gặp sự cố kết nối
            </h2>
            <p className="mb-5 text-[17px] leading-relaxed text-[#4f657a]">
              Vui lòng tải lại trang để tiếp tục sử dụng Góc đồng hành lớp 6A4.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8]"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
