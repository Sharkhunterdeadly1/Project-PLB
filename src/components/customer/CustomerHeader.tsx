import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { getDefaultDashboardPath } from '../../utils/rbac';

interface CustomerHeaderProps {
  onSearchClick?: () => void;
  serviceType?: 'dine-in' | 'takeaway';
  onToggleServiceType?: () => void;
}

export const CustomerHeader: React.FC<CustomerHeaderProps> = ({
  onSearchClick,
  serviceType = 'dine-in',
  onToggleServiceType,
}) => {
  const { cartTotalCount } = useCafe();
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const dashboardPath = currentUser ? getDefaultDashboardPath(currentUser.role) : '/login';

  return (
    <header className="fixed top-0 w-full z-50 pt-safe bg-surface/90 backdrop-blur-xl shadow-[0_4px_20px_-4px_rgba(65,35,17,0.06)] transition-all">
      <div className="max-w-7xl mx-auto h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-space-sm">
        {/* Brand Logo & Title */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-rose-500 to-emerald-600 shadow-md group-hover:scale-105 transition-transform flex items-center justify-center">
            <img
              src="/linna-logo.png"
              alt="Brew & Bloom"
              className="w-full h-full rounded-full object-cover bg-black"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline-sm text-lg sm:text-xl font-extrabold text-primary tracking-tight leading-none">
              Brew &amp; Bloom
            </span>
            <span className="font-label-sm text-[11px] text-on-surface-variant font-normal leading-tight hidden xs:inline-block">
              A Little Pause, A Lot of Happiness
            </span>
          </div>
        </Link>

        {/* Customer Navigation: Home, Menu, Cart, Reservations, My Orders, Profile */}
        <nav className="hidden md:flex items-center gap-5">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `font-label-md text-label-md transition-colors py-1 ${
                isActive ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/menu"
            className={({ isActive }) =>
              `font-label-md text-label-md transition-colors py-1 ${
                isActive ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
              }`
            }
          >
            Menu
          </NavLink>
          <NavLink
            to="/checkout"
            className={({ isActive }) =>
              `font-label-md text-label-md transition-colors py-1 ${
                isActive ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
              }`
            }
          >
            Cart {cartTotalCount > 0 && `(${cartTotalCount})`}
          </NavLink>
          <NavLink
            to="/reservasi"
            className={({ isActive }) =>
              `font-label-md text-label-md transition-colors py-1 ${
                isActive ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
              }`
            }
          >
            Reservations
          </NavLink>
          {isAuthenticated && currentUser?.role === 'customer' && (
            <>
              <NavLink
                to="/customer/orders"
                className={({ isActive }) =>
                  `font-label-md text-label-md transition-colors py-1 ${
                    isActive ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                My Orders
              </NavLink>
              <NavLink
                to="/customer/profile"
                className={({ isActive }) =>
                  `font-label-md text-label-md transition-colors py-1 ${
                    isActive ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                Profile
              </NavLink>
            </>
          )}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleServiceType}
            className="min-h-[38px] px-3 sm:px-3.5 py-1.5 bg-secondary-container/60 hover:bg-secondary-container text-on-secondary-container rounded-full flex items-center gap-1.5 transition-all text-xs font-semibold active:scale-95"
            type="button"
            title="Klik untuk beralih mode layanan"
          >
            <span className="material-symbols-outlined text-[16px]">
              {serviceType === 'dine-in' ? 'storefront' : 'takeout_dining'}
            </span>
            <span className="capitalize hidden xs:inline">{serviceType === 'dine-in' ? 'Dine-in' : 'Takeaway'}</span>
            <span className="material-symbols-outlined text-[14px]">swap_horiz</span>
          </button>

          <button
            onClick={onSearchClick || (() => navigate('/menu'))}
            aria-label="Pencarian"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-primary hover:bg-surface-container rounded-full transition-colors"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px] sm:text-[22px]">search</span>
          </button>

          <Link
            to="/checkout"
            aria-label="Keranjang Pesanan"
            className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-primary hover:bg-surface-container rounded-full transition-colors"
          >
            <span className="material-symbols-outlined text-[20px] sm:text-[22px]">local_mall</span>
            {cartTotalCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-tertiary text-on-tertiary rounded-full font-label-sm text-[10px] flex items-center justify-center font-bold animate-soft-pulse">
                {cartTotalCount}
              </span>
            )}
          </Link>

          <Link
            to={dashboardPath}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-on-primary hover:bg-primary-container transition-all shadow-sm text-xs font-semibold"
            title={currentUser ? `Dashboard (${currentUser.role})` : 'Masuk / Login'}
          >
            <span className="material-symbols-outlined text-[16px]">
              {currentUser ? 'dashboard' : 'login'}
            </span>
            <span className="hidden sm:inline">
              {currentUser ? (currentUser.role === 'customer' ? 'Akun Saya' : 'Dashboard') : 'Login'}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};
