import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

type DashboardRole = 'cashier' | 'barista' | 'manager' | 'owner' | 'customer';

interface NavItem {
  label: string;
  path: string;
  icon: string;
}

interface DashboardLayoutProps {
  role: DashboardRole;
  children: React.ReactNode;
}

const NAV_ITEMS: Record<DashboardRole, NavItem[]> = {
  cashier: [
    { label: 'Dashboard', path: '/cashier/dashboard', icon: 'dashboard' },
    { label: 'Pesanan',   path: '/admin/pesanan',     icon: 'receipt_long' },
    { label: 'Meja',      path: '/admin/reservasi',   icon: 'table_restaurant' },
  ],
  barista: [
    { label: 'Kitchen Display', path: '/barista/dashboard', icon: 'kitchen' },
    { label: 'Pesanan',         path: '/admin/pesanan',     icon: 'receipt_long' },
  ],
  manager: [
    { label: 'Dashboard',  path: '/manager/dashboard', icon: 'dashboard' },
    { label: 'Pesanan',    path: '/admin/pesanan',     icon: 'receipt_long' },
    { label: 'Laporan',    path: '/admin/laporan',     icon: 'bar_chart' },
    { label: 'Staf',       path: '/admin/staf',        icon: 'group' },
    { label: 'Reservasi',  path: '/admin/reservasi',   icon: 'event_seat' },
  ],
  owner: [
    { label: 'Dashboard',   path: '/owner/dashboard',    icon: 'dashboard' },
    { label: 'Laporan',     path: '/admin/laporan',      icon: 'bar_chart' },
    { label: 'Staf',        path: '/admin/staf',         icon: 'group' },
    { label: 'Menu',        path: '/admin/menu',         icon: 'menu_book' },
    { label: 'Pengaturan',  path: '/admin/pengaturan',   icon: 'settings' },
    { label: 'Audit Void',  path: '/admin/audit-void',   icon: 'policy' },
  ],
  customer: [
    { label: 'Beranda',   path: '/',                    icon: 'home' },
    { label: 'Menu',      path: '/menu',                icon: 'menu_book' },
    { label: 'Reservasi', path: '/reservasi',           icon: 'event_seat' },
    { label: 'Dashboard', path: '/customer/dashboard',  icon: 'dashboard' },
  ],
};

const ROLE_LABELS: Record<DashboardRole, string> = {
  cashier:  'Kasir Dashboard',
  barista:  'Kitchen Display',
  manager:  'Manager Dashboard',
  owner:    'Owner Dashboard',
  customer: 'Customer Dashboard',
};

const ROLE_COLORS: Record<DashboardRole, string> = {
  cashier:  'from-blue-600 to-blue-800',
  barista:  'from-amber-600 to-amber-800',
  manager:  'from-violet-600 to-violet-800',
  owner:    'from-rose-600 to-rose-800',
  customer: 'from-emerald-600 to-emerald-800',
};

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ role, children }) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = NAV_ITEMS[role];
  const roleLabel = ROLE_LABELS[role];
  const gradient = ROLE_COLORS[role];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const currentPageLabel = navItems.find(n => location.pathname === n.path)?.label || roleLabel;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`p-5 bg-gradient-to-br ${gradient}`}>
        <div className="flex items-center gap-3 mb-3">
          <div className="p-0.5 rounded-full bg-white/20">
            <img src="/linna-logo.png" alt="Linna" className="w-10 h-10 rounded-full object-cover" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Linna Food•Drink</p>
            <p className="text-white/60 text-xs">{roleLabel}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-outline-variant">
        {currentUser && (
          <div className="flex items-center gap-3 mb-3">
            {currentUser.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold text-sm">{currentUser.name.charAt(0)}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-on-surface truncate">{currentUser.name}</p>
              <p className="text-xs text-on-surface-variant truncate">{currentUser.email}</p>
            </div>
          </div>
        )}
        <button onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 transition-colors text-sm font-medium">
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>logout</span>
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 flex-shrink-0 border-r border-outline-variant bg-surface-container-lowest">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 flex-shrink-0 bg-surface-container-lowest flex flex-col shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-40 flex items-center gap-3 px-4 py-3 bg-surface-container-lowest border-b border-outline-variant shadow-sm">
          <button onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>menu</span>
          </button>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-on-surface truncate">{currentPageLabel}</p>
          </div>
          {currentUser && (
            currentUser.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-primary font-bold text-sm">{currentUser.name.charAt(0)}</span>
              </div>
            )
          )}
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
