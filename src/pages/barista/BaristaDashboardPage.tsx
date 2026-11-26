import React, { useState, useEffect, useMemo } from 'react';
import {
  Flame,
  Clock,
  CheckCircle2,
  Bell,
  Volume2,
  VolumeX,
  ArrowUpDown,
  AlertTriangle,
  Coffee,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { Order, OrderStatus } from '../../types';

interface BaristaDashboardPageProps {
  viewMode?: 'overview' | 'queue' | 'preparing' | 'ready' | 'history';
}

const getElapsedMinutes = (order: Order): number => {
  if (order.createdAtIso) {
    const parsed = new Date(order.createdAtIso).getTime();
    if (!Number.isNaN(parsed)) {
      return Math.max(1, Math.floor((Date.now() - parsed) / 60000));
    }
  }
  const match = order.timeElapsed?.match(/\d+/);
  return match ? Number(match[0]) : 5;
};

const CARD_STYLES: Partial<Record<OrderStatus, string>> = {
  menunggu: 'border-amber-400 bg-amber-50/80',
  proses: 'border-blue-400 bg-blue-50/80',
  siap: 'border-emerald-400 bg-emerald-50/80',
  selesai: 'border-outline-variant/50 bg-surface-container-lowest',
};

export const BaristaDashboardPage: React.FC<BaristaDashboardPageProps> = ({ viewMode = 'overview' }) => {
  const { currentUser } = useAuth();
  const { orders, updateOrderStatus, toggleOrderPriority } = useCafe();

  const [serviceFilter, setServiceFilter] = useState<'all' | 'dine-in' | 'takeaway' | 'priority'>('all');
  const [sortBy, setSortBy] = useState<'oldest' | 'newest' | 'priority'>('oldest');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [, setTick] = useState(0);

  // Refresh live prep timers every 15s
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(interval);
  }, []);

  const newWaitingOrders = orders.filter((o) => o.status === 'menunggu');
  const preparingOrders = orders.filter((o) => o.status === 'proses');
  const readyOrders = orders.filter((o) => o.status === 'siap');
  const completedOrders = orders.filter((o) => o.status === 'selesai');

  const baseOrders = useMemo(() => {
    if (viewMode === 'queue') return newWaitingOrders;
    if (viewMode === 'preparing') return preparingOrders;
    if (viewMode === 'ready') return readyOrders;
    if (viewMode === 'history') return completedOrders;
    return [...newWaitingOrders, ...preparingOrders, ...readyOrders];
  }, [viewMode, newWaitingOrders, preparingOrders, readyOrders, completedOrders]);

  const filteredAndSorted = useMemo(() => {
    return baseOrders
      .filter((o) => {
        if (serviceFilter === 'dine-in') return o.serviceType === 'dine-in';
        if (serviceFilter === 'takeaway') return o.serviceType === 'takeaway';
        if (serviceFilter === 'priority') return !!o.priority || getElapsedMinutes(o) > 15;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') {
          const pa = a.priority ? 1 : 0;
          const pb = b.priority ? 1 : 0;
          if (pa !== pb) return pb - pa;
        }
        const ta = a.createdAtIso ? new Date(a.createdAtIso).getTime() : 0;
        const tb = b.createdAtIso ? new Date(b.createdAtIso).getTime() : 0;
        return sortBy === 'newest' ? tb - ta : ta - tb;
      });
  }, [baseOrders, serviceFilter, sortBy]);

  const viewTitleMap: Record<NonNullable<BaristaDashboardPageProps['viewMode']>, string> = {
    overview: 'Kitchen Display System (KDS)',
    queue: 'Antrean Pesanan Baru (Waiting Queue)',
    preparing: 'Sedang Diseduh / Disiapkan',
    ready: 'Pesanan Siap Disajikan',
    history: 'Riwayat Pembuatan Pesanan',
  };

  const handleAdvanceStatus = (order: Order) => {
    if (order.status === 'menunggu') updateOrderStatus(order.id, 'proses');
    else if (order.status === 'proses') updateOrderStatus(order.id, 'siap');
    else if (order.status === 'siap') updateOrderStatus(order.id, 'selesai');
  };

  return (
    <DashboardLayout role="barista">
      <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
        {/* KDS Top Bar */}
        <div className="bg-stone-900 text-white rounded-3xl p-5 sm:p-6 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 uppercase">
                Barista Espresso Bar • KDS Live
              </span>
              {newWaitingOrders.length > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-500 text-white animate-pulse flex items-center gap-1">
                  <Bell className="w-3 h-3" />
                  {newWaitingOrders.length} Pesanan Baru!
                </span>
              )}
            </div>
            <h1 className="font-headline-sm text-2xl font-bold">{viewTitleMap[viewMode]}</h1>
            <p className="text-xs text-stone-300">
              Barista: <strong>{currentUser?.name}</strong> • Shift {currentUser?.shift || 'Pagi'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                soundEnabled
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                  : 'bg-white/10 border-white/20 text-stone-300'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? 'Notifikasi Suara Aktif' : 'Notifikasi Senyap'}</span>
            </button>
          </div>
        </div>

        {/* KDS KPI Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase text-amber-800">Pesanan Baru / Menunggu</p>
              <p className="text-2xl font-black text-amber-950 font-mono mt-0.5">{newWaitingOrders.length}</p>
            </div>
            <Clock className="w-7 h-7 text-amber-600" />
          </div>

          <div className="bg-blue-50 border border-blue-300 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase text-blue-800">Sedang Disiapkan</p>
              <p className="text-2xl font-black text-blue-950 font-mono mt-0.5">{preparingOrders.length}</p>
            </div>
            <Flame className="w-7 h-7 text-blue-600" />
          </div>

          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase text-emerald-800">Siap Saji (Ready)</p>
              <p className="text-2xl font-black text-emerald-950 font-mono mt-0.5">{readyOrders.length}</p>
            </div>
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase text-on-surface-variant">Selesai Hari Ini</p>
              <p className="text-2xl font-black text-primary font-mono mt-0.5">{completedOrders.length}</p>
            </div>
            <Coffee className="w-7 h-7 text-primary" />
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: 'all', label: 'Semua Pesanan' },
              { id: 'priority', label: 'Prioritas / Urgent' },
              { id: 'dine-in', label: 'Dine-in' },
              { id: 'takeaway', label: 'Takeaway' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setServiceFilter(f.id as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  serviceFilter === f.id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <ArrowUpDown className="w-4 h-4 text-outline" />
            <span className="font-semibold text-on-surface-variant">Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl bg-surface-container-low border border-outline-variant/40 font-semibold text-primary"
            >
              <option value="oldest">Terlama Masuk (FIFO)</option>
              <option value="newest">Terbaru Masuk</option>
              <option value="priority">Prioritas Tertinggi</option>
            </select>
          </div>
        </div>

        {/* High-Readability KDS Ticket Grid */}
        {filteredAndSorted.length === 0 ? (
          <div className="bg-surface-container-lowest border border-dashed border-outline-variant rounded-3xl py-16 text-center space-y-2">
            <Coffee className="w-12 h-12 text-outline mx-auto" />
            <p className="font-bold text-primary text-base">Tidak ada pesanan pada tampilan ini</p>
            <p className="text-xs text-on-surface-variant">Semua antrean bar telah ditangani dengan baik.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAndSorted.map((order, idx) => {
              const elapsed = getElapsedMinutes(order);
              const isOverdue = elapsed > 15 && order.status !== 'siap' && order.status !== 'selesai';
              const isUrgent = !!order.priority || isOverdue;

              return (
                <div
                  key={order.id}
                  className={`border-2 rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-sm transition-all ${
                    CARD_STYLES[order.status] || 'border-outline-variant bg-white'
                  } ${isUrgent ? 'ring-2 ring-red-500/70' : ''}`}
                >
                  <div className="space-y-3">
                    {/* Ticket Header */}
                    <div className="flex items-start justify-between gap-2 border-b border-black/10 pb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-md bg-stone-900 text-white font-mono text-xs font-bold">
                            #{idx + 1}
                          </span>
                          <span className="font-mono font-black text-lg text-primary">{order.orderNumber}</span>
                          {isUrgent && (
                            <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Prioritas
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-on-surface mt-1">
                          {order.customerName} •{' '}
                          <span className="uppercase text-secondary">
                            {order.serviceType === 'dine-in' ? order.tableNumber || 'Dine-in' : 'Takeaway'}
                          </span>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`inline-block font-mono text-base font-black ${
                            isOverdue ? 'text-red-700' : 'text-primary'
                          }`}
                        >
                          {elapsed} mnt
                        </span>
                        <p className="text-[11px] text-on-surface-variant">{order.createdAt}</p>
                      </div>
                    </div>

                    {/* Items & Customizations */}
                    <div className="space-y-2.5">
                      {order.items.map((item, i) => (
                        <div key={i} className="p-2.5 rounded-xl bg-white/80 border border-black/10">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-primary text-on-primary font-mono font-bold text-sm">
                              {item.quantity}x
                            </span>
                            <span className="font-bold text-sm text-primary flex-1">{item.name}</span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.temperature && (
                              <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 text-[11px] font-bold">
                                {item.temperature}
                              </span>
                            )}
                            {item.sweetness && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-bold">
                                {item.sweetness}
                              </span>
                            )}
                            {item.milk && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[11px] font-bold">
                                {item.milk}
                              </span>
                            )}
                            {item.extraShot && (
                              <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 text-[11px] font-bold">
                                +Extra Shot
                              </span>
                            )}
                          </div>
                          {item.notes && (
                            <p className="mt-1.5 text-xs font-semibold text-red-700 bg-red-50 px-2 py-1 rounded-lg">
                              Catatan Item: "{item.notes}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {order.notes && (
                      <div className="p-2.5 rounded-xl bg-amber-100/80 border border-amber-300 text-xs text-amber-950 font-semibold">
                        Catatan Pelanggan: {order.notes}
                      </div>
                    )}
                  </div>

                  {/* KDS Action Controls */}
                  {order.status !== 'selesai' && order.status !== 'void' && (
                    <div className="flex items-center gap-2 pt-2 border-t border-black/10">
                      <button
                        type="button"
                        onClick={() => toggleOrderPriority(order.id)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                          order.priority
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white text-primary border-outline-variant hover:bg-surface-container'
                        }`}
                        title="Tandai / Hapus Prioritas"
                      >
                        {order.priority ? '★ Prioritas' : '☆ Prioritas'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order)}
                        className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-sm text-white shadow-sm transition-all active:scale-[0.98] ${
                          order.status === 'menunggu'
                            ? 'bg-blue-600 hover:bg-blue-700'
                            : order.status === 'proses'
                            ? 'bg-emerald-600 hover:bg-emerald-700'
                            : 'bg-stone-800 hover:bg-stone-900'
                        }`}
                      >
                        {order.status === 'menunggu'
                          ? 'Mulai Seduh (Preparing)'
                          : order.status === 'proses'
                          ? 'Tandai Siap Saji (Ready)'
                          : 'Selesaikan Penyerahan'}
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
