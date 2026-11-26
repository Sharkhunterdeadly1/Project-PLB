import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { Permission, Staff, UserRole } from '../../types';
import { ALL_PERMISSIONS, ROLE_META } from '../../utils/rbac';
import { AddStaffModal } from '../../components/admin/AddStaffModal';
import { ResetPinModal } from '../../components/admin/ResetPinModal';

export const AdminStaffPage: React.FC = () => {
  const { staffList, toggleStaffActive, addToast } = useCafe();
  const { currentUser, hasPermission, rolePermissions, updateRolePermissions } = useAuth();

  const [activeTab, setActiveTab] = useState<'staff' | 'roles'>('staff');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [resetPinStaff, setResetPinStaff] = useState<Staff | null>(null);
  const [filterRole, setFilterRole] = useState<string>('all');
  const [selectedRoleEdit, setSelectedRoleEdit] = useState<UserRole>('manager');

  const isOwner = currentUser?.role === 'owner';
  const canManageRoles = hasPermission('roles:manage');

  const filteredStaff = staffList.filter((s) => filterRole === 'all' || s.role === filterRole);

  const handleTogglePermission = (perm: Permission) => {
    if (!canManageRoles || selectedRoleEdit === 'owner') return;
    const current = rolePermissions[selectedRoleEdit] || [];
    const next = current.includes(perm)
      ? current.filter((p) => p !== perm)
      : [...current, perm];
    const res = updateRolePermissions(selectedRoleEdit, next);
    if (!res.success && res.error) {
      addToast({ type: 'error', title: 'Gagal Mengubah Permission', message: res.error });
    }
  };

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
            Kelola akun staf, shift kerja, serta otorisasi PIN. {!isOwner && 'Akun Owner dilindungi dan tidak dapat dimodifikasi oleh General Manager.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          {canManageRoles && (
            <div className="bg-surface-container-low p-1 rounded-full flex text-xs border border-outline-variant/30">
              <button
                onClick={() => setActiveTab('staff')}
                className={`px-4 py-2 rounded-full font-bold transition-all ${
                  activeTab === 'staff' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant'
                }`}
              >
                Daftar Staf
              </button>
              <button
                onClick={() => setActiveTab('roles')}
                className={`px-4 py-2 rounded-full font-bold transition-all ${
                  activeTab === 'roles' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant'
                }`}
              >
                Role &amp; Permission
              </button>
            </div>
          )}

          {hasPermission('staff:manage') && activeTab === 'staff' && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-all shadow-md active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]">person_add</span>
              <span>+ Tambah Staf</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === 'roles' && canManageRoles ? (
        <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-outline-variant/20 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-container-high pb-4">
            <div>
              <h2 className="font-headline-sm text-lg font-bold text-primary">
                Matriks Role &amp; Permission (Owner Only)
              </h2>
              <p className="text-xs text-on-surface-variant">
                Sesuaikan izin modul untuk peran non-Owner. Hak akses keamanan inti Owner selalu terlindungi.
              </p>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {(['manager', 'cashier', 'barista', 'customer'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRoleEdit(r)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                    selectedRoleEdit === r
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {ROLE_META[r].shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {ALL_PERMISSIONS.map((perm) => {
              const isLockedOwnerOnly =
                perm.key === 'staff:manage_security' ||
                perm.key === 'roles:manage' ||
                perm.key === 'settings:business_security';
              const checked = (rolePermissions[selectedRoleEdit] || []).includes(perm.key);
              return (
                <label
                  key={perm.key}
                  className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs transition-all ${
                    isLockedOwnerOnly
                      ? 'bg-surface-container-low/50 border-outline-variant/20 opacity-60 cursor-not-allowed'
                      : checked
                      ? 'bg-secondary-container/25 border-secondary cursor-pointer'
                      : 'bg-surface-container-lowest border-outline-variant/30 cursor-pointer hover:bg-surface-container-low'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={isLockedOwnerOnly}
                    checked={checked}
                    onChange={() => handleTogglePermission(perm.key)}
                    className="mt-0.5 w-4 h-4 rounded text-primary"
                  />
                  <div>
                    <p className="font-bold text-primary">{perm.label}</p>
                    <p className="text-[10px] text-outline font-mono">
                      {perm.group} • {perm.key} {isLockedOwnerOnly ? '(Owner Only)' : ''}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Staff Accounts Table */}
          <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-headline-sm text-primary font-bold">
                  Daftar Akun Pengguna &amp; Otorisasi
                </h3>
                <p className="font-body-sm text-[12px] text-on-surface-variant">
                  Kelola status aktif staf dan reset PIN transaksi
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
                  <option value="manager">General Manager</option>
                  <option value="cashier">Kasir POS</option>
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
                    <th className="pb-3">Kontak</th>
                    <th className="pb-3">Peran &amp; Hak Akses</th>
                    <th className="pb-3">PIN Otorisasi</th>
                    <th className="pb-3">Shift</th>
                    <th className="pb-3 text-center">Status</th>
                    <th className="pb-3 pr-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/60">
                  {filteredStaff.map((staff) => {
                    const isProtectedOwner = staff.role === 'owner' && !isOwner;
                    return (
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
                          <p className="text-primary font-medium text-[12px]">
                            {isProtectedOwner ? 'Dilindungi (Owner)' : staff.email}
                          </p>
                          <p className="text-[11px] text-outline">
                            {isProtectedOwner ? '•••' : staff.phone}
                          </p>
                        </td>
                        <td className="py-3.5">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize bg-surface-container text-primary">
                            {staff.roleTitle}
                          </span>
                        </td>
                        <td className="py-3.5">
                          {isProtectedOwner ? (
                            <span className="text-[11px] text-outline italic">Terkunci</span>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold tracking-widest text-primary text-[14px]">••••</span>
                              <span className="text-[10px] text-secondary font-semibold bg-secondary-fixed px-1.5 py-0.2 rounded-full">
                                {staff.pinStatus}
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 font-semibold text-primary text-[12px]">{staff.shift}</td>
                        <td className="py-3.5 text-center">
                          {isProtectedOwner ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                              Owner Aktif
                            </span>
                          ) : (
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
                          )}
                        </td>
                        <td className="py-3.5 pr-2 text-right">
                          {isProtectedOwner ? (
                            <span className="text-[11px] text-outline italic">Hanya Owner</span>
                          ) : (
                            <button
                              onClick={() => setResetPinStaff(staff)}
                              className="px-3 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-[11px] font-bold transition-colors inline-flex items-center gap-1 ml-auto"
                            >
                              <span className="material-symbols-outlined text-[16px]">pin</span>
                              <span>Reset PIN</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {isAddModalOpen && <AddStaffModal onClose={() => setIsAddModalOpen(false)} />}
      {resetPinStaff && <ResetPinModal staff={resetPinStaff} onClose={() => setResetPinStaff(null)} />}
    </div>
  );
};
