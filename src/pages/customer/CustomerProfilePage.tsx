import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, LogOut, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';

export const CustomerProfilePage: React.FC = () => {
  const { currentUser, updateProfile, logout } = useAuth();
  const { addToast } = useCafe();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [newPassword, setNewPassword] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      ...(newPassword.trim().length >= 6 ? { passwordHash: newPassword.trim() } : {}),
    });
    setNewPassword('');
    addToast({
      type: 'success',
      title: 'Profil Diperbarui',
      message: 'Informasi pribadi dan alamat pelanggan berhasil disimpan.',
    });
  };

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/customer/dashboard" className="text-xs font-semibold text-secondary hover:underline inline-flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Dashboard
          </Link>
          <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
            <UserCircle className="w-6 h-6 text-secondary" />
            Profil &amp; Alamat Pelanggan
          </h1>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="px-3.5 py-2 rounded-xl border border-error/30 text-error text-xs font-bold flex items-center gap-1.5 hover:bg-error-container/30"
        >
          <LogOut className="w-4 h-4" /> Keluar
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-4 pb-4 border-b border-outline-variant/30">
          <img
            src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'}
            alt={currentUser?.name}
            className="w-16 h-16 rounded-2xl object-cover border border-outline-variant"
          />
          <div>
            <p className="font-bold text-primary">{currentUser?.name}</p>
            <p className="text-xs text-on-surface-variant">{currentUser?.email}</p>
            <p className="text-xs font-bold text-secondary mt-0.5">{currentUser?.loyaltyPoints || 0} Poin Loyalty</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-bold text-primary block mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40"
            />
          </div>
          <div>
            <label className="font-bold text-primary block mb-1">Nomor WhatsApp</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40"
            />
          </div>
        </div>

        <div className="text-xs">
          <label className="font-bold text-primary block mb-1">Alamat Pengiriman / Domisili</label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Masukkan alamat lengkap Anda..."
            className="w-full p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 resize-none"
          />
        </div>

        <div className="text-xs">
          <label className="font-bold text-primary block mb-1">Ubah Kata Sandi (Opsional, min. 6 karakter)</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Biarkan kosong jika tidak ingin mengganti"
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold inline-flex items-center gap-2 shadow-sm"
        >
          <Save className="w-4 h-4" />
          Simpan Perubahan Profil
        </button>
      </form>
    </div>
  );
};

export default CustomerProfilePage;
