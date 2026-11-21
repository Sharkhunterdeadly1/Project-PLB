import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';

interface SalesExportModalProps {
  onClose: () => void;
}

export const SalesExportModal: React.FC<SalesExportModalProps> = ({ onClose }) => {
  const { orders, addToast } = useCafe();
  const [format, setFormat] = useState<'xlsx' | 'pdf' | 'csv'>('xlsx');
  const [period, setPeriod] = useState<string>('current-month');
  const [includeVoid, setIncludeVoid] = useState<boolean>(true);
  const [includeCategories, setIncludeCategories] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handleExport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsExporting(true);

    setTimeout(() => {
      let content = `BREW & BLOOM CAFE - LAPORAN PENJUALAN & KEUANGAN\n`;
      content += `Periode: Oktober 2024\n`;
      content += `Total Pesanan: ${orders.length}\n\n`;
      content += `No,No Nota,Pelanggan,Layanan,Total (Rp),Metode Bayar,Status,Waktu\n`;

      orders.forEach((o, idx) => {
        content += `${idx + 1},"${o.orderNumber}","${o.customerName}","${o.serviceType}",${o.total},"${o.paymentMethod}","${o.status}","${o.createdAt}"\n`;
      });

      const fileName = `laporan_penjualan_brewbloom_okt2024.${format}`;
      const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setIsExporting(false);
      onClose();

      addToast({
        type: 'success',
        title: 'Laporan Penjualan Berhasil Diekspor!',
        message: `${fileName} telah diunduh ke komputer Anda.`,
      });
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 animate-scale-up">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
          <div>
            <span className="font-label-sm text-[11px] text-secondary font-bold uppercase tracking-wider">
              Pelaporan Keuangan
            </span>
            <h3 className="font-headline-sm text-primary font-bold mt-0.5">
              Ekspor Laporan Penjualan
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleExport} className="p-5 sm:p-6 flex flex-col gap-4">
          <div>
            <label className="font-label-sm font-bold text-primary mb-1.5 block">Format Berkas</label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'xlsx', name: 'Excel (.xlsx)' },
                { id: 'pdf', name: 'PDF Resmi (.pdf)' },
                { id: 'csv', name: 'CSV (.csv)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormat(f.id as any)}
                  className={`py-2.5 px-3 rounded-xl border text-center font-label-sm font-semibold transition-all ${
                    format === f.id
                      ? 'border-primary bg-primary text-on-primary shadow-sm'
                      : 'border-outline-variant/30 bg-surface-container-low text-on-surface hover:bg-white'
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-label-sm font-bold text-primary mb-1 block">Periode Laporan</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
            >
              <option value="current-month">Bulan Ini (Oktober 2024)</option>
              <option value="last-month">Bulan Lalu (September 2024)</option>
              <option value="last-7-days">7 Hari Terakhir</option>
              <option value="all-time">Semua Data Historis</option>
            </select>
          </div>

          <div className="space-y-2 p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCategories}
                onChange={(e) => setIncludeCategories(e.target.checked)}
                className="w-4 h-4 rounded text-primary focus:ring-secondary"
              />
              <span className="font-label-sm text-[12px] text-primary">
                Sertakan rincian penjualan per kategori menu &amp; jam sibuk
              </span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeVoid}
                onChange={(e) => setIncludeVoid(e.target.checked)}
                className="w-4 h-4 rounded text-primary focus:ring-secondary"
              />
              <span className="font-label-sm text-[12px] text-primary">
                Sertakan rekonsiliasi data transaksi void &amp; refund
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-container-high">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isExporting}
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>{isExporting ? 'Menyiapkan...' : 'Mulai Ekspor Berkas'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
