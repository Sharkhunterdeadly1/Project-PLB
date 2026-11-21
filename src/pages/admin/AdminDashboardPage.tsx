import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';
import { SalesExportModal } from '../../components/admin/SalesExportModal';

export const AdminDashboardPage: React.FC = () => {
  const { orders, tables, menuItems } = useCafe();
  const navigate = useNavigate();

  const [dateFilter, setDateFilter] = useState('Hari Ini (24 Okt 2024)');
  const [showDateMenu, setShowDateMenu] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // Hourly peak hours data
  const hourlyData = [
    { time: '08:00', sales: 420000, cups: 14 },
    { time: '09:00', sales: 650000, cups: 22 },
    { time: '10:00', sales: 780000, cups: 26 },
    { time: '11:00', sales: 910000, cups: 30 },
    { time: '12:00', sales: 1350000, cups: 45, isPeak: true },
    { time: '13:00', sales: 1420000, cups: 48, isPeak: true },
    { time: '14:00', sales: 980000, cups: 32 },
    { time: '15:00', sales: 850000, cups: 28 },
    { time: '16:00', sales: 1200000, cups: 40, isPeak: true },
    { time: '17:00', sales: 1280000, cups: 42, isPeak: true },
    { time: '18:00', sales: 950000, cups: 31 },
    { time: '19:00', sales: 840000, cups: 27 },
    { time: '20:00', sales: 620000, cups: 20 },
  ];

  const maxSales = Math.max(...hourlyData.map((h) => h.sales));

  const occupiedTables = tables.filter((t) => t.status === 'terisi').length;
  const totalTables = tables.length;

  return (
    <div className="flex flex-col w-full pb-16 gap-6">
      {/* Page Header & Global Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1 max-w-2xl">
          <div className="flex items-center gap-1.5 text-secondary">
            <span className="material-symbols-outlined text-[18px]">nature_people</span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
              Ringkasan Operasional Realtime
            </span>
          </div>
          <h1 className="font-headline-lg text-primary tracking-tight text-[28px] sm:text-[34px]">
            Ringkasan Operasional Kedai
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Pantau performa penjualan harian, antrean pesanan langsung, dan ketersediaan stok bahan secara berkala.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Date Filter Menu */}
          <div className="relative">
            <button
              onClick={() => setShowDateMenu(!showDateMenu)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md shadow-sm border border-outline-variant/30 hover:bg-surface-container-low transition-all"
            >
              <span className="material-symbols-outlined text-secondary text-[18px]">calendar_today</span>
              <span>{dateFilter}</span>
              <span className="material-symbols-outlined text-[16px] text-outline">expand_more</span>
            </button>

            {showDateMenu && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-surface-container-lowest shadow-xl z-30 p-1.5 border border-outline-variant/30 flex flex-col gap-1 animate-slide-up">
                {['Hari Ini (24 Okt 2024)', '7 Hari Terakhir', 'Bulan Ini (Oktober)'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      setDateFilter(opt);
                      setShowDateMenu(false);
                    }}
                    className={`text-left w-full px-3 py-2 rounded-xl text-body-sm transition-colors ${
                      dateFilter === opt
                        ? 'bg-secondary-container text-on-secondary-container font-bold'
                        : 'text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export Action */}
          <button
            onClick={() => setShowExportModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-low text-primary font-label-md text-label-md hover:bg-surface-container transition-colors shadow-sm border border-outline-variant/30 font-semibold"
          >
            <span className="material-symbols-outlined text-[18px]">cloud_download</span>
            <span>Ekspor Data (CSV/Excel)</span>
          </button>

          {/* Shift Status */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-secondary-fixed text-on-secondary-fixed font-label-sm text-[12px]">
            <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
            <span className="font-bold">Shift Siang Aktif</span>
          </div>
        </div>
      </div>

      {/* KPI Metrics Strip (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Omzet */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-[12px] text-secondary font-bold uppercase tracking-wider">
              Total Penjualan Hari Ini
            </span>
            <span className="material-symbols-outlined text-primary text-[20px]">payments</span>
          </div>
          <div className="my-2">
            <h3 className="font-currency-display text-[26px] font-bold text-primary">
              Rp8.420.000
            </h3>
            <div className="flex items-center gap-1.5 text-secondary text-[12px] font-semibold mt-0.5">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span>+12.4% vs kemarin (Rp7.480.000)</span>
            </div>
          </div>
          <span className="text-[11px] text-outline font-medium">Berdasarkan 142 transaksi POS</span>
        </div>

        {/* KPI 2: Pesanan Masuk */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-[12px] text-secondary font-bold uppercase tracking-wider">
              Pesanan Masuk
            </span>
            <span className="material-symbols-outlined text-tertiary text-[20px]">receipt_long</span>
          </div>
          <div className="my-2">
            <h3 className="font-headline-md text-[26px] font-bold text-primary">
              142 Pesanan
            </h3>
            <div className="flex items-center gap-1.5 text-tertiary text-[12px] font-semibold mt-0.5">
              <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
              <span>8 antrean realtime di bar</span>
            </div>
          </div>
          <span className="text-[11px] text-outline font-medium">132 Selesai • 2 Void</span>
        </div>

        {/* KPI 3: Waktu Sajian */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-[12px] text-secondary font-bold uppercase tracking-wider">
              Rata-rata Waktu Sajian
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">timer</span>
          </div>
          <div className="my-2">
            <h3 className="font-headline-md text-[26px] font-bold text-primary">
              6.4 Menit
            </h3>
            <div className="flex items-center gap-1.5 text-secondary text-[12px] font-semibold mt-0.5">
              <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
              <span>-1.2 mnt lebih cepat dari target</span>
            </div>
          </div>
          <span className="text-[11px] text-outline font-medium">Target operasional: 8.0 mnt</span>
        </div>

        {/* KPI 4: Okupansi Meja */}
        <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-[12px] text-secondary font-bold uppercase tracking-wider">
              Okupansi Meja
            </span>
            <span className="material-symbols-outlined text-primary text-[20px]">table_bar</span>
          </div>
          <div className="my-2">
            <h3 className="font-headline-md text-[26px] font-bold text-primary">
              {occupiedTables} / {totalTables} Meja
            </h3>
            <div className="flex items-center gap-1.5 text-secondary text-[12px] font-semibold mt-0.5">
              <span className="material-symbols-outlined text-[16px]">pie_chart</span>
              <span>{Math.round((occupiedTables / totalTables) * 100)}% Kapasitas Terisi</span>
            </div>
          </div>
          <span className="text-[11px] text-outline font-medium">Zona A (AC) &amp; Patio Garden</span>
        </div>
      </div>

      {/* Sales Trend & Peak Hours Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Hourly Peak Chart (8 Cols) */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-headline-sm text-primary font-bold">
                Tren Penjualan &amp; Jam Sibuk (Peak Hours)
              </h3>
              <p className="font-body-sm text-[12px] text-on-surface-variant">
                Grafik volume omzet dan jumlah cangkir yang diseduh per jam operasional
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1 text-primary font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
                Reguler
              </span>
              <span className="flex items-center gap-1 text-tertiary font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary"></span>
                Peak Rush Hour
              </span>
            </div>
          </div>

          {/* Bar Chart Visualizer */}
          <div className="pt-6 pb-2 flex items-end gap-2 sm:gap-3 h-52 overflow-x-auto no-scrollbar">
            {hourlyData.map((h) => {
              const heightPercent = Math.round((h.sales / maxSales) * 100);
              return (
                <div key={h.time} className="flex-1 min-w-[36px] flex flex-col items-center gap-2 group h-full justify-end">
                  <span className="text-[10px] font-bold text-outline opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    Rp{(h.sales / 1000).toFixed(0)}k
                  </span>
                  <div
                    className={`w-full rounded-t-xl transition-all duration-300 ${
                      h.isPeak
                        ? 'bg-tertiary group-hover:bg-tertiary-container'
                        : 'bg-primary/20 group-hover:bg-primary'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                    title={`${h.time}: Rp${h.sales.toLocaleString('id-ID')} (${h.cups} cangkir)`}
                  />
                  <span className={`text-[10px] font-semibold ${h.isPeak ? 'text-tertiary font-bold' : 'text-outline'}`}>
                    {h.time}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown (4 Cols) */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-headline-sm text-primary font-bold">
              Penjualan per Kategori
            </h3>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Proporsi pendapatan menu hari ini
            </p>
          </div>

          <div className="space-y-3.5 my-auto">
            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span className="text-primary">Espresso &amp; Milk Coffee</span>
                <span className="text-secondary font-bold">42% (Rp3.536.400)</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span className="text-primary">Artisan French Pastry</span>
                <span className="text-secondary font-bold">28% (Rp2.357.600)</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2">
                <div className="bg-tertiary h-2 rounded-full" style={{ width: '28%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span className="text-primary">Non-Coffee &amp; Matcha</span>
                <span className="text-secondary font-bold">18% (Rp1.515.600)</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2">
                <div className="bg-secondary h-2 rounded-full" style={{ width: '18%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span className="text-primary">Artisan Tea &amp; Food</span>
                <span className="text-secondary font-bold">12% (Rp1.010.400)</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2">
                <div className="bg-outline h-2 rounded-full" style={{ width: '12%' }}></div>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/admin/laporan')}
            className="w-full py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Analisis Finansial Lengkap</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Realtime POS Queue Table */}
      <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-headline-sm text-primary font-bold">
              Pesanan Masuk Terbaru (Realtime POS Queue)
            </h3>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Daftar pesanan aktif di dapur dan meja kasir
            </p>
          </div>
          <button
            onClick={() => navigate('/admin/pesanan')}
            className="text-secondary font-label-sm font-bold hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            Lihat Semua Antrean Pesanan
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-body-sm">
            <thead>
              <tr className="border-b border-surface-container-high text-outline text-[11px] font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">No. Nota</th>
                <th className="pb-3">Pelanggan &amp; Layanan</th>
                <th className="pb-3">Menu Dipesan</th>
                <th className="pb-3">Total (Rp)</th>
                <th className="pb-3">Metode Bayar</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 pr-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/60">
              {orders.slice(0, 5).map((order) => {
                let badgeClass = 'bg-surface-container text-on-surface-variant';
                if (order.status === 'menunggu') badgeClass = 'bg-error-container text-on-error-container';
                if (order.status === 'proses') badgeClass = 'bg-tertiary-fixed text-on-tertiary-fixed font-bold';
                if (order.status === 'siap') badgeClass = 'bg-secondary-container text-on-secondary-container font-bold';
                if (order.status === 'selesai') badgeClass = 'bg-surface-container-high text-outline';
                if (order.status === 'void') badgeClass = 'bg-error text-white font-bold';

                return (
                  <tr key={order.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-3.5 pl-2 font-mono font-bold text-primary">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5">
                      <p className="font-semibold text-primary">{order.customerName}</p>
                      <span className="text-[11px] text-outline capitalize">
                        {order.serviceType} {order.tableNumber ? `(${order.tableNumber})` : ''}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <p className="line-clamp-1 max-w-xs text-on-surface">
                        {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </p>
                      <span className="text-[11px] text-outline">{order.createdAt}</span>
                    </td>
                    <td className="py-3.5 font-currency-display font-bold text-primary">
                      Rp{order.total.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5">
                      <span className="uppercase text-[11px] font-bold px-2 py-0.5 rounded-md bg-surface-container text-primary">
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] capitalize ${badgeClass}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-2 text-right">
                      <button
                        onClick={() => navigate('/admin/pesanan')}
                        className="p-1.5 rounded-lg text-secondary hover:bg-secondary-container transition-colors"
                        title="Buka detail pesanan"
                      >
                        <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showExportModal && (
        <SalesExportModal onClose={() => setShowExportModal(false)} />
      )}
    </div>
  );
};
