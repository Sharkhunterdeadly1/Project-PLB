import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';

export const HomePage: React.FC = () => {
  const { menuItems, addToCart } = useCafe();
  const navigate = useNavigate();
  const [viewVariant, setViewVariant] = useState<'full' | 'minimal'>('full');

  // Featured items for Barista Highlights
  const featured = menuItems.filter((i) => i.badge === 'Signature' || i.badge === 'Favorit').slice(0, 4);

  const handleQuickAdd = (e: React.MouseEvent, item: typeof menuItems[0]) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      basePrice: item.price,
      quantity: 1,
      image: item.image,
    });
  };

  return (
    <div className="flex flex-col w-full pb-12">
      {/* View Switcher Pill: Beranda 1 (Minimal Shell) vs Beranda 2 (Editorial Full) */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-3 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-label-sm text-[11px] text-secondary font-bold uppercase tracking-wider flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">spa</span>
            Sanctuary Mode
          </span>
        </div>
        <div className="flex items-center gap-1 bg-surface-container-high/60 p-1 rounded-full text-[11px]">
          <button
            onClick={() => setViewVariant('full')}
            className={`px-3 py-1 rounded-full font-label-sm transition-all ${
              viewVariant === 'full'
                ? 'bg-primary text-on-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Beranda Editorial (Desain 2)
          </button>
          <button
            onClick={() => setViewVariant('minimal')}
            className={`px-3 py-1 rounded-full font-label-sm transition-all ${
              viewVariant === 'minimal'
                ? 'bg-primary text-on-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Beranda Minimalis (Desain 1)
          </button>
        </div>
      </div>

      {viewVariant === 'minimal' ? (
        /* MINIMAL SANCTUARY SHELL (BERANDA 1) */
        <div className="max-w-2xl mx-auto w-full px-4 py-12 flex flex-col items-center text-center gap-6">
          <div className="w-20 h-20 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shadow-sm animate-soft-pulse">
            <span className="material-symbols-outlined text-[40px]">local_florist</span>
          </div>
          <div>
            <h1 className="font-display-lg text-headline-lg text-primary tracking-tight">
              Brew &amp; Bloom
            </h1>
            <p className="font-serif italic text-secondary text-lg mt-1">
              "A Little Pause, A Lot of Happiness"
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md mx-auto mt-3">
              Selamat datang di sudut tenang kami. Nikmati seduhan kopi beraroma botani dan temukan ruang bernapas di setiap cangkir.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <Link
              to="/menu"
              className="px-6 py-3 rounded-full bg-primary text-on-primary font-label-lg shadow-md hover:bg-primary-container transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">menu_book</span>
              Buka Katalog Menu Digital
            </Link>
            <Link
              to="/reservasi"
              className="px-6 py-3 rounded-full bg-secondary-container text-on-secondary-container font-label-lg hover:bg-secondary transition-all hover:text-white flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">event_seat</span>
              Reservasi Meja
            </Link>
          </div>
        </div>
      ) : (
        /* FULL RICH EDITORIAL HOME (BERANDA 2) */
        <div className="flex flex-col gap-8">
          {/* Hero Banner Section */}
          <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-3xl overflow-hidden shadow-[0_12px_40px_rgba(65,35,17,0.12)] bg-gradient-to-br from-primary-container via-primary to-[#2a1306] text-surface-bright p-6 sm:p-10 lg:p-14 flex flex-col justify-between min-h-[360px] sm:min-h-[420px]">
              {/* Background ambient texture / botanical image */}
              <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay">
                <img
                  src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200&auto=format&fit=crop&q=80"
                  alt="Coffee shop ambiance"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Top pill badge */}
              <div className="relative z-10 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-surface-bright/15 backdrop-blur-md text-surface-bright font-label-sm text-[12px] font-semibold border border-white/10">
                  <span className="w-2 h-2 rounded-full bg-tertiary-fixed"></span>
                  Buka Hari Ini: 08:00 - 22:00 WIB
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-container/80 text-on-secondary-container text-[11px] font-bold">
                  🌱 Botanical Blend No. 4 Ready
                </span>
              </div>

              {/* Main Headline */}
              <div className="relative z-10 max-w-2xl flex flex-col gap-3 my-4">
                <p className="font-label-sm text-secondary-fixed uppercase tracking-widest font-bold">
                  Boutique Coffee &amp; Sanctuary
                </p>
                <h1 className="font-headline-lg text-[28px] sm:text-[40px] lg:text-[46px] leading-[1.15] text-surface-bright tracking-tight">
                  Temukan Keheningan &amp; Cita Rasa Terbaik — Nikmati Jeda di Setiap Tegukan
                </h1>
                <p className="font-body-md text-body-md text-primary-fixed-dim leading-relaxed max-w-lg">
                  “A Little Pause, A Lot of Happiness” — harmoni biji kopi pilihan nusantara berpadu sejuknya suasana asri dedaunan hijau.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="relative z-10 flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/menu"
                  className="min-h-[44px] px-6 py-2.5 bg-primary-fixed text-on-primary-fixed font-label-lg text-label-lg rounded-full flex items-center gap-2 shadow-md hover:scale-105 active:scale-95 transition-all font-bold"
                >
                  <span className="material-symbols-outlined text-[20px]">menu_book</span>
                  Pesan Sekarang
                </Link>
                <Link
                  to="/reservasi"
                  className="min-h-[44px] px-5 py-2.5 bg-surface-container-lowest/15 hover:bg-surface-container-lowest/25 text-surface-bright font-label-lg text-label-lg rounded-full flex items-center gap-1.5 backdrop-blur-md active:scale-95 transition-all border border-white/10"
                >
                  <span className="material-symbols-outlined text-[18px]">event_seat</span>
                  Reservasi Meja
                </Link>
              </div>
            </div>
          </section>

          {/* Quick Categories Filter Bar */}
          <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-primary">Kategori Pilihan</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Jelajahi sajian berdasarkan suasana hatimu</p>
              </div>
              <Link to="/menu" className="font-label-sm text-secondary font-bold hover:underline flex items-center gap-0.5">
                Lihat Semua
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>

            <div className="flex overflow-x-auto gap-3 py-1 no-scrollbar scroll-smooth">
              <button
                onClick={() => navigate('/menu?cat=coffee')}
                className="flex-shrink-0 min-h-[44px] px-5 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md flex items-center gap-2 shadow-sm hover:opacity-95 transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">local_cafe</span>
                <span>Espresso &amp; Coffee</span>
              </button>
              <button
                onClick={() => navigate('/menu?cat=coffee')}
                className="flex-shrink-0 min-h-[44px] px-5 py-2 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md flex items-center gap-2 shadow-sm hover:bg-surface-container transition-all border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[18px] text-tertiary">emoji_food_beverage</span>
                <span>Es Kopi Susu</span>
              </button>
              <button
                onClick={() => navigate('/menu?cat=artisan-tea')}
                className="flex-shrink-0 min-h-[44px] px-5 py-2 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md flex items-center gap-2 shadow-sm hover:bg-surface-container transition-all border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">spa</span>
                <span>Teh Herbal &amp; Bloom</span>
              </button>
              <button
                onClick={() => navigate('/menu?cat=pastry')}
                className="flex-shrink-0 min-h-[44px] px-5 py-2 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md flex items-center gap-2 shadow-sm hover:bg-surface-container transition-all border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[18px] text-tertiary-container">bakery_dining</span>
                <span>Pastry Hangat</span>
              </button>
              <button
                onClick={() => navigate('/menu?cat=food')}
                className="flex-shrink-0 min-h-[44px] px-5 py-2 rounded-full bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md flex items-center gap-2 shadow-sm hover:bg-surface-container transition-all border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">lunch_dining</span>
                <span>Makanan &amp; Toast</span>
              </button>
            </div>
          </section>

          {/* Barista Highlights Section (2x2 Grid on Mobile, 4 Cols on Desktop) */}
          <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-headline-sm text-headline-sm text-primary">Kreasi Barista Pilihan</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Racikan favorit para penikmat setia Brew &amp; Bloom</p>
              </div>
              <Link to="/menu" className="font-label-md text-label-md text-secondary font-semibold flex items-center gap-0.5">
                Semua Menu
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {featured.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/menu/${item.id === 'menu-1' ? 'iced-caramel-macchiato' : item.id}`)}
                  className="bg-surface-container-lowest rounded-2xl p-3 flex flex-col justify-between shadow-sm hover:shadow-md transition-all cursor-pointer border border-outline-variant/20 group"
                >
                  <div>
                    <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-surface-container-high mb-2.5">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {item.badge && (
                        <span className="absolute top-2 left-2 px-2.5 py-0.5 bg-surface-bright/90 backdrop-blur-sm rounded-full font-label-sm text-[10px] text-primary font-bold shadow-sm">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <span className="font-label-sm text-[11px] text-secondary font-semibold uppercase tracking-wider block">
                      {item.categoryLabel}
                    </span>
                    <h4 className="font-headline-sm text-[16px] text-primary font-semibold line-clamp-1 mt-0.5 group-hover:text-primary-container transition-colors">
                      {item.name}
                    </h4>
                    {item.tastingNotes && (
                      <p className="font-body-sm text-[12px] text-on-surface-variant line-clamp-2 mt-1 leading-snug">
                        {item.tastingNotes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-surface-container-high/60">
                    <span className="font-currency-display text-primary font-bold text-[15px]">
                      Rp{item.price.toLocaleString('id-ID')}
                    </span>
                    <button
                      onClick={(e) => handleQuickAdd(e, item)}
                      className="px-3 py-1.5 rounded-full bg-secondary-container hover:bg-secondary text-on-secondary-container hover:text-white font-label-sm text-[11px] font-bold transition-all flex items-center gap-1 active:scale-95"
                      title="Tambah ke keranjang"
                    >
                      <span className="material-symbols-outlined text-[14px]">add</span>
                      <span>+ Tambah</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Special Promo Card */}
          <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-secondary-container/40 border border-secondary-container p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-white shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-[32px]">local_offer</span>
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase tracking-wider mb-1">
                    Promo Spesial Bulan Ini
                  </span>
                  <h3 className="font-headline-md text-headline-md text-primary tracking-tight">
                    Diskon 20% Koleksi Minuman Botani
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 max-w-md">
                    Gunakan kode kupon <strong className="text-primary font-mono bg-white px-2 py-0.5 rounded-md border border-secondary/20">BLOOM20</strong> pada saat checkout pesanan untuk mendapatkan potongan harga langsung!
                  </p>
                </div>
              </div>
              <Link
                to="/menu"
                className="px-6 py-3 rounded-full bg-secondary text-white font-label-md font-bold hover:bg-secondary/90 transition-all shrink-0 shadow-md flex items-center gap-2"
              >
                <span>Pakai Promo Sekarang</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
          </section>

          {/* Sanctuary Ambiance Experience */}
          <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">coffee</span>
                </div>
                <h4 className="font-headline-sm text-primary font-semibold">Specialty Single Origin</h4>
                <p className="font-body-sm text-on-surface-variant leading-relaxed">
                  Biji kopi kurasi petani lokal dari Toraja, Flores Bajawa, hingga Aceh Gayo dengan profil roasting medium yang kaya rasa.
                </p>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">yard</span>
                </div>
                <h4 className="font-headline-sm text-primary font-semibold">Oase Sejuk Botani</h4>
                <p className="font-body-sm text-on-surface-variant leading-relaxed">
                  Dikelilingi tanaman asri di ruang Indoor AC beraroma kopi dan Outdoor Patio teduh yang ramah hewan peliharaan.
                </p>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/20 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl bg-tertiary/15 text-tertiary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">wifi</span>
                </div>
                <h4 className="font-headline-sm text-primary font-semibold">Ruang Produktif &amp; Santai</h4>
                <p className="font-body-sm text-on-surface-variant leading-relaxed">
                  Koneksi internet serat optik cepat, stop kontak di setiap meja, dan atmosfer hening ideal untuk bekerja maupun berbincang.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
