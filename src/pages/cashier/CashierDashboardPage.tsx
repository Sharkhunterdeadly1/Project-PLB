import React from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Receipt,
  Clock,
  Wallet,
  ArrowRight,
  CheckCircle2,
  Hourglass,
  CalendarClock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { Order, OrderStatus } from '../../types';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  menunggu: { label: 'Menunggu', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  proses: { label: 'Diproses', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  siap: { label: 'Siap Saji', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  selesai: { label: 'Selesai', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  void: { label: 'Void', cls: 'bg-red-100 text-red-700 border-red-200' },
};

export const CashierDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { orders, tables, activeShift, shifts, reservations, updateOrderStatus } = useCafe();

  const validOrders = orders.filter((o) => o.status !== 'void');
  const todayRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === 'menunggu');
  const activeOrders = orders.filter((o) => o.status === 'menunggu' || o.status === 'proses' || o.status === 'siap');
  const latestClosedShift = shifts.find((s) => s.status === 'closed');

  const openingCash = activeShift ? activeShift.openingCash : latestClosedShift?.openingCash || 0;
  const closingOrExpectedCash = activeShift
    ? activeShift.expectedCash
    : latestClosedShift?.actualClosingCash || 0;

  const handleCompleteOrder = (order: Order) => {
    if (order.status === 'siap') {
      updateOrderStatus(order.id, 'selesai');
    }
  };

  return (
    <DashboardLayout role="cashier">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1500px] mx-auto">
        {/* POS-Oriented Hero Shortcut Banner */}
        <div className="bg-gradient-to-r from-sky-900 via-blue-900 to-slate-900 text-white rounded-3xl p-6 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-400/20 text-sky-200 border border-sky-300/30 uppercase">
                Front of House • Terminal Kasir
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  activeShift ? 'bg-emerald-500/25 text-emerald-200' : 'bg-amber-500/25 text-amber-200'
                }`}
              >
                {activeShift ? 'Shift Aktif' : 'Shift Belum Dibuka'}
              </span>
            </div>
            <h1 className="font-headline-md text-2xl sm:text-3xl font-bold">
              Halo, {currentUser?.name || 'Kasir'}!
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/80">
              Shift: <strong>{currentUser?.shift || 'Pagi'}</strong> • Layanan transaksi POS cepat, pembayaran tunai/QRIS/split, dan check-in reservasi.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/cashier/pos"
              className="px-5 py-3 bg-white text-blue-950 hover:bg-sky-50 rounded-2xl text-sm font-extrabold shadow-lg transition-all flex items-center gap-2"
            >
              <CreditCard className="w-5 h-5" />
              <span>Buka Terminal POS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/cashier/shift"
              className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl text-xs font-bold transition-all flex items-center gap-2"
            >
              <Clock className="w-4 h-4" />
              <span>{activeShift ? 'Tutup / Rekonsiliasi Shift' : 'Buka Shift Kasir'}</span>
            </Link>
          </div>
        </div>

        {/* KPI Cards: Transaksi, Pendapatan, Pesanan, Pending */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase">Transaksi Hari Ini</span>
              <Receipt className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-primary font-mono">{validOrders.length}</p>
            <p className="text-xs text-on-surface-variant mt-1">Nota lunas tercatat</p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase">Pendapatan Transaksi</span>
              <Wallet className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-700 font-mono">{formatPrice(todayRevenue)}</p>
            <p className="text-xs text-emerald-700 mt-1 font-medium">Akumulasi shift hari ini</p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-[11px] font-bold uppercase">Jumlah Pesanan</span>
              <CheckCircle2 className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-black text-primary font-mono">{orders.length}</p>
            <p className="text-xs text-on-surface-variant mt-1">{activeOrders.length} masih aktif di bar</p>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-amber-800 mb-2">
              <span className="text-[11px] font-bold uppercase">Pesanan Pending</span>
              <Hourglass className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-amber-900 font-mono">{pendingOrders.length}</p>
            <p className="text-xs text-amber-800 mt-1">Menunggu diproses barista</p>
          </div>
        </div>

        {/* Shift Cash Summary Strip: Status Shift, Kas Awal, Kas Akhir */}
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
          <div>
            <p className="text-[11px] font-bold uppercase text-outline">Status Shift Kasir</p>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`w-2.5 h-2.5 rounded-full ${activeShift ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}
              />
              <span className="text-sm font-bold text-primary">
                {activeShift ? activeShift.shiftName : 'Shift Ditutup'}
              </span>
            </div>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              {activeShift ? `Dibuka: ${activeShift.openedAt}` : 'Buka shift sebelum menerima kas tunai'}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface-container-low">
            <p className="text-[11px] font-semibold text-on-surface-variant">Informasi Kas Awal</p>
            <p className="text-lg font-black text-primary font-mono mt-0.5">{formatPrice(openingCash)}</p>
          </div>

          <div className="p-3 rounded-xl bg-surface-container-low">
            <p className="text-[11px] font-semibold text-on-surface-variant">
              {activeShift ? 'Estimasi Kas Akhir (Expected)' : 'Kas Akhir Terakhir'}
            </p>
            <p className="text-lg font-black text-emerald-700 font-mono mt-0.5">
              {formatPrice(closingOrExpectedCash)}
            </p>
          </div>

          <div className="flex sm:justify-end">
            <Link
              to="/cashier/shift"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-all text-center"
            >
              Kelola &amp; Rekonsiliasi Kas
            </Link>
          </div>
        </div>

        {/* Main 2-Col: Recent Transactions + Quick Table/Reservation Check-In */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Transaksi Terbaru */}
          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-outline-variant/30 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-primary">Transaksi &amp; Antrean Terbaru</h2>
                <p className="text-xs text-on-surface-variant">Pantau pembayaran lunas dan serahkan pesanan siap saji</p>
              </div>
              <Link to="/cashier/transactions" className="text-xs font-bold text-blue-700 hover:underline">
                Semua Transaksi →
              </Link>
            </div>

            <div className="divide-y divide-outline-variant/20">
              {orders.slice(0, 6).map((order) => {
                const badge = STATUS_BADGE[order.status];
                return (
                  <div key={order.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-container-low/50">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-sm text-primary">{order.orderNumber}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-surface-container text-on-surface-variant">
                          {order.paymentMethod}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-on-surface">
                        {order.customerName} •{' '}
                        <span className="font-normal text-on-surface-variant">
                          {order.serviceType === 'dine-in' ? order.tableNumber || 'Dine-in' : 'Takeaway'}
                        </span>
                      </p>
                      <p className="text-[11px] text-on-surface-variant">
                        {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="text-right">
                        <p className="font-mono font-bold text-sm text-primary">{formatPrice(order.total)}</p>
                        <p className="text-[11px] text-outline">{order.createdAt}</p>
                      </div>
                      {order.status === 'siap' && (
                        <button
                          onClick={() => handleCompleteOrder(order)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all"
                        >
                          Serahkan
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Tables & Reservations */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-primary flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-secondary" />
                  Check-In Reservasi ({reservations.filter((r) => r.status !== 'selesai' && r.status !== 'dibatalkan').length})
                </h3>
                <Link to="/cashier/reservations" className="text-xs font-bold text-blue-700 hover:underline">
                  Buka →
                </Link>
              </div>
              <div className="space-y-2">
                {reservations
                  .filter((r) => r.status === 'menunggu' || r.status === 'dikonfirmasi')
                  .slice(0, 3)
                  .map((r) => (
                    <div key={r.id} className="p-2.5 rounded-xl bg-surface-container-low flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-primary">{r.guestName}</p>
                        <p className="text-[11px] text-on-surface-variant">
                          {r.timeSlot} • {r.guestCount} tamu
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary-container text-on-secondary-container capitalize">
                        {r.status}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-primary">Status Meja Saat Ini</h3>
              <div className="grid grid-cols-2 gap-2">
                {tables.slice(0, 8).map((table) => (
                  <div
                    key={table.id}
                    className={`rounded-xl p-2.5 border text-xs ${
                      table.status === 'tersedia'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : table.status === 'terisi'
                        ? 'bg-red-50 text-red-800 border-red-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <p className="font-bold">{table.number}</p>
                    <p className="text-[10px] capitalize truncate">
                      {table.currentGuestName || (table.status === 'tersedia' ? 'Tersedia' : table.status)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CashierDashboardPage;
