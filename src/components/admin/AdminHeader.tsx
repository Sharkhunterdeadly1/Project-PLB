import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { getDefaultDashboardPath } from '../../utils/rbac';

interface AdminHeaderProps {
  onToggleMobileSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ onToggleMobileSidebar }) => {
  const { orders } = useCafe();
  const { currentUser, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  const recentOrders = orders.slice(0, 3);
  const roleDashboard = getDefaultDashboardPath(currentUser?.role);

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-72 h-16 z-30 bg-surface/90 backdrop-blur-xl border-b border-surface-container-high/80 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center text-primary hover:bg-surface-container"
          aria-label="Toggle Sidebar"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        <div className="hidden sm:flex items-center gap-2 text-body-sm text-on-surface-variant">
          <Link to={roleDashboard} className="hover:text-primary transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">dashboard</span>
            <span>Dashboard {currentUser?.role}</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-primary">Back-Office Console</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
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
                <span className="font-label-sm font-bold text-primary">Pemberitahuan Operasional</span>
                <span className="text-[10px] text-secondary font-bold bg-secondary-fixed px-1.5 py-0.5 rounded-full">
                  Live
                </span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto no-scrollbar">
                {recentOrders.map((o) => (
                  <div
                    key={o.id}
                    onClick={() => {
                      setShowNotifications(false);
                      navigate(currentUser?.role === 'owner' ? '/owner/orders' : '/manager/orders');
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

        {hasPermission('pos:access') && (
          <Link
            to={currentUser?.role === 'owner' ? '/owner/pos' : '/cashier/pos'}
            className="inline-flex items-center gap-1 px-3.5 sm:px-4 py-1.5 rounded-full bg-primary-container text-on-primary font-label-md text-[12px] sm:text-label-md hover:bg-primary transition-all font-semibold shrink-0"
          >
            <span className="material-symbols-outlined text-[16px] sm:text-[18px]">point_of_sale</span>
            <span>Buka POS</span>
          </Link>
        )}

        <div
          className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-[12px] shrink-0 shadow-sm"
          title={`${currentUser?.name || 'Staff'} (${currentUser?.role})`}
        >
          {currentUser?.name?.charAt(0) || 'A'}
        </div>
      </div>
    </header>
  );
};
