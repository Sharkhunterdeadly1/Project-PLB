import React, { useState } from 'react';
import { UserCircle, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { ROLE_META } from '../../utils/rbac';

export const StaffProfilePage: React.FC = () => {
  const { currentUser, updateProfile } = useAuth();
  const { addToast } = useCafe();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [newPassword, setNewPassword] = useState('');

  const roleMeta = ROLE_META[currentUser?.role || 'cashier'];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      ...(newPassword.trim().length >= 6 ? { passwordHash: newPassword.trim() } : {}),
    });
    setNewPassword('');
    addToast({
      type: 'success',
      title: 'Profil Disimpan',
      message: 'Data akun staf Anda telah diperbarui.',
    });
  };

  return (
    <DashboardLayout role={currentUser?.role || 'cashier'}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
            <UserCircle className="w-6 h-6 text-primary" />
            Profil Akun Staf
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Informasi peran, shift kerja, dan pembaruan kontak pribadi Anda.
          </p>
        </div>

        <form onSubmit={handleSave} className="bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-4 pb-4 border-b border-outline-variant/30">
            {currentUser?.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-16 h-16 rounded-2xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-primary text-on-primary flex items-center justify-center font-bold text-2xl">
                {currentUser?.name.charAt(0)}
              </div>
            )}
            <div>
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${roleMeta.badgeColor}`}>
                {roleMeta.label}
              </span>
              <p className="text-sm font-bold text-primary mt-1">{currentUser?.roleTitle}</p>
              <p className="text-xs text-on-surface-variant">
                {currentUser?.email} • Shift {currentUser?.shift || 'Pagi'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <label className="font-bold text-primary block mb-1">Nomor HP / WhatsApp</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-primary block mb-1">Ganti Kata Sandi (Opsional, min. 6 karakter)</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Biarkan kosong jika tidak ingin mengganti"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40"
            />
          </div>

          <button type="submit" className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-bold inline-flex items-center gap-2">
            <Save className="w-4 h-4" />
            Simpan Perubahan
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default StaffProfilePage;
