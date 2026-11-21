import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ForgotPasswordPage: React.FC = () => {
  const { forgotPassword, isLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Masukkan alamat email terdaftar Anda.');
      return;
    }

    const res = await forgotPassword(email);
    if (!res.success) {
      setError(res.error || 'Terjadi kesalahan.');
    } else {
      setSuccessCode(res.code || '882914');
    }
  };

  const handleProceedReset = () => {
    navigate('/reset-password', { state: { email, code: successCode } });
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background botanical decorations */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-primary-container/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-outline-variant/30 p-8 sm:p-10 relative z-10">
        {/* Brand header */}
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
            Lupa Kata Sandi?
          </h1>
          <p className="font-body-md text-sm text-on-surface-variant mt-2">
            Masukkan email terdaftar untuk menerima kode verifikasi pemulihan kata sandi Anda.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-error/10 border border-error/20 flex items-start gap-3">
            <span className="material-symbols-outlined text-error text-[20px] mt-0.5">error</span>
            <p className="text-sm font-body-md text-error leading-relaxed">{error}</p>
          </div>
        )}

        {successCode ? (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-secondary-container/30 border border-secondary/30 text-center">
              <span className="material-symbols-outlined text-secondary text-[36px] mb-2 inline-block">
                mark_email_read
              </span>
              <p className="text-sm font-semibold text-on-surface">Kode Verifikasi Terkirim!</p>
              <p className="text-xs text-on-surface-variant mt-1">
                Gunakan kode 6 digit berikut untuk mereset kata sandi Anda:
              </p>
              <div className="my-3 py-2 px-4 bg-surface rounded-lg border border-dashed border-secondary inline-block">
                <span className="text-2xl font-bold font-mono tracking-widest text-primary">
                  {successCode}
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant">
                (Demo Simulation: Kode otomatis dibuat untuk pengujian instan)
              </p>
            </div>

            <button
              onClick={handleProceedReset}
              className="w-full h-12 bg-primary text-on-primary rounded-xl font-label-md font-semibold hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Lanjutkan ke Reset Sandi</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                Alamat Email Terdaftar
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contoh: pelanggan@brewandbloom.id"
                  className="w-full pl-10 pr-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-on-surface text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-primary text-on-primary rounded-xl font-label-md font-semibold hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                  <span>Mengirim Kode...</span>
                </>
              ) : (
                <>
                  <span>Kirim Kode Verifikasi</span>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-outline-variant/30 text-center">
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
