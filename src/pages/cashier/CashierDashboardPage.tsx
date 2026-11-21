import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { Order, OrderStatus } from '../../types';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  menunggu: { label: 'Menunggu',  cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  proses:   { label: 'Diproses', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  siap:     { label: 'Siap',     cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  selesai:  { label: 'Selesai',  cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  void:     { label: 'Void',     cls: 'bg-red-100 text-red-700 border-red-200' },
};

export const CashierDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { orders, tables, updateOrderStatus, settings } = useCafe();
  const [activeTab, setActiveTab] = useState<'active' | 'all'>('active');

  const handleLogout = () => { logout(); navigate('/login'); };

  const activeOrders = orders.filter(o =>
    o.status === 'menunggu' || o.status === 'proses' || o.status === 'siap'
  );

  const todayOrders = orders.filter(o => {
    const today = new Date().toDateString();
    return new Date(o.createdAt).toDateString() === today && o.status !== 'void';
  });

  const totalRevenueToday = todayOrders.filter(o => o.status === 'selesai').reduce((s, o) => s + o.total, 0);
  const pendingCount = orders.filter(o => o.status === 'menunggu').length;
  const occupiedTables = tables.filter(t => t.status === 'terisi').length;

  const displayOrders = activeTab === 'active' ? activeOrders : orders.slice(0, 20);

  const handleAction = (order: Order) => {
    if (order.status === 'menunggu') updateOrderStatus(order.id, 'proses');
    else if (order.status === 'proses') updateOrderStatus(order.id, 'siap');
    else if (order.status === 'siap')   updateOrderStatus(order.id, 'selesai');
  };

  const getActionLabel = (status: OrderStatus) => {
    if (status === 'menunggu') return 'Proses';
    if (status === 'proses')   return 'Siap';
    if (status === 'siap')     return 'Selesai';
    return '';
  };

  return (
    <DashboardLayout role="cashier">
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-on-surface">Dashboard Kasir</h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Selamat datang, <span className="font-medium">{currentUser?.name}</span> •
              Shift: <span className="font-medium">{currentUser?.shift ?? 'Pagi'}</span>
            </p>
          </div>
          <button onClick={handleLogout}
            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-red-600 hover:bg-red-50 border border-red-200 text-sm font-medium transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>logout</span>
            Keluar
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Transaksi Hari Ini', value: todayOrders.length, icon: 'receipt_long', color: 'text-blue-600 bg-blue-50' },
            { label: 'Pendapatan Hari Ini', value: formatPrice(totalRevenueToday), icon: 'payments', color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Pesanan Pending',     value: pendingCount,       icon: 'hourglass_top', color: 'text-amber-600 bg-amber-50' },
            { label: 'Meja Terisi',         value: `${occupiedTables}/${tables.length}`, icon: 'table_restaurant', color: 'text-violet-600 bg-violet-50' },
          ].map((stat) => (
            <div key={stat.label} className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{stat.icon}</span>
              </div>
              <p className="text-lg font-bold text-on-surface leading-tight">{stat.value}</p>
              <p className="text-xs text-on-surface-variant mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Orders */}
          <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-outline-variant">
              <h2 className="font-semibold text-on-surface">Antrian Pesanan</h2>
              <div className="flex gap-1">
                {(['active', 'all'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${activeTab === tab ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container'}`}>
                    {tab === 'active' ? `Aktif (${activeOrders.length})` : 'Semua'}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-outline-variant max-h-[520px] overflow-y-auto">
              {displayOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <span className="material-symbols-outlined text-on-surface-variant text-5xl block mb-2">inbox</span>
                  <p className="text-on-surface-variant text-sm">Tidak ada pesanan aktif</p>
                </div>
              ) : displayOrders.map((order) => {
                const badge = STATUS_BADGE[order.status];
                const actionLabel = getActionLabel(order.status);
                return (
                  <div key={order.id} className="p-4 hover:bg-surface-container/50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-on-surface text-sm">#{order.orderNumber}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${badge.cls}`}>{badge.label}</span>
                          {order.priority && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 font-medium">Prioritas</span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant truncate">{order.customerName}</p>
                        <p className="text-xs text-on-surface-variant mt-0.5">
                          {order.items.length} item • {order.serviceType === 'dine-in' ? `Meja ${order.tableNumber}` : 'Takeaway'}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-sm text-on-surface">{formatPrice(order.total)}</p>
                        <p className="text-xs text-on-surface-variant">{new Date(order.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                    {actionLabel && (
                      <div className="mt-3 flex justify-end">
                        <button onClick={() => handleAction(order)}
                          className="px-4 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:opacity-90 transition-all active:scale-95">
                          {actionLabel}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Panel */}
          <div className="space-y-4">
            {/* Quick Action */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4">
              <h3 className="font-semibold text-on-surface mb-3 text-sm">Aksi Cepat</h3>
              <div className="space-y-2">
                <Link to="/admin/pesanan"
                  className="flex items-center gap-3 p-3 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-colors">
                  <span className="material-symbols-outlined text-primary" style={{ fontSize: '20px' }}>add_circle</span>
                  <span className="text-sm font-medium text-primary">Buat Pesanan Baru</span>
                </Link>
                <Link to="/admin/reservasi"
                  className="flex items-center gap-3 p-3 rounded-xl bg-surface-container hover:bg-surface-container/80 border border-outline-variant transition-colors">
                  <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: '20px' }}>table_restaurant</span>
                  <span className="text-sm font-medium text-on-surface">Kelola Meja</span>
                </Link>
              </div>
            </div>

            {/* Table Overview */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4">
              <h3 className="font-semibold text-on-surface mb-3 text-sm">Status Meja</h3>
              <div className="grid grid-cols-3 gap-1.5 max-h-64 overflow-y-auto">
                {tables.slice(0, 18).map((table) => (
                  <div key={table.id}
                    className={`rounded-xl p-2 text-center text-xs font-medium border transition-colors ${
                      table.status === 'tersedia' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      table.status === 'terisi'   ? 'bg-red-50 text-red-700 border-red-200' :
                                                   'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                    <span className="block font-bold">{table.number}</span>
                    <span className="text-[9px] opacity-70 capitalize">
                      {table.status === 'tersedia' ? 'Kosong' : table.status === 'terisi' ? 'Terisi' : 'Dipesan'}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-3 text-xs text-on-surface-variant">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />Kosong</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" />Terisi</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />Dipesan</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CashierDashboardPage;
