import React, { useState } from 'react';
import { Wallet, Plus, Trash2 } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { ExpenseItem } from '../../types';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const ExpensesPage: React.FC = () => {
  const { expenses, addExpense, deleteExpense } = useCafe();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<ExpenseItem['category']>('Bahan Baku');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(250000);
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || amount <= 0) return;
    addExpense({ date, category, description: description.trim(), amount, paymentMethod });
    setDescription('');
  };

  return (
    <DashboardLayout role="owner">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
              <Wallet className="w-6 h-6 text-rose-700" />
              Manajemen Pengeluaran Operasional (Owner)
            </h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Catat pembelian bahan baku, utilitas, pemeliharaan alat, dan biaya gaji untuk perhitungan profit bersih.
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900">
            <span className="text-[11px] font-bold uppercase block">Total Pengeluaran Tercatat</span>
            <span className="font-mono font-black text-lg">{formatPrice(totalExpenses)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-bold text-primary">Catat Pengeluaran Baru</h2>
            <div>
              <label className="font-bold text-primary block mb-1">Tanggal</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40" />
            </div>
            <div>
              <label className="font-bold text-primary block mb-1">Kategori Biaya</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 font-semibold">
                <option value="Bahan Baku">Bahan Baku</option>
                <option value="Gaji Staf">Gaji Staf</option>
                <option value="Utilitas">Utilitas (Listrik/Air/Internet)</option>
                <option value="Sewa & Pemeliharaan">Sewa &amp; Pemeliharaan</option>
                <option value="Pemasaran">Pemasaran</option>
                <option value="Operasional Lain">Operasional Lain</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-primary block mb-1">Keterangan *</label>
              <input type="text" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Contoh: Pembelian Susu Greenfields 20L" className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40" />
            </div>
            <div>
              <label className="font-bold text-primary block mb-1">Nominal (Rp) *</label>
              <input type="number" required min={1000} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 font-mono font-bold" />
            </div>
            <div>
              <label className="font-bold text-primary block mb-1">Metode Pembayaran</label>
              <input type="text" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-primary text-on-primary font-bold flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Simpan Pengeluaran
            </button>
          </form>

          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[600px]">
                <thead className="bg-surface-container-low border-b border-outline-variant/30 text-[10px] uppercase text-outline">
                  <tr>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Keterangan</th>
                    <th className="px-4 py-3 text-right">Nominal</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {expenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-surface-container-low/50">
                      <td className="px-4 py-3 font-mono text-on-surface-variant">{exp.date}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full bg-surface-container font-semibold text-primary">{exp.category}</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-primary">{exp.description}</p>
                        <p className="text-[10px] text-outline">{exp.paymentMethod} • Dicatat: {exp.recordedBy}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-rose-700">{formatPrice(exp.amount)}</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => deleteExpense(exp.id)} className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-red-50" title="Hapus">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ExpensesPage;
