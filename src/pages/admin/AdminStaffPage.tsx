import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Staff } from '../../types';
import { AddStaffModal } from '../../components/admin/AddStaffModal';
import { ResetPinModal } from '../../components/admin/ResetPinModal';

export const AdminStaffPage: React.FC = () => {
  const { staffList, toggleStaffActive, currentRole } = useCafe();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [resetPinStaff, setResetPinStaff] = useState<Staff | null>(null);
  const [filterRole, setFilterRole] = useState<string>('all');

  const filteredStaff = staffList.filter((s) => filterRole === 'all' || s.role === filterRole);

  return (
    <div className="flex flex-col w-full pb-16 gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-secondary">
            <span className="material-symbols-outlined text-[18px]">badge</span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
              Tata Kelola Pengguna &amp; RBAC
            </span>
          </div>
          <h1 className="font-headline-lg text-primary tracking-tight text-[28px] sm:text-[34px]">
            Manajemen Akun Staf &amp; Hak Akses
          </h1>
          <p className="font-body-md text-on-surface-variant text-[13px]">
            Kelola akun pengguna back-office, peran otorisasi kasir POS, hak akses dapur barista, serta tata kelola keamanan PIN otorisasi transaksi.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-all shadow-md active:scale-95 shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          <span>+ Tambah Akun Staf Baru</span>
        </button>
      </div>

      {/* Role Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm font-bold text-primary">Café Owner</span>
            <span className="material-symbols-outlined text-primary text-[20px]">shield_person</span>
          </div>
          <p className="font-body-sm text-[11px] text-outline mt-1">
            Hak akses menyeluruh tanpa batasan, pengaturan keuangan, pembatalan nota, dan konfigurasi pajak.
          </p>
          <span className="text-[11px] font-bold text-secondary mt-2">Akses Penuh (Super Admin)</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm font-bold text-primary">General Manager</span>
            <span className="material-symbols-outlined text-tertiary text-[20px]">verified_user</span>
          </div>
          <p className="font-body-sm text-[11px] text-outline mt-1">
            Otorisasi Void kasir dengan verifikasi PIN, kelola stok bahan baku, audit transaksi harian &amp; staf.
          </p>
          <span className="text-[11px] font-bold text-tertiary mt-2">Otorisator PIN Void</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm font-bold text-primary">Kasir POS &amp; FOH</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">point_of_sale</span>
          </div>
          <p className="font-body-sm text-[11px] text-outline mt-1">
            Input transaksi, cetak nota struk, penerimaan pembayaran QRIS/Tunai, dan pengajuan pembatalan nota.
          </p>
          <span className="text-[11px] font-bold text-secondary mt-2">Front of House POS</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm font-bold text-primary">Barista &amp; Kitchen</span>
            <span className="material-symbols-outlined text-outline text-[20px]">coffee_maker</span>
          </div>
          <p className="font-body-sm text-[11px] text-outline mt-1">
            Kitchen Display System (KDS), pembaruan status seduh hidangan, dan cek ketersediaan menu.
          </p>
          <span className="text-[11px] font-bold text-primary mt-2">Dapur &amp; Seduhan</span>
        </div>
      </div>

      {/* Staff Accounts Table */}
      <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-headline-sm text-primary font-bold">
              Daftar Akun Pengguna &amp; Kredensial PIN
            </h3>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Kelola status akun aktif dan reset PIN transaksi
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-label-sm text-[12px] text-outline">Filter Peran:</span>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-surface-container-low text-primary font-label-sm text-[12px] border border-outline-variant/30 focus:outline-none"
            >
              <option value="all">Semua Peran</option>
              <option value="owner">Owner</option>
              <option value="manajer">Manajer Kafe</option>
              <option value="kasir">Kasir POS</option>
              <option value="barista">Barista</option>
              <option value="waiter">Waiter</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-body-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-surface-container-high text-outline text-[11px] font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">Nama &amp; ID Staf</th>
                <th className="pb-3">Kontak Email / Telp</th>
                <th className="pb-3">Peran &amp; Hak Akses</th>
                <th className="pb-3">PIN Otorisasi</th>
                <th className="pb-3">Shift Kerja</th>
                <th className="pb-3 text-center">Status</th>
                <th className="pb-3 pr-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/60">
              {filteredStaff.map((staff) => (
                <tr key={staff.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3.5 pl-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary text-on-primary font-bold flex items-center justify-center shrink-0">
                        {staff.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-label-md font-bold text-primary">{staff.name}</p>
                        <span className="font-mono text-[11px] text-outline">{staff.staffId}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <p className="text-primary font-medium text-[12px]">{staff.email}</p>
                    <p className="text-[11px] text-outline">{staff.phone}</p>
                  </td>
                  <td className="py-3.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize bg-surface-container text-primary">
                      {staff.roleTitle}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold tracking-widest text-primary text-[14px]">••••</span>
                      <span className="text-[10px] text-secondary font-semibold bg-secondary-fixed px-1.5 py-0.2 rounded-full">
                        {staff.pinStatus}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 font-semibold text-primary text-[12px]">
                    {staff.shift}
                  </td>
                  <td className="py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => toggleStaffActive(staff.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                        staff.active
                          ? 'bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-white'
                          : 'bg-error-container text-on-error-container hover:bg-error hover:text-white'
                      }`}
                    >
                      {staff.active ? '● Aktif' : '○ Nonaktif'}
                    </button>
                  </td>
                  <td className="py-3.5 pr-2 text-right">
                    <button
                      onClick={() => setResetPinStaff(staff)}
                      className="px-3 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-[11px] font-bold transition-colors flex items-center gap-1 ml-auto"
                      title="Reset PIN Otorisasi Kasir"
                    >
                      <span className="material-symbols-outlined text-[16px]">pin</span>
                      <span>Reset PIN</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isAddModalOpen && <AddStaffModal onClose={() => setIsAddModalOpen(false)} />}
      {resetPinStaff && (
        <ResetPinModal
          staff={resetPinStaff}
          onClose={() => setResetPinStaff(null)}
        />
      )}
    </div>
  );
};
