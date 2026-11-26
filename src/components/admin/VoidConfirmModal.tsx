import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Order, VoidAuditLog } from '../../types';

interface VoidConfirmModalProps {
  order: Order;
  mode?: 'void' | 'refund';
  onClose: () => void;
  onSuccess: (voidLog: VoidAuditLog) => void;
}

export const VoidConfirmModal: React.FC<VoidConfirmModalProps> = ({
  order,
  mode = 'void',
  onClose,
  onSuccess,
}) => {
  const { voidOrder, refundOrder, staffList } = useCafe();

  const [reasonCategory, setReasonCategory] = useState('Salah Input Modifikasi Susu');
  const [detailedReason, setDetailedReason] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Available managers/owners for hint
  const supervisors = staffList.filter((s) => s.role === 'owner' || s.role === 'manager');

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!detailedReason.trim()) {
      setErrorMsg('Mohon isi penjelasan alasan pembatalan nota.');
      return;
    }

    if (!pin.trim()) {
      setErrorMsg('PIN Otorisasi Supervisor wajib diisi.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const result =
        mode === 'refund'
          ? refundOrder(order.id, reasonCategory, detailedReason, pin)
          : voidOrder(order.id, reasonCategory, detailedReason, pin);
      setIsSubmitting(false);

      if (result.success && result.voidLog) {
        onSuccess(result.voidLog);
      } else {
        setErrorMsg(result.error || 'PIN Otorisasi Supervisor tidak valid.');
      }
    }, 600);
  };

  const handleKeypadPress = (val: string) => {
    if (val === 'backspace') {
      setPin((prev) => prev.slice(0, -1));
    } else if (val === 'clear') {
      setPin('');
    } else if (pin.length < 6) {
      setPin((prev) => prev + val);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 animate-scale-up">
        {/* Top Decorative Warning Gradient Accent Bar */}
        <div className="h-2 w-full bg-gradient-to-r from-tertiary-container via-error to-primary-container"></div>

        {/* Modal Header */}
        <div className="p-6 bg-surface-container-low flex flex-col gap-2 relative border-b border-surface-container-high">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-[11px] tracking-wide uppercase font-bold">
              <span className="material-symbols-outlined text-[16px] text-tertiary font-bold">warning</span>
              <span>Tindakan Kritis • Otorisasi Supervisor Diperlukan</span>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-all"
              type="button"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <h3 className="font-headline-md text-primary font-semibold mt-1">
            Konfirmasi Pembatalan Nota (Void Order)
          </h3>
          <p className="font-body-sm text-on-surface-variant">
            Pembatalan nota kasir bersifat permanen. Riwayat pembatalan akan dicatat ke dalam buku Log Audit dan saldo kasir akan direkonsiliasi.
          </p>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleConfirm} className="p-6 flex flex-col gap-5">
          {/* Order Details Card */}
          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
                Nomor Pesanan Yang Dibatalkan
              </span>
              <p className="font-headline-sm text-primary font-bold font-mono text-[20px]">
                {order.orderNumber}
              </p>
              <p className="font-body-sm text-on-surface-variant text-[12px] mt-0.5">
                Pelanggan: <strong className="text-primary">{order.customerName}</strong> ({order.items.length} item • {order.serviceType})
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[11px] font-bold text-outline uppercase tracking-wider">
                Nominal Tagihan
              </span>
              <p className="font-currency-display text-error font-bold text-[22px]">
                Rp{order.total.toLocaleString('id-ID')}
              </p>
              <span className="inline-block px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-[10px] font-bold">
                Akan Di-Refund / Void
              </span>
            </div>
          </div>

          {/* Reason Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="font-label-sm font-bold text-primary">
              Kategori Alasan Pembatalan (Audit Reason) *
            </label>
            <select
              value={reasonCategory}
              onChange={(e) => setReasonCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
            >
              <option value="Salah Input Modifikasi Susu">Salah Input Modifikasi Susu</option>
              <option value="Pelanggan Membatalkan Pesanan">Pelanggan Membatalkan Pesanan</option>
              <option value="Salah Input Jumlah Kuantitas">Salah Input Jumlah Kuantitas</option>
              <option value="Salah Input Variasi Hot/Iced">Salah Input Variasi Hot/Iced</option>
              <option value="Meja Dobel / Salah Tag Meja">Meja Dobel / Salah Tag Meja</option>
              <option value="Masalah Mesin EDC / Pembayaran Gagal">Masalah Mesin EDC / Pembayaran Gagal</option>
              <option value="Bahan Baku Habis di Dapur">Bahan Baku Habis di Dapur</option>
              <option value="Lainnya">Lainnya (Tuliskan di Catatan)</option>
            </select>
          </div>

          {/* Detailed Reason Text */}
          <div className="flex flex-col gap-1.5">
            <label className="font-label-sm font-bold text-primary">
              Penjelasan Rinci untuk Supervisor &amp; Owner *
            </label>
            <textarea
              required
              rows={2}
              value={detailedReason}
              onChange={(e) => setDetailedReason(e.target.value)}
              placeholder="Jelaskan alasan pembatalan nota secara spesifik untuk rekonsiliasi audit..."
              className="w-full p-3 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white resize-none"
            />
          </div>

          {/* PIN Input & Keypad */}
          <div className="p-4 rounded-2xl bg-surface-container border border-outline-variant/40 flex flex-col items-center gap-3">
            <div className="text-center">
              <label className="font-label-sm font-bold text-primary flex items-center justify-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-tertiary">lock</span>
                Masukkan PIN Otorisasi Supervisor
              </label>
              <p className="font-body-sm text-[11px] text-on-surface-variant mt-0.5">
                Otorisator berwenang: {supervisors.map((s) => `${s.name} (${s.role === 'owner' ? 'Owner' : 'General Manager'})`).join(' atau ')}
              </p>
            </div>

            {/* Visual PIN Dots */}
            <div className="flex items-center gap-3 my-1">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full border-2 transition-all ${
                    idx < pin.length
                      ? 'bg-primary border-primary scale-110 shadow-sm'
                      : 'border-outline-variant bg-white'
                  }`}
                />
              ))}
            </div>

            {/* Quick Keypad */}
            <div className="grid grid-cols-3 gap-2 w-full max-w-xs mt-1">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    if (k === '⌫') handleKeypadPress('backspace');
                    else if (k === 'C') handleKeypadPress('clear');
                    else handleKeypadPress(k);
                  }}
                  className="py-2.5 rounded-xl bg-white font-label-lg font-bold text-primary shadow-sm hover:bg-surface-container-low active:scale-95 transition-all text-center"
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[12px] font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-surface-container-high">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-surface-container text-primary font-label-md font-bold hover:bg-surface-container-high transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-full bg-error hover:bg-error/90 text-white font-label-md font-bold transition-all shadow-md flex items-center gap-2 active:scale-95"
            >
              {isSubmitting ? (
                <span>Memverifikasi PIN...</span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  <span>Otorisasi &amp; Batalkan Nota (Void)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
