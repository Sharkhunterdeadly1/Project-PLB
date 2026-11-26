import React, { useState } from 'react';
import { Users, Search, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const CustomersManagementPage: React.FC = () => {
  const { users, currentUser, toggleUserActive } = useAuth();
  const { orders } = useCafe();
  const [search, setSearch] = useState('');

  const customers = users.filter(
    (u) =>
      u.role === 'customer' &&
      (u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.phone.includes(search))
  );

  return (
    <DashboardLayout role={currentUser?.role || 'manager'}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
              <Users className="w-6 h-6 text-secondary" />
              Direktori Pelanggan &amp; Loyalty Member
            </h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Pantau pelanggan terdaftar, jumlah transaksi, total belanja, dan poin keanggotaan.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, email, HP..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs"
            />
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[650px]">
              <thead className="bg-surface-container-low border-b border-outline-variant/30 text-[10px] uppercase text-outline">
                <tr>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Kontak</th>
                  <th className="px-4 py-3 text-center">Poin Loyalty</th>
                  <th className="px-4 py-3 text-center">Total Order</th>
                  <th className="px-4 py-3 text-right">Total Belanja</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {customers.map((c) => {
                  const custOrders = orders.filter(
                    (o) =>
                      o.status !== 'void' &&
                      (o.customerId === c.id || o.customerName.toLowerCase() === c.name.toLowerCase())
                  );
                  const totalSpent = custOrders.reduce((s, o) => s + o.total, 0);
                  return (
                    <tr key={c.id} className="hover:bg-surface-container-low/50">
                      <td className="px-4 py-3">
                        <p className="font-bold text-primary">{c.name}</p>
                        <p className="text-[10px] text-outline">Bergabung: {c.createdAt}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p>{c.email}</p>
                        <p className="text-[10px] text-on-surface-variant">{c.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                          <Award className="w-3 h-3" /> {c.loyaltyPoints || 0} pts
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-mono font-bold">{custOrders.length}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-primary">{formatPrice(totalSpent)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => toggleUserActive(c.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {c.active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CustomersManagementPage;
