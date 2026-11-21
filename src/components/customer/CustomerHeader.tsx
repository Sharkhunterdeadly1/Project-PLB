import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';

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
  const { cartTotalCount, currentUser, currentRole } = useCafe();
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 w-full z-50 pt-safe bg-surface/90 backdrop-blur-xl shadow-[0_4px_20px_-4px_rgba(65,35,17,0.06)] transition-all">
      <div className="max-w-7xl mx-auto h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-space-sm">
        {/* Brand Logo & Title */}
        <Link to="/" className="flex items-center gap-space-sm group">
          <div className="w-10 h-10 rounded-xl bg-secondary-container flex items-center justify-center text-on-secondary-container shadow-[0_2px_8px_-2px_rgba(90,56,37,0.04)] group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-[24px]">local_florist</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-space-xs">
              <span className="font-headline-sm text-headline-sm text-primary tracking-tight leading-none">
                Brew &amp; Bloom
              </span>
            </div>
            <span className="font-label-sm text-[11px] text-on-surface-variant font-normal leading-tight hidden xs:inline-block">
              A Little Pause, A Lot of Happiness
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className="font-label-md text-label-md text-primary hover:text-primary-container transition-colors py-1"
          >
            Beranda
          </Link>
          <Link
            to="/menu"
            className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors py-1"
          >
            Menu Digital
          </Link>
          <Link
            to="/reservasi"
            className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors py-1"
          >
            Reservasi Meja
          </Link>
          <Link
            to="/admin"
            className="font-label-md text-label-md text-secondary hover:text-on-secondary-container transition-colors py-1 flex items-center gap-1 font-semibold"
          >
            <span className="material-symbols-outlined text-[16px]">dashboard</span>
            Admin POS
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-space-xs">
          {/* Dine-in / Takeaway Selector Pill */}
          <button
            onClick={onToggleServiceType}
            className="min-h-[40px] px-3.5 py-1.5 bg-secondary-container/60 hover:bg-secondary-container text-on-secondary-container rounded-full flex items-center gap-1.5 transition-all text-label-sm font-semibold active:scale-95"
            type="button"
            title="Klik untuk beralih mode layanan"
          >
            <span className="material-symbols-outlined text-[16px]">
              {serviceType === 'dine-in' ? 'storefront' : 'takeout_dining'}
            </span>
            <span className="capitalize">{serviceType === 'dine-in' ? 'Dine-in' : 'Takeaway'}</span>
            <span className="material-symbols-outlined text-[14px]">swap_horiz</span>
          </button>

          {/* Search Trigger */}
          <button
            onClick={onSearchClick || (() => navigate('/menu'))}
            aria-label="Pencarian"
            className="w-10 h-10 flex items-center justify-center text-primary hover:bg-surface-container rounded-full transition-colors"
            type="button"
          >
            <span className="material-symbols-outlined text-[22px]">search</span>
          </button>

          {/* Cart Icon & Badge */}
          <Link
            to="/checkout"
            aria-label="Keranjang Pesanan"
            className="relative w-10 h-10 flex items-center justify-center text-primary hover:bg-surface-container rounded-full transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">local_mall</span>
            {cartTotalCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-tertiary text-on-tertiary rounded-full font-label-sm text-[10px] flex items-center justify-center font-bold animate-soft-pulse">
                {cartTotalCount}
              </span>
            )}
          </Link>

          {/* User / Admin Shortcut */}
          <Link
            to="/admin"
            className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors shadow-sm ml-1"
            title={currentUser ? `${currentUser.name} (${currentUser.roleTitle})` : 'Masuk ke Admin POS'}
          >
            <span className="material-symbols-outlined text-[18px]">
              {currentRole === 'customer' ? 'person' : 'shield_person'}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};
