import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { StaffRole } from '../../types';

interface AddStaffModalProps {
  onClose: () => void;
}

export const AddStaffModal: React.FC<AddStaffModalProps> = ({ onClose }) => {
  const { addStaff, addToast } = useCafe();
  const { currentUser } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<StaffRole>('cashier');
  const [shift, setShift] = useState<'Pagi' | 'Siang' | 'Penuh'>('Pagi');
  const [pin, setPin] = useState('1234');

  const roleTitles: Record<StaffRole, string> = {
    owner: 'Pemilik Usaha (Café Owner)',
    manager: 'General Manager & Supervisor',
    cashier: 'Kasir POS & Front of House',
    barista: 'Barista & Kitchen Display',
    waiter: 'Floor Service & Guest Host',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      addToast({
        type: 'warning',
        title: 'Lengkapi Data Staf',
        message: 'Nama lengkap dan email staf wajib diisi.',
      });
      return;
    }

    addStaff({
      name,
      email,
      phone: phone || '+62 812-0000-0000',
      role,
      roleTitle: roleTitles[role],
      pin: pin.trim() || '1234',
      pinStatus: 'aktif',
      shift,
      active: true,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 animate-scale-up">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
          <div>
            <span className="font-label-sm text-[11px] text-secondary font-bold uppercase tracking-wider">
              Manajemen Tim &amp; Hak Akses
            </span>
            <h3 className="font-headline-sm text-primary font-bold mt-0.5">
              Tambah Akun Staf Baru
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
          <div>
            <label className="font-label-sm font-bold text-primary mb-1 block">Nama Lengkap Staf *</label>
            <input
              type="text"
              required
              placeholder="Contoh: Rian Pratama"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Alamat Email *</label>
              <input
                type="email"
                required
                placeholder="nama@brewandbloom.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
              />
            </div>
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Nomor WhatsApp</label>
              <input
                type="tel"
                placeholder="+62 8xx-xxxx-xxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Peran &amp; Hak Akses</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRole)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
              >
                <option value="cashier">Kasir POS</option>
                <option value="barista">Barista (Kitchen Display)</option>
                <option value="manager">General Manager (Supervisor)</option>
                <option value="waiter">Waiter (Floor Service)</option>
                {currentUser?.role === 'owner' && (
                  <option value="owner">Pemilik Usaha (Owner)</option>
                )}
              </select>
            </div>
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Shift Kerja Default</label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
              >
                <option value="Pagi">Shift Pagi (07:30 - 15:30)</option>
                <option value="Siang">Shift Siang (15:00 - 23:00)</option>
                <option value="Penuh">Full Shift</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-label-sm font-bold text-primary mb-1 block">
              PIN Otorisasi Kasir / Supervisor Sementara (4-6 Digit)
            </label>
            <input
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="Contoh: 1234"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-mono font-bold tracking-widest text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
            />
            <span className="text-[11px] text-outline mt-1 block">
              PIN ini digunakan untuk validasi login POS dan otorisasi pembatalan nota.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-surface-container-high mt-1">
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
              Simpan &amp; Daftarkan Akun
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
