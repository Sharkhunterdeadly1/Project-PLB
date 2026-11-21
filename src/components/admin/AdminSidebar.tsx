import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';

interface AdminSidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const { currentUser, currentRole, orders, setCurrentRole, addToast } = useCafe();
  const navigate = useNavigate();

  // Count active pending orders
  const activeOrdersCount = orders.filter((o) => o.status === 'menunggu' || o.status === 'proses').length;

  const navItems = [
    { to: '/admin', label: 'Ringkasan Operasional', icon: 'space_dashboard', end: true },
    { to: '/admin/pesanan', label: 'Manajemen Pesanan', icon: 'receipt_long', badge: activeOrdersCount },
    { to: '/admin/menu', label: 'Manajemen Menu & Katalog', icon: 'restaurant_menu' },
    { to: '/admin/reservasi', label: 'Manajemen Reservasi Meja', icon: 'table_restaurant' },
    { to: '/admin/laporan', label: 'Laporan & Analitik Keuangan', icon: 'analytics' },
    { to: '/admin/staf', label: 'Hak Akses & Manajemen Staf', icon: 'badge' },
    { to: '/admin/audit-void', label: 'Log Audit Void Pesanan', icon: 'verified_user' },
    { to: '/admin/pengaturan', label: 'Pengaturan Kedai & Profil', icon: 'storefront' },
  ];

  const handleLogout = () => {
    setCurrentRole('customer');
    addToast({
      type: 'info',
      title: 'Logout Berhasil',
      message: 'Anda telah keluar dari back-office dan beralih ke website publik.',
    });
    navigate('/');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-surface-container-low shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between transition-transform duration-300 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Logo & Brand Header */}
          <div className="px-space-lg py-5 flex items-center justify-between border-b border-surface-container-high/60">
            <Link to="/admin" className="flex items-center gap-space-sm group">
              <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-rose-500 to-fuchsia-600 shadow-md group-hover:scale-105 transition-transform flex items-center justify-center">
                <img
                  src="/linna-logo.png"
                  alt="Linna Food•Drink"
                  className="w-full h-full rounded-full object-cover bg-black"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-headline-sm text-headline-sm text-primary tracking-tight truncate">
                  Linna Food•Drink
                </span>
                <span className="font-label-sm text-[11px] text-secondary uppercase tracking-wider font-bold">
                  Admin Back-Office
                </span>
              </div>
            </Link>

            {/* Mobile Close Button */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden text-outline hover:text-primary p-1"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Nav Section Label */}
          <div className="px-space-md pt-4 pb-1">
            <div className="px-space-sm font-label-sm text-[11px] uppercase tracking-wider text-on-surface-variant/70 font-bold">
              Menu Utama Operasional
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-space-md space-y-1 overflow-y-auto no-scrollbar">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl font-label-md text-label-md transition-all ${
                    isActive
                      ? 'bg-primary-container text-on-primary font-bold shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-tertiary text-on-tertiary text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Card & Quick Actions at Bottom */}
        <div className="p-space-md border-t border-surface-container-high/80 bg-surface-container-low">
          {/* Active Shift Indicator */}
          <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
              <span>Shift Siang Aktif</span>
            </div>
            <span className="uppercase text-[10px] font-bold text-secondary">Online</span>
          </div>

          {/* User profile info */}
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-surface-container-lowest border border-outline-variant/30">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-[12px] shrink-0">
                {currentUser?.name?.charAt(0) || 'A'}
              </div>
              <div className="min-w-0">
                <p className="font-label-sm text-[12px] font-bold text-primary truncate">
                  {currentUser?.name || 'Administrator'}
                </p>
                <p className="font-body-sm text-[10px] text-on-surface-variant truncate capitalize">
                  {currentUser?.roleTitle || currentRole}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-surface-container transition-colors shrink-0"
              title="Keluar ke Website Publik"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
