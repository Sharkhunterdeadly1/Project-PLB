import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { StaffRole } from '../../types';
import { useNavigate, useLocation } from 'react-router-dom';

export const RoleSwitcher: React.FC = () => {
  const { currentRole, setCurrentRole, currentUser, staffList, addToast } = useCafe();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isCustomerPage = !location.pathname.startsWith('/admin');

  const handleRoleChange = (role: StaffRole | 'customer') => {
    setCurrentRole(role);
    setIsOpen(false);
    
    if (role === 'customer') {
      addToast({
        type: 'info',
        title: 'Beralih ke Tampilan Pelanggan',
        message: 'Anda sekarang melihat Dashboard & Layanan Pelanggan Linna Food•Drink.',
      });
      navigate('/customer/dashboard');
    } else {
      const staff = staffList.find((s) => s.role === role);
      addToast({
        type: 'success',
        title: `Dashboard ${role.toUpperCase()}`,
        message: `${staff?.name || 'Staf'} (${staff?.roleTitle || role}) aktif dengan PIN: ${staff?.pin}.`,
      });
      if (role === 'cashier') navigate('/cashier/dashboard');
      else if (role === 'barista') navigate('/barista/dashboard');
      else if (role === 'manager') navigate('/manager/dashboard');
      else if (role === 'owner') navigate('/owner/dashboard');
      else navigate('/admin');
    }
  };

  return (
    <div className="fixed bottom-20 right-5 z-[9990]">
      {/* Floating Pill Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-primary text-on-primary shadow-[0_4px_16px_rgba(65,35,17,0.25)] hover:bg-primary-container transition-all text-label-sm font-semibold border border-primary-fixed/30 hover:scale-105 active:scale-95"
        title="Ganti Mode / Role Pengguna"
      >
        <span className="material-symbols-outlined text-[18px]">badge</span>
        <span className="hidden sm:inline">Role:</span>
        <span className="bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded-full capitalize text-[11px] font-bold">
          {currentRole}
        </span>
        <span className="material-symbols-outlined text-[16px]">
          {isOpen ? 'expand_less' : 'tune'}
        </span>
      </button>

      {/* Role Picker Popup Menu */}
      {isOpen && (
        <div className="absolute bottom-12 right-0 w-72 bg-surface-container-lowest rounded-2xl shadow-[0_12px_40px_rgba(65,35,17,0.2)] border border-outline-variant/30 p-3 flex flex-col gap-1.5 animate-slide-up">
          <div className="px-2 py-1.5 border-b border-surface-container-high flex items-center justify-between">
            <div>
              <p className="font-label-sm text-label-sm font-bold text-primary">Simulasi Role &amp; Hak Akses</p>
              <p className="font-body-sm text-[11px] text-on-surface-variant">Uji fungsionalitas RBAC &amp; PIN otorisasi</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-outline hover:text-primary"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>

          <div className="flex flex-col gap-1 max-h-72 overflow-y-auto no-scrollbar pt-1">
            {/* Customer */}
            <button
              onClick={() => handleRoleChange('customer')}
              className={`flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                currentRole === 'customer'
                  ? 'bg-secondary-container text-on-secondary-container font-bold'
                  : 'hover:bg-surface-container text-on-surface'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-secondary">
                  sentiment_satisfied
                </span>
                <div>
                  <p className="font-label-sm text-label-sm">Pelanggan (Customer)</p>
                  <p className="font-body-sm text-[10px] text-on-surface-variant">Website, Menu &amp; Reservasi</p>
                </div>
              </div>
              {currentRole === 'customer' && (
                <span className="material-symbols-outlined text-[16px] text-secondary">check</span>
              )}
            </button>

            {/* Kasir */}
            <button
              onClick={() => handleRoleChange('cashier')}
              className={`flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                currentRole === 'cashier'
                  ? 'bg-secondary-container text-on-secondary-container font-bold'
                  : 'hover:bg-surface-container text-on-surface'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  point_of_sale
                </span>
                <div>
                  <p className="font-label-sm text-label-sm">Kasir (Anita R.)</p>
                  <p className="font-body-sm text-[10px] text-on-surface-variant">POS &amp; Buat Pesanan (PIN: 1234)</p>
                </div>
              </div>
              {currentRole === 'cashier' && (
                <span className="material-symbols-outlined text-[16px] text-secondary">check</span>
              )}
            </button>

            {/* Barista */}
            <button
              onClick={() => handleRoleChange('barista')}
              className={`flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                currentRole === 'barista'
                  ? 'bg-secondary-container text-on-secondary-container font-bold'
                  : 'hover:bg-surface-container text-on-surface'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  coffee_maker
                </span>
                <div>
                  <p className="font-label-sm text-label-sm">Barista Lead (Dimas P.)</p>
                  <p className="font-body-sm text-[10px] text-on-surface-variant">KDS Kitchen &amp; Status Diseduh</p>
                </div>
              </div>
              {currentRole === 'barista' && (
                <span className="material-symbols-outlined text-[16px] text-secondary">check</span>
              )}
            </button>

            {/* Manajer Kafe */}
            <button
              onClick={() => handleRoleChange('manager')}
              className={`flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                currentRole === 'manager'
                  ? 'bg-secondary-container text-on-secondary-container font-bold'
                  : 'hover:bg-surface-container text-on-surface'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-tertiary">
                  verified_user
                </span>
                <div>
                  <p className="font-label-sm text-label-sm">General Manager (Sarah A.)</p>
                  <p className="font-body-sm text-[10px] text-on-surface-variant">Otorisasi Void PIN: 9901</p>
                </div>
              </div>
              {currentRole === 'manager' && (
                <span className="material-symbols-outlined text-[16px] text-secondary">check</span>
              )}
            </button>

            {/* Owner */}
            <button
              onClick={() => handleRoleChange('owner')}
              className={`flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                currentRole === 'owner'
                  ? 'bg-secondary-container text-on-secondary-container font-bold'
                  : 'hover:bg-surface-container text-on-surface'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  shield_person
                </span>
                <div>
                  <p className="font-label-sm text-label-sm">Owner (Budi Santoso)</p>
                  <p className="font-body-sm text-[10px] text-on-surface-variant">Akses Penuh &amp; PIN: 8821</p>
                </div>
              </div>
              {currentRole === 'owner' && (
                <span className="material-symbols-outlined text-[16px] text-secondary">check</span>
              )}
            </button>
          </div>

          <div className="pt-2 border-t border-surface-container-high flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-body-sm text-[11px] text-on-surface-variant">
                {isCustomerPage ? 'Web Publik' : 'Admin Panel'}
              </span>
              <button
                onClick={() => navigate(isCustomerPage ? '/admin' : '/')}
                className="text-secondary hover:underline font-label-sm text-[11px] font-semibold"
              >
                {isCustomerPage ? 'Buka Admin →' : '← Buka Web'}
              </button>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/login');
              }}
              className="w-full py-1.5 px-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-bold text-[11px] flex items-center justify-center gap-1 transition-all"
            >
              <span className="material-symbols-outlined text-[14px]">login</span>
              <span>Buka Halaman Form Login</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
