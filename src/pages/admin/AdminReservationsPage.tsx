import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { TableZone } from '../../types';

export const AdminReservationsPage: React.FC = () => {
  const { tables, reservations, updateTableStatus, updateReservationStatus, addToast } = useCafe();

  const [activeZone, setActiveZone] = useState<TableZone | 'all'>('all');
  const [showManualModal, setShowManualModal] = useState(false);

  const filteredTables = tables.filter((t) => activeZone === 'all' || t.zone === activeZone);

  return (
    <div className="flex flex-col w-full pb-16 gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-secondary">
            <span className="material-symbols-outlined text-[18px]">table_restaurant</span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
              Denah Tata Letak &amp; Okupansi
            </span>
          </div>
          <h1 className="font-headline-lg text-primary tracking-tight text-[28px] sm:text-[34px]">
            Manajemen Reservasi &amp; Meja
          </h1>
          <p className="font-body-md text-on-surface-variant text-[13px]">
            Pantau status ketersediaan kursi realtime, konfirmasi reservasi tamu, dan atur penempatan meja.
          </p>
        </div>

        <button
          onClick={() => setShowManualModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-all shadow-md active:scale-95 shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>+ Reservasi Manual Walk-in</span>
        </button>
      </div>

      {/* Floor Plan Zone Filter */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto no-scrollbar py-1">
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: 'Semua Area' },
            { id: 'indoor', label: 'Zona A — Indoor Botanical' },
            { id: 'outdoor', label: 'Zona B — Outdoor Garden Patio' },
            { id: 'mezzanine', label: 'Zona C — Private Mezzanine' },
          ].map((z) => (
            <button
              key={z.id}
              onClick={() => setActiveZone(z.id as any)}
              className={`px-4 py-2 rounded-full font-label-sm text-[12px] font-semibold transition-all shrink-0 ${
                activeZone === z.id
                  ? 'bg-primary text-on-primary font-bold shadow-md'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container'
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[11px] shrink-0 font-medium">
          <span className="flex items-center gap-1 text-secondary">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
            Tersedia
          </span>
          <span className="flex items-center gap-1 text-primary font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
            Terisi
          </span>
          <span className="flex items-center gap-1 text-tertiary font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-tertiary"></span>
            Dipesan
          </span>
        </div>
      </div>

      {/* Floor Plan Tables Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {filteredTables.map((table) => {
          let cardBg = 'bg-surface-container-lowest border-outline-variant/30';
          let statusColor = 'bg-secondary-fixed text-on-secondary-fixed';

          if (table.status === 'terisi') {
            cardBg = 'bg-primary/5 border-primary shadow-sm';
            statusColor = 'bg-primary text-white font-bold';
          } else if (table.status === 'dipesan') {
            cardBg = 'bg-tertiary-fixed/30 border-tertiary shadow-sm';
            statusColor = 'bg-tertiary text-white font-bold';
          }

          return (
            <div
              key={table.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${cardBg}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-headline-sm font-bold text-primary text-[17px]">{table.number}</h4>
                  <span className="text-[11px] text-outline font-medium">{table.capacity} Kursi</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${statusColor}`}>
                  {table.status}
                </span>
              </div>

              <div>
                {table.currentGuestName ? (
                  <p className="font-label-sm text-[12px] font-bold text-primary truncate">
                    👤 {table.currentGuestName}
                  </p>
                ) : (
                  <p className="font-body-sm text-[11px] text-outline italic">Kosong / Siap Digunakan</p>
                )}
                {table.timeSlot && (
                  <p className="font-mono text-[10px] text-outline mt-0.5">🕒 {table.timeSlot}</p>
                )}
              </div>

              {/* Status Switcher Actions */}
              <div className="pt-2 border-t border-surface-container-high flex items-center justify-between gap-1">
                {table.status === 'tersedia' ? (
                  <button
                    onClick={() => updateTableStatus(table.id, 'terisi', 'Tamu Walk-in')}
                    className="w-full py-1 rounded-lg bg-primary text-white font-label-sm text-[11px] font-semibold hover:bg-primary-container transition-colors"
                  >
                    + Tempati
                  </button>
                ) : (
                  <button
                    onClick={() => updateTableStatus(table.id, 'tersedia')}
                    className="w-full py-1 rounded-lg bg-surface-container text-primary font-label-sm text-[11px] font-semibold hover:bg-surface-container-high transition-colors"
                  >
                    Kosongkan Meja
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Reservations Management Table */}
      <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4 mt-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-headline-sm text-primary font-bold">
              Daftar Permohonan Reservasi Tamu
            </h3>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Kelola konfirmasi kedatangan dan jadwal temu
            </p>
          </div>
          <span className="font-label-sm text-[12px] text-secondary font-bold">
            Total {reservations.length} Reservasi
          </span>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-body-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-surface-container-high text-outline text-[11px] font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">Kode &amp; Waktu</th>
                <th className="pb-3">Nama Tamu &amp; Kontak</th>
                <th className="pb-3">Jumlah Tamu</th>
                <th className="pb-3">Zona Pilihan</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 pr-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/60">
              {reservations.map((res) => (
                <tr key={res.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3.5 pl-2">
                    <span className="font-mono font-bold text-primary block text-[13px]">
                      {res.reservationNumber}
                    </span>
                    <span className="text-[11px] text-outline">{res.date} • {res.timeSlot}</span>
                  </td>
                  <td className="py-3.5">
                    <p className="font-semibold text-primary">{res.guestName}</p>
                    <p className="text-[11px] text-outline">{res.guestPhone}</p>
                  </td>
                  <td className="py-3.5 font-bold text-primary">
                    {res.guestCount} Orang
                  </td>
                  <td className="py-3.5">
                    <span className="font-label-sm text-[12px] text-secondary font-semibold">
                      {res.zoneLabel}
                    </span>
                    {res.specialRequest && (
                      <p className="text-[11px] text-outline italic line-clamp-1 max-w-xs">
                        "{res.specialRequest}"
                      </p>
                    )}
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                        res.status === 'dikonfirmasi'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : res.status === 'menunggu'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : res.status === 'selesai'
                          ? 'bg-surface-container text-outline'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {res.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-2 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {res.status === 'menunggu' && (
                        <button
                          onClick={() => updateReservationStatus(res.id, 'dikonfirmasi')}
                          className="px-3 py-1 rounded-full bg-secondary text-white font-label-sm text-[11px] font-bold hover:bg-secondary/90 transition-all shadow-sm"
                        >
                          Konfirmasi
                        </button>
                      )}
                      {res.status === 'dikonfirmasi' && (
                        <button
                          onClick={() => updateReservationStatus(res.id, 'selesai')}
                          className="px-3 py-1 rounded-full bg-surface-container text-primary font-label-sm text-[11px] font-semibold hover:bg-surface-container-high transition-all"
                        >
                          Selesai
                        </button>
                      )}
                      {res.status !== 'dibatalkan' && res.status !== 'selesai' && (
                        <button
                          onClick={() => updateReservationStatus(res.id, 'dibatalkan')}
                          className="p-1 rounded-lg text-outline hover:text-error transition-colors"
                          title="Batalkan reservasi"
                        >
                          <span className="material-symbols-outlined text-[18px]">close</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Reservation Walk-in Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl p-6 max-w-md w-full shadow-2xl border border-outline-variant/30 flex flex-col gap-4 animate-scale-up">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
              <h3 className="font-headline-sm text-primary font-bold">Catat Reservasi Walk-in</h3>
              <button onClick={() => setShowManualModal(false)} className="text-outline hover:text-primary">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Tamu yang datang langsung tanpa reservasi online dapat dialokasikan meja secara manual.
            </p>
            <div className="space-y-3">
              <div>
                <label className="font-label-sm font-bold text-primary block mb-1">Nama Tamu</label>
                <input
                  type="text"
                  placeholder="Contoh: Pak Herman"
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
                  id="walkin-name"
                />
              </div>
              <div>
                <label className="font-label-sm font-bold text-primary block mb-1">Pilih Meja Tersedia</label>
                <select className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none" id="walkin-table">
                  {tables.filter((t) => t.status === 'tersedia').map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.number} ({t.zoneLabel}) - {t.capacity} Kursi
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={() => {
                const nameInput = (document.getElementById('walkin-name') as HTMLInputElement)?.value || 'Tamu Walk-in';
                const tableId = (document.getElementById('walkin-table') as HTMLSelectElement)?.value;
                if (tableId) {
                  updateTableStatus(tableId, 'terisi', nameInput);
                  addToast({
                    type: 'success',
                    title: 'Tamu Berhasil Diberi Meja',
                    message: `${nameInput} dialokasikan ke meja pilihan.`,
                  });
                }
                setShowManualModal(false);
              }}
              className="w-full py-2.5 rounded-full bg-primary hover:bg-primary-container text-white font-label-md font-bold mt-2 shadow-sm"
            >
              Simpan &amp; Tempati Meja
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
