import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Users,
  CalendarClock,
  Activity,
  Coffee,
  ClipboardList,
  Boxes,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const ManagerDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    orders,
    staffList,
    tables,
    reservations,
    inventory,
    attendanceRecords,
    menuItems,
    systemAuditLogs,
  } = useCafe();

  const validOrders = orders.filter((o) => o.status !== 'void');
  const todaySales = validOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === 'menunggu');
  const processingOrders = orders.filter((o) => o.status === 'proses');
  const completedOrders = orders.filter((o) => o.status === 'selesai' || o.status === 'siap');

  const criticalStock = inventory.filter((i) => i.currentStock <= i.minThreshold * 0.5);
  const lowStock = inventory.filter(
    (i) => i.currentStock > i.minThreshold * 0.5 && i.currentStock <= i.minThreshold
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const todayReservations = reservations.filter((r) => r.date === todayStr || reservations.length > 0);
  const presentCount = attendanceRecords.filter((a) => a.status === 'hadir' || a.status === 'terlambat').length;
  const occupiedTables = tables.filter((t) => t.status === 'terisi').length;

  const topSellingToday = [...menuItems].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)).slice(0, 5);

  return (
    <DashboardLayout role="manager">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
        {/* Header Card */}
        <div className="bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-400/20 text-violet-200 border border-violet-300/30 uppercase">
                General Manager Operations
              </span>
            </div>
            <h1 className="font-headline-md text-2xl sm:text-3xl font-bold mt-1.5">
              Operasional Harian — {currentUser?.name || 'General Manager'}
            </h1>
            <p className="text-xs sm:text-sm text-violet-200 mt-1">
              Pantau alur pesanan dapur, stok bahan kritis, jadwal &amp; absensi staf, serta reservasi tamu hari ini.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/manager/orders"
              className="px-4 py-2.5 bg-white text-violet-950 rounded-xl text-xs font-bold hover:bg-violet-50 transition-all shadow flex items-center gap-1.5"
            >
              <ClipboardList className="w-4 h-4" />
              Kelola Pesanan
            </Link>
            <Link
              to="/manager/inventory"
              className="px-4 py-2.5 bg-violet-500/30 hover:bg-violet-500/40 text-white border border-white/20 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Boxes className="w-4 h-4" />
              Cek Stok ({criticalStock.length + lowStock.length})
            </Link>
          </div>
        </div>

        {/* Row 1: Today Sales & Order Status Breakdown */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-1.5">
              <span className="text-[11px] font-bold uppercase">Penjualan Hari Ini</span>
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl font-black text-primary font-mono">{formatPrice(todaySales)}</p>
            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">{validOrders.length} pesanan valid</p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-on-surface-variant mb-1.5">
              <span className="text-[11px] font-bold uppercase">Total Pesanan</span>
              <ClipboardList className="w-4 h-4 text-primary" />
            </div>
            <p className="text-xl font-black text-primary font-mono">{orders.length}</p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">Meja terisi: {occupiedTables}/{tables.length}</p>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-amber-800 mb-1.5">
              <span className="text-[11px] font-bold uppercase">Pesanan Pending</span>
              <Clock className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-amber-900 font-mono">{pendingOrders.length}</p>
            <p className="text-[11px] text-amber-800 mt-0.5">Menunggu bar barista</p>
          </div>

          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-blue-800 mb-1.5">
              <span className="text-[11px] font-bold uppercase">Sedang Diproses</span>
              <Flame className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-blue-900 font-mono">{processingOrders.length}</p>
            <p className="text-[11px] text-blue-800 mt-0.5">Aktif diseduh/disiapkan</p>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-emerald-800 mb-1.5">
              <span className="text-[11px] font-bold uppercase">Pesanan Selesai</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-emerald-900 font-mono">{completedOrders.length}</p>
            <p className="text-[11px] text-emerald-800 mt-0.5">Siap saji &amp; tuntas</p>
          </div>
        </div>

        {/* Row 2: Critical/Low Stock + Staff Schedule & Attendance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Stock Alerts */}
          <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-primary flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-error" />
                  Stok Bahan Kritis &amp; Hampir Habis
                </h3>
                <p className="text-xs text-on-surface-variant">
                  {criticalStock.length} kritis • {lowStock.length} menipis
                </p>
              </div>
              <Link to="/manager/inventory" className="text-xs font-bold text-violet-700 hover:underline">
                Penyesuaian &amp; Restock →
              </Link>
            </div>

            <div className="space-y-2.5">
              {[...criticalStock, ...lowStock].length === 0 ? (
                <p className="text-xs text-on-surface-variant py-6 text-center">Semua stok bahan aman.</p>
              ) : (
                [...criticalStock, ...lowStock].map((item) => {
                  const isCrit = item.currentStock <= item.minThreshold * 0.5;
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                        isCrit ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              isCrit ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'
                            }`}
                          >
                            {isCrit ? 'Kritis' : 'Hampir Habis'}
                          </span>
                          <p className="text-xs font-bold text-primary truncate">{item.name}</p>
                        </div>
                        <p className="text-[11px] text-on-surface-variant mt-0.5">
                          Minimum: {item.minThreshold} {item.unit} • Supplier: {item.supplierName}
                        </p>
                      </div>
                      <span className="font-mono font-black text-sm text-primary shrink-0">
                        {item.currentStock} {item.unit}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Staff Schedule & Attendance */}
          <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-primary flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-violet-700" />
                  Jadwal &amp; Kehadiran Staf Hari Ini
                </h3>
                <p className="text-xs text-on-surface-variant">
                  {presentCount} dari {attendanceRecords.length} staf terjadwal sudah check-in
                </p>
              </div>
              <Link to="/manager/attendance" className="text-xs font-bold text-violet-700 hover:underline">
                Kelola Absensi →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-outline-variant/30 text-[10px] uppercase text-outline">
                  <tr>
                    <th className="pb-2">Nama Staf</th>
                    <th className="pb-2">Peran</th>
                    <th className="pb-2">Shift &amp; Jam</th>
                    <th className="pb-2">Check-In</th>
                    <th className="pb-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {attendanceRecords.map((att) => (
                    <tr key={att.id}>
                      <td className="py-2.5 font-semibold text-primary">{att.staffName}</td>
                      <td className="py-2.5 capitalize text-on-surface-variant">{att.role}</td>
                      <td className="py-2.5 text-on-surface-variant">
                        {att.shift} ({att.scheduledTime})
                      </td>
                      <td className="py-2.5 font-mono">{att.checkInTime || '—'}</td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            att.status === 'hadir'
                              ? 'bg-emerald-100 text-emerald-800'
                              : att.status === 'terlambat'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {att.status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Operational Summary Note */}
            <div className="p-3 rounded-xl bg-violet-50 border border-violet-200/60 text-xs text-violet-950 flex items-center justify-between gap-3">
              <span>
                <strong>Otorisasi Operasional:</strong> Anda berwenang menyetujui void kasir (PIN Supervisor), mengatur stok, jadwal staf, dan reservasi.
              </span>
              <span className="text-[11px] font-semibold text-violet-700 shrink-0">
                {staffList.filter((s) => s.active).length} staf aktif
              </span>
            </div>
          </div>
        </div>

        {/* Row 3: Today Reservations, Top Products Today, Latest Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Today Reservations */}
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-primary flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-secondary" />
                Reservasi Hari Ini ({todayReservations.length})
              </h3>
              <Link to="/manager/reservations" className="text-xs font-semibold text-violet-700 hover:underline">
                Meja →
              </Link>
            </div>
            <div className="space-y-2.5">
              {todayReservations.slice(0, 4).map((res) => (
                <div key={res.id} className="p-3 rounded-xl bg-surface-container-low flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-primary truncate">{res.guestName}</p>
                    <p className="text-[11px] text-on-surface-variant">
                      {res.timeSlot} • {res.guestCount} orang • {res.tableNumber || res.zone}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize shrink-0 ${
                      res.status === 'dikonfirmasi'
                        ? 'bg-emerald-100 text-emerald-800'
                        : res.status === 'menunggu'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {res.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Best Sellers Today */}
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-primary flex items-center gap-1.5">
                <Coffee className="w-4 h-4 text-primary" />
                Produk Paling Laris Hari Ini
              </h3>
              <Link to="/manager/menu" className="text-xs font-semibold text-violet-700 hover:underline">
                Katalog →
              </Link>
            </div>
            <div className="space-y-2.5">
              {topSellingToday.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-violet-100 text-violet-800 font-bold text-xs flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-primary truncate">{item.name}</p>
                      <p className="text-[10px] text-on-surface-variant">{item.categoryLabel}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 shrink-0">{item.salesCount || 0} cup</span>
                </div>
              ))}
            </div>
          </div>

          {/* Latest Operational Activity */}
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-primary flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-violet-700" />
                Aktivitas Terbaru
              </h3>
              <Link to="/manager/reports" className="text-xs font-semibold text-violet-700 hover:underline">
                Laporan →
              </Link>
            </div>
            <div className="space-y-2.5 max-h-64 overflow-y-auto no-scrollbar">
              {systemAuditLogs
                .filter((l) => l.module !== 'Expenses') // Hide owner-sensitive expense entries from GM feed
                .slice(0, 5)
                .map((log) => (
                  <div key={log.id} className="p-2.5 rounded-xl bg-surface-container-low space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="font-bold text-primary">{log.action}</span>
                      <span className="text-outline">{log.timestamp}</span>
                    </div>
                    <p className="text-xs text-on-surface-variant">{log.details}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManagerDashboardPage;
