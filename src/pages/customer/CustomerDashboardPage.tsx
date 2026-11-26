import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Sparkles, Tag, Coffee, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { Order, OrderStatus } from '../../types';

export const CustomerDashboardPage: React.FC = () => {
  const { currentUser, logout, toggleFavoriteItem } = useAuth();
  const { orders, reservations, addToCart, menuItems, settings, addToast } = useCafe();
  const navigate = useNavigate();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: settings.currency || 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);

  // STRICT customer isolation: only show orders belonging to this authenticated customer
  const customerOrders = orders.filter((o) => {
    if (!currentUser) return false;
    if (o.customerId) return o.customerId === currentUser.id;
    return (
      o.customerName.toLowerCase() === currentUser.name.toLowerCase() ||
      (currentUser.phone && o.customerPhone === currentUser.phone)
    );
  });

  const activeOrders = customerOrders.filter(
    (o) => o.status === 'menunggu' || o.status === 'proses' || o.status === 'siap'
  );
  const pastOrders = customerOrders.filter((o) => o.status === 'selesai' || o.status === 'void');

  const customerReservations = reservations.filter((r) => {
    if (!currentUser) return false;
    if (r.customerId) return r.customerId === currentUser.id;
    return (
      r.guestEmail.toLowerCase() === currentUser.email.toLowerCase() ||
      r.guestName.toLowerCase() === currentUser.name.toLowerCase()
    );
  });

  const favoriteIds = currentUser?.favoriteItems || [];
  const favoriteProducts = menuItems.filter((m) => favoriteIds.includes(m.id));
  const bestSellerProducts = [...menuItems]
    .filter((m) => m.available)
    .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
    .slice(0, 4);
  const recommendedProducts = menuItems
    .filter((m) => m.available && (m.badge === 'Signature' || m.badge === 'Baru'))
    .slice(0, 4);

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

  const handleToggleFav = (id: string, name: string) => {
    const added = toggleFavoriteItem(id);
    addToast({
      type: 'info',
      title: added ? 'Ditambahkan ke Favorit' : 'Dihapus dari Favorit',
      message: `${name} ${added ? 'tersimpan di daftar favorit Anda.' : 'dihapus dari daftar favorit.'}`,
    });
  };

  return (
    <div className="min-h-screen bg-surface pb-24">
      {/* Welcome & Loyalty Header */}
      <div className="bg-surface-container-low border-b border-outline-variant/30 pt-8 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={
                currentUser?.avatarUrl ||
                'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
              }
              alt={currentUser?.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-secondary/40 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-headline-sm text-2xl font-bold text-on-surface">
                  Selamat Datang, {currentUser?.name}!
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold">
                  Member Botani
                </span>
              </div>
              <p className="font-body-md text-xs sm:text-sm text-on-surface-variant mt-1">
                {currentUser?.email} • {currentUser?.phone}
              </p>
              {currentUser?.address && (
                <p className="text-xs text-outline mt-0.5">{currentUser.address}</p>
              )}
              <div className="flex items-center gap-3 mt-2 text-xs">
                <Link to="/customer/orders" className="font-semibold text-primary hover:underline">
                  Pesanan Saya ({customerOrders.length})
                </Link>
                <span className="text-outline-variant">•</span>
                <Link to="/customer/profile" className="font-semibold text-primary hover:underline">
                  Kelola Profil &amp; Alamat
                </Link>
                <span className="text-outline-variant">•</span>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="font-semibold text-error hover:underline"
                >
                  Keluar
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
                {currentUser?.loyaltyPoints || 0} Poin
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2 my-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((stamp) => {
                const isEarned = stamp <= (currentUser?.loyaltyStamps || 7);
                return (
                  <div
                    key={stamp}
                    className={`h-9 rounded-xl flex items-center justify-center border text-xs font-bold ${
                      isEarned
                        ? 'bg-secondary/20 border-secondary text-secondary'
                        : 'bg-surface-container-low border-dashed border-outline-variant text-on-surface-variant/40'
                    }`}
                  >
                    {isEarned ? <span className="material-symbols-outlined text-[18px]">local_florist</span> : stamp}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-on-surface-variant mt-1">
              Kumpulkan 10 cap untuk mengklaim <strong className="text-primary">Gratis 1 Signature Artisan Coffee</strong>!
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-10">
        {/* Promo & Quick Shortcuts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-2xl p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-primary-fixed text-[11px] font-bold uppercase">
                <Tag className="w-3.5 h-3.5" /> Promo Member Spesial
              </span>
              <h2 className="font-headline-sm text-xl font-bold">Diskon 20% Seduhan Pilihan!</h2>
              <p className="text-xs text-primary-fixed/90">
                Gunakan kode promo <strong className="font-mono bg-white/20 px-2 py-0.5 rounded">BLOOM20</strong> saat checkout di halaman Keranjang.
              </p>
            </div>
            <Link
              to="/menu"
              className="px-5 py-2.5 rounded-xl bg-white text-primary font-bold text-xs hover:bg-primary-fixed transition-all shrink-0 inline-flex items-center gap-1.5"
            >
              <span>Pesan Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/reservasi"
              className="p-4 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl hover:border-secondary transition-all flex flex-col justify-center gap-1"
            >
              <span className="material-symbols-outlined text-secondary text-2xl">table_restaurant</span>
              <span className="text-xs font-bold text-primary">Reservasi Meja</span>
              <span className="text-[11px] text-on-surface-variant">{customerReservations.length} jadwal Anda</span>
            </Link>
            <Link
              to="/checkout"
              className="p-4 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl hover:border-primary transition-all flex flex-col justify-center gap-1"
            >
              <span className="material-symbols-outlined text-primary text-2xl">shopping_bag</span>
              <span className="text-xs font-bold text-primary">Keranjang</span>
              <span className="text-[11px] text-on-surface-variant">Checkout cepat</span>
            </Link>
          </div>
        </div>

        {/* Active Orders Tracking */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-headline-sm text-xl font-bold text-on-surface flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              Pesanan Aktif Saya ({activeOrders.length})
            </h2>
            <Link to="/customer/orders" className="text-xs font-bold text-primary hover:underline">
              Lihat Semua Pesanan →
            </Link>
          </div>

          {activeOrders.length === 0 ? (
            <div className="bg-surface-container-lowest border border-dashed border-outline-variant rounded-2xl p-8 text-center">
              <Coffee className="w-10 h-10 text-outline mx-auto mb-2" />
              <p className="text-sm font-semibold text-on-surface">Belum ada pesanan aktif saat ini</p>
              <p className="text-xs text-on-surface-variant mt-1 mb-4">
                Jelajahi menu rekomendasi kami dan nikmati racikan artisan hari ini.
              </p>
              <Link to="/menu" className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-on-primary rounded-xl text-xs font-bold">
                Buka Menu Digital
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeOrders.map((order) => {
                const badge = getStatusBadge(order.status);
                const stepIdx = getStepActiveIndex(order.status);
                return (
                  <div key={order.id} className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-base font-bold text-primary">{order.orderNumber}</span>
                        <p className="text-xs text-on-surface-variant mt-0.5">
                          {order.createdAt} • {order.serviceType === 'dine-in' ? order.tableNumber || 'Dine-in' : 'Takeaway'}
                        </p>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${badge.color}`}>
                        <span className="material-symbols-outlined text-[14px]">{badge.icon}</span>
                        {badge.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                      {['Diterima', 'Diseduh', 'Siap', 'Selesai'].map((st, idx) => (
                        <div
                          key={st}
                          className={`py-1.5 rounded-lg font-bold ${
                            idx <= stepIdx ? 'bg-secondary text-on-secondary' : 'bg-surface-container text-outline'
                          }`}
                        >
                          {st}
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-outline-variant/30 pt-3 flex items-center justify-between text-xs">
                      <span>{order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}</span>
                      <span className="font-mono font-bold text-primary">{formatPrice(order.total)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Menu Rekomendasi & Best Seller */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Menu Rekomendasi */}
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-base font-bold text-primary flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-secondary" />
                Menu Rekomendasi Untuk Anda
              </h3>
              <Link to="/menu" className="text-xs font-semibold text-secondary hover:underline">
                Semua Menu →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendedProducts.map((item) => {
                const isFav = favoriteIds.includes(item.id);
                return (
                  <div key={item.id} className="p-3 rounded-xl bg-surface-container-low flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <Link to={`/menu/${item.id}`} className="text-xs font-bold text-primary hover:underline truncate block">
                        {item.name}
                      </Link>
                      <p className="text-[11px] font-mono font-semibold text-secondary">{formatPrice(item.price)}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          onClick={() =>
                            addToCart({
                              menuItemId: item.id,
                              name: item.name,
                              price: item.price,
                              basePrice: item.price,
                              quantity: 1,
                              image: item.image,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-primary text-on-primary text-[10px] font-bold"
                        >
                          + Keranjang
                        </button>
                        <button
                          onClick={() => handleToggleFav(item.id, item.name)}
                          className={`p-1 rounded-lg ${isFav ? 'text-rose-600' : 'text-outline hover:text-rose-600'}`}
                          title="Favorit"
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Best Seller & Favorite Products */}
          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-base font-bold text-primary">
                Best Seller &amp; Produk Favorit Anda ({favoriteProducts.length})
              </h3>
            </div>
            <div className="space-y-2.5">
              {(favoriteProducts.length > 0 ? favoriteProducts : bestSellerProducts).slice(0, 4).map((item) => {
                const isFav = favoriteIds.includes(item.id);
                return (
                  <div key={item.id} className="p-2.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={item.image} alt={item.name} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <Link to={`/menu/${item.id}`} className="text-xs font-bold text-primary hover:underline truncate block">
                          {item.name}
                        </Link>
                        <p className="text-[11px] text-on-surface-variant">{item.salesCount || 0}x dipesan</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-xs font-bold text-primary">{formatPrice(item.price)}</span>
                      <button
                        onClick={() => handleToggleFav(item.id, item.name)}
                        className={`p-1.5 rounded-lg ${isFav ? 'text-rose-600 bg-rose-50' : 'text-outline'}`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Reservations */}
        {customerReservations.length > 0 && (
          <section>
            <h2 className="font-headline-sm text-xl font-bold text-on-surface mb-3">
              Reservasi Meja Anda ({customerReservations.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customerReservations.map((res) => (
                <div key={res.id} className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold text-sm text-primary">{res.reservationNumber}</span>
                    <p className="text-xs font-semibold text-on-surface mt-0.5">
                      {res.date} • {res.timeSlot} ({res.guestCount} Orang)
                    </p>
                    <p className="text-xs text-on-surface-variant">{res.zoneLabel}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold capitalize">
                    {res.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Order History (Own Orders Only) */}
        <section>
          <h2 className="font-headline-sm text-xl font-bold text-on-surface mb-3">
            Riwayat Pesanan Saya ({pastOrders.length})
          </h2>
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl overflow-hidden shadow-sm">
            {pastOrders.length === 0 ? (
              <p className="p-8 text-center text-xs text-on-surface-variant">Belum ada riwayat pesanan selesai.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-container-low text-on-surface-variant uppercase text-[11px] border-b border-outline-variant/30">
                    <tr>
                      <th className="px-5 py-3">No. Pesanan</th>
                      <th className="px-5 py-3">Waktu</th>
                      <th className="px-5 py-3">Item</th>
                      <th className="px-5 py-3 text-right">Total</th>
                      <th className="px-5 py-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20">
                    {pastOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-surface-container-low/50">
                        <td className="px-5 py-3.5 font-mono font-bold text-primary">{order.orderNumber}</td>
                        <td className="px-5 py-3.5 text-on-surface-variant">{order.createdAt}</td>
                        <td className="px-5 py-3.5">{order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}</td>
                        <td className="px-5 py-3.5 font-mono font-bold text-right">{formatPrice(order.total)}</td>
                        <td className="px-5 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="px-2.5 py-1 rounded-lg bg-surface-container text-primary font-semibold"
                            >
                              Detail
                            </button>
                            <button
                              onClick={() => handleReorder(order)}
                              className="px-2.5 py-1 rounded-lg bg-secondary-container text-on-secondary-container font-semibold"
                            >
                              Pesan Lagi
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Receipt Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl border border-outline-variant space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
              <div>
                <h3 className="font-headline-sm text-lg font-bold text-primary">Detail Struk</h3>
                <p className="text-xs font-mono text-on-surface-variant">{selectedOrder.orderNumber}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1 rounded-full hover:bg-surface-container">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {selectedOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{it.quantity}x {it.name}</span>
                  <span className="font-mono">{formatPrice(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-outline-variant/30 pt-3 flex justify-between font-bold text-primary">
              <span>Total</span>
              <span className="font-mono">{formatPrice(selectedOrder.total)}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  handleReorder(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="flex-1 py-2.5 bg-primary text-on-primary rounded-xl text-xs font-bold"
              >
                Pesan Ulang
              </button>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2.5 border border-outline-variant rounded-xl text-xs font-semibold"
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

export default CustomerDashboardPage;
