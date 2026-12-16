import React, { useState } from 'react';
import { ADMIN_EMAIL, ADMIN_PASS } from '../data/content';
import {
  registerStudentAccountCloud,
  verifyStudentAccountCloud,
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

  const [regName, setRegName] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPass2, setRegPass2] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUser = user.trim();
    if (role === 'admin') {
      if (
        trimmedUser.toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
        pass !== ADMIN_PASS
      ) {
        onNotify('error', 'Thông tin đăng nhập quản trị không đúng.');
        return;
      }
      onLoginSuccess({ role: 'admin', user: ADMIN_EMAIL });
      setPass('');
      onClose();
      return;
    }

    setSubmitting(true);
    try {
      let account = await verifyStudentAccountCloud(trimmedUser, pass);
      if (!account) {
        // Fallback for legacy accounts created locally before cloud sync
        const legacy = loadAccounts().find(
          (a) =>
            a.username.toLowerCase() === trimmedUser.toLowerCase() &&
            a.password === pass
        );
        if (legacy) {
          account = { name: legacy.name, username: legacy.username };
          void registerStudentAccountCloud(
            legacy.name,
            legacy.username,
            legacy.password
          );
        }
      }

      if (!account) {
        onNotify(
          'error',
          'Tài khoản hoặc mật khẩu chưa đúng. Nếu chưa có tài khoản, hãy chọn Đăng ký tài khoản.'
        );
        return;
      }
      onLoginSuccess({ role: 'student', user: account.username });
      setPass('');
      onClose();
    } catch {
      onNotify('error', 'Không thể kết nối máy chủ đăng nhập. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = regName.trim();
    const u = regUser.trim();
    if (!name || !u || !regPass) {
      onNotify('error', 'Em hãy nhập đầy đủ thông tin.');
      return;
    }
    if (u.length < 4) {
      onNotify('error', 'Tên tài khoản cần ít nhất 4 ký tự.');
      return;
    }
    if (regPass.length < 6) {
      onNotify('error', 'Mật khẩu cần ít nhất 6 ký tự.');
      return;
    }
    if (regPass !== regPass2) {
      onNotify('error', 'Hai lần nhập mật khẩu chưa khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerStudentAccountCloud(name, u, regPass);
      if (!result.ok) {
        onNotify('error', result.error || 'Tên tài khoản này đã được sử dụng.');
        return;
      }
      const accounts = loadAccounts();
      if (!accounts.some((a) => a.username.toLowerCase() === u.toLowerCase())) {
        accounts.push({ name, username: u, password: regPass });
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
      setUser(u);
      setRole('student');
      setMode('login');
      onNotify(
        'success',
        'Đăng ký thành công trên hệ thống. Em có thể đăng nhập từ mọi thiết bị.'
      );
    } catch {
      onNotify('error', 'Không lưu được tài khoản lên hệ thống. Vui lòng thử lại.');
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

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="mt-5 grid gap-4">
            <label className="block text-[16px] font-semibold text-[#17324d]">
              Vai trò
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] bg-white px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              >
                <option value="student">Học sinh lớp 6A4</option>
                <option value="admin">Quản trị viên / Giáo viên</option>
              </select>
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Tài khoản
              <input
                value={user}
                onChange={(e) => setUser(e.target.value)}
                required
                autoComplete="username"
                placeholder="Nhập tài khoản"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Mật khẩu
              <input
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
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
                onClick={() => setMode('register')}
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
              Tạo tài khoản học sinh lớp 6A4. Hãy tự bảo mật mật khẩu và không
              dùng chung với tài khoản cá nhân quan trọng.
            </div>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Họ và tên học sinh
              <input
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                required
                maxLength={80}
                placeholder="Nhập họ và tên"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Tên tài khoản
              <input
                value={regUser}
                onChange={(e) => setRegUser(e.target.value)}
                required
                minLength={4}
                maxLength={40}
                autoComplete="username"
                placeholder="Tạo tên đăng nhập"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Mật khẩu
              <input
                type="password"
                value={regPass}
                onChange={(e) => setRegPass(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Ít nhất 6 ký tự"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d] focus:border-[#0877d9] focus:outline-none focus:ring-2 focus:ring-[#0877d9]/25"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Nhập lại mật khẩu
              <input
                type="password"
                value={regPass2}
                onChange={(e) => setRegPass2(e.target.value)}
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
                onClick={() => setMode('login')}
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
