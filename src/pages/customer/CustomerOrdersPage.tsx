import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Coffee, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const CustomerOrdersPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { orders, addToCart, menuItems } = useCafe();
  const navigate = useNavigate();

  const myOrders = orders.filter((o) => {
    if (!currentUser) return false;
    if (o.customerId) return o.customerId === currentUser.id;
    return (
      o.customerName.toLowerCase() === currentUser.name.toLowerCase() ||
      (currentUser.phone && o.customerPhone === currentUser.phone)
    );
  });

  const handleReorder = (orderId: string) => {
    const order = myOrders.find((o) => o.id === orderId);
    if (!order) return;
    order.items.forEach((it) => {
      const m = menuItems.find((x) => x.id === it.menuItemId);
      addToCart({
        menuItemId: m?.id || it.menuItemId || 'reorder-item',
        name: m?.name || it.name,
        price: it.price,
        basePrice: it.basePrice || it.price,
        quantity: it.quantity,
        temperature: it.temperature,
        sweetness: it.sweetness,
        milk: it.milk,
        extraShot: it.extraShot,
        notes: it.notes,
        image: m?.image || it.image,
      });
    });
    navigate('/checkout');
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link to="/customer/dashboard" className="text-xs font-semibold text-secondary hover:underline inline-flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Dashboard
          </Link>
          <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-secondary" />
            Pesanan Saya ({myOrders.length})
          </h1>
          <p className="text-xs text-on-surface-variant">Lacak status penyeduhan dan riwayat transaksi pribadi Anda.</p>
        </div>
        <Link to="/menu" className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold">
          + Pesan Menu
        </Link>
      </div>

      {myOrders.length === 0 ? (
        <div className="bg-surface-container-lowest border border-dashed border-outline-variant rounded-3xl p-12 text-center space-y-3">
          <Coffee className="w-12 h-12 text-outline mx-auto" />
          <p className="font-bold text-primary">Anda belum memiliki pesanan</p>
          <Link to="/menu" className="inline-block px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold">
            Jelajahi Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => (
            <div key={order.id} className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/20 pb-3">
                <div>
                  <span className="font-mono font-bold text-base text-primary">{order.orderNumber}</span>
                  <span className="ml-2 text-xs text-on-surface-variant">
                    {order.createdAt} • {order.serviceType === 'dine-in' ? order.tableNumber || 'Dine-in' : 'Takeaway'}
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-secondary-container text-on-secondary-container">
                  {order.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs">
                {order.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="font-medium text-on-surface">
                      {it.quantity}x {it.name} {it.temperature ? `(${it.temperature})` : ''}
                    </span>
                    <span className="font-mono">{formatPrice(it.price * it.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                <span className="font-mono font-bold text-sm text-primary">Total: {formatPrice(order.total)}</span>
                <button
                  onClick={() => handleReorder(order.id)}
                  className="px-4 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-container"
                >
                  Pesan Lagi
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerOrdersPage;
