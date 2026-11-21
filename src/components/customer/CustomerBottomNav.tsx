import React from 'react';
import { NavLink } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';

export const CustomerBottomNav: React.FC = () => {
  const { cartTotalCount } = useCafe();

  const navItems = [
    { to: '/', label: 'Beranda', icon: 'home' },
    { to: '/menu', label: 'Menu', icon: 'local_cafe' },
    { to: '/reservasi', label: 'Reservasi', icon: 'event_seat' },
    { to: '/checkout', label: 'Keranjang', icon: 'local_mall', badge: cartTotalCount },
    { to: '/admin', label: 'Admin', icon: 'admin_panel_settings' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 w-full z-40 pb-safe bg-surface-container-lowest/95 backdrop-blur-xl rounded-t-[28px] shadow-[0_-8px_30px_rgba(65,35,17,0.08)] border-t border-surface-container-high/60">
      <div className="flex justify-around items-center h-16 px-space-xs">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center min-w-[56px] min-h-[44px] transition-colors ${
                isActive
                  ? 'text-primary font-bold scale-105'
                  : 'text-on-surface-variant hover:text-primary font-normal'
              }`
            }
          >
            <span className="material-symbols-outlined text-[24px]">
              {item.icon}
            </span>
            <span className="font-label-sm text-[11px] mt-0.5">
              {item.label}
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-tertiary text-on-tertiary font-bold text-[9px] flex items-center justify-center">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
