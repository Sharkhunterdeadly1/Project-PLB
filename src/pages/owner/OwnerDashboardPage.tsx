import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  ShoppingBag,
  Users,
  AlertTriangle,
  Package,
  CalendarClock,
  ShieldAlert,
  Activity,
  Award,
  ArrowUpRight,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const OwnerDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    orders,
    menuItems,
    staffList,
    voidLogs,
    inventory,
    expenses,
    reservations,
    systemAuditLogs,
  } = useCafe();

  const [chartView, setChartView] = useState<'weekly' | 'monthly'>('weekly');
  const [chartMetric, setChartMetric] = useState<'revenue' | 'transactions'>('revenue');

  // Core order metrics
  const validOrders = orders.filter((o) => o.status !== 'void');
  const completedOrders = validOrders.filter((o) => o.status === 'selesai');
  const voidedOrders = orders.filter((o) => o.status === 'void');

  const todayRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const weeklyRevenue = todayRevenue + 18650000; // simulated 7-day rolling + live today
  const monthlyRevenue = todayRevenue + 74200000; // simulated monthly rolling + live today
  const totalTransactions = validOrders.length;
  const totalOrdersCount = orders.length;
  const avgOrderValue = validOrders.length > 0 ? Math.round(todayRevenue / validOrders.length) : 0;

  // Expenses & Estimated Profit
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const monthlyEstimatedCogs = Math.round(monthlyRevenue * 0.34);
  const estimatedNetProfit = monthlyRevenue - monthlyEstimatedCogs - totalExpenses;

  // Inventory alerts
  const lowStockItems = inventory.filter((i) => i.currentStock <= i.minThreshold);
  const criticalStockItems = inventory.filter((i) => i.currentStock <= i.minThreshold * 0.5);

  // Best & Least Selling Products
  const sortedBySales = useMemo(
    () => [...menuItems].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)),
    [menuItems]
  );
  const bestSellers = sortedBySales.slice(0, 4);
  const leastSellers = [...sortedBySales].reverse().slice(0, 4);

  // Reservation & Void/Refund summaries
  const confirmedReservations = reservations.filter((r) => r.status === 'dikonfirmasi').length;
  const pendingReservations = reservations.filter((r) => r.status === 'menunggu').length;
  const cancelledReservations = reservations.filter((r) => r.status === 'dibatalkan').length;

  const voidOnlyLogs = voidLogs.filter((v) => v.type !== 'refund');
  const refundOnlyLogs = voidLogs.filter((v) => v.type === 'refund');
  const totalVoidRefundAmount = voidLogs.reduce((s, v) => s + v.voidAmount, 0);

  // Chart datasets
  const weeklySeries = [
    { label: 'Sen', revenue: 2450000, prevRevenue: 2100000, transactions: 42 },
    { label: 'Sel', revenue: 2890000, prevRevenue: 2600000, transactions: 49 },
    { label: 'Rab', revenue: 2620000, prevRevenue: 2550000, transactions: 45 },
    { label: 'Kam', revenue: 3180000, prevRevenue: 2800000, transactions: 54 },
    { label: 'Jum', revenue: 3940000, prevRevenue: 3450000, transactions: 68 },
    { label: 'Sab', revenue: 4650000, prevRevenue: 4120000, transactions: 81 },
    { label: 'Hari Ini', revenue: Math.max(todayRevenue, 1250000), prevRevenue: 3100000, transactions: Math.max(totalTransactions, 24) },
  ];

  const monthlySeries = [
    { label: 'Mg 1', revenue: 16400000, prevRevenue: 14800000, transactions: 280 },
    { label: 'Mg 2', revenue: 18900000, prevRevenue: 16200000, transactions: 318 },
    { label: 'Mg 3', revenue: 19750000, prevRevenue: 18100000, transactions: 334 },
    { label: 'Mg 4', revenue: 19150000 + todayRevenue, prevRevenue: 17900000, transactions: 310 + totalTransactions },
  ];

  const activeSeries = chartView === 'weekly' ? weeklySeries : monthlySeries;
  const maxSeriesVal = Math.max(
    ...activeSeries.map((d) => (chartMetric === 'revenue' ? Math.max(d.revenue, d.prevRevenue) : d.transactions)),
    1
  );

  // Payment distribution
  const paymentStats = validOrders.reduce<Record<string, number>>((acc, o) => {
    acc[o.paymentMethod] = (acc[o.paymentMethod] || 0) + o.total;
    return acc;
  }, {});
  const totalPaymentSum = Object.values(paymentStats).reduce((a, b) => a + b, 0) || 1;

  return (
    <DashboardLayout role="owner">
      <div className="p-5 sm:p-7 lg:p-8 space-y-7 max-w-[1600px] mx-auto">
        {/* Executive Welcome Banner */}
        <div className="bg-gradient-to-r from-rose-950 via-stone-900 to-primary text-white rounded-3xl p-7 sm:p-9 shadow-xl border border-rose-900/40 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3.5 py-1 rounded-full text-[13px] font-bold bg-rose-500/25 text-rose-200 border border-rose-400/30 uppercase tracking-wider">
                  Owner Executive Control
                </span>
                <span className="px-3.5 py-1 rounded-full text-[13px] font-semibold bg-emerald-500/20 text-emerald-200">
                  Akses Penuh • Semua Modul Aktif
                </span>
              </div>
              <h1 className="text-2xl sm:text-[32px] font-bold tracking-tight leading-tight">
                Ringkasan Bisnis Brew &amp; Bloom Café
              </h1>
              <p className="text-[14px] sm:text-[15px] text-stone-300 max-w-2xl leading-relaxed">
                Selamat datang, <strong className="text-white">{currentUser?.name || 'Owner'}</strong>. Pantau revenue harian hingga bulanan, estimasi profit, pengeluaran, stok bahan, performa staf, dan audit sistem secara menyeluruh.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/owner/pos"
                className="px-5 py-3 bg-white text-primary hover:bg-rose-50 rounded-xl text-[14px] font-bold transition-all shadow flex items-center gap-2"
              >
                <Receipt className="w-4 h-4" />
                Buka POS
              </Link>
              <Link
                to="/owner/reports"
                className="px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-[14px] font-bold transition-all shadow flex items-center gap-2"
              >
                <TrendingUp className="w-4 h-4" />
                Laporan Keuangan
              </Link>
              <Link
                to="/owner/audit"
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-[14px] font-bold transition-all border border-white/20 flex items-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                Audit Void ({voidLogs.length})
              </Link>
            </div>
          </div>
        </div>

        {/* Row 1: Revenue (Today, Weekly, Monthly) + Estimated Profit & Expenses */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
          {/* Revenue Hari Ini */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="stat-card-label">Revenue Hari Ini</span>
              <div className="stat-card-icon bg-emerald-100 text-emerald-700">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <p className="stat-card-value">{formatPrice(todayRevenue)}</p>
            <p className="stat-card-sub text-emerald-700">
              <TrendingUp className="w-4 h-4" />
              {completedOrders.length} selesai • {validOrders.length} nota valid
            </p>
          </div>

          {/* Revenue Mingguan */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="stat-card-label">Revenue Mingguan</span>
              <div className="stat-card-icon bg-blue-100 text-blue-700">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <p className="stat-card-value">{formatPrice(weeklyRevenue)}</p>
            <p className="stat-card-sub text-blue-700">+11.4% dibanding minggu lalu</p>
          </div>

          {/* Revenue Bulanan */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="stat-card-label">Revenue Bulanan</span>
              <div className="stat-card-icon bg-violet-100 text-violet-700">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>
            <p className="stat-card-value">{formatPrice(monthlyRevenue)}</p>
            <p className="stat-card-sub text-violet-700">Akumulasi bulan berjalan</p>
          </div>

          {/* Profit Estimasi */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="stat-card-label">Profit Estimasi</span>
              <div className="stat-card-icon bg-amber-100 text-amber-800">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-emerald-700 font-mono leading-tight mt-1">{formatPrice(estimatedNetProfit)}</p>
            <p className="stat-card-sub text-on-surface-variant">Setelah estimasi HPP (34%) &amp; biaya</p>
          </div>

          {/* Pengeluaran */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="stat-card-label">Pengeluaran</span>
              <div className="stat-card-icon bg-rose-100 text-rose-700">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-rose-700 font-mono leading-tight mt-1">{formatPrice(totalExpenses)}</p>
            <Link to="/owner/expenses" className="stat-card-sub text-rose-700 hover:underline">
              {expenses.length} pos pengeluaran <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Row 2: Transaction, Order, AOV, Staff & Stock Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="stat-card">
            <p className="stat-card-label">Total Transaksi</p>
            <p className="stat-card-value">{totalTransactions}</p>
            <p className="stat-card-sub text-on-surface-variant text-[13px]">
              Total masuk: <strong>{totalOrdersCount}</strong> (termasuk void)
            </p>
          </div>

          <div className="stat-card">
            <p className="stat-card-label">Average Order Value</p>
            <p className="stat-card-value text-2xl">{formatPrice(avgOrderValue)}</p>
            <p className="stat-card-sub text-secondary text-[13px]">Rata-rata belanja per nota</p>
          </div>

          <div className="stat-card">
            <p className="stat-card-label">Jumlah Karyawan</p>
            <p className="stat-card-value">
              {staffList.filter((s) => s.active).length}{' '}
              <span className="text-base font-normal text-outline">/ {staffList.length}</span>
            </p>
            <Link to="/owner/staff" className="stat-card-sub text-primary hover:underline text-[13px]">
              Kelola staf &amp; hak akses →
            </Link>
          </div>

          <div className="stat-card">
            <p className="stat-card-label">Status Stok Bahan</p>
            <p className="text-3xl font-black text-amber-700 font-mono leading-tight mt-1">
              {lowStockItems.length}{' '}
              <span className="text-base font-normal text-outline">Hampir Habis</span>
            </p>
            <p className="stat-card-sub text-error text-[13px]">
              {criticalStockItems.length} kritis • {inventory.length} total SKU
            </p>
          </div>
        </div>

        {/* Row 3: Interactive Charts & Payment Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 dash-card">
            <div className="dash-card-header">
              <div>
                <h3 className="dash-card-title">Grafik Penjualan, Revenue &amp; Perbandingan Periode</h3>
                <p className="text-[13px] text-on-surface-variant mt-0.5">
                  Perbandingan periode berjalan vs periode sebelumnya
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-surface-container-low p-1 rounded-xl flex text-[13px]">
                  <button
                    onClick={() => setChartMetric('revenue')}
                    className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                      chartMetric === 'revenue' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant'
                    }`}
                  >
                    Revenue
                  </button>
                  <button
                    onClick={() => setChartMetric('transactions')}
                    className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                      chartMetric === 'transactions' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant'
                    }`}
                  >
                    Transaksi
                  </button>
                </div>
                <div className="bg-surface-container-low p-1 rounded-xl flex text-[13px]">
                  <button
                    onClick={() => setChartView('weekly')}
                    className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                      chartView === 'weekly' ? 'bg-secondary text-on-secondary shadow-sm' : 'text-on-surface-variant'
                    }`}
                  >
                    Mingguan
                  </button>
                  <button
                    onClick={() => setChartView('monthly')}
                    className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                      chartView === 'monthly' ? 'bg-secondary text-on-secondary shadow-sm' : 'text-on-surface-variant'
                    }`}
                  >
                    Bulanan
                  </button>
                </div>
              </div>
            </div>

            <div className="dash-card-body">
              <div className="h-64 flex items-end gap-3 sm:gap-5 pt-6 border-b border-outline-variant/30 pb-2">
                {activeSeries.map((item) => {
                  const currVal = chartMetric === 'revenue' ? item.revenue : item.transactions;
                  const prevVal = chartMetric === 'revenue' ? item.prevRevenue : Math.round(item.transactions * 0.88);
                  const currPct = Math.max(8, Math.round((currVal / maxSeriesVal) * 100));
                  const prevPct = Math.max(8, Math.round((prevVal / maxSeriesVal) * 100));
                  return (
                    <div key={item.label} className="flex-1 flex flex-col items-center gap-2 group relative">
                      <div className="absolute -top-8 opacity-0 group-hover:opacity-100 bg-inverse-surface text-inverse-on-surface text-[12px] px-3 py-1 rounded-lg shadow pointer-events-none transition-opacity whitespace-nowrap z-20">
                        {chartMetric === 'revenue' ? formatPrice(currVal) : `${currVal} transaksi`}
                      </div>
                      <div className="w-full h-48 flex items-end justify-center gap-1">
                        <div
                          style={{ height: `${prevPct}%` }}
                          className="w-3 sm:w-4 rounded-t-md bg-outline-variant/50 transition-all"
                        />
                        <div
                          style={{ height: `${currPct}%` }}
                          className="w-4 sm:w-7 rounded-t-lg bg-gradient-to-t from-primary to-rose-700 shadow-sm transition-all"
                        />
                      </div>
                      <span className="text-[12px] font-semibold text-on-surface-variant">{item.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[13px] text-on-surface-variant mt-4">
                <div className="flex items-center gap-5">
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded bg-primary inline-block" /> Periode Berjalan
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded bg-outline-variant/60 inline-block" /> Pembanding
                  </span>
                </div>
                <span className="font-semibold text-emerald-700">Rata-rata +12.4%</span>
              </div>
            </div>
          </div>

          {/* Summary Cards Column */}
          <div className="lg:col-span-4 space-y-5">
            {/* Void/Refund Summary */}
            <div className="dash-card">
              <div className="dash-card-header">
                <h3 className="dash-card-title">Void &amp; Refund</h3>
                <Link to="/owner/audit" className="text-[13px] font-semibold text-rose-700 hover:underline">Audit →</Link>
              </div>
              <div className="dash-card-body">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200/70">
                    <p className="text-xl font-black text-red-700">{voidOnlyLogs.length}</p>
                    <p className="text-[12px] font-semibold text-red-800 mt-0.5">Void</p>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/70">
                    <p className="text-xl font-black text-amber-800">{refundOnlyLogs.length}</p>
                    <p className="text-[12px] font-semibold text-amber-900 mt-0.5">Refund</p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
                    <p className="text-xl font-black text-primary">{voidedOrders.length}</p>
                    <p className="text-[12px] font-semibold text-on-surface-variant mt-0.5">Batal</p>
                  </div>
                </div>
                <p className="text-[13px] text-on-surface-variant mt-3">
                  Total: <strong className="text-error font-mono">{formatPrice(totalVoidRefundAmount)}</strong>
                </p>
              </div>
            </div>

            {/* Reservation Summary */}
            <div className="dash-card">
              <div className="dash-card-header">
                <h3 className="dash-card-title flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-secondary" />
                  Reservasi Meja
                </h3>
                <Link to="/owner/reservations" className="text-[13px] font-semibold text-secondary hover:underline">Kelola →</Link>
              </div>
              <div className="dash-card-body">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800">
                    <p className="text-xl font-black">{confirmedReservations}</p>
                    <p className="text-[12px] font-semibold mt-0.5">Konfirmasi</p>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 text-amber-800">
                    <p className="text-xl font-black">{pendingReservations}</p>
                    <p className="text-[12px] font-semibold mt-0.5">Menunggu</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
                    <p className="text-xl font-black">{cancelledReservations}</p>
                    <p className="text-[12px] font-semibold mt-0.5">Batal</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Breakdown */}
            <div className="dash-card">
              <div className="dash-card-header">
                <h3 className="dash-card-title">Kanal Pembayaran</h3>
              </div>
              <div className="dash-card-body space-y-3">
                {Object.entries(paymentStats).map(([method, amount]) => {
                  const pct = Math.round((amount / totalPaymentSum) * 100);
                  return (
                    <div key={method} className="space-y-1.5">
                      <div className="flex justify-between text-[13px]">
                        <span className="uppercase font-bold text-primary">{method}</span>
                        <span className="font-mono text-on-surface-variant">{pct}%</span>
                      </div>
                      <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Row 4: Best/Least Sellers + Low Stock */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="dash-card">
            <div className="dash-card-header">
              <h3 className="dash-card-title flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-600" /> Produk Paling Laris</h3>
              <Link to="/owner/menu" className="text-[13px] font-semibold text-secondary hover:underline">Menu →</Link>
            </div>
            <div className="dash-card-body space-y-3">
              {bestSellers.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-amber-400/30 text-primary font-bold text-[13px] flex items-center justify-center shrink-0">#{idx + 1}</span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-bold text-primary truncate">{item.name}</p>
                      <p className="text-[12px] text-on-surface-variant">{item.categoryLabel}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[13px] font-bold text-emerald-700">{item.salesCount || 0} terjual</p>
                    <p className="text-[12px] font-mono text-on-surface-variant">{formatPrice(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-card">
            <div className="dash-card-header">
              <h3 className="dash-card-title flex items-center gap-2"><TrendingDown className="w-4 h-4 text-amber-600" /> Paling Sedikit Terjual</h3>
              <span className="text-[12px] text-outline font-semibold">Evaluasi Promo</span>
            </div>
            <div className="dash-card-body space-y-3">
              {leastSellers.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low">
                  <div className="min-w-0 pr-2">
                    <p className="text-[14px] font-bold text-primary truncate">{item.name}</p>
                    <p className="text-[12px] text-on-surface-variant">{item.categoryLabel}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[13px] font-bold text-amber-700">{item.salesCount || 0} terjual</p>
                    <p className="text-[12px] font-mono text-on-surface-variant">{formatPrice(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-card">
            <div className="dash-card-header">
              <h3 className="dash-card-title flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-error" /> Stok Hampir Habis</h3>
              <Link to="/owner/inventory" className="text-[13px] font-semibold text-rose-700 hover:underline">Restock →</Link>
            </div>
            <div className="dash-card-body space-y-3">
              {lowStockItems.length === 0 ? (
                <p className="text-[14px] text-on-surface-variant py-6 text-center">Semua stok aman.</p>
              ) : (
                lowStockItems.map((item) => {
                  const isCrit = item.currentStock <= item.minThreshold * 0.5;
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border flex items-center justify-between ${
                        isCrit ? 'bg-red-50/80 border-red-200' : 'bg-amber-50/70 border-amber-200'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-[14px] font-bold text-primary truncate">{item.name}</p>
                        <p className="text-[12px] text-on-surface-variant">Min: {item.minThreshold} {item.unit}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[12px] font-bold shrink-0 ${isCrit ? 'bg-red-600 text-white' : 'bg-amber-200 text-amber-950'}`}>
                        {item.currentStock} {item.unit}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Row 5: Staff Performance & Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 dash-card">
            <div className="dash-card-header">
              <div>
                <h3 className="dash-card-title flex items-center gap-2"><Users className="w-4 h-4" /> Performa Karyawan</h3>
                <p className="text-[13px] text-on-surface-variant mt-0.5">Output pesanan &amp; kecepatan layanan hari ini</p>
              </div>
              <Link to="/owner/staff" className="text-[13px] font-semibold text-primary hover:underline">Detail →</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="bnb-table">
                <thead>
                  <tr>
                    <th>Karyawan</th>
                    <th>Peran &amp; Shift</th>
                    <th className="text-center">Order</th>
                    <th className="text-center">Kecepatan</th>
                    <th className="text-right">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {staffList.map((st) => (
                    <tr key={st.id}>
                      <td className="font-semibold text-primary">{st.name}</td>
                      <td className="text-on-surface-variant capitalize">{st.role} • {st.shift}</td>
                      <td className="text-center font-mono font-bold">{st.ordersHandledToday || 0}</td>
                      <td className="text-center font-mono">{st.avgPrepMinutes ? `${st.avgPrepMinutes} mnt` : '—'}</td>
                      <td className="text-right font-bold text-amber-600">★ {(st.rating || 4.8).toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 dash-card">
            <div className="dash-card-header">
              <h3 className="dash-card-title flex items-center gap-2"><Activity className="w-4 h-4 text-secondary" /> Aktivitas Terbaru</h3>
              <Link to="/owner/audit" className="text-[13px] font-semibold text-secondary hover:underline">Semua →</Link>
            </div>
            <div className="dash-card-body space-y-3 max-h-80 overflow-y-auto no-scrollbar">
              {systemAuditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-bold text-primary">{log.action}</span>
                    <span className="text-outline text-[12px]">{log.timestamp}</span>
                  </div>
                  <p className="text-[13px] text-on-surface-variant">{log.details}</p>
                  <p className="text-[12px] font-semibold text-secondary">
                    {log.actorName} ({log.actorRole})
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Module Shortcuts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {[
            { label: 'Kategori Menu', to: '/owner/categories', icon: Package },
            { label: 'Inventori & Stok', to: '/owner/inventory', icon: Package },
            { label: 'Supplier', to: '/owner/suppliers', icon: Package },
            { label: 'Pengeluaran', to: '/owner/expenses', icon: Wallet },
            { label: 'Pelanggan', to: '/owner/customers', icon: Users },
            { label: 'Pengaturan Bisnis', to: '/owner/settings', icon: ShieldAlert },
          ].map((sc) => (
            <Link
              key={sc.to}
              to={sc.to}
              className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 hover:border-primary/40 hover:shadow transition-all flex items-center gap-3 text-[14px] font-bold text-primary"
            >
              <sc.icon className="w-5 h-5 text-rose-700 shrink-0" />
              <span className="truncate">{sc.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default OwnerDashboardPage;
