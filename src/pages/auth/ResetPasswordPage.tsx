import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ResetPasswordPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetPassword, isLoading } = useAuth();

  const stateEmail = (location.state as { email?: string; code?: string })?.email || '';
  const stateCode = (location.state as { email?: string; code?: string })?.code || '';

  const [email, setEmail] = useState(stateEmail);
  const [code, setCode] = useState(stateCode);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Masukkan alamat email.');
      return;
    }
    if (!code.trim()) {
      setError('Masukkan kode verifikasi 6-digit.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    const res = await resetPassword(email, code, newPassword);
    if (!res.success) {
      setError(res.error || 'Gagal mereset kata sandi.');
    } else {
      setSuccess(true);
      setTimeout(() => {
        navigate('/login', { state: { role: 'customer', message: 'Kata sandi berhasil diperbarui. Silakan login.' } });
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-primary-container/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-outline-variant/30 p-8 sm:p-10 relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
            <div className="w-10 h-10 rounded-xl bg-secondary-container flex items-center justify-center text-on-secondary-container group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[24px]">local_florist</span>
            </div>
            <span className="font-headline-sm text-headline-sm text-primary tracking-tight">
              Brew &amp; Bloom
            </span>
          </Link>
          <h1 className="font-headline-sm text-2xl font-bold text-on-surface mt-2">
            Atur Kata Sandi Baru
          </h1>
          <p className="font-body-md text-sm text-on-surface-variant mt-2">
            Masukkan kode verifikasi yang Anda terima dan tetapkan kata sandi baru.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-error/10 border border-error/20 flex items-start gap-3">
            <span className="material-symbols-outlined text-error text-[20px] mt-0.5">error</span>
            <p className="text-sm font-body-md text-error leading-relaxed">{error}</p>
          </div>
        )}

        {success ? (
          <div className="p-6 rounded-xl bg-secondary-container/40 border border-secondary text-center space-y-4">
            <span className="material-symbols-outlined text-secondary text-[48px] inline-block animate-bounce">
              check_circle
            </span>
            <h3 className="font-headline-sm text-lg font-bold text-on-surface">
              Sandi Berhasil Diperbarui!
            </h3>
            <p className="font-body-md text-xs text-on-surface-variant">
              Mengarahkan Anda kembali ke halaman login dalam beberapa detik...
            </p>
            <div className="w-6 h-6 border-2 border-secondary border-t-transparent rounded-full animate-spin mx-auto mt-2" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                Alamat Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pelanggan@brewandbloom.id"
                className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-on-surface text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                Kode Verifikasi (6-Digit)
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="882914"
                className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-on-surface text-sm font-mono tracking-widest text-center font-bold focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-4 pr-11 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-on-surface text-sm focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                Konfirmasi Kata Sandi Baru
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-on-surface text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 h-12 bg-primary text-on-primary rounded-xl font-label-md font-semibold hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <span>Simpan Kata Sandi Baru</span>
                  <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-outline-variant/30 text-center">
          <Link
            to="/login"
            className="text-xs font-semibold text-primary hover:text-primary-container inline-flex items-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Kembali ke Halaman Masuk</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
