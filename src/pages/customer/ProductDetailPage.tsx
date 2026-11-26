import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { menuItems, addToCart } = useCafe();

  // Find product, default to Iced Caramel Macchiato if id matches or menu-1
  const item =
    menuItems.find((m) => m.id === id || (id === 'iced-caramel-macchiato' && m.id === 'menu-1')) ||
    menuItems[0];

  // Options state
  const [size, setSize] = useState<'regular' | 'large'>('regular');
  const [temperature, setTemperature] = useState<'Dingin' | 'Hangat'>('Dingin');
  const [sweetness, setSweetness] = useState<string>('Normal (100%)');
  const [milk, setMilk] = useState<string>('Fresh Milk (Default)');
  const [extraShot, setExtraShot] = useState<boolean>(false);
  const [caramelDrizzle, setCaramelDrizzle] = useState<boolean>(false);
  const [vanillaSyrup, setVanillaSyrup] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto w-full px-4 py-16 text-center space-y-4">
        <h2 className="font-headline-md text-2xl font-bold text-primary">Menu Tidak Ditemukan</h2>
        <p className="font-body-md text-on-surface-variant max-w-md mx-auto">
          Menu yang Anda tuju mungkin sudah dipindahkan, habis, atau belum terdaftar di katalog.
        </p>
        <button
          onClick={() => navigate('/menu')}
          className="px-6 py-2.5 bg-primary text-on-primary rounded-xl font-label-md font-bold hover:opacity-90 transition-all shadow-md"
        >
          Kembali ke Menu
        </button>
      </div>
    );
  }

  // Calculate dynamic price
  const basePrice = item.price;
  let unitPrice = basePrice;
  if (size === 'large') unitPrice += 5000;
  if (milk === 'Oat Milk Oatly') unitPrice += 8000;
  if (milk === 'Almond Milk') unitPrice += 7000;
  if (extraShot) unitPrice += 6000;
  if (caramelDrizzle) unitPrice += 4000;
  if (vanillaSyrup) unitPrice += 3000;

  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    addToCart({
      menuItemId: item.id,
      name: `${item.name} (${size === 'large' ? 'Large 16oz' : 'Regular 12oz'})`,
      price: unitPrice,
      basePrice: item.price,
      quantity,
      temperature,
      sweetness,
      milk,
      extraShot,
      notes: notes.trim() || undefined,
      image: item.image,
    });
    navigate('/checkout');
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-28 pt-2">
      {/* Top Bar with Back Button */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center text-primary rounded-full hover:bg-surface-container transition-colors"
          type="button"
          aria-label="Kembali"
        >
          <span className="material-symbols-outlined text-[24px]">arrow_back</span>
        </button>
        <span className="font-headline-sm text-primary font-semibold">Rincian Menu</span>
        <div className="w-10"></div>
      </div>

      <div className="bg-surface-container-lowest rounded-3xl p-4 sm:p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-6">
        {/* Product Visual Banner */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-surface-container-high">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <span className="absolute top-3 left-3 px-3 py-1 bg-surface-bright/95 backdrop-blur-md rounded-full font-label-sm text-[11px] text-primary font-bold shadow-md">
            🌿 Handcrafted Specialty
          </span>
        </div>

        {/* Product Title & Tasting Notes */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-[12px] text-secondary font-bold uppercase tracking-wider">
              {item.categoryLabel} • {item.sku}
            </span>
            <span className="font-currency-display text-headline-md text-primary font-bold">
              Rp{unitPrice.toLocaleString('id-ID')}
            </span>
          </div>

          <h1 className="font-headline-lg text-primary text-[26px] sm:text-[32px] tracking-tight">
            {item.name}
          </h1>

          <p className="font-body-md text-on-surface-variant leading-relaxed">
            {item.description}
          </p>

          {item.tastingNotes && (
            <div className="p-3 bg-secondary-container/30 border border-secondary-container/60 rounded-xl flex items-start gap-2.5 mt-1">
              <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                psychiatry
              </span>
              <div>
                <p className="font-label-sm text-[11px] text-secondary font-bold uppercase tracking-wider">
                  Catatan Cita Rasa (Tasting Notes)
                </p>
                <p className="font-body-sm text-on-surface text-[13px] font-medium">
                  {item.tastingNotes}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Customization Options */}
        <div className="flex flex-col gap-6 pt-2 border-t border-surface-container-high">
          {/* 1. Size Selection */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="font-label-lg text-primary font-bold">Ukuran Cangkir (Size)</label>
              <span className="text-[11px] text-secondary font-medium">Pilih 1</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSize('regular')}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  size === 'regular'
                    ? 'border-primary bg-primary text-on-primary shadow-sm'
                    : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="font-label-md font-semibold">Regular (12 oz)</span>
                <span className={`text-[12px] mt-1 ${size === 'regular' ? 'text-primary-fixed-dim' : 'text-outline'}`}>
                  Standar
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSize('large')}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  size === 'large'
                    ? 'border-primary bg-primary text-on-primary shadow-sm'
                    : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="font-label-md font-semibold">Large (16 oz)</span>
                <span className={`text-[12px] mt-1 font-bold ${size === 'large' ? 'text-tertiary-fixed' : 'text-primary'}`}>
                  +Rp5.000
                </span>
              </button>
            </div>
          </div>

          {/* 2. Temperature Selection */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="font-label-lg text-primary font-bold">Suhu Minuman (Temperature)</label>
              <span className="text-[11px] text-secondary font-medium">Wajib</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTemperature('Dingin')}
                className={`p-3 rounded-2xl border flex items-center justify-center gap-2 font-label-md font-semibold transition-all ${
                  temperature === 'Dingin'
                    ? 'border-primary bg-primary text-on-primary shadow-sm'
                    : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">ac_unit</span>
                <span>Dingin / Es (Iced)</span>
              </button>
              <button
                type="button"
                onClick={() => setTemperature('Hangat')}
                className={`p-3 rounded-2xl border flex items-center justify-center gap-2 font-label-md font-semibold transition-all ${
                  temperature === 'Hangat'
                    ? 'border-primary bg-primary text-on-primary shadow-sm'
                    : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">local_fire_department</span>
                <span>Hangat / Panas (Hot)</span>
              </button>
            </div>
          </div>

          {/* 3. Milk Choice */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="font-label-lg text-primary font-bold">Pilihan Susu (Milk Choice)</label>
              <span className="text-[11px] text-secondary font-medium">Bisa Diganti</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { name: 'Fresh Milk (Default)', extra: 0 },
                { name: 'Oat Milk Oatly', extra: 8000 },
                { name: 'Almond Milk', extra: 7000 },
              ].map((m) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setMilk(m.name)}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    milk === m.name
                      ? 'border-primary bg-primary text-on-primary shadow-sm'
                      : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className="font-label-sm font-semibold">{m.name}</span>
                  <span className={`text-[12px] font-bold mt-1 ${milk === m.name ? 'text-primary-fixed-dim' : 'text-primary'}`}>
                    {m.extra > 0 ? `+Rp${m.extra.toLocaleString('id-ID')}` : 'Termasuk'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Sweetness Level */}
          <div className="flex flex-col gap-2.5">
            <label className="font-label-lg text-primary font-bold">Tingkat Kemanisan (Sweetness)</label>
            <div className="grid grid-cols-3 gap-2.5">
              {['Normal (100%)', 'Less Sweet (50%)', 'No Sugar (0%)'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSweetness(lvl)}
                  className={`p-2.5 rounded-xl border text-center font-label-sm font-semibold transition-all ${
                    sweetness === lvl
                      ? 'border-secondary bg-secondary text-white shadow-sm'
                      : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Toppings & Addons */}
          <div className="flex flex-col gap-2.5">
            <label className="font-label-lg text-primary font-bold">Ekstra Tambahan (Addons)</label>
            <div className="space-y-2">
              <label className="flex items-center justify-between p-3 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest cursor-pointer hover:bg-surface-container-low">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={extraShot}
                    onChange={(e) => setExtraShot(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-secondary"
                  />
                  <div>
                    <p className="font-label-sm font-bold text-on-surface">Ekstra Espresso Shot</p>
                    <p className="font-body-sm text-[11px] text-on-surface-variant">Intensitas kafein ganda</p>
                  </div>
                </div>
                <span className="font-currency-display text-primary font-bold text-[13px]">+Rp6.000</span>
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest cursor-pointer hover:bg-surface-container-low">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={caramelDrizzle}
                    onChange={(e) => setCaramelDrizzle(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-secondary"
                  />
                  <div>
                    <p className="font-label-sm font-bold text-on-surface">Ekstra Karamel Drizzle</p>
                    <p className="font-body-sm text-[11px] text-on-surface-variant">Saus karamel panggang artisanal</p>
                  </div>
                </div>
                <span className="font-currency-display text-primary font-bold text-[13px]">+Rp4.000</span>
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest cursor-pointer hover:bg-surface-container-low">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={vanillaSyrup}
                    onChange={(e) => setVanillaSyrup(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-secondary"
                  />
                  <div>
                    <p className="font-label-sm font-bold text-on-surface">Sirup Vanilla Alami</p>
                    <p className="font-body-sm text-[11px] text-on-surface-variant">Ekstrak vanilla murni</p>
                  </div>
                </div>
                <span className="font-currency-display text-primary font-bold text-[13px]">+Rp3.000</span>
              </label>
            </div>
          </div>

          {/* 6. Special Notes */}
          <div className="flex flex-col gap-2">
            <label className="font-label-lg text-primary font-bold">Catatan untuk Barista</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Es batu sedikit saja, dipisah, atau sedotan ramah lingkungan..."
              rows={2}
              className="w-full p-3 rounded-2xl border border-outline-variant/40 bg-surface-container-low font-body-sm text-body-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-secondary/40 transition-all resize-none"
            />
          </div>
        </div>
      </div>

      {/* Floating Bottom Bar: Quantity & Total Checkout Action */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-xl border-t border-surface-container-high p-4 shadow-[0_-8px_30px_rgba(65,35,17,0.1)]">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          {/* Quantity Stepper */}
          <div className="flex items-center gap-2 bg-surface-container-low p-1.5 rounded-full border border-outline-variant/30">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-8 h-8 rounded-full bg-white text-primary font-bold flex items-center justify-center hover:bg-surface-container transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">remove</span>
            </button>
            <span className="font-label-lg font-bold text-primary w-6 text-center">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 rounded-full bg-white text-primary font-bold flex items-center justify-center hover:bg-surface-container transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
            </button>
          </div>

          {/* Add to Cart Button with Price */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 py-3.5 px-6 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-lg font-bold flex items-center justify-between shadow-md active:scale-98 transition-all"
          >
            <span className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              <span>Tambah ke Keranjang</span>
            </span>
            <span className="font-currency-display text-tertiary-fixed font-bold">
              Rp{totalPrice.toLocaleString('id-ID')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
