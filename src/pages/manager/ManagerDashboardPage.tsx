import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { Order, OrderStatus } from '../../types';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  menunggu: { label: 'Menunggu', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  proses:   { label: 'Diproses', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  siap:     { label: 'Siap',     cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  selesai:  { label: 'Selesai',  cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  void:     { label: 'Void',     cls: 'bg-red-100 text-red-700 border-red-200' },
};

export const ManagerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { orders, staffList, tables, reservations, settings } = useCafe();
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week'>('today');

  const todayStr = new Date().toDateString();
  const todayOrders = orders.filter(o => o.status !== 'void');
  const completedOrders = todayOrders.filter(o => o.status === 'selesai');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue = completedOrders.length > 0 ? Math.round(totalRevenue / completedOrders.length) : 0;
  const activeStaffCount = staffList.filter(s => s.active).length;
  const pendingReservations = reservations.filter(r => r.status === 'menunggu').length;
  const occupiedTables = tables.filter(t => t.status === 'terisi').length;

  // Hourly sales distribution mock data
  const hourlyData = [
    { time: '08:00', sales: 420000, orders: 12 },
    { time: '10:00', sales: 780000, orders: 22 },
    { time: '12:00', sales: 1450000, orders: 45, isPeak: true },
    { time: '14:00', sales: 980000, orders: 28 },
    { time: '16:00', sales: 1320000, orders: 39, isPeak: true },
    { time: '18:00', sales: 1650000, orders: 52, isPeak: true },
    { time: '20:00', sales: 890000, orders: 25 },
  ];
  const maxSales = Math.max(...hourlyData.map(h => h.sales));

  return (
    <DashboardLayout role="manager">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Top Header Card */}
        <div className="bg-gradient-to-r from-violet-900 via-violet-800 to-indigo-900 text-white rounded-2xl p-6 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
              <span className="material-symbols-outlined text-white text-3xl">manage_accounts</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold">
                  Halo, {currentUser?.name || 'Manager Operasional'}!
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-400/20 text-violet-200 border border-violet-300/30">
                  Supervisor
                </span>
              </div>
              <p className="text-sm text-violet-200 mt-1">
                Pantau kinerja operasional, efisiensi staf, dan kelancaran transaksi Linna Food•Drink.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin/laporan"
              className="px-4 py-2 bg-white text-violet-900 rounded-xl text-sm font-semibold hover:bg-violet-50 transition-all flex items-center gap-1.5 shadow"
            >
              <span className="material-symbols-outlined text-lg">analytics</span>
              Lihat Laporan
            </Link>
          </div>
        </div>

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-xs font-medium">Pendapatan Hari Ini</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-base">payments</span>
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-on-surface font-mono">
              {formatPrice(totalRevenue)}
            </p>
            <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              {completedOrders.length} transaksi selesai
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-xs font-medium">Pesanan Aktif</span>
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-base">receipt_long</span>
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-on-surface font-mono">
              {todayOrders.filter(o => o.status === 'menunggu' || o.status === 'proses').length}
            </p>
            <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">hourglass_top</span>
              Sedang dalam antrean
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-xs font-medium">Staf Bertugas</span>
              <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-base">badge</span>
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-on-surface font-mono">
              {activeStaffCount} / {staffList.length}
            </p>
            <p className="text-xs text-violet-600 mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">verified</span>
              Shift operasional aktif
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-2">
              <span className="text-xs font-medium">Kapasitas Meja</span>
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-base">table_restaurant</span>
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-on-surface font-mono">
              {occupiedTables} / {tables.length}
            </p>
            <p className="text-xs text-amber-600 mt-1">
              {pendingReservations} permintaan reservasi
            </p>
          </div>
        </div>

        {/* Sales Chart & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Hourly Sales Bar Chart */}
          <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-on-surface">Tren Penjualan Per Jam</h3>
                <p className="text-xs text-on-surface-variant">Pantau jam sibuk (peak hour) kedai hari ini</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-violet-100 text-violet-800 font-semibold">
                Live Data
              </span>
            </div>

            <div className="h-56 flex items-end gap-3 pt-4 border-b border-outline-variant/30 pb-2">
              {hourlyData.map((d) => {
                const heightPercent = Math.round((d.sales / maxSales) * 100);
                return (
                  <div key={d.time} className="flex-1 flex flex-col items-center gap-2 group relative">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-lg pointer-events-none transition-opacity whitespace-nowrap z-20">
                      {formatPrice(d.sales)} ({d.orders} cup)
                    </div>
                    <div className="w-full h-40 flex items-end justify-center">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 ${
                          d.isPeak
                            ? 'bg-gradient-to-t from-violet-600 to-indigo-500 shadow-sm'
                            : 'bg-violet-200 hover:bg-violet-300'
                        }`}
                      />
                    </div>
                    <span className="text-[11px] text-on-surface-variant font-medium">
                      {d.time}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-on-surface-variant pt-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-violet-600" />
                <span>Jam Sibuk (Peak Hour)</span>
              </div>
              <span>Rata-rata Nilai Pesanan: <strong className="text-on-surface font-mono">{formatPrice(avgOrderValue)}</strong></span>
            </div>
          </div>

          {/* Quick Action Navigator */}
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-on-surface mb-1">Aksi Cepat Manager</h3>
              <p className="text-xs text-on-surface-variant mb-4">Navigasi langsung ke modul operasional</p>

              <div className="space-y-2">
                <Link
                  to="/admin/pesanan"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-container-low hover:bg-violet-50 hover:text-violet-800 transition-all border border-outline-variant/20 text-sm font-medium"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-violet-600">receipt_long</span>
                    <span>Kelola Semua Pesanan</span>
                  </div>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>

                <Link
                  to="/admin/staf"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-container-low hover:bg-violet-50 hover:text-violet-800 transition-all border border-outline-variant/20 text-sm font-medium"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-violet-600">badge</span>
                    <span>Jadwal &amp; Tim Staf</span>
                  </div>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>

                <Link
                  to="/admin/reservasi"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-container-low hover:bg-violet-50 hover:text-violet-800 transition-all border border-outline-variant/20 text-sm font-medium"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-violet-600">event_seat</span>
                    <span>Reservasi &amp; Meja ({pendingReservations})</span>
                  </div>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>

                <Link
                  to="/admin/laporan"
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-container-low hover:bg-violet-50 hover:text-violet-800 transition-all border border-outline-variant/20 text-sm font-medium"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-violet-600">bar_chart</span>
                    <span>Laporan Keuangan</span>
                  </div>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-violet-50 border border-violet-100 text-xs text-violet-900">
              <span className="font-bold">Otorisasi Void:</span> Anda memiliki wewenang PIN (9901) untuk menyetujui pembatalan nota jika kasir membutuhkan bantuan.
            </div>
          </div>
        </div>

        {/* Staff Overview Table */}
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-outline-variant/30 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-on-surface">Daftar Staf Bertugas</h3>
              <p className="text-xs text-on-surface-variant">Status kehadiran dan hak akses operasional kedai</p>
            </div>
            <Link
              to="/admin/staf"
              className="text-xs font-semibold text-violet-600 hover:text-violet-800 flex items-center gap-1"
            >
              Kelola Staf Lengkap →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider text-[11px] border-b border-outline-variant/30">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Staf ID</th>
                  <th className="px-5 py-3.5 font-semibold">Nama &amp; Peran</th>
                  <th className="px-5 py-3.5 font-semibold">Shift</th>
                  <th className="px-5 py-3.5 font-semibold">PIN Status</th>
                  <th className="px-5 py-3.5 font-semibold">Terakhir Aktif</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {staffList.map((staff) => (
                  <tr key={staff.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-violet-700">
                      {staff.staffId}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {staff.avatarUrl ? (
                          <img src={staff.avatarUrl} alt={staff.name} className="w-7 h-7 rounded-full object-cover" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold">
                            {staff.name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-on-surface">{staff.name}</p>
                          <p className="text-[10px] text-on-surface-variant capitalize">{staff.roleTitle || staff.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                        {staff.shift}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {staff.pinStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-on-surface-variant">
                      {staff.lastActive}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        staff.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {staff.active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Orders Overview */}
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-outline-variant/30 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-on-surface">5 Pesanan Terakhir</h3>
              <p className="text-xs text-on-surface-variant">Aktivitas pesanan pelanggan di kasir dan website</p>
            </div>
            <Link
              to="/admin/pesanan"
              className="text-xs font-semibold text-violet-600 hover:text-violet-800 flex items-center gap-1"
            >
              Buka KDS &amp; Semua Pesanan →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider text-[11px] border-b border-outline-variant/30">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">No. Pesanan</th>
                  <th className="px-5 py-3.5 font-semibold">Pelanggan</th>
                  <th className="px-5 py-3.5 font-semibold">Layanan</th>
                  <th className="px-5 py-3.5 font-semibold">Item</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {orders.slice(0, 5).map((order) => {
                  const badge = STATUS_BADGE[order.status] || { label: order.status, cls: 'bg-slate-100' };
                  return (
                    <tr key={order.id} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-violet-700">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-on-surface">
                        {order.customerName}
                      </td>
                      <td className="px-5 py-3.5 capitalize text-on-surface-variant">
                        {order.serviceType === 'dine-in' ? `Meja ${order.tableNumber || '-'}` : 'Takeaway'}
                      </td>
                      <td className="px-5 py-3.5 text-on-surface-variant">
                        {order.items.length} item ({order.items[0]?.name}{order.items.length > 1 ? '...' : ''})
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold border text-[11px] ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-bold text-right text-on-surface">
                        {formatPrice(order.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

