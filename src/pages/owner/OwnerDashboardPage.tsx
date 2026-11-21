import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const OwnerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { orders, menuItems, staffList, voidLogs, settings } = useCafe();

  // Summary Metrics
  const validOrders = orders.filter(o => o.status !== 'void');
  const completedOrders = orders.filter(o => o.status === 'selesai');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const activeMenuCount = menuItems.filter(m => m.available).length;
  const totalStaffCount = staffList.length;

  // Top 5 best seller items
  const topProducts = [...menuItems]
    .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
    .slice(0, 5);

  // Payment methods breakdown
  const paymentStats = orders.reduce<Record<string, number>>((acc, o) => {
    if (o.status !== 'void') {
      acc[o.paymentMethod] = (acc[o.paymentMethod] || 0) + o.total;
    }
    return acc;
  }, {});

  const totalPaymentSum = Object.values(paymentStats).reduce((a, b) => a + b, 0) || 1;

  const paymentLabels: Record<string, { label: string; icon: string; color: string }> = {
    qris:    { label: 'QRIS & E-Wallet', icon: 'qr_code_2', color: 'bg-emerald-500' },
    cash:    { label: 'Tunai Kasir',      icon: 'payments',  color: 'bg-blue-500' },
    kasir:   { label: 'Bayar di Kasir',  icon: 'point_of_sale', color: 'bg-amber-500' },
    card:    { label: 'Kartu Debit/Kredit', icon: 'credit_card', color: 'bg-purple-500' },
    ewallet: { label: 'Dompet Digital',  icon: 'account_balance_wallet', color: 'bg-rose-500' },
    va:      { label: 'Virtual Account', icon: 'account_balance', color: 'bg-indigo-500' },
  };

  return (
    <DashboardLayout role="owner">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Executive Banner Card */}
        <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-rose-900/40 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-rose-500/10 to-transparent pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
                <span className="material-symbols-outlined text-rose-300 text-3xl">shield_person</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Eksekutif Owner Portal
                  </h1>
                  <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-400/30">
                    Pemilik Usaha
                  </span>
                </div>
                <p className="text-sm text-stone-300 mt-1 max-w-xl">
                  Selamat datang kembali, <strong>{currentUser?.name || 'Owner'}</strong>. Pantau profitabilitas, kesehatan keuangan, dan pengawasan operasional Linna Food•Drink.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/admin/laporan"
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-semibold transition-all shadow flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base">analytics</span>
                Laporan Keuangan
              </Link>
              <Link
                to="/admin/audit-void"
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-semibold transition-all border border-white/20 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base">policy</span>
                Audit Void ({voidLogs.length})
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Big Executive KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Omset Terkumpul</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">monetization_on</span>
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-on-surface font-mono">
              {formatPrice(totalRevenue)}
            </p>
            <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 font-medium">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              {completedOrders.length} transaksi sukses
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Pesanan</span>
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">receipt_long</span>
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-on-surface font-mono">
              {orders.length}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">
              Rata-rata: {formatPrice(completedOrders.length ? Math.round(totalRevenue / completedOrders.length) : 0)} / transaksi
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Menu Aktif</span>
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">restaurant_menu</span>
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-on-surface font-mono">
              {activeMenuCount} <span className="text-sm font-normal text-on-surface-variant">/ {menuItems.length}</span>
            </p>
            <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">check_circle</span>
              Katalog siap jual
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Tim Staf</span>
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">groups</span>
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-on-surface font-mono">
              {totalStaffCount}
            </p>
            <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">verified</span>
              {staffList.filter(s => s.active).length} staf aktif bertugas
            </p>
          </div>
        </div>

        {/* Breakdown Payment & Top Selling Menu */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment Method Distribution */}
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-on-surface">Sebaran Metode Pembayaran</h3>
                <p className="text-xs text-on-surface-variant">Preferensi cara bayar pelanggan Linna Food•Drink</p>
              </div>
              <span className="material-symbols-outlined text-rose-600">pie_chart</span>
            </div>

            <div className="space-y-4 pt-2">
              {Object.entries(paymentStats).map(([method, amount]) => {
                const info = paymentLabels[method] || { label: method, icon: 'payment', color: 'bg-slate-500' };
                const pct = Math.round((amount / totalPaymentSum) * 100);
                return (
                  <div key={method} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-base text-on-surface-variant">{info.icon}</span>
                        <span className="font-semibold text-on-surface">{info.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-on-surface">{formatPrice(amount)}</span>
                        <span className="text-[11px] font-semibold text-on-surface-variant">({pct}%)</span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${info.color} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top 5 Best Sellers */}
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-on-surface">5 Menu Terlaris (Best Seller)</h3>
                <p className="text-xs text-on-surface-variant">Produk unggulan dengan volume penjualan tertinggi</p>
              </div>
              <Link to="/admin/menu" className="text-xs font-semibold text-rose-600 hover:text-rose-800">
                Katalog Menu →
              </Link>
            </div>

            <div className="space-y-3">
              {topProducts.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                      idx === 0 ? 'bg-amber-400 text-amber-950 shadow-sm' :
                      idx === 1 ? 'bg-slate-300 text-slate-900' :
                      idx === 2 ? 'bg-amber-700/30 text-amber-900' :
                      'bg-surface-container text-on-surface-variant'
                    }`}>
                      #{idx + 1}
                    </span>
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <p className="font-semibold text-sm text-on-surface leading-tight">{item.name}</p>
                      <p className="text-[11px] text-on-surface-variant">{item.categoryLabel} • {item.rating || 4.8} ★</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-sm text-rose-700">{formatPrice(item.price)}</p>
                    <p className="text-[11px] text-on-surface-variant font-medium">{item.salesCount || 0} terjual</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security & Audit Void Banner */}
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">verified_user</span>
            </div>
            <div>
              <h4 className="font-bold text-sm text-on-surface">Pengawasan Keamanan Kasir &amp; Void Log</h4>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Terdapat <strong>{voidLogs.length} catatan pembatalan nota</strong> yang tersimpan di sistem audit. PIN Anda (8821) memiliki akses otorisasi tertinggi.
              </p>
            </div>
          </div>
          <Link
            to="/admin/audit-void"
            className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-xl text-xs font-semibold transition-all border border-outline-variant/40 shrink-0"
          >
            Buka Log Audit Void →
          </Link>
        </div>

        {/* Executive Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            to="/admin/laporan"
            className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl hover:border-rose-300 hover:shadow-md transition-all flex flex-col items-center text-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <span className="material-symbols-outlined">bar_chart</span>
            </div>
            <span className="text-xs font-bold text-on-surface">Laporan Keuangan</span>
          </Link>

          <Link
            to="/admin/staf"
            className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl hover:border-rose-300 hover:shadow-md transition-all flex flex-col items-center text-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <span className="material-symbols-outlined">badge</span>
            </div>
            <span className="text-xs font-bold text-on-surface">Manajemen Staf</span>
          </Link>

          <Link
            to="/admin/menu"
            className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl hover:border-rose-300 hover:shadow-md transition-all flex flex-col items-center text-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <span className="material-symbols-outlined">restaurant_menu</span>
            </div>
            <span className="text-xs font-bold text-on-surface">Katalog Menu</span>
          </Link>

          <Link
            to="/admin/pengaturan"
            className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl hover:border-rose-300 hover:shadow-md transition-all flex flex-col items-center text-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <span className="material-symbols-outlined">settings</span>
            </div>
            <span className="text-xs font-bold text-on-surface">Pengaturan Kedai</span>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
};

