import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogOut, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDefaultDashboardPath, ROLE_META } from '../../utils/rbac';

export const UnauthorizedPage: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const state = (location.state as {
    attemptedPath?: string;
    requiredRoles?: string[];
    missingPermission?: string;
  }) || {};

  const homePath = currentUser ? getDefaultDashboardPath(currentUser.role) : '/login';
  const roleInfo = currentUser ? ROLE_META[currentUser.role] : null;

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-lg w-full bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-8 shadow-xl text-center space-y-6">
        <div className="w-20 h-20 rounded-2xl bg-error-container text-error flex items-center justify-center mx-auto shadow-sm">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-error-container text-on-error-container text-xs font-bold uppercase tracking-wider">
            403 • Akses Ditolak
          </span>
          <h1 className="font-headline-md text-2xl sm:text-3xl font-bold text-primary">
            Anda Tidak Memiliki Izin
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Halaman yang Anda coba buka dibatasi oleh kebijakan hak akses peran (Role-Based Access Control) Brew &amp; Bloom Café.
          </p>
        </div>

        <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30 text-left space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-on-surface-variant">Akun Aktif:</span>
            <span className="font-bold text-primary">{currentUser?.name || 'Belum Login'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-on-surface-variant">Peran Anda:</span>
            <span className="font-bold text-secondary capitalize">{roleInfo?.label || 'Tamu'}</span>
          </div>
          {state.attemptedPath && (
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">URL Tujuan:</span>
              <span className="font-mono text-error font-semibold">{state.attemptedPath}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to={homePath}
            className="flex-1 py-3 px-5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dashboard Saya</span>
          </Link>

          {currentUser?.role === 'customer' && (
            <Link
              to="/"
              className="py-3 px-5 rounded-xl bg-surface-container text-primary font-semibold text-sm hover:bg-surface-container-high transition-all flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>Beranda</span>
            </Link>
          )}

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="py-3 px-4 rounded-xl border border-outline-variant text-error hover:bg-error-container/30 font-semibold text-sm transition-all flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Ganti Akun</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
