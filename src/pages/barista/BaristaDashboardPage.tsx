import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { Order, OrderStatus } from '../../types';

const getElapsedMinutes = (createdAt: string): number => {
  return Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
};

const CARD_STYLES: Partial<Record<OrderStatus, string>> = {
  menunggu: 'border-amber-300 bg-amber-50',
  proses:   'border-blue-300 bg-blue-50',
  siap:     'border-emerald-300 bg-emerald-50',
};

const BADGE_STYLES: Partial<Record<OrderStatus, string>> = {
  menunggu: 'bg-amber-100 text-amber-800',
  proses:   'bg-blue-100 text-blue-800',
  siap:     'bg-emerald-100 text-emerald-800',
};

const BADGE_LABELS: Partial<Record<OrderStatus, string>> = {
  menunggu: 'Menunggu',
  proses:   'Diproses',
  siap:     'Siap',
};

export const BaristaDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { orders, updateOrderStatus } = useCafe();
  const [filter, setFilter] = useState<'all' | 'menunggu' | 'proses'>('all');
  const [tick, setTick] = useState(0);

  // Refresh elapsed times every 30s
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  // Only menunggu + proses orders (KDS relevant)
  const kdsOrders = orders
    .filter(o => o.status === 'menunggu' || o.status === 'proses' || o.status === 'siap')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const filteredOrders = filter === 'all'
    ? kdsOrders
    : kdsOrders.filter(o => o.status === filter);

  const completedToday = orders.filter(o => {
    const today = new Date().toDateString();
    return o.status === 'selesai' && new Date(o.createdAt).toDateString() === today;
  }).length;

  const avgPrepTime = kdsOrders.length
    ? Math.round(kdsOrders.reduce((s, o) => s + getElapsedMinutes(o.createdAt), 0) / kdsOrders.length)
    : 0;

  const handleAction = (order: Order) => {
    if (order.status === 'menunggu') updateOrderStatus(order.id, 'proses');
    else if (order.status === 'proses') updateOrderStatus(order.id, 'siap');
  };

  return (
    <DashboardLayout role="barista">
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-600" style={{ fontSize: '24px' }}>kitchen</span>
              Kitchen Display
            </h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {currentUser?.name} •
              <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
                Shift {currentUser?.shift ?? 'Pagi'}
              </span>
            </p>
          </div>
          <button onClick={handleLogout}
            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-red-600 hover:bg-red-50 border border-red-200 text-sm font-medium transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>logout</span>
            Keluar
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-on-surface">{kdsOrders.length}</p>
            <p className="text-xs text-on-surface-variant mt-1">Antrian</p>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-on-surface">{avgPrepTime}<span className="text-sm font-normal text-on-surface-variant ml-1">mnt</span></p>
            <p className="text-xs text-on-surface-variant mt-1">Rata-rata</p>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-on-surface">{completedToday}</p>
            <p className="text-xs text-on-surface-variant mt-1">Selesai Hari Ini</p>
          </div>
        </div>

        {/* Filter */}
        <div className="flex gap-2 flex-wrap">
          {([
            { key: 'all',      label: `Semua (${kdsOrders.length})` },
            { key: 'menunggu', label: `Menunggu (${kdsOrders.filter(o => o.status === 'menunggu').length})` },
            { key: 'proses',   label: `Diproses (${kdsOrders.filter(o => o.status === 'proses').length})` },
          ] as const).map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === key ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container/80 border border-outline-variant'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Order Grid */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <span className="material-symbols-outlined text-on-surface-variant text-6xl block mb-3">coffee</span>
            <p className="text-on-surface-variant font-medium">Tidak ada pesanan dalam antrian</p>
            <p className="text-xs text-on-surface-variant/60 mt-1">Semua pesanan telah diproses!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredOrders.map((order) => {
              const elapsed = getElapsedMinutes(order.createdAt);
              const isUrgent = elapsed > 15 && order.status !== 'siap';
              const cardCls = CARD_STYLES[order.status] ?? 'border-outline-variant bg-surface-container-lowest';
              const badgeCls = BADGE_STYLES[order.status] ?? 'bg-slate-100 text-slate-700';
              const badgeLabel = BADGE_LABELS[order.status] ?? order.status;

              return (
                <div key={order.id}
                  className={`border-2 rounded-2xl overflow-hidden transition-all hover:shadow-md ${cardCls} ${isUrgent ? 'ring-2 ring-red-400' : ''}`}>
                  {/* Card Header */}
                  <div className="px-4 pt-4 pb-3 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-on-surface">#{order.orderNumber}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badgeCls}`}>{badgeLabel}</span>
                        {isUrgent && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium flex items-center gap-1">
                            <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>priority_high</span>
                            Prioritas
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-on-surface-variant mt-0.5">{order.customerName}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-sm font-semibold ${elapsed > 15 ? 'text-red-600' : elapsed > 10 ? 'text-amber-600' : 'text-on-surface'}`}>
                        {elapsed}m
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {new Date(order.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="px-4 pb-3 space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-on-surface w-5 text-center">{item.quantity}x</span>
                          <span className="text-on-surface font-medium flex-1">{item.name}</span>
                        </div>
                        <div className="ml-7 flex flex-wrap gap-1 mt-1">
                          {item.temperature && (
                            <span className="text-xs px-1.5 py-0.5 rounded-md bg-white/60 text-on-surface-variant border border-black/10">
                              {item.temperature}
                            </span>
                          )}
                          {item.sweetness && (
                            <span className="text-xs px-1.5 py-0.5 rounded-md bg-white/60 text-on-surface-variant border border-black/10">
                              {item.sweetness}
                            </span>
                          )}
                          {item.milk && item.milk !== 'Full Cream' && (
                            <span className="text-xs px-1.5 py-0.5 rounded-md bg-white/60 text-on-surface-variant border border-black/10">
                              {item.milk}
                            </span>
                          )}
                          {item.extraShot && (
                            <span className="text-xs px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                              +Extra Shot
                            </span>
                          )}
                        </div>
                        {item.notes && (
                          <p className="ml-7 text-xs text-on-surface-variant italic mt-0.5">"{item.notes}"</p>
                        )}
                      </div>
                    ))}
                    {order.notes && (
                      <div className="mt-2 p-2 rounded-lg bg-white/50 border border-black/10">
                        <p className="text-xs text-on-surface-variant"><span className="font-medium">Catatan:</span> {order.notes}</p>
                      </div>
                    )}
                  </div>

                  {/* Action */}
                  {(order.status === 'menunggu' || order.status === 'proses') && (
                    <div className="px-4 pb-4">
                      <button onClick={() => handleAction(order)}
                        className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-[0.98] ${
                          order.status === 'menunggu'
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}>
                        {order.status === 'menunggu' ? 'Mulai Proses' : 'Siap Sajikan'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BaristaDashboardPage;
