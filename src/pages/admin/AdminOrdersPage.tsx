import React, { useState, useMemo } from 'react';
import { useCafe } from '../../context/CafeContext';
import { Order, OrderStatus, ServiceType, VoidAuditLog } from '../../types';
import { VoidConfirmModal } from '../../components/admin/VoidConfirmModal';
import { VoidSuccessNotification } from '../../components/admin/VoidSuccessNotification';

export const AdminOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus, addToast } = useCafe();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id || '');
  const [voidingOrder, setVoidingOrder] = useState<Order | null>(null);
  const [voidSuccessLog, setVoidSuccessLog] = useState<VoidAuditLog | null>(null);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchService = serviceFilter === 'all' || o.serviceType === serviceFilter;
      const matchSearch =
        o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (o.tableNumber && o.tableNumber.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchStatus && matchService && matchSearch;
    });
  }, [orders, statusFilter, serviceFilter, searchQuery]);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || filteredOrders[0] || orders[0];

  const statusCounts = {
    all: orders.length,
    menunggu: orders.filter((o) => o.status === 'menunggu').length,
    proses: orders.filter((o) => o.status === 'proses').length,
    siap: orders.filter((o) => o.status === 'siap').length,
    selesai: orders.filter((o) => o.status === 'selesai').length,
    void: orders.filter((o) => o.status === 'void').length,
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleNextStatus = (order: Order) => {
    if (order.status === 'menunggu') updateOrderStatus(order.id, 'proses');
    else if (order.status === 'proses') updateOrderStatus(order.id, 'siap');
    else if (order.status === 'siap') updateOrderStatus(order.id, 'selesai');
  };

  return (
    <div className="flex flex-col w-full pb-16 gap-5">
      {/* Page Header & Status Carousel */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-secondary">
            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
              Alur Transaksi &amp; Kitchen Display
            </span>
          </div>
          <h1 className="font-headline-lg text-primary tracking-tight text-[28px] sm:text-[34px]">
            Manajemen &amp; Alur Pesanan
          </h1>
          <p className="font-body-md text-on-surface-variant text-[13px]">
            Kelola pesanan kasir POS, alur seduh barista, dan koordinasi hidangan pelanggan realtime.
          </p>
        </div>

        {/* Quick Stats Pill Carousel */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'all', label: 'Semua', count: statusCounts.all, color: 'bg-primary text-white' },
            { id: 'menunggu', label: 'Menunggu', count: statusCounts.menunggu, color: 'bg-error-container text-on-error-container' },
            { id: 'proses', label: 'Sedang Diseduh', count: statusCounts.proses, color: 'bg-tertiary-fixed text-on-tertiary-fixed font-bold' },
            { id: 'siap', label: 'Siap Antar', count: statusCounts.siap, color: 'bg-secondary-container text-on-secondary-container font-bold' },
            { id: 'selesai', label: 'Selesai', count: statusCounts.selesai, color: 'bg-surface-container-high text-outline' },
            { id: 'void', label: 'Void / Batal', count: statusCounts.void, color: 'bg-error text-white font-bold' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full font-label-md text-[12px] transition-all shrink-0 ${
                statusFilter === st.id
                  ? 'bg-primary-container text-on-primary font-bold shadow-md'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container'
              }`}
            >
              <span>{st.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${st.color}`}>
                {st.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/20 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Service filter */}
        <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-xl w-fit">
          {['all', 'dine-in', 'takeaway'].map((srv) => (
            <button
              key={srv}
              onClick={() => setServiceFilter(srv)}
              className={`px-3 py-1.5 rounded-lg font-label-sm text-[12px] capitalize transition-all ${
                serviceFilter === srv
                  ? 'bg-surface-container-lowest text-primary font-bold shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {srv === 'all' ? 'Semua Layanan' : srv}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-outline">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no. nota, pelanggan, atau meja..."
            className="w-full pl-9 pr-3 py-2 bg-surface-container-low rounded-xl font-body-sm text-[13px] text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
          />
        </div>
      </div>

      {/* Main 2-Column Split View: Master Pipeline (7 Cols) vs Detail Drawer (5 Cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Order Cards List (7 Cols) */}
        <div className="xl:col-span-7 flex flex-col gap-3">
          {filteredOrders.length === 0 ? (
            <div className="py-12 bg-surface-container-lowest rounded-2xl p-6 text-center border border-outline-variant/20">
              <span className="material-symbols-outlined text-[36px] text-outline">inbox</span>
              <p className="font-label-sm font-bold text-primary mt-2">Tidak ada pesanan pada filter ini</p>
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setServiceFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-1.5 rounded-full bg-primary text-white text-[12px] font-semibold"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              let badgeColor = 'bg-surface-container text-on-surface-variant';
              if (order.status === 'menunggu') badgeColor = 'bg-error-container text-on-error-container font-bold';
              if (order.status === 'proses') badgeColor = 'bg-tertiary-fixed text-on-tertiary-fixed font-bold';
              if (order.status === 'siap') badgeColor = 'bg-secondary-container text-on-secondary-container font-bold';
              if (order.status === 'selesai') badgeColor = 'bg-surface-container-high text-outline';
              if (order.status === 'void') badgeColor = 'bg-error text-white font-bold';

              return (
                <div
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-surface-container-lowest border-primary ring-2 ring-primary/20 shadow-md'
                      : 'bg-surface-container-lowest border-outline-variant/20 hover:border-outline-variant hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary text-[15px]">
                          {order.orderNumber}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${badgeColor}`}>
                          {order.status}
                        </span>
                        {order.serviceType === 'dine-in' && order.tableNumber && (
                          <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[10px] font-bold">
                            {order.tableNumber}
                          </span>
                        )}
                      </div>
                      <h4 className="font-label-md font-bold text-primary mt-1">
                        {order.customerName}
                      </h4>
                      <p className="font-body-sm text-[12px] text-on-surface-variant line-clamp-1 mt-0.5">
                        {order.items.map((i) => `${i.quantity}x ${i.name}`).join(' • ')}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-currency-display font-bold text-primary text-[15px]">
                        Rp{order.total.toLocaleString('id-ID')}
                      </p>
                      <span className="text-[11px] text-outline block mt-0.5">
                        {order.createdAt} ({order.timeElapsed || 'Baru'})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* RIGHT COLUMN: Order Inspection & Detail Panel (5 Cols) */}
        {selectedOrder && (
          <div className="xl:col-span-5 bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-5 sticky top-24">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-surface-container-high">
              <div>
                <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
                  Rincian Nota Transaksi
                </span>
                <h3 className="font-headline-sm font-bold text-primary text-[22px] font-mono mt-0.5">
                  {selectedOrder.orderNumber}
                </h3>
                <p className="font-body-sm text-[12px] text-outline">
                  Dicatat oleh: {selectedOrder.cashierName} • {selectedOrder.createdAt}
                </p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${
                  selectedOrder.status === 'void'
                    ? 'bg-error text-white'
                    : selectedOrder.status === 'selesai'
                    ? 'bg-surface-container text-outline'
                    : 'bg-secondary-container text-on-secondary-container'
                }`}
              >
                {selectedOrder.status}
              </span>
            </div>

            {/* Customer & Service Info */}
            <div className="p-3.5 rounded-xl bg-surface-container-low flex items-center justify-between text-[12px]">
              <div>
                <span className="text-outline block text-[11px]">Nama Tamu / Meja:</span>
                <strong className="text-primary font-label-md">
                  {selectedOrder.customerName} {selectedOrder.tableNumber ? `(${selectedOrder.tableNumber})` : ''}
                </strong>
              </div>
              <div className="text-right">
                <span className="text-outline block text-[11px]">Metode Layanan:</span>
                <strong className="text-secondary font-label-md capitalize">
                  {selectedOrder.serviceType}
                </strong>
              </div>
            </div>

            {/* Order Items Table */}
            <div className="flex flex-col gap-2">
              <span className="font-label-sm font-bold text-primary">Daftar Menu &amp; Modifikasi</span>
              <div className="divide-y divide-surface-container-high/80 border border-outline-variant/20 rounded-xl overflow-hidden">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="p-3 bg-surface-container-lowest flex justify-between gap-3 text-body-sm">
                    <div>
                      <p className="font-semibold text-primary">{item.quantity}x {item.name}</p>
                      <div className="flex flex-wrap gap-1 mt-0.5 text-[10px] text-outline">
                        {item.temperature && <span>{item.temperature}</span>}
                        {item.milk && <span>• {item.milk}</span>}
                        {item.sweetness && <span>• {item.sweetness}</span>}
                        {item.notes && <span className="text-secondary italic">"{item.notes}"</span>}
                      </div>
                    </div>
                    <span className="font-currency-display font-semibold text-primary text-[13px] shrink-0">
                      Rp{(item.price * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Breakdown */}
            <div className="space-y-1.5 text-[12px] text-on-surface-variant pt-2 border-t border-surface-container-high">
              <div className="flex justify-between">
                <span>Subtotal Menu:</span>
                <span className="text-primary font-medium">Rp{selectedOrder.subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Pajak Restoran:</span>
                <span className="text-primary font-medium">Rp{selectedOrder.tax.toLocaleString('id-ID')}</span>
              </div>
              {selectedOrder.serviceCharge > 0 && (
                <div className="flex justify-between">
                  <span>Service Charge:</span>
                  <span className="text-primary font-medium">Rp{selectedOrder.serviceCharge.toLocaleString('id-ID')}</span>
                </div>
              )}
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-secondary font-semibold">
                  <span>Diskon Promo:</span>
                  <span>-Rp{selectedOrder.discount.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div className="flex justify-between text-[15px] font-bold text-primary pt-1.5 border-t border-surface-container-high">
                <span>Total Pembayaran:</span>
                <span className="font-currency-display text-primary">
                  Rp{selectedOrder.total.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* If Voided */}
            {selectedOrder.status === 'void' && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[12px]">
                <p className="font-bold">⚠️ Nota Ini Telah Dibatalkan (Void)</p>
                <p className="text-[11px] mt-0.5">Alasan: {selectedOrder.voidReason}</p>
                <p className="text-[11px]">Diotorisasi oleh: {selectedOrder.voidAuthorizedBy}</p>
              </div>
            )}

            {/* Actions Bar */}
            <div className="flex flex-col gap-2 pt-2 border-t border-surface-container-high">
              {/* Status Advancement Button */}
              {selectedOrder.status !== 'selesai' && selectedOrder.status !== 'void' && (
                <button
                  type="button"
                  onClick={() => handleNextStatus(selectedOrder)}
                  className="w-full py-2.5 rounded-full bg-secondary text-white font-label-md font-bold hover:bg-secondary/90 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">fast_forward</span>
                  <span>
                    {selectedOrder.status === 'menunggu' && 'Mulai Seduh (Proses Kitchen)'}
                    {selectedOrder.status === 'proses' && 'Tandai Siap Saji / Diambil'}
                    {selectedOrder.status === 'siap' && 'Selesaikan Pesanan'}
                  </span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="py-2.5 px-3 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-sm font-semibold transition-colors flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  <span>Cetak Struk</span>
                </button>

                {selectedOrder.status !== 'void' && selectedOrder.status !== 'selesai' ? (
                  <button
                    type="button"
                    onClick={() => setVoidingOrder(selectedOrder)}
                    className="py-2.5 px-3 rounded-full bg-error-container hover:bg-error text-on-error-container hover:text-white font-label-sm font-bold transition-colors flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">block</span>
                    <span>Void Pesanan</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="py-2.5 px-3 rounded-full bg-surface-container text-outline font-label-sm font-medium"
                  >
                    Void Ditutup
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Void Confirmation Modal */}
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

      {/* Void Success Notification Modal */}
      {voidSuccessLog && (
        <VoidSuccessNotification
          voidLog={voidSuccessLog}
          onClose={() => setVoidSuccessLog(null)}
        />
      )}
    </div>
  );
};
