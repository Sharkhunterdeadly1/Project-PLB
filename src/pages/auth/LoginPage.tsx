import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getDefaultDashboardPath } from '../../utils/rbac';

interface DemoCredential {
  role: string;
  label: string;
  email: string;
  password: string;
  color: string;
  icon: string;
}

const DEMO_CREDENTIALS: DemoCredential[] = [
  { role: 'customer', label: 'Customer', email: 'pelanggan@brewandbloom.id', password: 'password123', color: 'bg-emerald-600 hover:bg-emerald-700', icon: 'person' },
  { role: 'cashier', label: 'Cashier', email: 'kasir@brewandbloom.id', password: 'kasir123', color: 'bg-blue-600 hover:bg-blue-700', icon: 'point_of_sale' },
  { role: 'barista', label: 'Barista', email: 'barista@brewandbloom.id', password: 'barista123', color: 'bg-amber-600 hover:bg-amber-700', icon: 'coffee' },
  { role: 'manager', label: 'Gen. Manager', email: 'manager@brewandbloom.id', password: 'manager123', color: 'bg-violet-600 hover:bg-violet-700', icon: 'manage_accounts' },
  { role: 'owner', label: 'Owner', email: 'owner@brewandbloom.id', password: 'owner123', color: 'bg-rose-600 hover:bg-rose-700', icon: 'star' },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, currentUser, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg] = useState<string>((location.state as { message?: string })?.message || '');

  // Automatically redirect if user is already authenticated
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      navigate(getDefaultDashboardPath(currentUser.role), { replace: true });
    }
  }, [isAuthenticated, currentUser, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Mohon masukkan alamat email akun Anda.');
      return;
    }
    if (!trimmedEmail.includes('@') && trimmedEmail.length < 3) {
      setError('Format email tidak valid.');
      return;
    }
    if (!password.trim()) {
      setError('Kata sandi wajib diisi.');
      return;
    }

    const res = await login(trimmedEmail, password, rememberMe);
    if (res.success && res.user) {
      navigate(res.redirectPath || getDefaultDashboardPath(res.user.role), { replace: true });
      return;
    }

    setError(res.error || 'Login gagal. Periksa kembali email dan kata sandi Anda.');
  };

  const fillDemo = (cred: DemoCredential) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* LEFT BRAND PANEL */}
      <div
        className="relative lg:w-[45%] flex flex-col items-center justify-center px-8 py-12 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #2f1405 0%, #412311 50%, #1c1c18 100%)' }}
      >
        <div
          className="absolute top-[-80px] left-[-80px] w-64 h-64 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }}
        />
        <div
          className="absolute bottom-[-60px] right-[-60px] w-56 h-56 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #546343, transparent)' }}
        />

        <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
          <Link to="/" className="mb-5 p-1 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-emerald-500 shadow-lg hover:scale-105 transition-transform">
            <div className="bg-black rounded-full p-1">
              <img src="/linna-logo.png" alt="Brew & Bloom Café" className="w-20 h-20 rounded-full object-cover" />
            </div>
          </Link>
          <h1 className="font-headline-md text-3xl font-bold text-white mb-1">
            Brew &amp; Bloom Café
          </h1>
          <p className="text-amber-200/80 text-xs uppercase tracking-widest mb-3">
            Role-Based Management Portal
          </p>
          <p className="text-stone-300 text-xs leading-relaxed mb-7">
            Masuk menggunakan akun terdaftar Anda. Sistem akan otomatis mengarahkan Anda ke dashboard sesuai peran (Owner, General Manager, Cashier, Barista, atau Customer).
          </p>

          {/* Demo credential autofill helper */}
          <div className="w-full space-y-2">
            <p className="text-amber-200/60 text-[11px] uppercase tracking-widest mb-2 font-semibold">
              Isi Otomatis Akun Uji (5 Role)
            </p>
            {DEMO_CREDENTIALS.map((cred) => (
              <button
                key={cred.role}
                type="button"
                onClick={() => fillDemo(cred)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 transition-all text-left group"
              >
                <span
                  className={`material-symbols-outlined w-7 h-7 rounded-lg flex items-center justify-center text-white ${cred.color} shrink-0`}
                  style={{ fontSize: '16px' }}
                >
                  {cred.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-semibold">{cred.label}</p>
                  <p className="text-stone-400 text-[11px] truncate">{cred.email}</p>
                </div>
                <span className="material-symbols-outlined text-stone-400 group-hover:text-white transition-colors" style={{ fontSize: '16px' }}>
                  arrow_forward
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT LOGIN FORM PANEL */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-surface">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8 lg:hidden">
            <img src="/linna-logo.png" alt="Brew & Bloom" className="w-16 h-16 rounded-full object-cover bg-black mb-3 shadow" />
            <h2 className="font-headline-sm text-xl font-bold text-primary">Brew &amp; Bloom Café</h2>
          </div>

          <div className="mb-7">
            <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
              Autentikasi Terpadu
            </span>
            <h2 className="font-headline-md text-2xl sm:text-3xl font-bold text-primary mt-1">
              Masuk ke Sistem
            </h2>
            <p className="text-on-surface-variant text-sm mt-1">
              Role dan hak akses ditentukan langsung oleh akun terautentikasi Anda.
            </p>
          </div>

          {infoMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-secondary-container/40 border border-secondary/30 text-on-secondary-container text-xs font-medium">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleLogin} noValidate className="space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-primary mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" style={{ fontSize: '20px' }}>
                  mail
                </span>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@brewandbloom.id"
                  autoComplete="email"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-primary mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" style={{ fontSize: '20px' }}>
                  lock
                </span>
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi Anda"
                  autoComplete="current-password"
                  required
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/50 cursor-pointer"
                />
                <span className="text-xs text-on-surface-variant">Ingat Saya (Simpan Sesi)</span>
              </label>
              <Link to="/forgot-password" className="text-xs text-primary hover:underline font-semibold">
                Lupa Kata Sandi?
              </Link>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2.5 p-3.5 rounded-xl bg-error-container/60 border border-error/30 text-on-error-container">
                <span className="material-symbols-outlined shrink-0 mt-0.5" style={{ fontSize: '18px' }}>error</span>
                <p className="text-xs leading-relaxed font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-xl bg-primary text-on-primary font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-md"
            >
              {isLoading ? (
                <span>Memverifikasi Akun...</span>
              ) : (
                <>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>login</span>
                  <span>Masuk ke Akun</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-xs text-on-surface-variant">
            <span>
              Pelanggan baru?{' '}
              <Link to="/register" className="text-primary font-bold hover:underline">
                Daftar Akun
              </Link>
            </span>
            <Link to="/" className="text-secondary font-semibold hover:underline">
              ← Kembali ke Beranda
            </Link>
          </div>

          <p className="mt-6 text-[11px] text-outline bg-surface-container-low p-3 rounded-xl border border-outline-variant/30 leading-relaxed">
            <strong>Catatan Simulasi Frontend:</strong> Autentikasi saat ini menggunakan simulasi lokal pada browser. Integrasi backend JWT/session HTTP-only disiapkan melalui antarmuka <code className="font-mono">AuthContext</code>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
