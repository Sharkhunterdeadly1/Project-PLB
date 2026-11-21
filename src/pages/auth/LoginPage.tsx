import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';

export const LoginPage: React.FC = () => {
  const { loginCustomer, loginStaff, isLoading } = useAuth();
  const { addToast } = useCafe();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/';

  const [activeTab, setActiveTab] = useState<'customer' | 'staff'>('customer');

  // Customer Form State
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPassword, setCustomerPassword] = useState('');
  const [showCustomerPass, setShowCustomerPass] = useState(false);
  const [customerRemember, setCustomerRemember] = useState(true);
  const [customerError, setCustomerError] = useState('');

  // Staff Form State
  const [staffIdentifier, setStaffIdentifier] = useState('');
  const [staffSecret, setStaffSecret] = useState('');
  const [showStaffSecret, setShowStaffSecret] = useState(false);
  const [staffRemember, setStaffRemember] = useState(true);
  const [staffError, setStaffError] = useState('');

  // Quick Demo Autofill Helper
  const handleQuickDemoFill = (role: 'customer' | 'cashier' | 'barista' | 'manager' | 'owner') => {
    if (role === 'customer') {
      setActiveTab('customer');
      setCustomerEmail('pelanggan@brewandbloom.id');
      setCustomerPassword('password123');
      setCustomerError('');
    } else {
      setActiveTab('staff');
      if (role === 'cashier') {
        setStaffIdentifier('kasir@brewandbloom.id');
        setStaffSecret('1234');
      } else if (role === 'barista') {
        setStaffIdentifier('barista@brewandbloom.id');
        setStaffSecret('4412');
      } else if (role === 'manager') {
        setStaffIdentifier('manager@brewandbloom.id');
        setStaffSecret('9901');
      } else if (role === 'owner') {
        setStaffIdentifier('owner@brewandbloom.id');
        setStaffSecret('8821');
      }
      setStaffError('');
    }
  };

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerError('');

    if (!customerEmail.trim() || !customerPassword.trim()) {
      setCustomerError('Silakan lengkapi email dan password.');
      return;
    }

    const res = await loginCustomer(customerEmail, customerPassword, customerRemember);
    if (res.success && res.user) {
      addToast({
        type: 'success',
        title: `Selamat Datang, ${res.user.name}!`,
        message: 'Anda berhasil masuk ke akun member Brew & Bloom.',
      });
      navigate(from !== '/' && !from.startsWith('/admin') && !from.startsWith('/cashier') && !from.startsWith('/barista') && !from.startsWith('/manager') && !from.startsWith('/owner') ? from : '/customer/dashboard');
    } else {
      setCustomerError(res.error || 'Gagal login.');
    }
  };

  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffError('');

    if (!staffIdentifier.trim() || !staffSecret.trim()) {
      setStaffError('Silakan masukkan email/username dan password/PIN staf.');
      return;
    }

    const res = await loginStaff(staffIdentifier, staffSecret, staffRemember);
    if (res.success && res.user && res.redirectPath) {
      addToast({
        type: 'success',
        title: `Login Staf Berhasil`,
        message: `Masuk sebagai ${res.user.name} (${res.user.roleTitle}).`,
      });
      navigate(res.redirectPath);
    } else {
      setStaffError(res.error || 'Kredensial staf salah.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* LEFT SIDE: Warm Botanical Editorial Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-primary-container text-white p-12 flex-col justify-between overflow-hidden">
        {/* Ambient Botanical Backdrop Image */}
        <div className="absolute inset-0 opacity-30 mix-blend-overlay pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200&auto=format&fit=crop&q=80"
            alt="Warm Cafe Sanctuary"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Top Branding */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-secondary-container flex items-center justify-center text-on-secondary-container shadow-sm">
            <span className="material-symbols-outlined text-[24px]">local_florist</span>
          </div>
          <div>
            <h2 className="font-headline-sm text-[22px] tracking-tight leading-none text-surface-bright">
              Brew &amp; Bloom
            </h2>
            <p className="font-label-sm text-[11px] text-secondary-fixed uppercase tracking-wider mt-0.5">
              Café Sanctuary &amp; Management System
            </p>
          </div>
        </div>

        {/* Middle Editorial Quote */}
        <div className="relative z-10 max-w-md my-auto flex flex-col gap-4">
          <span className="inline-block px-3 py-1 rounded-full bg-surface-bright/15 backdrop-blur-md text-surface-bright text-[11px] font-bold uppercase tracking-widest border border-white/10 w-fit">
            A Little Pause, A Lot of Happiness
          </span>
          <h1 className="font-headline-lg text-[36px] xl:text-[42px] leading-[1.2] text-surface-bright tracking-tight">
            Ruang Teduh untuk Menikmati Setiap Detik Bersama Kopi Terbaik.
          </h1>
          <p className="font-body-md text-primary-fixed-dim leading-relaxed text-[15px]">
            Masuk untuk mengakses reservasi meja eksklusif, melacak status pesanan realtime, atau mengelola operasional kedai kopi.
          </p>
        </div>

        {/* Bottom Metadata */}
        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-[12px] text-primary-fixed-dim">
          <span>&copy; {new Date().getFullYear()} Brew &amp; Bloom Café.</span>
          <span className="italic font-serif">Jakarta Selatan • Indonesia</span>
        </div>
      </div>

      {/* RIGHT SIDE: Clean Authentication Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-10 lg:p-14 overflow-y-auto">
        <div className="w-full max-w-md flex flex-col gap-6">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-between pb-2 border-b border-surface-container-high">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-secondary-container flex items-center justify-center text-on-secondary-container">
                <span className="material-symbols-outlined text-[20px]">local_florist</span>
              </div>
              <span className="font-headline-sm text-primary font-bold">Brew &amp; Bloom</span>
            </Link>
            <Link to="/" className="text-secondary font-label-sm text-[12px] hover:underline">
              ← Ke Beranda
            </Link>
          </div>

          {/* Form Header */}
          <div>
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-secondary font-bold uppercase tracking-wider">
                Autentikasi Akun
              </span>
              <Link to="/" className="hidden lg:inline-flex text-secondary font-label-sm text-[12px] hover:underline items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">arrow_back</span>
                Kembali ke Beranda
              </Link>
            </div>
            <h2 className="font-headline-lg text-primary text-[28px] sm:text-[32px] tracking-tight mt-1">
              Selamat Datang Kembali
            </h2>
            <p className="font-body-sm text-on-surface-variant text-[13px] mt-0.5">
              Silakan pilih jenis login untuk melanjutkan ke dashboard Anda.
            </p>
          </div>

          {/* Separate Access Tabs: Customer vs Staff Login */}
          <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-surface-container-low rounded-2xl border border-outline-variant/30">
            <button
              type="button"
              onClick={() => {
                setActiveTab('customer');
                setCustomerError('');
              }}
              className={`py-2.5 px-3 rounded-xl font-label-md text-[13px] font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'customer'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">person</span>
              <span>Pelanggan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('staff');
                setStaffError('');
              }}
              className={`py-2.5 px-3 rounded-xl font-label-md text-[13px] font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'staff'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">badge</span>
              <span>Karyawan / Staf</span>
            </button>
          </div>

          {/* TAB 1: CUSTOMER LOGIN */}
          {activeTab === 'customer' && (
            <form onSubmit={handleCustomerSubmit} className="flex flex-col gap-4 animate-fade-in">
              {customerError && (
                <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[12px] font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                  <span>{customerError}</span>
                </div>
              )}

              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">
                  Email Pelanggan *
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-label-sm font-bold text-primary">Password *</label>
                  <Link to="/forgot-password" className="text-secondary font-label-sm text-[11px] font-bold hover:underline">
                    Lupa Password?
                  </Link>
                </div>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                    lock
                  </span>
                  <input
                    type={showCustomerPass ? 'text' : 'password'}
                    required
                    value={customerPassword}
                    onChange={(e) => setCustomerPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCustomerPass(!showCustomerPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                    aria-label="Toggle password"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showCustomerPass ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customerRemember}
                    onChange={(e) => setCustomerRemember(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-secondary"
                  />
                  <span className="font-body-sm text-[12px] text-on-surface-variant">Ingat saya</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-6 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 mt-1"
              >
                {isLoading ? (
                  <span>Memverifikasi...</span>
                ) : (
                  <>
                    <span>Masuk ke Akun Pelanggan</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <p className="font-body-sm text-[12px] text-on-surface-variant">
                  Belum memiliki akun member?{' '}
                  <Link to="/customer/register" className="font-bold text-secondary hover:underline">
                    Daftar Akun Baru
                  </Link>
                </p>
              </div>
            </form>
          )}

          {/* TAB 2: STAFF LOGIN (ROLE VERIFIED AUTOMATICALLY FROM DATABASE) */}
          {activeTab === 'staff' && (
            <form onSubmit={handleStaffSubmit} className="flex flex-col gap-4 animate-fade-in">
              {staffError && (
                <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[12px] font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                  <span>{staffError}</span>
                </div>
              )}

              <div className="p-3 rounded-xl bg-secondary-container/30 border border-secondary-container/60 text-[11px] text-on-secondary-container flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] text-secondary shrink-0 mt-0.5">verified_user</span>
                <p>
                  Portal khusus kasir POS, barista dapur, manajer operasional, dan pemilik kedai. Role dan hak akses ditentukan otomatis oleh sistem tanpa pemilihan manual.
                </p>
              </div>

              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">
                  Email atau Username Staf *
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                    badge
                  </span>
                  <input
                    type="text"
                    required
                    value={staffIdentifier}
                    onChange={(e) => setStaffIdentifier(e.target.value)}
                    placeholder="nama@brewandbloom.id atau username"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-label-sm font-bold text-primary">Password atau PIN 4-6 Digit *</label>
                  <span className="text-[11px] text-outline">PIN Otorisasi</span>
                </div>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                    key
                  </span>
                  <input
                    type={showStaffSecret ? 'text' : 'password'}
                    required
                    value={staffSecret}
                    onChange={(e) => setStaffSecret(e.target.value)}
                    placeholder="PIN atau Password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-[13px] border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-sm font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowStaffSecret(!showStaffSecret)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                    aria-label="Toggle password"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showStaffSecret ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={staffRemember}
                    onChange={(e) => setStaffRemember(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-secondary"
                  />
                  <span className="font-body-sm text-[12px] text-on-surface-variant">Simpan sesi perangkat kasir</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-6 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 mt-1"
              >
                {isLoading ? (
                  <span>Mengautentikasi...</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">login</span>
                    <span>Masuk ke Dashboard Staf</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* QUICK DEMO CREDENTIALS SHORTCUT BOX (FOR REVIEW & TESTING) */}
          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex flex-col gap-2.5 mt-2">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-[11px] font-bold text-primary flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-secondary">smart_toy</span>
                Uji Coba Cepat (Autofill Akun):
              </span>
              <span className="text-[10px] text-outline">Klik untuk isi form</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickDemoFill('customer')}
                className="p-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-left border border-outline-variant/20 transition-colors"
              >
                <p className="font-bold text-primary">1. Customer</p>
                <p className="text-[10px] text-outline">Sarah A.</p>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoFill('cashier')}
                className="p-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-left border border-outline-variant/20 transition-colors"
              >
                <p className="font-bold text-primary">2. Cashier</p>
                <p className="text-[10px] text-outline">PIN: 1234</p>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoFill('barista')}
                className="p-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-left border border-outline-variant/20 transition-colors"
              >
                <p className="font-bold text-primary">3. Barista</p>
                <p className="text-[10px] text-outline">PIN: 4412</p>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoFill('manager')}
                className="p-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-left border border-outline-variant/20 transition-colors"
              >
                <p className="font-bold text-primary">4. Gen. Manager</p>
                <p className="text-[10px] text-outline">PIN: 9901</p>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoFill('owner')}
                className="p-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-left border border-outline-variant/20 transition-colors sm:col-span-2"
              >
                <p className="font-bold text-primary">5. Café Owner</p>
                <p className="text-[10px] text-outline">Budi S. (PIN: 8821 / Full Access)</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
