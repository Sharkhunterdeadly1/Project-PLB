import React from 'react';
import { Link } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';

export const CustomerFooter: React.FC = () => {
  const { settings } = useCafe();

  return (
    <footer className="w-full bg-surface-container-low border-t border-surface-container-high py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="md:col-span-2 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-secondary-container flex items-center justify-center text-on-secondary-container">
              <span className="material-symbols-outlined text-[22px]">local_florist</span>
            </div>
            <span className="font-headline-sm text-headline-sm text-primary tracking-tight">
              {settings.storeName}
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm leading-relaxed">
            {settings.tagline} — Ruang jeda tenang di tengah kota dengan sajian specialty coffee, artisan bakery, dan harmoni botani alami.
          </p>
          <div className="flex items-center gap-3 text-secondary mt-2">
            <span className="font-label-sm text-[12px] flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">pin_drop</span>
              {settings.address}
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-2.5">
          <h4 className="font-label-lg text-label-lg font-bold text-primary">Navigasi Kedai</h4>
          <Link to="/" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
            Beranda Editorial
          </Link>
          <Link to="/menu" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
            Katalog Menu Digital
          </Link>
          <Link to="/reservasi" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
            Reservasi Meja
          </Link>
          <Link to="/checkout" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
            Keranjang &amp; Checkout
          </Link>
          <Link to="/admin" className="font-body-sm text-secondary hover:underline font-semibold">
            Sistem Kasir &amp; POS Back-Office
          </Link>
        </div>

        {/* Operating Hours */}
        <div className="flex flex-col gap-2.5">
          <h4 className="font-label-lg text-label-lg font-bold text-primary">Jam Operasional</h4>
          <p className="font-body-sm text-[13px] text-on-surface-variant flex items-center justify-between">
            <span>Senin — Kamis:</span>
            <span className="font-semibold text-primary">08:00 - 22:00</span>
          </p>
          <p className="font-body-sm text-[13px] text-on-surface-variant flex items-center justify-between">
            <span>Jumat — Sabtu:</span>
            <span className="font-semibold text-primary">07:30 - 23:30</span>
          </p>
          <p className="font-body-sm text-[13px] text-on-surface-variant flex items-center justify-between">
            <span>Minggu:</span>
            <span className="font-semibold text-primary">07:30 - 22:00</span>
          </p>
          <div className="mt-2 p-2.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
            <span>Kedai Buka &amp; Siap Melayani Dine-in &amp; Takeaway</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-surface-container-high/60 flex flex-col sm:flex-row items-center justify-between text-body-sm text-[12px] text-outline gap-2">
        <p>&copy; {new Date().getFullYear()} Brew &amp; Bloom Café. Seluruh hak cipta dilindungi.</p>
        <p className="font-serif italic">Crafted with botanical serenity &amp; artisanal coffee.</p>
      </div>
    </footer>
  );
};
