import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';

interface AdminHeaderProps {
  onToggleMobileSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ onToggleMobileSidebar }) => {
  const { currentUser, orders, currentRole } = useCafe();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  // Recent notifications from orders
  const recentOrders = orders.slice(0, 3);

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-72 h-16 z-30 bg-surface/90 backdrop-blur-xl border-b border-surface-container-high/80 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center text-primary hover:bg-surface-container"
          aria-label="Toggle Sidebar"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        <div className="hidden sm:flex items-center gap-2 text-body-sm text-on-surface-variant">
          <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">home</span>
            <span>Web Publik</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-primary">Back-Office POS</span>
        </div>
      </div>

      {/* Right Controls: Search, Notifications, + POS Action, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Search Input on Desktop */}
        <div className="relative hidden md:block w-64 lg:w-72">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-outline">
            search
          </span>
          <input
            type="text"
            placeholder="Cari pesanan, meja, menu..."
            className="w-full pl-9 pr-3 py-1.5 rounded-full bg-surface-container-lowest font-body-sm text-body-sm text-on-surface placeholder:text-outline border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/30 transition-all"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                navigate('/admin/pesanan');
              }
            }}
          />
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative w-9 h-9 rounded-full bg-surface-container-lowest border border-outline-variant/30 flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
            title="Pemberitahuan Sistem"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error ring-2 ring-surface"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-2xl shadow-xl border border-outline-variant/30 p-3 z-50 flex flex-col gap-2 animate-slide-up">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
                <span className="font-label-sm font-bold text-primary">Pemberitahuan Dapur &amp; POS</span>
                <span className="text-[10px] text-secondary font-bold bg-secondary-fixed px-1.5 py-0.5 rounded-full">
                  Realtime
                </span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto no-scrollbar">
                {recentOrders.map((o) => (
                  <div
                    key={o.id}
                    onClick={() => {
                      setShowNotifications(false);
                      navigate('/admin/pesanan');
                    }}
                    className="p-2 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer text-left"
                  >
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-bold text-primary">{o.orderNumber}</span>
                      <span className="text-outline">{o.createdAt}</span>
                    </div>
                    <p className="font-body-sm text-[12px] text-on-surface truncate">
                      {o.customerName} ({o.items.length} item)
                    </p>
                    <span className="font-label-sm text-[10px] font-bold text-secondary uppercase">
                      Status: {o.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* + Pesanan Baru / POS Kasir Button */}
        <Link
          to="/checkout"
          className="inline-flex items-center gap-1 px-3.5 sm:px-4 py-1.5 rounded-full bg-primary-container text-on-primary font-label-md text-[12px] sm:text-label-md shadow-[0_2px_8px_-2px_rgba(90,56,37,0.04)] hover:bg-primary transition-all font-semibold shrink-0"
        >
          <span className="material-symbols-outlined text-[16px] sm:text-[18px]">add</span>
          <span className="hidden xs:inline">+ Pesanan Baru / Kasir POS</span>
          <span className="xs:hidden">+ POS</span>
        </Link>

        {/* User Avatar */}
        <div
          className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-[12px] shrink-0 shadow-sm"
          title={`${currentUser?.name || 'Admin'} (${currentRole})`}
        >
          {currentUser?.name?.charAt(0) || 'A'}
        </div>
      </div>
    </header>
  );
};
