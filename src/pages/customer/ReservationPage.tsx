import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { TableZone } from '../../types';

export const ReservationPage: React.FC = () => {
  const { createReservation, addToast } = useCafe();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [guestName, setGuestName] = useState(currentUser?.name || '');
  const [guestPhone, setGuestPhone] = useState(currentUser?.phone || '');
  const [guestEmail, setGuestEmail] = useState(currentUser?.email || '');
  const [guestCount, setGuestCount] = useState<number>(4);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState<string>('15:30 WIB');
  const [zone, setZone] = useState<TableZone>('indoor');
  const [specialRequest, setSpecialRequest] = useState<string>('Mohon meja dekat tanaman monstera dan sediakan kursi bayi jika ada.');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [resNumber, setResNumber] = useState<string>('');

  const timeSlots = ['09:00 WIB', '11:30 WIB', '13:00 WIB', '15:30 WIB', '17:00 WIB', '19:00 WIB', '20:30 WIB'];

  const zones: { id: TableZone; title: string; desc: string; icon: string; badge: string }[] = [
    {
      id: 'indoor',
      title: 'Zona A — Indoor Botanical',
      desc: 'Ruang sejuk ber-AC, aromatik seduhan kopi, tanaman hias monstera & ficus.',
      icon: 'yard',
      badge: 'Non-Smoking',
    },
    {
      id: 'outdoor',
      title: 'Zona B — Outdoor Garden Patio',
      desc: 'Area terbuka asri dengan kanopi rimbun, semilir angin sore & ramah hewan peliharaan.',
      icon: 'deck',
      badge: 'Smoking Area',
    },
    {
      id: 'mezzanine',
      title: 'Zona C — Private Mezzanine',
      desc: 'Lantai dua privat untuk rapat kerja, kumpul komunitas, atau selebrasi keluarga.',
      icon: 'meeting_room',
      badge: 'Grup 6-10 Pax',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim()) {
      addToast({
        type: 'warning',
        title: 'Lengkapi Data Tamu',
        message: 'Nama dan nomor telepon wajib diisi untuk konfirmasi reservasi.',
      });
      return;
    }

    const zoneLabel = zones.find((z) => z.id === zone)?.title || 'Zona A — Indoor Botanical';

    const newRes = createReservation({
      customerId: currentUser?.role === 'customer' ? currentUser.id : undefined,
      guestName,
      guestPhone,
      guestEmail,
      guestCount,
      date,
      timeSlot,
      zone,
      zoneLabel,
      specialRequest: specialRequest.trim() || undefined,
    });

    setResNumber(newRes.reservationNumber);
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto w-full px-4 py-16 flex flex-col items-center text-center gap-6">
        <div className="w-20 h-20 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shadow-md animate-bounce">
          <span className="material-symbols-outlined text-[44px]">event_available</span>
        </div>
        <div>
          <span className="px-3.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-[12px] font-bold uppercase tracking-wider">
            Pengajuan Reservasi Diterima
          </span>
          <h1 className="font-headline-lg text-primary text-[32px] mt-2">
            Sampai Jumpa di Kedai, {guestName}!
          </h1>
          <p className="font-body-md text-on-surface-variant max-w-md mx-auto mt-2">
            Reservasi meja dengan kode <strong className="text-primary font-mono">{resNumber}</strong> telah tercatat di sistem kami.
          </p>
        </div>

        <div className="w-full bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 text-left flex flex-col gap-3 shadow-sm">
          <div className="flex justify-between text-body-sm pb-2 border-b border-surface-container-high">
            <span className="text-on-surface-variant">Jadwal Kedatangan:</span>
            <span className="font-bold text-primary">{date} • {timeSlot}</span>
          </div>
          <div className="flex justify-between text-body-sm pb-2 border-b border-surface-container-high">
            <span className="text-on-surface-variant">Area &amp; Jumlah Tamu:</span>
            <span className="font-bold text-primary">{zone.toUpperCase()} ({guestCount} Tamu)</span>
          </div>
          <div className="flex justify-between text-body-sm">
            <span className="text-on-surface-variant">Status Otorisasi:</span>
            <span className="font-bold text-secondary flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
              Menunggu Konfirmasi Staf
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 w-full">
          <Link
            to="/admin/reservasi"
            className="flex-1 max-w-xs py-3 px-6 rounded-full bg-primary text-on-primary font-label-lg font-bold hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">table_bar</span>
            Pantau di Manajemen Meja Admin
          </Link>
          <button
            onClick={() => {
              setIsSubmitted(false);
              navigate('/menu');
            }}
            className="flex-1 max-w-xs py-3 px-6 rounded-full bg-surface-container-low text-primary font-label-lg font-bold hover:bg-surface-container transition-all"
          >
            Lihat Menu Digital
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16 flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1.5 pt-2">
        <div className="flex items-center gap-1.5 text-secondary">
          <span className="material-symbols-outlined text-[18px]">event_seat</span>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-bold">
            Pemesanan Tempat
          </span>
        </div>
        <h1 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg text-primary tracking-tight">
          Reservasi Meja &amp; Ruang Temu
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
          Amankan sudut ternyamanmu di Brew &amp; Bloom Café untuk rapat produktif, temu hangat kerabat, atau jeda santai pribadi.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Date, Time & Zone (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* 1. Date & Time Selection */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-4">
            <span className="font-label-md text-primary font-bold flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-secondary">calendar_today</span>
              Pilih Tanggal &amp; Sesi Kedatangan
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                  Tanggal Reservasi *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                  Jumlah Tamu (Pax) *
                </label>
                <div className="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-xl border border-outline-variant/30">
                  <button
                    type="button"
                    onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                    className="w-7 h-7 rounded-lg bg-white text-primary flex items-center justify-center font-bold"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-bold text-primary">{guestCount} Orang</span>
                  <button
                    type="button"
                    onClick={() => setGuestCount((c) => Math.min(20, c + 1))}
                    className="w-7 h-7 rounded-lg bg-white text-primary flex items-center justify-center font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="font-label-sm text-[11px] text-on-surface-variant mb-1.5 block">
                Sesi Jam Kunjungan *
              </label>
              <div className="flex flex-wrap gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`px-3 py-2 rounded-xl text-[12px] font-label-sm font-semibold transition-all ${
                      timeSlot === slot
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Seating Zone Preference */}
          <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-3">
            <span className="font-label-md text-primary font-bold flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-secondary">chair</span>
              Pilih Suasana &amp; Zona Meja
            </span>

            <div className="space-y-3">
              {zones.map((z) => (
                <label
                  key={z.id}
                  className={`flex items-start justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    zone === z.id
                      ? 'border-secondary bg-secondary/5 shadow-sm'
                      : 'border-outline-variant/30 bg-surface-container-low hover:bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="zone"
                      checked={zone === z.id}
                      onChange={() => setZone(z.id)}
                      className="w-4 h-4 mt-1 text-secondary focus:ring-secondary"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-label-md font-bold text-primary">{z.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed">
                          {z.badge}
                        </span>
                      </div>
                      <p className="font-body-sm text-[12px] text-on-surface-variant mt-0.5 leading-relaxed">
                        {z.desc}
                      </p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Guest Contact & Submit (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-4">
            <span className="font-label-md text-primary font-bold flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">contact_phone</span>
              Data Pemesan &amp; Kontak
            </span>

            <div>
              <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                Nama Lengkap Pemesan *
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Nama Anda..."
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
              />
            </div>

            <div>
              <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                Nomor WhatsApp Aktif *
              </label>
              <input
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
              />
            </div>

            <div>
              <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                Alamat Email (Opsional)
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
              />
            </div>

            <div>
              <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                Permintaan Khusus / Catatan Acara
              </label>
              <textarea
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
                rows={3}
                placeholder="Contoh: Butuh colokan listrik proyektor, kursi bayi, atau kejutan ulang tahun..."
                className="w-full p-3 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white resize-none"
              />
            </div>

            {/* Policy Notes */}
            <div className="p-3 bg-surface-container-low rounded-xl flex items-start gap-2.5 text-[11px] text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
                verified
              </span>
              <p>
                <strong>Bebas Biaya Pemesanan:</strong> Meja akan disimpan hingga 15 menit setelah jam kedatangan yang dipilih sebelum dialihkan ke tamu walk-in.
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-lg font-bold flex items-center justify-center gap-2 shadow-md active:scale-98 transition-all mt-1"
            >
              <span className="material-symbols-outlined text-[20px]">calendar_add_on</span>
              <span>Konfirmasi &amp; Ajukan Reservasi</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
