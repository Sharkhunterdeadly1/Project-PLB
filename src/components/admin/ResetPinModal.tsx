import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Staff } from '../../types';

interface ResetPinModalProps {
  staff: Staff;
  onClose: () => void;
}

export const ResetPinModal: React.FC<ResetPinModalProps> = ({ staff, onClose }) => {
  const { resetStaffPin, addToast } = useCafe();

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [reason, setReason] = useState('Rotasi Keamanan Berkala');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPin.length < 4) {
      setErrorMsg('PIN minimal harus terdiri dari 4 digit angka.');
      return;
    }

    if (newPin !== confirmPin) {
      setErrorMsg('Konfirmasi PIN tidak cocok dengan PIN baru.');
      return;
    }

    resetStaffPin(staff.id, newPin, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-md my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 animate-scale-up">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
          <div>
            <span className="font-label-sm text-[11px] text-secondary font-bold uppercase tracking-wider">
              Keamanan POS Kasir
            </span>
            <h3 className="font-headline-sm text-primary font-bold mt-0.5">
              Reset PIN Otorisasi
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
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 flex flex-col gap-4">
          {/* Target Staff Banner */}
          <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary font-bold flex items-center justify-center text-[14px]">
              {staff.name.charAt(0)}
            </div>
            <div>
              <p className="font-label-md font-bold text-primary">{staff.name}</p>
              <p className="font-body-sm text-[11px] text-outline">{staff.roleTitle} • {staff.staffId}</p>
            </div>
          </div>

          <p className="font-body-sm text-[12px] text-on-surface-variant leading-relaxed">
            PIN otorisasi digunakan oleh staf saat membatalkan nota kasir (void order), membuka laci kasir manual, serta verifikasi diskon khusus.
          </p>

          <div>
            <label className="font-label-sm font-bold text-primary mb-1 block">PIN Baru (4-6 Digit Angka) *</label>
            <input
              type="password"
              maxLength={6}
              required
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-mono font-bold tracking-widest text-on-surface text-[18px] border border-outline-variant/30 focus:outline-none focus:bg-white"
            />
          </div>

          <div>
            <label className="font-label-sm font-bold text-primary mb-1 block">Konfirmasi PIN Baru *</label>
            <input
              type="password"
              maxLength={6}
              required
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-mono font-bold tracking-widest text-on-surface text-[18px] border border-outline-variant/30 focus:outline-none focus:bg-white"
            />
          </div>

          <div>
            <label className="font-label-sm font-bold text-primary mb-1 block">Alasan Perubahan PIN</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
            >
              <option value="Rotasi Keamanan Berkala">Rotasi Keamanan Berkala</option>
              <option value="Lupa PIN Kasir">Staf Lupa PIN Sebelumnya</option>
              <option value="Pergantian Shift Baru">Pergantian Shift Staf Baru</option>
              <option value="Insiden Keamanan / Terbuka ke Publik">Insiden Keamanan / Terbuka ke Publik</option>
            </select>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[12px] font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-container-high mt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md"
            >
              Simpan PIN Baru
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
