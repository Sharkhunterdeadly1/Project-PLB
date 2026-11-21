import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { Order, OrderStatus } from '../../types';

export const CustomerDashboardPage: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { orders, reservations, addToCart, menuItems, settings } = useCafe();

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: settings.currency || 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  const navigate = useNavigate();

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Filter orders for this customer (or match by name/phone or fallback to sample active orders)
  const customerOrders = orders.filter(
    (o) =>
      o.customerName.toLowerCase().includes(currentUser?.name.toLowerCase() || 'sarah') ||
      o.customerPhone === currentUser?.phone ||
      o.status !== 'void'
  );

  const activeOrders = customerOrders.filter((o) => o.status === 'menunggu' || o.status === 'proses' || o.status === 'siap');
  const pastOrders = customerOrders.filter((o) => o.status === 'selesai' || o.status === 'void');

  // Customer reservations
  const customerReservations = reservations.filter(
    (r) =>
      r.guestName.toLowerCase().includes(currentUser?.name.toLowerCase() || 'sarah') ||
      r.guestPhone === currentUser?.phone
  );

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'menunggu':
        return { label: 'Menunggu Barista', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: 'hourglass_top' };
      case 'proses':
        return { label: 'Sedang Diseduh', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: 'coffee' };
      case 'siap':
        return { label: 'Siap Disajikan', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: 'check_circle' };
      case 'selesai':
        return { label: 'Pesanan Selesai', color: 'bg-surface-container text-on-surface-variant border-outline-variant', icon: 'done_all' };
      case 'void':
        return { label: 'Dibatalkan (Void)', color: 'bg-red-100 text-red-800 border-red-200', icon: 'cancel' };
    }
  };

  const getStepActiveIndex = (status: OrderStatus) => {
    if (status === 'menunggu') return 0;
    if (status === 'proses') return 1;
    if (status === 'siap') return 2;
    if (status === 'selesai') return 3;
    return -1;
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      const original = menuItems.find((m) => m.id === item.menuItemId);
      if (original) {
        addToCart({
            menuItemId: original.id,
            name: original.name,
            price: item.price,
            basePrice: item.basePrice,
            quantity: item.quantity,
            temperature: item.temperature,
            sweetness: item.sweetness,
            milk: item.milk,
            extraShot: item.extraShot,
            notes: item.notes,
            image: original.image,
          });
      }
    });
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-surface pb-24">
      {/* Top Banner / Customer Profile Card */}
      <div className="bg-surface-container-low border-b border-outline-variant/30 pt-8 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={
                  currentUser?.avatarUrl ||
                  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
                }
                alt={currentUser?.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-secondary/40 shadow-sm"
              />
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-surface flex items-center justify-center text-[10px] text-white">
                <span className="material-symbols-outlined text-[12px]">eco</span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-headline-sm text-2xl font-bold text-on-surface">
                  {currentUser?.name || 'Sarah Amelia'}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold">
                  Member Botani
                </span>
              </div>
              <p className="font-body-md text-xs sm:text-sm text-on-surface-variant mt-1">
                {currentUser?.email} • {currentUser?.phone}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Link
                  to="/customer/profile"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <span className="material-symbols-outlined text-[16px]">manage_accounts</span>
                  <span>Kelola Profil</span>
                </Link>
                <span className="text-outline-variant">•</span>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="text-xs font-semibold text-error hover:underline inline-flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">logout</span>
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          </div>

          {/* Loyalty Stamp Card */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-secondary/20 shadow-sm flex flex-col justify-between max-w-md w-full">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[24px]">workspace_premium</span>
                <span className="font-headline-sm text-sm font-bold text-primary">Kartu Poin Botani</span>
              </div>
              <span className="font-mono text-sm font-bold text-secondary">
                {currentUser?.loyaltyPoints || 240} Poin
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2 my-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((stamp) => {
                const isEarned = stamp <= 7;
                return (
                  <div
                    key={stamp}
                    className={`h-9 rounded-xl flex items-center justify-center border text-xs font-bold transition-all ${
                      isEarned
                        ? 'bg-secondary/20 border-secondary text-secondary'
                        : 'bg-surface-container-low border-dashed border-outline-variant text-on-surface-variant/40'
                    }`}
                    title={isEarned ? `Stamp #${stamp} didapatkan` : `Stamp #${stamp} belum`}
                  >
                    {isEarned ? (
                      <span className="material-symbols-outlined text-[18px]">local_florist</span>
                    ) : (
                      <span>{stamp}</span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-on-surface-variant mt-2">
              Kumpulkan 3 cap lagi untuk mengklaim <span className="font-semibold text-on-surface">Gratis 1 Signature Artisan Coffee</span>!
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-10">
        {/* Quick Nav Action Shortcuts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            to="/menu"
            className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl hover:border-primary/40 hover:shadow-md transition-all flex items-center gap-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[24px]">coffee</span>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">Beli Kopi</p>
              <p className="text-sm font-bold text-on-surface">Menu Digital</p>
            </div>
          </Link>

          <Link
            to="/reservasi"
            className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl hover:border-secondary/40 hover:shadow-md transition-all flex items-center gap-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[24px]">table_restaurant</span>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">Tempat Duduk</p>
              <p className="text-sm font-bold text-on-surface">Reservasi Meja</p>
            </div>
          </Link>

          <Link
            to="/checkout"
            className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl hover:border-primary/40 hover:shadow-md transition-all flex items-center gap-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[24px]">shopping_cart</span>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">Pesanan Kamu</p>
              <p className="text-sm font-bold text-on-surface">Keranjang</p>
            </div>
          </Link>

          <Link
            to="/customer/profile"
            className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl hover:border-outline-variant/60 hover:shadow-md transition-all flex items-center gap-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[24px]">person</span>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">Akun Kamu</p>
              <p className="text-sm font-bold text-on-surface">Pengaturan Profil</p>
            </div>
          </Link>
        </div>

        {/* Section 1: Live Active Orders Tracking */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="font-headline-sm text-xl font-bold text-on-surface">
                Lacak Pesanan Berjalan ({activeOrders.length})
              </h2>
            </div>
            {activeOrders.length > 0 && (
              <span className="text-xs text-on-surface-variant font-medium">
                Pembaruan langsung dari Barista
              </span>
            )}
          </div>

          {activeOrders.length === 0 ? (
            <div className="bg-surface-container-lowest border border-dashed border-outline-variant rounded-2xl p-8 text-center">
              <span className="material-symbols-outlined text-outline-variant text-[48px] mb-2 inline-block">
                local_cafe
              </span>
              <p className="text-sm font-semibold text-on-surface">Belum ada pesanan aktif</p>
              <p className="text-xs text-on-surface-variant mt-1 mb-4">
                Nikmati racikan kopi artisan dan pastry hangat hari ini.
              </p>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-on-primary rounded-xl text-xs font-semibold hover:bg-primary-container transition-all"
              >
                <span>Buka Menu Digital</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeOrders.map((order) => {
                const badge = getStatusBadge(order.status);
                const stepIdx = getStepActiveIndex(order.status);

                return (
                  <div
                    key={order.id}
                    className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 shadow-sm space-y-5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-base font-bold text-primary">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold border capitalize bg-secondary-container/40 text-on-secondary-container">
                            {order.serviceType === 'dine-in' ? `Meja #${order.tableNumber || '-'}` : 'Takeaway'}
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-variant mt-1">
                          Waktu Pesan: {order.createdAt} ({order.timeElapsed || 'Baru saja'})
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.color}`}
                      >
                        <span className="material-symbols-outlined text-[16px]">{badge.icon}</span>
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    {/* Progress Step Bar */}
                    <div className="py-2">
                      <div className="grid grid-cols-4 relative">
                        <div className="absolute top-3.5 left-6 right-6 h-1 bg-surface-container -z-0">
                          <div
                            className="h-full bg-secondary transition-all duration-500"
                            style={{ width: `${(stepIdx / 3) * 100}%` }}
                          />
                        </div>

                        {[
                          { title: 'Diterima', icon: 'receipt_long' },
                          { title: 'Diseduh', icon: 'coffee_maker' },
                          { title: 'Siap', icon: 'check_circle' },
                          { title: 'Selesai', icon: 'thumb_up' },
                        ].map((step, idx) => {
                          const isDone = idx <= stepIdx;
                          return (
                            <div key={step.title} className="flex flex-col items-center relative z-10">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                  isDone
                                    ? 'bg-secondary text-on-secondary shadow-sm'
                                    : 'bg-surface-container border border-outline-variant text-on-surface-variant/40'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[16px]">{step.icon}</span>
                              </div>
                              <span
                                className={`text-[11px] font-semibold mt-1.5 ${
                                  isDone ? 'text-primary' : 'text-on-surface-variant/60'
                                }`}
                              >
                                {step.title}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Items List */}
                    <div className="border-t border-outline-variant/30 pt-3 space-y-2">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-md bg-secondary-container/40 text-on-secondary-container font-mono font-bold flex items-center justify-center text-[10px]">
                              {it.quantity}x
                            </span>
                            <span className="font-semibold text-on-surface">{it.name}</span>
                            {it.temperature && (
                              <span className="text-[10px] text-on-surface-variant">
                                ({it.temperature})
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-on-surface-variant">
                            {formatPrice(it.price * it.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-outline-variant/30 pt-3 flex items-center justify-between">
                      <span className="text-xs font-medium text-on-surface-variant">
                        Total Pembayaran ({order.paymentMethod.toUpperCase()})
                      </span>
                      <span className="font-headline-sm text-base font-bold text-primary">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 2: Active Reservations */}
        {customerReservations.length > 0 && (
          <section>
            <h2 className="font-headline-sm text-xl font-bold text-on-surface mb-4">
              Jadwal Reservasi Meja Anda
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customerReservations.map((res) => (
                <div
                  key={res.id}
                  className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm flex items-start justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[24px]">event_seat</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-primary">
                          {res.reservationNumber}
                        </span>
                        <span
                          className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold capitalize ${
                            res.status === 'dikonfirmasi'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {res.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-on-surface mt-1">
                        {res.date} • {res.timeSlot} WIB ({res.guestCount} Orang)
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        Area: {res.zone === 'indoor' ? 'Indoor Botanical' : res.zone === 'outdoor' ? 'Outdoor Garden' : 'Mezzanine View'} • Meja: {res.tableNumber || 'Ditentukan Kasir'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 3: Order History */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-headline-sm text-xl font-bold text-on-surface">
              Riwayat Transaksi Terakhir
            </h2>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider text-[11px] border-b border-outline-variant/30">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">No. Pesanan</th>
                    <th className="px-5 py-3.5 font-semibold">Tanggal &amp; Waktu</th>
                    <th className="px-5 py-3.5 font-semibold">Menu Item</th>
                    <th className="px-5 py-3.5 font-semibold">Metode Bayar</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Total</th>
                    <th className="px-5 py-3.5 font-semibold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {pastOrders.map((order) => {
                    const badge = getStatusBadge(order.status);
                    return (
                      <tr key={order.id} className="hover:bg-surface-container-low/50 transition-colors">
                        <td className="px-5 py-4 font-mono font-bold text-primary">
                          {order.orderNumber}
                        </td>
                        <td className="px-5 py-4 text-on-surface-variant">
                          {order.createdAt}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-on-surface">
                            {order.items[0]?.name}
                            {order.items.length > 1 && ` +${order.items.length - 1} item lain`}
                          </p>
                        </td>
                        <td className="px-5 py-4 uppercase font-semibold text-on-surface-variant">
                          {order.paymentMethod}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.color}`}
                          >
                            <span className="material-symbols-outlined text-[14px]">{badge.icon}</span>
                            <span>{badge.label}</span>
                          </span>
                        </td>
                        <td className="px-5 py-4 font-mono font-bold text-right text-on-surface">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/10 rounded-lg transition-colors"
                              title="Lihat Detail Struk"
                            >
                              Detail
                            </button>
                            <button
                              onClick={() => handleReorder(order)}
                              className="px-2.5 py-1 text-xs font-semibold bg-secondary-container text-on-secondary-container hover:bg-secondary/20 rounded-lg transition-colors"
                              title="Pesan item yang sama lagi"
                            >
                              Pesan Lagi
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl border border-outline-variant space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
              <div>
                <h3 className="font-headline-sm text-lg font-bold text-primary">
                  Detail Struk Pesanan
                </h3>
                <p className="text-xs font-mono text-on-surface-variant">
                  {selectedOrder.orderNumber}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 text-xs">
              {selectedOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-on-surface">
                      {it.quantity}x {it.name}
                    </p>
                    {it.notes && <p className="text-[10px] text-on-surface-variant">Catatan: {it.notes}</p>}
                  </div>
                  <span className="font-mono">{formatPrice(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-outline-variant/30 pt-3 space-y-1.5 text-xs text-on-surface-variant">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Pajak (10%)</span>
                <span className="font-mono">{formatPrice(selectedOrder.tax)}</span>
              </div>
              <div className="flex justify-between">
                <span>Service (5%)</span>
                <span className="font-mono">{formatPrice(selectedOrder.serviceCharge)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-secondary font-semibold">
                  <span>Diskon Promo</span>
                  <span className="font-mono">-{formatPrice(selectedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-primary pt-2 border-t border-outline-variant/20">
                <span>Total Bayar</span>
                <span className="font-mono">{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => {
                  handleReorder(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="flex-1 py-2.5 bg-primary text-on-primary rounded-xl text-xs font-semibold hover:bg-primary-container transition-all"
              >
                Pesan Ulang Sekarang
              </button>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2.5 border border-outline-variant rounded-xl text-xs font-semibold hover:bg-surface-container transition-all"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
