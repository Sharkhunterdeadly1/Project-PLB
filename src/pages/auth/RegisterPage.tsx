import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';

export const RegisterPage: React.FC = () => {
  const { registerCustomer, isLoading } = useAuth();
  const { addToast } = useCafe();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Mohon lengkapi seluruh formulir pendaftaran.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password minimal harus terdiri dari 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok dengan password.');
      return;
    }

    if (!agreeTerms) {
      setErrorMsg('Anda harus menyetujui Syarat & Ketentuan Layanan.');
      return;
    }

    const res = await registerCustomer(name, email, phone, password);
    if (res.success && res.user) {
      addToast({
        type: 'success',
        title: 'Registrasi Berhasil!',
        message: `Selamat bergabung di Brew & Bloom Café, ${res.user.name}. Bonus 50 Poin ditambahkan.`,
      });
      navigate('/customer/dashboard');
    } else {
      setErrorMsg(res.error || 'Gagal mendaftar.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Left Visual Editorial */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-primary-container text-white p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 opacity-25 mix-blend-overlay pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&auto=format&fit=crop&q=80"
            alt="Artisanal Coffee & Roastery"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-secondary-container flex items-center justify-center text-on-secondary-container shadow-sm">
            <span className="material-symbols-outlined text-[24px]">local_florist</span>
          </div>
          <div>
            <h2 className="font-headline-sm text-[22px] tracking-tight leading-none text-surface-bright">
              Brew &amp; Bloom
            </h2>
            <p className="font-label-sm text-[11px] text-secondary-fixed uppercase tracking-wider mt-0.5">
              Membership &amp; Rewards
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-md my-auto flex flex-col gap-4">
          <span className="inline-block px-3 py-1 rounded-full bg-secondary-container/80 text-on-secondary-container text-[11px] font-bold uppercase tracking-widest w-fit">
            Bonus 50 Poin Selamat Datang
          </span>
          <h1 className="font-headline-lg text-[36px] xl:text-[42px] leading-[1.2] text-surface-bright tracking-tight">
            Dapatkan Manfaat Istimewa di Setiap Seduhan Kopi.
          </h1>
          <p className="font-body-md text-primary-fixed-dim leading-relaxed text-[15px]">
            Nikmati kemudahan pemesanan cepat, reservasi meja prioritas, dan kumpulkan stempel loyalitas untuk ditukar dengan pastry lezat.
          </p>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-[12px] text-primary-fixed-dim">
          <span>&copy; {new Date().getFullYear()} Brew &amp; Bloom Café.</span>
          <span className="italic font-serif">A Little Pause, A Lot of Happiness</span>
        </div>
      </div>

      {/* Right Registration Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-10 lg:p-14 overflow-y-auto">
        <div className="w-full max-w-md flex flex-col gap-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-secondary font-bold uppercase tracking-wider">
                Member Sanctuary
              </span>
              <Link to="/login" className="text-secondary font-label-sm text-[12px] hover:underline">
                Sudah punya akun? Masuk
              </Link>
            </div>
            <h2 className="font-headline-lg text-primary text-[28px] sm:text-[32px] tracking-tight mt-1">
              Daftar Akun Pelanggan
            </h2>
            <p className="font-body-sm text-on-surface-variant text-[13px] mt-0.5">
              Bergabunglah bersama komunitas penikmat kopi Brew &amp; Bloom.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[12px] font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Nama Lengkap *</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                  person
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Sarah Amelia"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Alamat Email *</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                  mail
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Nomor WhatsApp Aktif *</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                  phone_iphone
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 8xx-xxxx-xxxx"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 digit"
                    className="w-full pl-3.5 pr-8 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">Konfirmasi Password *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-primary focus:ring-secondary"
              />
              <span className="font-body-sm text-[12px] text-on-surface-variant leading-relaxed">
                Saya menyetujui <strong>Syarat &amp; Ketentuan</strong> serta <strong>Kebijakan Privasi</strong> Brew &amp; Bloom Café.
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-6 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <span>Mendaftarkan Akun...</span>
              ) : (
                <>
                  <span>Buat Akun Member Pelanggan</span>
                  <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
                </>
              )}
            </button>

            <div className="text-center pt-2">
              <p className="font-body-sm text-[12px] text-on-surface-variant">
                Sudah memiliki akun?{' '}
                <Link to="/login" className="font-bold text-secondary hover:underline">
                  Masuk di sini
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
