import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings, addToast } = useCafe();

  const [storeName, setStoreName] = useState(settings.storeName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [tableDuration, setTableDuration] = useState(settings.tableDurationMinutes);
  const [gracePeriod, setGracePeriod] = useState(settings.gracePeriodMinutes);
  const [taxPercent, setTaxPercent] = useState(settings.taxPercent);
  const [servicePercent, setServicePercent] = useState(settings.servicePercent);
  const [openHours, setOpenHours] = useState(settings.openHours);

  const handleHourChange = (index: number, field: string, value: any) => {
    setOpenHours((prev) =>
      prev.map((h, i) => (i === index ? { ...h, [field]: value } : h))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      storeName,
      tagline,
      phone,
      email,
      address,
      tableDurationMinutes: Number(tableDuration),
      gracePeriodMinutes: Number(gracePeriod),
      taxPercent: Number(taxPercent),
      servicePercent: Number(servicePercent),
      openHours,
    });
  };

  return (
    <div className="flex flex-col w-full pb-16 gap-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-1.5 text-secondary">
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
            Konfigurasi Bisnis &amp; Operasional
          </span>
        </div>
        <h1 className="font-headline-lg text-primary tracking-tight text-[28px] sm:text-[34px]">
          Pengaturan Kedai &amp; Profil Bisnis
        </h1>
        <p className="font-body-md text-on-surface-variant text-[13px]">
          Ubah informasi kontak kedai, jadwal operasional mingguan, ketentuan meja santai, dan parameter pajak restoran.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Identity & Tax (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Identity Box */}
          <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <h3 className="font-headline-sm text-primary font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">store</span>
              Identitas &amp; Profil Kedai
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">Nama Bisnis / Brand</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">Slogan / Tagline</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">Nomor WhatsApp Operasional</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">Alamat Email Bisnis</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Alamat Fisik Lokasi Kedai</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-3 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white resize-none"
              />
            </div>
          </div>

          {/* Tax & Financial Charges */}
          <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <h3 className="font-headline-sm text-primary font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">percent</span>
              Tarif Pajak Restoran &amp; Biaya Layanan
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">Pajak Restoran PB1 (%)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
                  />
                  <span className="font-bold text-primary">%</span>
                </div>
              </div>

              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">Biaya Layanan Dine-in (%)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={servicePercent}
                    onChange={(e) => setServicePercent(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
                  />
                  <span className="font-bold text-primary">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Operating Hours & Dine-in Rules (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Operating Hours */}
          <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <h3 className="font-headline-sm text-primary font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">schedule</span>
              Jam Buka &amp; Tutup Harian
            </h3>

            <div className="space-y-2 text-body-sm">
              {openHours.map((hour, idx) => (
                <div
                  key={hour.day}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low"
                >
                  <span className="font-semibold text-primary w-20">{hour.day}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="time"
                      value={hour.openTime}
                      onChange={(e) => handleHourChange(idx, 'openTime', e.target.value)}
                      className="px-2 py-1 rounded-lg bg-white border border-outline-variant/30 text-[12px] font-mono"
                    />
                    <span>—</span>
                    <input
                      type="time"
                      value={hour.closeTime}
                      onChange={(e) => handleHourChange(idx, 'closeTime', e.target.value)}
                      className="px-2 py-1 rounded-lg bg-white border border-outline-variant/30 text-[12px] font-mono"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dine-in Rules */}
          <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-4">
            <h3 className="font-headline-sm text-primary font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary text-[22px]">rule</span>
              Kebijakan Meja &amp; Reservasi
            </h3>

            <div className="space-y-3">
              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">
                  Batas Durasi Maksimal Meja
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={tableDuration}
                    onChange={(e) => setTableDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm border border-outline-variant/30 focus:outline-none"
                  />
                  <span className="text-[12px] text-outline font-medium shrink-0">Menit</span>
                </div>
              </div>

              <div>
                <label className="font-label-sm font-bold text-primary mb-1 block">
                  Toleransi Keterlambatan Reservasi
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={gracePeriod}
                    onChange={(e) => setGracePeriod(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm border border-outline-variant/30 focus:outline-none"
                  />
                  <span className="text-[12px] text-outline font-medium shrink-0">Menit</span>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-lg font-bold flex items-center justify-center gap-2 shadow-md active:scale-98 transition-all mt-2"
            >
              <span className="material-symbols-outlined text-[20px]">save</span>
              <span>Simpan Seluruh Pengaturan Kedai</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
