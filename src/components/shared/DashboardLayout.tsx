import React, { useState, useMemo } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  ClipboardList,
  Coffee,
  FolderTree,
  Boxes,
  Truck,
  Wallet,
  CalendarClock,
  Users,
  UserCog,
  BarChart3,
  ShieldCheck,
  Settings,
  Clock,
  Receipt,
  UserCircle,
  Flame,
  CheckCircle2,
  History,
  Home,
  ShoppingBag,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { Permission, UserRole } from '../../types';
import { ROLE_META } from '../../utils/rbac';
import { ToastContainer } from '../common/ToastContainer';

export type DashboardRole = UserRole;

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: Permission;
  badgeCount?: number;
  end?: boolean;
}

interface DashboardLayoutProps {
  role?: DashboardRole;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ role: propRole, children }) => {
  const { currentUser, logout, hasPermission } = useAuth();
  const { orders, inventory, reservations, activeShift, addToast } = useCafe();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const effectiveRole: UserRole = currentUser?.role || propRole || 'customer';
  const roleMeta = ROLE_META[effectiveRole];

  const pendingOrdersCount = orders.filter((o) => o.status === 'menunggu').length;
  const preparingOrdersCount = orders.filter((o) => o.status === 'proses').length;
  const readyOrdersCount = orders.filter((o) => o.status === 'siap').length;
  const activeKitchenCount = pendingOrdersCount + preparingOrdersCount;
  const lowStockCount = inventory.filter((i) => i.currentStock <= i.minThreshold).length;
  const pendingReservationsCount = reservations.filter((r) => r.status === 'menunggu').length;

  const navItemsByRole: Record<UserRole, NavItem[]> = useMemo(
    () => ({
      owner: [
        { label: 'Overview', path: '/owner/dashboard', icon: LayoutDashboard, permission: 'dashboard:owner', end: true },
        { label: 'POS', path: '/owner/pos', icon: CreditCard, permission: 'pos:access' },
        { label: 'Orders', path: '/owner/orders', icon: ClipboardList, permission: 'orders:view_all', badgeCount: activeKitchenCount },
        { label: 'Menu', path: '/owner/menu', icon: Coffee, permission: 'menu:manage' },
        { label: 'Categories', path: '/owner/categories', icon: FolderTree, permission: 'category:manage' },
        { label: 'Inventory', path: '/owner/inventory', icon: Boxes, permission: 'inventory:view', badgeCount: lowStockCount },
        { label: 'Suppliers', path: '/owner/suppliers', icon: Truck, permission: 'supplier:manage' },
        { label: 'Expenses', path: '/owner/expenses', icon: Wallet, permission: 'expenses:view' },
        { label: 'Reservations', path: '/owner/reservations', icon: CalendarClock, permission: 'reservations:view', badgeCount: pendingReservationsCount },
        { label: 'Customers', path: '/owner/customers', icon: Users, permission: 'customers:view' },
        { label: 'Staff', path: '/owner/staff', icon: UserCog, permission: 'staff:view' },
        { label: 'Reports', path: '/owner/reports', icon: BarChart3, permission: 'reports:financial' },
        { label: 'Audit', path: '/owner/audit', icon: ShieldCheck, permission: 'audit:view_all' },
        { label: 'Settings', path: '/owner/settings', icon: Settings, permission: 'settings:business_security' },
      ],
      manager: [
        { label: 'Overview', path: '/manager/dashboard', icon: LayoutDashboard, permission: 'dashboard:manager', end: true },
        { label: 'Orders', path: '/manager/orders', icon: ClipboardList, permission: 'orders:view_all', badgeCount: activeKitchenCount },
        { label: 'Menu', path: '/manager/menu', icon: Coffee, permission: 'menu:manage' },
        { label: 'Inventory', path: '/manager/inventory', icon: Boxes, permission: 'inventory:view', badgeCount: lowStockCount },
        { label: 'Suppliers', path: '/manager/suppliers', icon: Truck, permission: 'supplier:manage' },
        { label: 'Reservations', path: '/manager/reservations', icon: CalendarClock, permission: 'reservations:view', badgeCount: pendingReservationsCount },
        { label: 'Staff', path: '/manager/staff', icon: UserCog, permission: 'staff:view' },
        { label: 'Attendance', path: '/manager/attendance', icon: Clock, permission: 'staff:attendance' },
        { label: 'Operational Reports', path: '/manager/reports', icon: BarChart3, permission: 'reports:operational' },
        { label: 'Customers', path: '/manager/customers', icon: Users, permission: 'customers:view' },
      ],
      cashier: [
        { label: 'Dashboard', path: '/cashier/dashboard', icon: LayoutDashboard, permission: 'dashboard:cashier', end: true },
        { label: 'POS', path: '/cashier/pos', icon: CreditCard, permission: 'pos:access' },
        { label: 'Transactions', path: '/cashier/transactions', icon: Receipt, permission: 'orders:view_all' },
        { label: 'Orders', path: '/cashier/orders', icon: ClipboardList, permission: 'orders:view_all', badgeCount: activeKitchenCount },
        { label: 'Reservations', path: '/cashier/reservations', icon: CalendarClock, permission: 'reservations:checkin', badgeCount: pendingReservationsCount },
        { label: 'Shift', path: '/cashier/shift', icon: Clock, permission: 'pos:shift_manage' },
        { label: 'Profile', path: '/cashier/profile', icon: UserCircle },
      ],
      barista: [
        { label: 'Dashboard', path: '/barista/dashboard', icon: LayoutDashboard, permission: 'dashboard:barista', end: true },
        { label: 'Order Queue', path: '/barista/queue', icon: ClipboardList, permission: 'orders:view_kitchen', badgeCount: pendingOrdersCount },
        { label: 'Preparing', path: '/barista/preparing', icon: Flame, permission: 'orders:view_kitchen', badgeCount: preparingOrdersCount },
        { label: 'Ready Orders', path: '/barista/ready', icon: CheckCircle2, permission: 'orders:view_kitchen', badgeCount: readyOrdersCount },
        { label: 'Order History', path: '/barista/history', icon: History, permission: 'orders:view_kitchen' },
        { label: 'Profile', path: '/barista/profile', icon: UserCircle },
      ],
      customer: [
        { label: 'Home', path: '/', icon: Home, end: true },
        { label: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard, permission: 'dashboard:customer', end: true },
        { label: 'Menu', path: '/menu', icon: Coffee },
        { label: 'Cart', path: '/checkout', icon: ShoppingBag },
        { label: 'Reservations', path: '/reservasi', icon: CalendarClock },
        { label: 'My Orders', path: '/customer/orders', icon: ClipboardList, permission: 'orders:view_own' },
        { label: 'Profile', path: '/customer/profile', icon: UserCircle },
      ],
    }),
    [activeKitchenCount, lowStockCount, pendingReservationsCount, pendingOrdersCount, preparingOrdersCount, readyOrdersCount]
  );

  // Filter sidebar strictly by permission so hidden items never appear for unauthorized roles
  const visibleNavItems = navItemsByRole[effectiveRole].filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const activeNav = visibleNavItems.find((item) => location.pathname === item.path);

  const notifications = useMemo(() => {
    const items: { id: string; title: string; desc: string; time: string; path: string; tone: string }[] = [];
    if (effectiveRole === 'barista' || effectiveRole === 'cashier' || effectiveRole === 'manager' || effectiveRole === 'owner') {
      orders
        .filter((o) => o.status === 'menunggu' || o.status === 'proses')
        .slice(0, 3)
        .forEach((o) => {
          items.push({
            id: o.id,
            title: `${o.orderNumber} • ${o.customerName}`,
            desc: `${o.items.length} item (${o.status.toUpperCase()})`,
            time: o.createdAt,
            path:
              effectiveRole === 'barista'
                ? '/barista/queue'
                : effectiveRole === 'cashier'
                ? '/cashier/orders'
                : effectiveRole === 'manager'
                ? '/manager/orders'
                : '/owner/orders',
            tone: o.status === 'menunggu' ? 'text-amber-700 bg-amber-50' : 'text-blue-700 bg-blue-50',
          });
        });
    }
    if ((effectiveRole === 'owner' || effectiveRole === 'manager') && lowStockCount > 0) {
      items.push({
        id: 'notif-stock',
        title: `${lowStockCount} Bahan Stok Menipis`,
        desc: 'Perlu pengecekan & restock segera',
        time: 'Hari ini',
        path: effectiveRole === 'owner' ? '/owner/inventory' : '/manager/inventory',
        tone: 'text-red-700 bg-red-50',
      });
    }
    if (effectiveRole === 'customer') {
      orders
        .filter((o) => o.customerId === currentUser?.id && o.status !== 'selesai' && o.status !== 'void')
        .slice(0, 3)
        .forEach((o) => {
          items.push({
            id: o.id,
            title: `Pesanan ${o.orderNumber}`,
            desc: `Status saat ini: ${o.status.toUpperCase()}`,
            time: o.createdAt,
            path: '/customer/orders',
            tone: 'text-emerald-700 bg-emerald-50',
          });
        });
    }
    return items;
  }, [effectiveRole, orders, lowStockCount, currentUser]);

  const handleLogout = () => {
    logout();
    addToast({
      type: 'info',
      title: 'Berhasil Keluar',
      message: 'Sesi Anda telah ditutup dengan aman.',
    });
    navigate('/login');
  };

  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-surface-container-lowest">
      {/* Brand + Role Header */}
      <div className={`px-5 py-6 bg-gradient-to-br ${roleMeta.accentGradient} text-white`}>
        <div className="flex items-center justify-between gap-2">
          <Link to={roleMeta.dashboardPath} className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full p-0.5 bg-white/25 shrink-0">
              <img
                src="/linna-logo.png"
                alt="Brew & Bloom"
                className="w-full h-full rounded-full object-cover bg-black"
              />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-base text-white truncate leading-tight">
                Brew &amp; Bloom
              </p>
              <p className="text-[13px] text-white/75 truncate mt-0.5">{roleMeta.shortLabel} Workspace</p>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-white"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role status pill */}
        <div className="mt-4 flex items-center justify-between text-[13px] bg-white/10 border border-white/15 rounded-xl px-3.5 py-2 backdrop-blur-sm">
          <span className="flex items-center gap-2 font-medium text-white/90">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            {effectiveRole === 'cashier'
              ? activeShift
                ? 'Shift Kasir Aktif'
                : 'Shift Belum Dibuka'
              : `${currentUser?.shift || 'Operasional'} Aktif`}
          </span>
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-5 overflow-y-auto no-scrollbar space-y-1">
        <p className="px-4 pb-2 text-[11px] font-bold uppercase tracking-wider text-outline">
          Navigasi {roleMeta.shortLabel}
        </p>
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium transition-all ${
                  isActive
                    ? 'bg-primary text-on-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-primary'
                }`
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-tertiary text-on-tertiary text-[12px] font-bold shrink-0">
                  {item.badgeCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Profile Footer & Logout */}
      <div className="p-4 border-t border-outline-variant/40 bg-surface-container-low/60 space-y-3">
        {currentUser && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30">
            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full object-cover shrink-0 border border-outline-variant/40"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-base shrink-0">
                {currentUser.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-bold text-primary truncate leading-tight">{currentUser.name}</p>
              <p className="text-[12px] text-on-surface-variant truncate mt-0.5">{currentUser.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-error hover:bg-error-container/50 transition-colors text-[14px] font-bold border border-error/20"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar dari Sesi</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 shrink-0 border-r border-outline-variant/40 sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[88vw] h-full shadow-2xl">
            <SidebarBody />
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Breadcrumb, Notification & Profile */}
        <header className="sticky top-0 z-30 h-16 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/30 px-5 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary"
              aria-label="Buka Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-[13px] text-on-surface-variant min-w-0">
              <Link to={roleMeta.dashboardPath} className="hover:text-primary font-semibold truncate">
                {roleMeta.shortLabel}
              </Link>
              <ChevronRight className="w-4 h-4 shrink-0 text-outline" />
              <span className="font-bold text-primary truncate text-[14px]">
                {activeNav?.label || roleMeta.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Role Badge */}
            <span
              className={`hidden sm:inline-flex items-center px-3 py-1 rounded-full text-[13px] font-bold border ${roleMeta.badgeColor}`}
            >
              {roleMeta.shortLabel}
            </span>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative w-10 h-10 rounded-full bg-surface-container-lowest border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                aria-label="Notifikasi"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-error ring-2 ring-surface" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-96 bg-surface-container-lowest rounded-2xl shadow-xl border border-outline-variant/40 p-4 z-50 space-y-2 animate-scale-up">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
                    <span className="text-[14px] font-bold text-primary">Notifikasi Sistem</span>
                    <span className="text-[12px] font-bold px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container">
                      {notifications.length} Baru
                    </span>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-[14px] text-on-surface-variant py-5 text-center">
                      Tidak ada notifikasi baru saat ini.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(n.path);
                          }}
                          className="w-full text-left p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-bold text-primary truncate">{n.title}</span>
                            <span className="text-[12px] text-outline shrink-0">{n.time}</span>
                          </div>
                          <span className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-md text-[12px] font-semibold ${n.tone}`}>
                            {n.desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick POS shortcut for Cashier & Owner */}
            {(effectiveRole === 'cashier' || effectiveRole === 'owner') && (
              <Link
                to={effectiveRole === 'cashier' ? '/cashier/pos' : '/owner/pos'}
                className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-on-primary text-[13px] font-bold hover:bg-primary-container transition-all shadow-sm"
              >
                <CreditCard className="w-4 h-4" />
                <span>Buka POS</span>
              </Link>
            )}

            {/* User Avatar */}
            <div className="flex items-center gap-2">
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-9 h-9 rounded-full object-cover border border-outline-variant/40"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-[14px]">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>

      <ToastContainer />
    </div>
  );
};

export default DashboardLayout;
