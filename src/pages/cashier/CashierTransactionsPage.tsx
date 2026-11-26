import React, { useState } from 'react';
import { Receipt, Printer, ShieldAlert, Search, Ban } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { Order, VoidAuditLog } from '../../types';
import { VoidConfirmModal } from '../../components/admin/VoidConfirmModal';
import { VoidSuccessNotification } from '../../components/admin/VoidSuccessNotification';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const CashierTransactionsPage: React.FC = () => {
  const { orders } = useCafe();
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [voidingOrder, setVoidingOrder] = useState<Order | null>(null);
  const [voidSuccessLog, setVoidSuccessLog] = useState<VoidAuditLog | null>(null);

  const filtered = orders.filter((o) => {
    const matchMethod = methodFilter === 'all' || o.paymentMethod === methodFilter;
    const matchSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase());
    return matchMethod && matchSearch;
  });

  return (
    <DashboardLayout role="cashier">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
              <Receipt className="w-6 h-6 text-blue-600" />
              Riwayat Transaksi Kasir
            </h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Transaksi lunas tidak dapat dihapus. Pengajuan Void/Refund wajib menggunakan alasan &amp; otorisasi PIN Supervisor.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari no. nota atau nama..."
                className="pl-9 pr-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs"
              />
            </div>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-semibold"
            >
              <option value="all">Semua Metode</option>
              <option value="cash">Tunai</option>
              <option value="qris">QRIS</option>
              <option value="card">Kartu</option>
              <option value="ewallet">E-Wallet</option>
              <option value="split">Split</option>
            </select>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[760px]">
              <thead className="bg-surface-container-low border-b border-outline-variant/30 text-[11px] uppercase text-outline">
                <tr>
                  <th className="px-4 py-3">No. Nota</th>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Pembayaran</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-surface-container-low/50">
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-primary block">{o.orderNumber}</span>
                      <span className="text-[10px] text-outline">{o.createdAt}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-on-surface">{o.customerName}</p>
                      <p className="text-[10px] text-on-surface-variant">{o.items.length} item</p>
                    </td>
                    <td className="px-4 py-3 uppercase font-bold text-secondary">{o.paymentMethod}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          o.status === 'void'
                            ? 'bg-red-100 text-red-800'
                            : o.status === 'selesai'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-primary">{formatPrice(o.total)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => window.print()}
                          className="px-2.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-semibold inline-flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Struk
                        </button>
                        {o.status !== 'void' ? (
                          <button
                            onClick={() => setVoidingOrder(o)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-600 text-red-700 hover:text-white font-semibold inline-flex items-center gap-1 transition-colors"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Ajukan Void
                          </button>
                        ) : (
                          <span className="text-[10px] text-outline italic inline-flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3" />
                            Tercatat Audit
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {voidingOrder && (
        <VoidConfirmModal
          order={voidingOrder}
          onClose={() => setVoidingOrder(null)}
          onSuccess={(voidLog) => {
            setVoidingOrder(null);
            setVoidSuccessLog(voidLog);
          }}
        />
      )}

      {voidSuccessLog && (
        <VoidSuccessNotification voidLog={voidSuccessLog} onClose={() => setVoidSuccessLog(null)} />
      )}
    </DashboardLayout>
  );
};

export default CashierTransactionsPage;
