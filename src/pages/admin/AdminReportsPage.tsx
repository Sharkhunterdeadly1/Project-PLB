import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { SalesExportModal } from '../../components/admin/SalesExportModal';

export const AdminReportsPage: React.FC = () => {
  const { orders, menuItems, expenses } = useCafe();
  const { hasPermission } = useAuth();
  const [period, setPeriod] = useState('Bulan Ini (Oktober 2024)');
  const [showExportModal, setShowExportModal] = useState(false);

  const canViewFullProfit = hasPermission('reports:profit_full');
  const validOrders = orders.filter((o) => o.status !== 'void');
  const totalSales = validOrders.reduce((s, o) => s + o.total, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  // Top 5 selling items
  const topItems = [...menuItems].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)).slice(0, 5);

  return (
    <div className="flex flex-col w-full pb-16 gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-secondary">
            <span className="material-symbols-outlined text-[18px]">query_stats</span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
              Kinerja Finansial &amp; Akuntansi
            </span>
          </div>
          <h1 className="font-headline-lg text-primary tracking-tight text-[28px] sm:text-[34px]">
            {canViewFullProfit ? 'Laporan Penjualan & Analitik Keuangan' : 'Laporan Operasional Harian'}
          </h1>
          <p className="font-body-md text-on-surface-variant text-[13px]">
            {canViewFullProfit
              ? 'Rekapitulasi pendapatan kotor, estimasi laba bersih, pengeluaran, metode bayar, dan buku besar POS.'
              : 'Rekapitulasi volume penjualan operasional, metode bayar, produk terlaris, dan antrean transaksi.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-[13px] border border-outline-variant/30 focus:outline-none shadow-sm"
          >
            <option value="Hari Ini (24 Okt)">Hari Ini (24 Okt)</option>
            <option value="Minggu Ini">7 Hari Terakhir</option>
            <option value="Bulan Ini (Oktober 2024)">Bulan Ini (Oktober 2024)</option>
            <option value="Tahun 2024">Sepanjang Tahun 2024</option>
          </select>

          <button
            onClick={() => setShowExportModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-all shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Ekspor Laporan</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between">
          <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">Omzet Kotor Bulan Ini</span>
          <div className="my-2">
            <h3 className="font-currency-display text-[26px] font-bold text-primary">
              Rp124.850.000
            </h3>
            <span className="text-secondary text-[12px] font-semibold flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              +15.2% MoM (Bulan Lalu: Rp108.3jt)
            </span>
          </div>
          <span className="text-[11px] text-outline">Target bulanan: Rp130.000.000</span>
        </div>

        {canViewFullProfit ? (
          <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">Laba Bersih Estimasi</span>
            <div className="my-2">
              <h3 className="font-currency-display text-[26px] font-bold text-primary">
                Rp{(46194500 + totalSales - totalExpenses).toLocaleString('id-ID')}
              </h3>
              <span className="text-secondary text-[12px] font-semibold flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                Akses Finansial Owner
              </span>
            </div>
            <span className="text-[11px] text-outline">Setelah HPP &amp; Rp{totalExpenses.toLocaleString('id-ID')} beban</span>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">Pesanan Selesai</span>
            <div className="my-2">
              <h3 className="font-currency-display text-[26px] font-bold text-primary">
                {orders.filter((o) => o.status === 'selesai').length} / {orders.length}
              </h3>
              <span className="text-secondary text-[12px] font-semibold flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                Ringkasan Operasional
              </span>
            </div>
            <span className="text-[11px] text-outline">Laporan profit bersih khusus Owner</span>
          </div>
        )}

        <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between">
          <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">Average Order Value (AOV)</span>
          <div className="my-2">
            <h3 className="font-currency-display text-[26px] font-bold text-primary">
              Rp59.200
            </h3>
            <span className="text-secondary text-[12px] font-semibold flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
              +Rp4.200 per nota
            </span>
          </div>
          <span className="text-[11px] text-outline">Rata-rata 2.4 item per transaksi</span>
        </div>

        <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col justify-between">
          <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">Total Transaksi POS</span>
          <div className="my-2">
            <h3 className="font-headline-md text-[26px] font-bold text-primary">
              2.110 Transaksi
            </h3>
            <span className="text-secondary text-[12px] font-semibold flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              Tingkat Keberhasilan 99.2%
            </span>
          </div>
          <span className="text-[11px] text-outline">Tercatat di sistem POS Kasir</span>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Payment Methods Breakdown (5 Cols) */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-headline-sm text-primary font-bold">
              Distribusi Metode Pembayaran
            </h3>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Persentase kanal pembayaran pelanggan bulan ini
            </p>
          </div>

          <div className="space-y-3.5 my-auto">
            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span className="text-primary font-bold">QRIS Dinamis (GoPay, BCA, Livin)</span>
                <span className="text-secondary font-bold">58% (Rp72.413.000)</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2.5">
                <div className="bg-primary h-2.5 rounded-full" style={{ width: '58%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span className="text-primary font-bold">Tunai di Kasir (Cash POS)</span>
                <span className="text-secondary font-bold">22% (Rp27.467.000)</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2.5">
                <div className="bg-tertiary h-2.5 rounded-full" style={{ width: '22%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span className="text-primary font-bold">Kartu Debit &amp; EDC EDC</span>
                <span className="text-secondary font-bold">12% (Rp14.982.000)</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2.5">
                <div className="bg-secondary h-2.5 rounded-full" style={{ width: '12%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span className="text-primary font-bold">Virtual Account / E-Wallet Lain</span>
                <span className="text-secondary font-bold">8% (Rp9.988.000)</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2.5">
                <div className="bg-outline h-2.5 rounded-full" style={{ width: '8%' }}></div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-secondary-fixed text-on-secondary-fixed rounded-xl text-[12px] font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span>Rekonsiliasi perbankan QRIS &amp; EDC telah otomatis sinkron.</span>
          </div>
        </div>

        {/* Top 5 Products Ranking (7 Cols) */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-headline-sm text-primary font-bold">
              Produk Paling Laris (Top Performers)
            </h3>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Menu dengan volume penjualan &amp; kontribusi omzet tertinggi
            </p>
          </div>

          <div className="divide-y divide-surface-container-high overflow-x-auto no-scrollbar">
            {topItems.map((item, idx) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-body-sm">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-surface-container text-primary font-bold text-[12px] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-10 h-10 rounded-lg object-cover bg-surface-container-high shrink-0"
                  />
                  <div>
                    <p className="font-label-md font-bold text-primary">{item.name}</p>
                    <span className="text-[11px] text-secondary font-semibold uppercase">{item.categoryLabel}</span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-currency-display font-bold text-primary text-[14px]">
                    Rp{(item.price * (item.salesCount || 1)).toLocaleString('id-ID')}
                  </p>
                  <span className="text-[11px] text-outline">{item.salesCount || 0} porsi terjual</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-surface-container-high text-right">
            <span className="text-[11px] text-outline">
              *Data dihitung secara agregat per periode {period}.
            </span>
          </div>
        </div>
      </div>

      {/* Buku Besar Transaksi Terkini Table */}
      <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-headline-sm text-primary font-bold">
              Buku Besar Transaksi Terkini
            </h3>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Catatan mutasi penerimaan kasir dan nomor nota POS
            </p>
          </div>
          <span className="text-[12px] font-mono text-outline font-medium">Rekap Realtime</span>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-body-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-surface-container-high text-outline text-[11px] font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">No. Nota</th>
                <th className="pb-3">Waktu Transaksi</th>
                <th className="pb-3">Nama Tamu</th>
                <th className="pb-3">Layanan</th>
                <th className="pb-3">Kanal Pembayaran</th>
                <th className="pb-3">Total Bersih</th>
                <th className="pb-3 pr-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/60">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3 pl-2 font-mono font-bold text-primary">{o.orderNumber}</td>
                  <td className="py-3 text-[12px] text-outline">{o.createdAt}</td>
                  <td className="py-3 font-semibold text-primary">{o.customerName}</td>
                  <td className="py-3 capitalize text-[12px]">{o.serviceType}</td>
                  <td className="py-3 uppercase text-[11px] font-bold text-secondary">{o.paymentMethod}</td>
                  <td className="py-3 font-currency-display font-bold text-primary">
                    Rp{o.total.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 pr-2 text-right">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                        o.status === 'void'
                          ? 'bg-error text-white'
                          : o.status === 'selesai'
                          ? 'bg-secondary-fixed text-on-secondary-fixed'
                          : 'bg-surface-container text-primary'
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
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
