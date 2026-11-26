import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { PaymentMethod, ServiceType } from '../../types';

export const CartCheckoutPage: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    createOrder,
    tables,
    settings,
    addToast,
  } = useCafe();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [serviceType, setServiceType] = useState<ServiceType>('dine-in');
  const [selectedTable, setSelectedTable] = useState<string>('Meja 04');
  const [customerName, setCustomerName] = useState<string>(currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState<string>(currentUser?.phone || '');
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [voucherCode, setVoucherCode] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [appliedVoucher, setAppliedVoucher] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [showQrisModal, setShowQrisModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [completedOrderNum, setCompletedOrderNum] = useState<string | null>(null);

  // Financial Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * (settings.taxPercent / 100));
  const serviceCharge = serviceType === 'dine-in' ? Math.round(subtotal * (settings.servicePercent / 100)) : 0;
  const total = Math.max(0, subtotal + tax + serviceCharge - discountAmount);

  const handleApplyVoucher = () => {
    if (voucherCode.trim().toUpperCase() === 'BLOOM20') {
      const discount = Math.round(subtotal * 0.2);
      setDiscountAmount(discount);
      setAppliedVoucher('BLOOM20 (Diskon 20%)');
      addToast({
        type: 'success',
        title: 'Voucher Berhasil Digunakan!',
        message: `Hemat Rp${discount.toLocaleString('id-ID')} dengan promo BLOOM20.`,
      });
    } else {
      addToast({
        type: 'error',
        title: 'Voucher Tidak Valid',
        message: 'Kode voucher salah atau kedaluwarsa. Gunakan BLOOM20.',
      });
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      addToast({
        type: 'warning',
        title: 'Keranjang Kosong',
        message: 'Silakan pilih menu terlebih dahulu sebelum checkout.',
      });
      return;
    }

    if (!customerName.trim()) {
      addToast({
        type: 'warning',
        title: 'Nama Pemesan Wajib Diisi',
        message: 'Mohon cantumkan nama pemesan untuk kemudahan panggilan sajian.',
      });
      return;
    }

    if (paymentMethod === 'qris') {
      setShowQrisModal(true);
      return;
    }

    processOrderCreation();
  };

  const processOrderCreation = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      const newOrder = createOrder({
        customerId: currentUser?.role === 'customer' ? currentUser.id : undefined,
        customerName,
        customerPhone,
        tableNumber: serviceType === 'dine-in' ? selectedTable : undefined,
        serviceType,
        items: cart,
        paymentMethod,
        notes: orderNotes.trim() || undefined,
        discount: discountAmount,
      });

      setIsSubmitting(false);
      setShowQrisModal(false);
      setCompletedOrderNum(newOrder.orderNumber);
    }, 800);
  };

  if (completedOrderNum) {
    return (
      <div className="max-w-2xl mx-auto w-full px-4 py-16 flex flex-col items-center text-center gap-6">
        <div className="w-20 h-20 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shadow-md animate-bounce">
          <span className="material-symbols-outlined text-[44px]">check_circle</span>
        </div>
        <div>
          <span className="px-3.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-[12px] font-bold uppercase tracking-wider">
            Pesanan Dikonfirmasi &amp; Lunas
          </span>
          <h1 className="font-headline-lg text-primary text-[32px] mt-2">
            Terima Kasih, {customerName}!
          </h1>
          <p className="font-body-md text-on-surface-variant max-w-md mx-auto mt-2">
            Pesanan dengan nomor nota <strong className="text-primary font-mono">{completedOrderNum}</strong> telah masuk ke sistem Kitchen Display Barista dan segera disiapkan.
          </p>
        </div>

        <div className="w-full bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 text-left flex flex-col gap-3 shadow-sm">
          <div className="flex justify-between text-body-sm pb-2 border-b border-surface-container-high">
            <span className="text-on-surface-variant">Layanan:</span>
            <span className="font-bold text-primary capitalize">{serviceType} ({serviceType === 'dine-in' ? selectedTable : 'Takeaway'})</span>
          </div>
          <div className="flex justify-between text-body-sm pb-2 border-b border-surface-container-high">
            <span className="text-on-surface-variant">Metode Pembayaran:</span>
            <span className="font-bold text-secondary uppercase">{paymentMethod}</span>
          </div>
          <div className="flex justify-between text-label-lg font-bold">
            <span className="text-primary">Total Pembayaran:</span>
            <span className="text-primary font-currency-display">Rp{total.toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 w-full">
          <Link
            to={currentUser?.role === 'customer' ? '/customer/orders' : '/login'}
            className="flex-1 max-w-xs py-3 px-6 rounded-full bg-primary text-on-primary font-label-lg font-bold hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            {currentUser?.role === 'customer' ? 'Lacak Pesanan Saya' : 'Masuk untuk Lacak Pesanan'}
          </Link>
          <button
            onClick={() => {
              setCompletedOrderNum(null);
              navigate('/menu');
            }}
            className="flex-1 max-w-xs py-3 px-6 rounded-full bg-surface-container-low text-primary font-label-lg font-bold hover:bg-surface-container transition-all"
          >
            Pesan Menu Lainnya
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16 flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
            <span className="material-symbols-outlined text-[18px]">local_cafe</span>
          </div>
          <div>
            <p className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
              Brew &amp; Bloom Sanctuary
            </p>
            <h1 className="font-headline-sm sm:font-headline-md text-primary font-semibold">
              Konfirmasi Keranjang &amp; Checkout
            </h1>
          </div>
        </div>
        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-label-md text-label-md flex items-center gap-1 font-bold">
          <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
          {cart.length} Menu
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="py-16 bg-surface-container-lowest rounded-3xl p-8 border border-outline-variant/30 text-center flex flex-col items-center justify-center gap-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-outline">
            <span className="material-symbols-outlined text-[36px]">remove_shopping_cart</span>
          </div>
          <div>
            <h3 className="font-headline-sm text-primary font-semibold">Keranjang Belanja Masih Kosong</h3>
            <p className="font-body-sm text-on-surface-variant max-w-sm mt-1">
              Pilih seduhan kopi atau pastry hangat favoritmu untuk melengkapi jeda santaimu.
            </p>
          </div>
          <Link
            to="/menu"
            className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-all shadow-sm"
          >
            Buka Katalog Menu
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Order Preferences & Items (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* 1. Service Type Selector */}
            <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant flex items-center gap-1.5 font-bold">
                  <span className="material-symbols-outlined text-[18px] text-secondary">storefront</span>
                  Metode Pemesanan
                </span>
                <span className="font-label-sm text-label-sm text-secondary">Estimasi 10-15 Menit</span>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 bg-surface-container rounded-full">
                <button
                  type="button"
                  onClick={() => setServiceType('dine-in')}
                  className={`py-2 px-3 rounded-full font-label-md text-label-md transition-all flex items-center justify-center gap-1.5 ${
                    serviceType === 'dine-in'
                      ? 'bg-primary text-on-primary font-bold shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">restaurant</span>
                  Dine-in (Di Tempat)
                </button>
                <button
                  type="button"
                  onClick={() => setServiceType('takeaway')}
                  className={`py-2 px-3 rounded-full font-label-md text-label-md transition-all flex items-center justify-center gap-1.5 ${
                    serviceType === 'takeaway'
                      ? 'bg-primary text-on-primary font-bold shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">takeout_dining</span>
                  Takeaway (Bawa Pulang)
                </button>
              </div>

              {/* Table Picker if Dine-in */}
              {serviceType === 'dine-in' && (
                <div className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-secondary/15 flex items-center justify-center text-secondary shrink-0">
                      <span className="material-symbols-outlined text-[18px]">table_restaurant</span>
                    </div>
                    <div>
                      <p className="font-label-sm text-[11px] text-on-surface-variant">Nomor Meja</p>
                      <select
                        value={selectedTable}
                        onChange={(e) => setSelectedTable(e.target.value)}
                        className="bg-transparent font-label-lg font-bold text-primary focus:outline-none cursor-pointer"
                      >
                        {tables.map((t) => (
                          <option key={t.id} value={t.number}>
                            {t.number} ({t.zoneLabel}) - {t.capacity} Kursi
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <span className="text-[11px] text-secondary font-semibold bg-secondary-fixed px-2 py-0.5 rounded-full">
                    Terpilih
                  </span>
                </div>
              )}
            </div>

            {/* 2. Customer Contact Form */}
            <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-3">
              <span className="font-label-md text-label-md text-on-surface-variant flex items-center gap-1.5 font-bold">
                <span className="material-symbols-outlined text-[18px] text-secondary">person_pin</span>
                Data Kontak Pemesan
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                    Nama Pemesan *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Anda..."
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                    No. WhatsApp (Notifikasi Sajian)
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="font-label-sm text-[11px] text-on-surface-variant mb-1 block">
                  Catatan Khusus untuk Dapur / Barista
                </label>
                <input
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Contoh: Es batu sedikit, croissant dihangatkan..."
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            {/* 3. Items List in Cart */}
            <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
                <span className="font-label-md text-primary font-bold">Daftar Menu Pilihan</span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-error font-label-sm text-[11px] hover:underline flex items-center gap-0.5"
                >
                  <span className="material-symbols-outlined text-[14px]">delete</span>
                  Kosongkan
                </button>
              </div>

              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="p-3 bg-surface-container-low rounded-xl flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-lg object-cover bg-surface-container-high shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <h4 className="font-label-md font-bold text-primary truncate">{item.name}</h4>
                        <p className="font-currency-display text-primary font-semibold text-[13px]">
                          Rp{item.price.toLocaleString('id-ID')}
                        </p>
                        {/* Options pills */}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.temperature && (
                            <span className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant text-[10px]">
                              {item.temperature}
                            </span>
                          )}
                          {item.sweetness && (
                            <span className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant text-[10px]">
                              {item.sweetness}
                            </span>
                          )}
                          {item.milk && (
                            <span className="px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container text-[10px] font-semibold">
                              {item.milk}
                            </span>
                          )}
                          {item.notes && (
                            <span className="px-1.5 py-0.5 rounded bg-surface-container text-outline text-[10px] italic">
                              "{item.notes}"
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-full border border-outline-variant/30 shadow-sm">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartId, item.quantity - 1)}
                          className="w-5 h-5 flex items-center justify-center text-primary hover:bg-surface-container rounded-full"
                        >
                          <span className="material-symbols-outlined text-[14px]">remove</span>
                        </button>
                        <span className="font-label-sm font-bold text-primary text-[12px] w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartId, item.quantity + 1)}
                          className="w-5 h-5 flex items-center justify-center text-primary hover:bg-surface-container rounded-full"
                        >
                          <span className="material-symbols-outlined text-[14px]">add</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartId)}
                        className="text-outline hover:text-error text-[11px] flex items-center gap-0.5 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]">close</span>
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Voucher, Payment & Summary (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Voucher Code Box */}
            <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-2.5">
              <span className="font-label-md text-primary font-bold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-tertiary">confirmation_number</span>
                Kode Voucher Promo
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value)}
                  placeholder="Ketik BLOOM20..."
                  className="flex-1 px-3 py-2 rounded-xl bg-surface-container-low uppercase tracking-wider font-mono text-body-sm border border-outline-variant/30 focus:outline-none focus:bg-white"
                />
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="px-4 py-2 bg-secondary text-white rounded-xl font-label-sm font-bold hover:bg-secondary/90 transition-all shrink-0"
                >
                  Gunakan
                </button>
              </div>
              {appliedVoucher && (
                <div className="p-2 rounded-lg bg-secondary-container/40 text-on-secondary-container text-[11px] font-semibold flex items-center justify-between">
                  <span>✓ {appliedVoucher}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedVoucher(null);
                      setDiscountAmount(0);
                      setVoucherCode('');
                    }}
                    className="text-error hover:underline"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>

            {/* Payment Method Selector */}
            <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-3">
              <span className="font-label-md text-primary font-bold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-primary">payments</span>
                Metode Pembayaran
              </span>

              <div className="space-y-2">
                {[
                  { id: 'qris', name: 'QRIS (Semua E-Wallet / Mobile Banking)', icon: 'qr_code_scanner', badge: 'Instan' },
                  { id: 'kasir', name: 'Bayar Tunai di Kasir POS', icon: 'point_of_sale' },
                  { id: 'va', name: 'Virtual Account Bank (BCA / Mandiri)', icon: 'account_balance' },
                  { id: 'ewallet', name: 'GoPay / OVO / ShopeePay', icon: 'account_balance_wallet' },
                ].map((p) => (
                  <label
                    key={p.id}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === p.id
                        ? 'border-primary bg-primary/5 shadow-sm font-semibold'
                        : 'border-outline-variant/30 bg-surface-container-low hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === p.id}
                        onChange={() => setPaymentMethod(p.id as PaymentMethod)}
                        className="w-4 h-4 text-primary focus:ring-secondary"
                      />
                      <span className="material-symbols-outlined text-[20px] text-primary">
                        {p.icon}
                      </span>
                      <span className="font-label-sm text-on-surface text-[12px]">{p.name}</span>
                    </div>
                    {p.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed">
                        {p.badge}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>

            {/* Order Price Breakdown */}
            <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col gap-3">
              <span className="font-label-md text-primary font-bold">Rincian Pembayaran</span>
              <div className="space-y-2 text-body-sm text-[13px] text-on-surface-variant">
                <div className="flex justify-between">
                  <span>Subtotal Pesanan</span>
                  <span className="text-primary font-medium">Rp{subtotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pajak Restoran ({settings.taxPercent}%)</span>
                  <span className="text-primary font-medium">Rp{tax.toLocaleString('id-ID')}</span>
                </div>
                {serviceType === 'dine-in' && (
                  <div className="flex justify-between">
                    <span>Service Charge ({settings.servicePercent}%)</span>
                    <span className="text-primary font-medium">Rp{serviceCharge.toLocaleString('id-ID')}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex justify-between text-secondary font-semibold">
                    <span>Potongan Voucher Promo</span>
                    <span>-Rp{discountAmount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-surface-container-high flex justify-between font-label-lg font-bold text-[16px] text-primary">
                  <span>Total Tagihan</span>
                  <span className="font-currency-display text-primary text-[18px]">
                    Rp{total.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Confirm Button */}
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-lg font-bold flex items-center justify-center gap-2 shadow-md active:scale-98 transition-all mt-2"
              >
                {isSubmitting ? (
                  <span>Memproses Pesanan...</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">lock</span>
                    <span>Konfirmasi &amp; Bayar Pesanan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QRIS Interactive Payment Simulation Modal */}
      {showQrisModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-outline-variant/30 flex flex-col items-center text-center gap-4 animate-scale-up">
            <div className="flex items-center justify-between w-full">
              <span className="font-label-sm text-secondary font-bold uppercase tracking-wider">
                Pembayaran Instan
              </span>
              <button
                type="button"
                onClick={() => setShowQrisModal(false)}
                className="text-outline hover:text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[32px]">qr_code_2</span>
            </div>

            <div>
              <h3 className="font-headline-sm text-primary font-semibold">Pindai QRIS Standar</h3>
              <p className="font-body-sm text-[12px] text-on-surface-variant mt-1">
                Gunakan BCA Mobile, Livin, GoPay, OVO, atau aplikasi perbankan apa pun.
              </p>
            </div>

            {/* Simulated QR Code Box */}
            <div className="p-4 bg-white rounded-2xl shadow-inner border border-surface-container-high flex flex-col items-center">
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=BREW_BLOOM_CAFE_ORDER_PAYMENT"
                alt="QRIS Code"
                className="w-44 h-44 object-contain"
              />
              <span className="font-label-sm text-[11px] text-outline mt-2">NMID: ID1020088992120</span>
            </div>

            <div className="w-full p-2.5 rounded-xl bg-surface-container-low flex justify-between items-center text-body-sm">
              <span className="text-on-surface-variant">Total Nominal:</span>
              <span className="font-currency-display font-bold text-primary text-[16px]">
                Rp{total.toLocaleString('id-ID')}
              </span>
            </div>

            <button
              type="button"
              onClick={processOrderCreation}
              disabled={isSubmitting}
              className="w-full py-3 rounded-full bg-secondary text-white font-label-md font-bold hover:bg-secondary/90 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>Simulasi: Pembayaran Berhasil</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
