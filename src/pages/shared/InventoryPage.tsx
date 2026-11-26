import React, { useState } from 'react';
import { Boxes, AlertTriangle, PlusCircle, SlidersHorizontal, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { InventoryItem, StockMovement } from '../../types';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const InventoryPage: React.FC = () => {
  const { currentUser, hasPermission } = useAuth();
  const { inventory, stockMovements, adjustStock } = useCafe();

  const [filter, setFilter] = useState<'all' | 'low' | 'critical'>('all');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [moveType, setMoveType] = useState<StockMovement['type']>('restock');
  const [qtyAmount, setQtyAmount] = useState<number>(5);
  const [reason, setReason] = useState('');

  const criticalCount = inventory.filter((i) => i.currentStock <= i.minThreshold * 0.5).length;
  const lowCount = inventory.filter((i) => i.currentStock <= i.minThreshold).length;

  const filtered = inventory.filter((item) => {
    if (filter === 'critical') return item.currentStock <= item.minThreshold * 0.5;
    if (filter === 'low') return item.currentStock <= item.minThreshold;
    return true;
  });

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || qtyAmount <= 0 || !reason.trim()) return;
    const signedDelta = moveType === 'restock' ? qtyAmount : -qtyAmount;
    const res = adjustStock(selectedItem.id, signedDelta, reason.trim(), moveType);
    if (res.success) {
      setSelectedItem(null);
      setReason('');
    }
  };

  return (
    <DashboardLayout role={currentUser?.role || 'manager'}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1500px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
              <Boxes className="w-6 h-6 text-secondary" />
              Inventori, Stock Adjustment &amp; Restock
            </h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Pantau stok bahan baku harian, penyesuaian stok (adjustment), dan pencatatan restock supplier.
            </p>
          </div>
          <div className="flex gap-2">
            {[
              { id: 'all', label: `Semua (${inventory.length})` },
              { id: 'low', label: `Hampir Habis (${lowCount})` },
              { id: 'critical', label: `Kritis (${criticalCount})` },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  filter === f.id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-lowest border border-outline-variant/40 text-on-surface-variant'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Stock Table */}
          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead className="bg-surface-container-low border-b border-outline-variant/30 text-[10px] uppercase text-outline">
                  <tr>
                    <th className="px-4 py-3">Bahan &amp; SKU</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Stok Saat Ini</th>
                    <th className="px-4 py-3">Min. Batas</th>
                    <th className="px-4 py-3">Harga Satuan</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {filtered.map((item) => {
                    const isCritical = item.currentStock <= item.minThreshold * 0.5;
                    const isLow = item.currentStock <= item.minThreshold;
                    return (
                      <tr key={item.id} className="hover:bg-surface-container-low/50">
                        <td className="px-4 py-3">
                          <p className="font-bold text-primary">{item.name}</p>
                          <p className="text-[10px] font-mono text-outline">{item.sku} • {item.supplierName}</p>
                        </td>
                        <td className="px-4 py-3 text-on-surface-variant">{item.category}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono font-bold ${
                              isCritical
                                ? 'bg-red-100 text-red-800'
                                : isLow
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {isLow && <AlertTriangle className="w-3 h-3" />}
                            {item.currentStock} {item.unit}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-on-surface-variant">
                          {item.minThreshold} {item.unit}
                        </td>
                        <td className="px-4 py-3 font-mono">{formatPrice(item.costPerUnit)}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            {hasPermission('inventory:restock') && (
                              <button
                                onClick={() => {
                                  setSelectedItem(item);
                                  setMoveType('restock');
                                  setQtyAmount(10);
                                  setReason(`Restock dari ${item.supplierName}`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                              >
                                <PlusCircle className="w-3.5 h-3.5" /> Restock
                              </button>
                            )}
                            {hasPermission('inventory:adjust') && (
                              <button
                                onClick={() => {
                                  setSelectedItem(item);
                                  setMoveType('adjustment');
                                  setQtyAmount(1);
                                  setReason('');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-bold inline-flex items-center gap-1"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5" /> Adjust
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Stock Movements */}
          <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-primary">Riwayat Mutasi Stok</h2>
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto no-scrollbar">
              {stockMovements.map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-primary truncate">{m.itemName}</span>
                    <span className={`font-mono font-bold ${m.delta >= 0 ? 'text-emerald-700' : 'text-error'}`}>
                      {m.delta >= 0 ? `+${m.delta}` : m.delta} {m.unit}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant">{m.reason}</p>
                  <p className="text-[10px] text-outline">
                    {m.actorName} • {m.timestamp}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Adjust / Restock Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="bg-surface-container-lowest rounded-3xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/40 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-lg font-bold text-primary">
                {moveType === 'restock' ? 'Restock Bahan' : 'Stock Adjustment'}: {selectedItem.name}
              </h3>
              <button type="button" onClick={() => setSelectedItem(null)} className="p-1 rounded-full hover:bg-surface-container">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="font-bold text-primary block mb-1">Jenis Mutasi</label>
              <select
                value={moveType}
                onChange={(e) => setMoveType(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 font-semibold"
              >
                <option value="restock">Restock Masuk (+)</option>
                <option value="usage">Pemakaian Operasional (-)</option>
                <option value="waste">Bahan Rusak / Waste (-)</option>
                <option value="adjustment">Koreksi Selisih (-)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-primary block mb-1">Jumlah ({selectedItem.unit})</label>
              <input
                type="number"
                required
                min={1}
                value={qtyAmount}
                onChange={(e) => setQtyAmount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 font-mono font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-primary block mb-1">Alasan / No. PO *</label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Contoh: PO #INV-1126 atau koreksi stock opname"
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setSelectedItem(null)} className="px-4 py-2 rounded-xl bg-surface-container text-primary font-semibold">
                Batal
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-on-primary font-bold">
                Simpan Mutasi Stok
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default InventoryPage;
