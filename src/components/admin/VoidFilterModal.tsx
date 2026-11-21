import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';

interface VoidFilterModalProps {
  onClose: () => void;
  onApply: (filters: {
    startDate?: string;
    endDate?: string;
    cashier?: string;
    authorizer?: string;
    reasons?: string[];
    minAmount?: number;
    maxAmount?: number;
  }) => void;
  currentFilters?: any;
}

export const VoidFilterModal: React.FC<VoidFilterModalProps> = ({ onClose, onApply, currentFilters }) => {
  const { staffList } = useCafe();

  const [startDate, setStartDate] = useState(currentFilters?.startDate || '2024-10-01');
  const [endDate, setEndDate] = useState(currentFilters?.endDate || '2024-10-24');
  const [cashier, setCashier] = useState(currentFilters?.cashier || 'all');
  const [authorizer, setAuthorizer] = useState(currentFilters?.authorizer || 'all');
  const [minAmount, setMinAmount] = useState(currentFilters?.minAmount || '');
  const [maxAmount, setMaxAmount] = useState(currentFilters?.maxAmount || '');

  const availableReasons = [
    'Salah Input Modifikasi Susu',
    'Pelanggan Membatalkan Pesanan',
    'Salah Input Jumlah Kuantitas',
    'Salah Input Variasi Hot/Iced',
    'Meja Dobel / Salah Tag Meja',
    'Salah Input Metode Seduh',
    'Masalah Mesin EDC / Pembayaran Gagal',
    'Bahan Baku Habis di Dapur',
  ];

  const [selectedReasons, setSelectedReasons] = useState<string[]>(
    currentFilters?.reasons || availableReasons
  );

  const toggleReason = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
  };

  const handleReset = () => {
    setStartDate('2024-10-01');
    setEndDate('2024-10-24');
    setCashier('all');
    setAuthorizer('all');
    setMinAmount('');
    setMaxAmount('');
    setSelectedReasons(availableReasons);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply({
      startDate,
      endDate,
      cashier,
      authorizer,
      reasons: selectedReasons,
      minAmount: minAmount ? Number(minAmount) : undefined,
      maxAmount: maxAmount ? Number(maxAmount) : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 animate-scale-up">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
          <div>
            <span className="font-label-sm text-[11px] text-secondary font-bold uppercase tracking-wider">
              Penyaringan Data Audit
            </span>
            <h3 className="font-headline-sm text-primary font-bold mt-0.5">
              Filter Kustom Log Audit Void
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 flex flex-col gap-5 max-h-[75vh] overflow-y-auto no-scrollbar">
          {/* 1. Date Range */}
          <div className="flex flex-col gap-2">
            <label className="font-label-sm font-bold text-primary">Rentang Tanggal Transaksi</label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-outline block mb-1">Mulai:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
                />
              </div>
              <div>
                <span className="text-[11px] text-outline block mb-1">Sampai:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 2. Cashier & Authorizer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Kasir Pemohon</label>
              <select
                value={cashier}
                onChange={(e) => setCashier(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
              >
                <option value="all">Semua Kasir</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.roleTitle})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Supervisor Penyetuju</label>
              <select
                value={authorizer}
                onChange={(e) => setAuthorizer(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
              >
                <option value="all">Semua Supervisor</option>
                <option value="Sarah Amelia">Sarah Amelia (General Manager)</option>
                <option value="Budi Santoso">Budi Santoso (Owner)</option>
              </select>
            </div>
          </div>

          {/* 3. Reason Categories Multi-select */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="font-label-sm font-bold text-primary">Kategori Alasan Void</label>
              <button
                type="button"
                onClick={() =>
                  setSelectedReasons(selectedReasons.length === availableReasons.length ? [] : availableReasons)
                }
                className="text-secondary text-[11px] font-bold hover:underline"
              >
                {selectedReasons.length === availableReasons.length ? 'Batal Semua' : 'Pilih Semua'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {availableReasons.map((r) => (
                <label
                  key={r}
                  className={`p-2 rounded-xl border text-[11px] font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                    selectedReasons.includes(r)
                      ? 'bg-secondary/10 border-secondary text-primary font-semibold'
                      : 'bg-surface-container-low border-outline-variant/30 text-on-surface-variant'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedReasons.includes(r)}
                    onChange={() => toggleReason(r)}
                    className="w-3.5 h-3.5 rounded text-secondary focus:ring-secondary"
                  />
                  <span className="truncate">{r}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 4. Nominal Range */}
          <div className="flex flex-col gap-2">
            <label className="font-label-sm font-bold text-primary">Rentang Nominal Tagihan (Rp)</label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Min Rp (contoh: 20000)"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
              />
              <input
                type="number"
                placeholder="Max Rp (contoh: 200000)"
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-surface-container-high mt-1">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-outline hover:text-primary font-label-sm font-semibold transition-colors"
            >
              Reset Filter
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md"
              >
                Terapkan Filter
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
