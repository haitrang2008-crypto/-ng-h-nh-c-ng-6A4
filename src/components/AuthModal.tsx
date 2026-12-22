import React, { useEffect, useState } from 'react';
import { ADMIN_EMAIL, ADMIN_PASS } from '../data/content';
import {
  registerStudentAccountCloud,
  verifyStudentAccountDetailed,
} from '../services/firestoreDb';
import { loadAccounts, saveAccounts } from '../services/storage';
import { Session, UserRole } from '../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (session: Session) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  onLoginSuccess,
  onNotify,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('student');
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [regName, setRegName] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPass2, setRegPass2] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open) {
      setMode('login');
      setRole('student');
      setPass('');
      setShowPass(false);
      setShowRegPass(false);
      setFormError('');
    }
  }, [open]);

  if (!open) return null;

  const reportError = (msg: string) => {
    setFormError(msg);
    onNotify('error', msg);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const trimmedUser = user.trim();

    if (!trimmedUser || !pass) {
      reportError('Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.');
      return;
    }

    if (role === 'admin') {
      if (
        trimmedUser.toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
        pass !== ADMIN_PASS
      ) {
        if (!trimmedUser.includes('@')) {
          reportError(
            'Bạn đang chọn vai trò Quản trị viên / Giáo viên. Nếu là học sinh, hãy đổi Vai trò sang "Học sinh lớp 6A4".'
          );
        } else {
          reportError('Thông tin đăng nhập quản trị không đúng.');
        }
        return;
      }
      onLoginSuccess({ role: 'admin', user: ADMIN_EMAIL });
      setPass('');
      onClose();
      return;
    }

    setSubmitting(true);
    try {
      const check = await verifyStudentAccountDetailed(trimmedUser, pass);
      let account: { name: string; username: string } | null =
        check.status === 'ok' ? check.account : null;

      if (!account) {
        // Fallback for legacy accounts created locally before cloud sync
        const legacy = loadAccounts().find(
          (a) =>
            a.username.toLowerCase() === trimmedUser.toLowerCase() &&
            a.password === pass
        );
        if (legacy) {
          account = { name: legacy.name, username: legacy.username };
          try {
            await registerStudentAccountCloud(
              legacy.name,
              legacy.username,
              legacy.password
            );
          } catch {
            // Keep login working even if background cloud migration fails
          }
        }
      }

      if (!account) {
        if (check.status === 'wrong_password') {
          reportError(
            'Mật khẩu chưa đúng. Hãy kiểm tra chữ hoa/thường hoặc tắt bộ gõ tiếng Việt khi nhập mật khẩu.'
          );
        } else {
          reportError(
            'Không tìm thấy tài khoản học sinh này trên hệ thống. Hãy kiểm tra đúng "Tên tài khoản" lúc đăng ký (không phải họ tên), hoặc bấm "Đăng ký tài khoản" để tạo mới.'
          );
        }
        return;
      }

      onLoginSuccess({ role: 'student', user: account.username });
      setPass('');
      setFormError('');
      onClose();
    } catch {
      reportError(
        'Không thể kết nối máy chủ đăng nhập. Vui lòng kiểm tra mạng và thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const name = regName.trim();
    const u = regUser.trim();
    if (!name || !u || !regPass) {
      reportError('Em hãy nhập đầy đủ thông tin.');
      return;
    }
    if (u.length < 4) {
      reportError('Tên tài khoản cần ít nhất 4 ký tự.');
      return;
    }
    if (regPass.length < 6) {
      reportError('Mật khẩu cần ít nhất 6 ký tự.');
      return;
    }
    if (regPass !== regPass2) {
      reportError('Hai lần nhập mật khẩu chưa khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerStudentAccountCloud(name, u, regPass);
      if (!result.ok) {
        reportError(result.error || 'Tên tài khoản này đã được sử dụng.');
        return;
      }
      const createdUsername = result.username || u;
      const accounts = loadAccounts();
      if (
        !accounts.some(
          (a) => a.username.toLowerCase() === createdUsername.toLowerCase()
        )
      ) {
        accounts.push({ name, username: createdUsername, password: regPass });
        try {
          saveAccounts(accounts);
        } catch {
          // Ignore localStorage quota failures when cloud succeeds
        }
      }

      setRegName('');
      setRegUser('');
      setRegPass('');
      setRegPass2('');
      setUser(createdUsername);
      setPass('');
      setRole('student');
      setFormError('');
      onLoginSuccess({ role: 'student', user: createdUsername });
      onClose();
      onNotify(
        'success',
        `Đăng ký thành công tài khoản "${createdUsername}"! Em đã được đăng nhập tự động.`
      );
    } catch {
      reportError('Không lưu được tài khoản lên hệ thống. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#062e52]/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-xl">
        <h3 className="m-0 text-2xl font-bold text-[#073b78]">
          {mode === 'login' ? 'Đăng nhập' : 'Đăng ký tài khoản học sinh'}
        </h3>

        {formError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#f1c0c0] bg-[#fdeaea] p-3.5 text-[15px] leading-relaxed font-medium text-[#8a1f1f]"
          >
            {formError}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="mt-4 grid gap-4">
            <label className="block text-[16px] font-semibold text-[#17324d]">
              Vai trò
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as UserRole);
                  setFormError('');
                }}
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              >
                <option value="student">Học sinh lớp 6A4</option>
                <option value="admin">Quản trị viên / Giáo viên</option>
              </select>
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              {role === 'admin'
                ? 'Email quản trị'
                : 'Tên tài khoản (không phải họ và tên)'}
              <input
                value={user}
                onChange={(e) => {
                  setUser(e.target.value);
                  if (formError) setFormError('');
                }}
                required
                autoComplete="username"
                placeholder={
                  role === 'admin'
                    ? 'Nhập email quản trị'
                    : 'Nhập tên tài khoản đã đăng ký'
                }
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Mật khẩu
              <div className="relative mt-2">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={pass}
                  onChange={(e) => {
                    setPass(e.target.value);
                    if (formError) setFormError('');
                  }}
                  required
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu"
                  className="block w-full rounded-xl border border-[#c9d9e7] py-3 pr-16 pl-4 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-lg px-2.5 py-1.5 text-[14px] font-semibold text-[#075eb0] hover:bg-[#e8f3fc]"
                >
                  {showPass ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
            </label>

            <div className="mt-2 flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
              >
                {submitting ? 'Đang kiểm tra...' : 'Đăng nhập'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setFormError('');
                }}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
              >
                Đăng ký tài khoản
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
              >
                Đóng
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="mt-4 grid gap-4">
            <div className="rounded-xl border border-[#d4eafa] bg-[#eff8ff] p-3.5 text-[15px] leading-relaxed text-[#17324d]">
              Tạo tài khoản học sinh lớp 6A4. Em hãy ghi nhớ <b>Tên tài khoản</b>{' '}
              và <b>Mật khẩu</b> để đăng nhập trên mọi thiết bị.
            </div>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Họ và tên học sinh
              <input
                value={regName}
                onChange={(e) => {
                  setRegName(e.target.value);
                  if (formError) setFormError('');
                }}
                required
                maxLength={80}
                placeholder="Ví dụ: Nguyễn Minh An"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Tên tài khoản (từ 4 ký tự, dùng để đăng nhập)
              <input
                value={regUser}
                onChange={(e) => {
                  setRegUser(e.target.value);
                  if (formError) setFormError('');
                }}
                required
                minLength={4}
                maxLength={40}
                autoComplete="username"
                placeholder="Ví dụ: minhan6a4"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Mật khẩu
              <div className="relative mt-2">
                <input
                  type={showRegPass ? 'text' : 'password'}
                  value={regPass}
                  onChange={(e) => {
                    setRegPass(e.target.value);
                    if (formError) setFormError('');
                  }}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Ít nhất 6 ký tự"
                  className="block w-full rounded-xl border border-[#c9d9e7] py-3 pr-16 pl-4 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPass((v) => !v)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-lg px-2.5 py-1.5 text-[14px] font-semibold text-[#075eb0] hover:bg-[#e8f3fc]"
                >
                  {showRegPass ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Nhập lại mật khẩu
              <input
                type={showRegPass ? 'text' : 'password'}
                value={regPass2}
                onChange={(e) => {
                  setRegPass2(e.target.value);
                  if (formError) setFormError('');
                }}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>

            <div className="mt-2 flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
              >
                {submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setFormError('');
                }}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
              >
                Quay lại đăng nhập
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
