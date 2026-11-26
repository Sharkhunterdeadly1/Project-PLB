import React, { useState } from 'react';
import { Truck, Plus, Phone, Mail, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';

export const SuppliersPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { suppliers, addSupplier, toggleSupplierActive } = useCafe();

  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('Biji Kopi');
  const [leadTimeDays, setLeadTimeDays] = useState(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactPerson.trim()) return;
    addSupplier({
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      category,
      leadTimeDays,
      active: true,
    });
    setName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setAddress('');
  };

  return (
    <DashboardLayout role={currentUser?.role || 'manager'}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
        <div>
          <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
            <Truck className="w-6 h-6 text-secondary" />
            Manajemen Supplier Bahan Baku
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Kelola mitra pemasok biji kopi, susu, teh ceremonial, pastry, dan kemasan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-bold text-primary">Daftarkan Supplier Baru</h2>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Perusahaan Supplier *"
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40"
            />
            <input
              type="text"
              required
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="Nama PIC / Sales *"
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="No. Telepon"
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Kategori Pasokan"
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40"
              />
              <input
                type="number"
                min={1}
                value={leadTimeDays}
                onChange={(e) => setLeadTimeDays(Number(e.target.value))}
                placeholder="Lead Time (Hari)"
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40"
              />
            </div>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Alamat gudang / kantor supplier..."
              className="w-full p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 resize-none"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-primary text-on-primary font-bold flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Tambah Supplier
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {suppliers.map((sup) => (
              <div key={sup.id} className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-secondary">{sup.code} • {sup.category}</span>
                    <h3 className="font-bold text-sm text-primary">{sup.name}</h3>
                    <p className="text-xs text-on-surface-variant">PIC: {sup.contactPerson}</p>
                  </div>
                  <button
                    onClick={() => toggleSupplierActive(sup.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      sup.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {sup.active ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>
                <div className="space-y-1 text-xs text-on-surface-variant">
                  <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {sup.phone}</p>
                  <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {sup.email}</p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 shrink-0" /> {sup.address}</p>
                </div>
                <div className="pt-2 border-t border-outline-variant/20 flex justify-between text-[11px] text-outline">
                  <span>Lead time: {sup.leadTimeDays} hari</span>
                  <span>Order terakhir: {sup.lastOrderDate || '—'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SuppliersPage;
