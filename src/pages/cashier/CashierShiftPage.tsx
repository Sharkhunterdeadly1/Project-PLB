import React, { useState } from 'react';
import { Clock, Wallet, CheckCircle2, AlertTriangle, Unlock, Lock } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const CashierShiftPage: React.FC = () => {
  const { activeShift, shifts, openShift, closeShift } = useCafe();

  const [openingCashInput, setOpeningCashInput] = useState<number>(500000);
  const [openNotes, setOpenNotes] = useState('');
  const [closingCashInput, setClosingCashInput] = useState<number>(activeShift?.expectedCash || 0);
  const [closeNotes, setCloseNotes] = useState('');

  const handleOpenShift = (e: React.FormEvent) => {
    e.preventDefault();
    openShift(openingCashInput, openNotes);
    setOpenNotes('');
  };

  const handleCloseShift = (e: React.FormEvent) => {
    e.preventDefault();
    closeShift(closingCashInput, closeNotes);
    setCloseNotes('');
  };

  const previewDiscrepancy = activeShift ? closingCashInput - activeShift.expectedCash : 0;

  return (
    <DashboardLayout role="cashier">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            Manajemen Shift &amp; Rekonsiliasi Kas
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Kelola kas awal pembukaan laci kasir, pantau penjualan tunai, dan lakukan rekonsiliasi kas akhir shift.
          </p>
        </div>

        {/* Active Shift or Open Shift Form */}
        {activeShift ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest border border-emerald-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                  <Unlock className="w-3.5 h-3.5" />
                  Shift Sedang Aktif
                </span>
                <span className="text-xs text-outline">{activeShift.openedAt}</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-primary">{activeShift.shiftName}</h2>
                <p className="text-xs text-on-surface-variant">Kasir Bertugas: {activeShift.cashierName}</p>
              </div>
              <div className="space-y-2.5 pt-2">
                <div className="p-3 rounded-xl bg-surface-container-low flex justify-between text-xs">
                  <span className="text-on-surface-variant">Kas Awal (Opening Cash)</span>
                  <span className="font-mono font-bold text-primary">{formatPrice(activeShift.openingCash)}</span>
                </div>
                <div className="p-3 rounded-xl bg-surface-container-low flex justify-between text-xs">
                  <span className="text-on-surface-variant">Penjualan Tunai Shift Ini</span>
                  <span className="font-mono font-bold text-emerald-700">+{formatPrice(activeShift.cashSales)}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex justify-between text-sm font-bold text-blue-950">
                  <span>Ekspektasi Kas di Laci</span>
                  <span className="font-mono">{formatPrice(activeShift.expectedCash)}</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleCloseShift} className="bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-primary flex items-center gap-2">
                <Lock className="w-4 h-4 text-rose-600" />
                Tutup Shift &amp; Rekonsiliasi Kas
              </h3>
              <div>
                <label className="text-xs font-bold text-primary block mb-1">Total Kas Fisik Aktual di Laci (Rp)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={closingCashInput}
                  onChange={(e) => setClosingCashInput(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 font-mono font-bold text-sm"
                />
              </div>

              <div
                className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                  previewDiscrepancy === 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <span className="flex items-center gap-1.5 font-semibold">
                  {previewDiscrepancy === 0 ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  Selisih Rekonsiliasi:
                </span>
                <span className="font-mono font-bold">
                  {previewDiscrepancy >= 0 ? '+' : ''}
                  {formatPrice(previewDiscrepancy)}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-primary block mb-1">Catatan Serah Terima Shift</label>
                <textarea
                  rows={2}
                  value={closeNotes}
                  onChange={(e) => setCloseNotes(e.target.value)}
                  placeholder="Contoh: Seluruh uang pecahan sudah disetorkan ke brankas..."
                  className="w-full p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold shadow-sm transition-all"
              >
                Tutup Shift &amp; Simpan Rekonsiliasi
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleOpenShift} className="bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-6 shadow-sm max-w-xl space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <Wallet className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold">Buka Shift Kasir Baru</h2>
            </div>
            <p className="text-xs text-on-surface-variant">
              Masukkan jumlah modal uang tunai awal (opening cash) di laci kasir sebelum memulai transaksi.
            </p>
            <div>
              <label className="text-xs font-bold text-primary block mb-1">Kas Awal / Opening Cash (Rp)</label>
              <input
                type="number"
                required
                min={0}
                value={openingCashInput}
                onChange={(e) => setOpeningCashInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-primary block mb-1">Catatan Pembukaan (Opsional)</label>
              <input
                type="text"
                value={openNotes}
                onChange={(e) => setOpenNotes(e.target.value)}
                placeholder="Misal: Modal pecahan receh lengkap"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold shadow-sm"
            >
              Mulai &amp; Buka Shift Sekarang
            </button>
          </form>
        )}

        {/* Shift History */}
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-primary">Riwayat Shift Kasir</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[650px]">
              <thead className="border-b border-outline-variant/30 text-[10px] uppercase text-outline">
                <tr>
                  <th className="pb-2">Shift &amp; Kasir</th>
                  <th className="pb-2">Waktu Buka - Tutup</th>
                  <th className="pb-2 text-right">Kas Awal</th>
                  <th className="pb-2 text-right">Ekspektasi</th>
                  <th className="pb-2 text-right">Kas Aktual</th>
                  <th className="pb-2 text-right">Selisih</th>
                  <th className="pb-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {shifts.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5">
                      <p className="font-bold text-primary">{s.shiftName}</p>
                      <p className="text-[10px] text-on-surface-variant">{s.cashierName}</p>
                    </td>
                    <td className="py-2.5 text-on-surface-variant">
                      {s.openedAt} {s.closedAt ? `→ ${s.closedAt}` : ''}
                    </td>
                    <td className="py-2.5 text-right font-mono">{formatPrice(s.openingCash)}</td>
                    <td className="py-2.5 text-right font-mono">{formatPrice(s.expectedCash)}</td>
                    <td className="py-2.5 text-right font-mono">
                      {s.actualClosingCash !== undefined ? formatPrice(s.actualClosingCash) : '—'}
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold">
                      {s.discrepancy !== undefined ? formatPrice(s.discrepancy) : '—'}
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          s.status === 'open' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CashierShiftPage;
