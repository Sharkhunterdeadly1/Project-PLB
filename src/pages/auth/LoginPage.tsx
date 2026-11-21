import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface DemoCredential {
  role: string;
  label: string;
  email: string;
  password: string;
  color: string;
  icon: string;
}

const DEMO_CREDENTIALS: DemoCredential[] = [
  { role: 'customer', label: 'Pelanggan', email: 'pelanggan@brewandbloom.id', password: 'password123', color: 'bg-emerald-500 hover:bg-emerald-600', icon: 'person' },
  { role: 'cashier',  label: 'Kasir',     email: 'kasir@brewandbloom.id',     password: '1234',        color: 'bg-blue-500 hover:bg-blue-600',    icon: 'point_of_sale' },
  { role: 'barista',  label: 'Barista',   email: 'barista@brewandbloom.id',   password: '4412',        color: 'bg-amber-500 hover:bg-amber-600',  icon: 'coffee' },
  { role: 'manager',  label: 'Manager',   email: 'manager@brewandbloom.id',   password: '9901',        color: 'bg-violet-500 hover:bg-violet-600',icon: 'manage_accounts' },
  { role: 'owner',    label: 'Owner',     email: 'owner@brewandbloom.id',     password: '8821',        color: 'bg-rose-500 hover:bg-rose-600',    icon: 'star' },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginCustomer, loginStaff, isLoading } = useAuth();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const getRedirectPath = (role: string) => {
    switch (role) {
      case 'customer': return '/customer/dashboard';
      case 'cashier':  return '/cashier/dashboard';
      case 'barista':  return '/barista/dashboard';
      case 'manager':  return '/manager/dashboard';
      case 'owner':    return '/owner/dashboard';
      default:         return '/';
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const custResult = await loginCustomer(email, password, rememberMe);
    if (custResult.success && custResult.user) {
      navigate(getRedirectPath(custResult.user.role));
      setLoading(false);
      return;
    }

    const staffResult = await loginStaff(email, password, rememberMe);
    if (staffResult.success && staffResult.user) {
      navigate(getRedirectPath(staffResult.user.role));
      setLoading(false);
      return;
    }

    setError(staffResult.error || custResult.error || 'Login gagal. Periksa email dan password Anda.');
    setLoading(false);
  };

  const fillDemo = (cred: DemoCredential) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setError('');
  };

  const isProcessing = loading || isLoading;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* ── LEFT BRAND PANEL ── */}
      <div
        className="relative lg:w-[45%] flex flex-col items-center justify-center px-8 py-12 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="absolute top-[-80px] left-[-80px] w-64 h-64 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }} />
        <div className="absolute bottom-[-60px] right-[-60px] w-56 h-56 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
        <div className="absolute top-1/2 right-[-40px] w-40 h-40 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #10b981, transparent)' }} />

        <div className="relative z-10 flex flex-col items-center text-center max-w-xs w-full">
          {/* Logo */}
          <div className="mb-6 p-1 rounded-full"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #8b5cf6, #10b981, #3b82f6)' }}>
            <div className="bg-black rounded-full p-1">
              <img src="/linna-logo.png" alt="Linna Food•Drink" className="w-24 h-24 rounded-full object-cover" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">
            Linna Food<span className="text-amber-400">•</span>Drink
          </h1>
          <p className="text-slate-400 text-sm mb-4">Sistem Manajemen Kedai Modern</p>
          <p className="text-slate-300 text-xs leading-relaxed mb-8">
            Platform terintegrasi untuk manajemen pesanan, keuangan, staf, dan pengalaman pelanggan yang luar biasa.
          </p>

          {/* Demo cards */}
          <div className="w-full space-y-2">
            <p className="text-slate-500 text-xs uppercase tracking-widest mb-3">Demo Akses Cepat</p>
            {DEMO_CREDENTIALS.map((cred) => (
              <button
                key={cred.role}
                onClick={() => fillDemo(cred)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-left group"
              >
                <span
                  className={`material-symbols-outlined w-7 h-7 rounded-lg flex items-center justify-center text-white ${cred.color} flex-shrink-0`}
                  style={{ fontSize: '16px' }}
                >
                  {cred.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-medium">{cred.label}</p>
                  <p className="text-slate-500 text-xs truncate">{cred.email}</p>
                </div>
                <span className="material-symbols-outlined text-slate-500 group-hover:text-slate-300 transition-colors" style={{ fontSize: '16px' }}>
                  arrow_forward
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT FORM PANEL ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-surface">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex flex-col items-center mb-8 lg:hidden">
            <div className="mb-4 p-0.5 rounded-full" style={{ background: 'linear-gradient(135deg, #f59e0b, #8b5cf6, #10b981)' }}>
              <img src="/linna-logo.png" alt="Linna" className="w-16 h-16 rounded-full object-cover bg-black" />
            </div>
            <h2 className="text-xl font-bold text-on-surface">
              Linna Food<span className="text-amber-500">•</span>Drink
            </h2>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-on-surface mb-1">Selamat Datang!</h2>
            <p className="text-on-surface-variant text-sm">Masuk ke akun Anda untuk melanjutkan</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1.5">Email / Username</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" style={{ fontSize: '20px' }}>
                  alternate_email
                </span>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@brewandbloom.id"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1.5">Password / PIN</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" style={{ fontSize: '20px' }}>
                  lock
                </span>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password atau PIN"
                  required
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/50 cursor-pointer"
                />
                <span className="text-xs text-on-surface-variant">Ingat Saya</span>
              </label>
              <Link to="/forgot-password" className="text-xs text-primary hover:underline font-medium">
                Lupa Password?
              </Link>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700">
                <span className="material-symbols-outlined flex-shrink-0 mt-0.5" style={{ fontSize: '18px' }}>error</span>
                <p className="text-xs leading-relaxed">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3 px-6 rounded-xl bg-primary text-on-primary font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-primary/30"
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Masuk...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>login</span>
                  Masuk
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-on-surface-variant">
            Belum punya akun pelanggan?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">Daftar Sekarang</Link>
          </p>

          {/* Quick demo buttons */}
          <div className="mt-8 pt-6 border-t border-outline-variant">
            <p className="text-center text-xs text-on-surface-variant mb-3">Login Cepat Demo</p>
            <div className="grid grid-cols-5 gap-2">
              {DEMO_CREDENTIALS.map((cred) => (
                <button
                  key={cred.role}
                  onClick={() => fillDemo(cred)}
                  title={`${cred.label}: ${cred.email}`}
                  className={`${cred.color} text-white rounded-xl py-2 flex flex-col items-center gap-1 transition-all active:scale-95`}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{cred.icon}</span>
                  <span className="text-[9px] font-medium leading-tight">{cred.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
