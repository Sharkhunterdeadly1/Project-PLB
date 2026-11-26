import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  CreditCard,
  QrCode,
  Banknote,
  Split,
  CheckCircle2,
  X,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { CartItem, MenuCategory, MenuItem, Order, PaymentMethod, ServiceType, SplitPaymentDetail } from '../../types';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

export const CashierPosPage: React.FC = () => {
  const { currentUser, hasPermission } = useAuth();
  const { menuItems, tables, settings, createOrder, activeShift, addToast } = useCafe();

  const [category, setCategory] = useState<MenuCategory>('all');
  const [search, setSearch] = useState('');
  const [posCart, setPosCart] = useState<CartItem[]>([]);
  const [serviceType, setServiceType] = useState<ServiceType>('dine-in');
  const [tableNumber, setTableNumber] = useState<string>('Meja 02');
  const [customerName, setCustomerName] = useState<string>('Tamu Walk-in');
  const [customerPhone, setCustomerPhone] = useState<string>('-');
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [splitMethod1, setSplitMethod1] = useState<Exclude<PaymentMethod, 'split'>>('cash');
  const [splitAmount1, setSplitAmount1] = useState<number>(0);
  const [splitMethod2, setSplitMethod2] = useState<Exclude<PaymentMethod, 'split'>>('qris');

  // Modifier Modal
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [modTemp, setModTemp] = useState<'Dingin' | 'Hangat'>('Dingin');
  const [modSweet, setModSweet] = useState('Normal (100%)');
  const [modMilk, setModMilk] = useState('Fresh Milk (Default)');
  const [modMilkPrice, setModMilkPrice] = useState(0);
  const [modExtraShot, setModExtraShot] = useState(false);
  const [modNotes, setModNotes] = useState('');

  // Receipt Modal
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const isCashier = currentUser?.role === 'cashier';
  const maxAllowedDiscount = isCashier ? 15 : 100;

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchCat = category === 'all' || item.category === category;
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.sku.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menuItems, category, search]);

  const subtotal = posCart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discountAmount = Math.round(subtotal * (discountPercent / 100));
  const tax = Math.round(subtotal * (settings.taxPercent / 100));
  const serviceCharge = serviceType === 'dine-in' ? Math.round(subtotal * (settings.servicePercent / 100)) : 0;
  const grandTotal = Math.max(0, subtotal + tax + serviceCharge - discountAmount);
  const cashChange = Math.max(0, cashReceived - grandTotal);

  const openItemCustomizer = (item: MenuItem) => {
    if (!item.available) {
      addToast({ type: 'warning', title: 'Stok Habis', message: `${item.name} sedang tidak tersedia.` });
      return;
    }
    if (item.options) {
      setCustomizingItem(item);
      setModTemp(item.options.temperatures?.[0] || 'Dingin');
      setModSweet(item.options.sweetnessLevels?.[0] || 'Normal (100%)');
      const defMilk = item.options.milkOptions?.[0];
      setModMilk(defMilk?.name || 'Fresh Milk (Default)');
      setModMilkPrice(defMilk?.price || 0);
      setModExtraShot(false);
      setModNotes('');
    } else {
      addDirectToPosCart(item);
    }
  };

  const addDirectToPosCart = (item: MenuItem) => {
    setPosCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === item.id && !c.temperature && !c.milk && !c.extraShot && !c.notes);
      if (existing) {
        return prev.map((c) => (c.cartId === existing.cartId ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [
        ...prev,
        {
          cartId: 'pos-' + Date.now() + Math.random().toString(36).slice(2, 5),
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          basePrice: item.price,
          quantity: 1,
          image: item.image,
        },
      ];
    });
  };

  const handleConfirmCustomizer = () => {
    if (!customizingItem) return;
    const shotPrice = modExtraShot ? customizingItem.options?.extraEspressoPrice || 6000 : 0;
    const finalUnitPrice = customizingItem.price + modMilkPrice + shotPrice;
    setPosCart((prev) => [
      ...prev,
      {
        cartId: 'pos-' + Date.now() + Math.random().toString(36).slice(2, 5),
        menuItemId: customizingItem.id,
        name: customizingItem.name,
        price: finalUnitPrice,
        basePrice: customizingItem.price,
        quantity: 1,
        temperature: modTemp,
        sweetness: modSweet,
        milk: modMilk,
        extraShot: modExtraShot,
        notes: modNotes.trim() || undefined,
        image: customizingItem.image,
      },
    ]);
    setCustomizingItem(null);
  };

  const updateQty = (cartId: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((c) => (c.cartId === cartId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handleDiscountChange = (val: number) => {
    const clamped = Math.max(0, Math.min(maxAllowedDiscount, val));
    if (val > maxAllowedDiscount) {
      addToast({
        type: 'warning',
        title: 'Batas Diskon Kasir',
        message: `Kasir maksimal memberikan diskon ${maxAllowedDiscount}%. Diskon lebih besar memerlukan otorisasi Owner.`,
      });
    }
    setDiscountPercent(clamped);
  };

  const handleProcessPayment = () => {
    if (posCart.length === 0) {
      addToast({ type: 'warning', title: 'Keranjang POS Kosong', message: 'Pilih minimal 1 menu terlebih dahulu.' });
      return;
    }

    if (paymentMethod === 'cash' && cashReceived < grandTotal) {
      addToast({ type: 'error', title: 'Uang Tunai Kurang', message: 'Nominal uang diterima kurang dari Grand Total.' });
      return;
    }

    let splitDetails: SplitPaymentDetail[] | undefined;
    if (paymentMethod === 'split') {
      if (splitAmount1 <= 0 || splitAmount1 >= grandTotal) {
        addToast({
          type: 'error',
          title: 'Nominal Split Tidak Valid',
          message: 'Nominal pembayaran pertama harus lebih dari 0 dan kurang dari Grand Total.',
        });
        return;
      }
      splitDetails = [
        { method: splitMethod1, amount: splitAmount1 },
        { method: splitMethod2, amount: grandTotal - splitAmount1 },
      ];
    }

    const created = createOrder({
      customerName: customerName.trim() || 'Tamu Walk-in',
      customerPhone: customerPhone.trim() || '-',
      tableNumber: serviceType === 'dine-in' ? tableNumber : undefined,
      serviceType,
      items: posCart,
      paymentMethod,
      splitPayments: splitDetails,
      cashReceived: paymentMethod === 'cash' ? cashReceived : undefined,
      cashChange: paymentMethod === 'cash' ? cashChange : undefined,
      notes: orderNotes.trim() || undefined,
      discount: discountAmount,
    });

    setReceiptOrder(created);
    setPosCart([]);
    setOrderNotes('');
    setDiscountPercent(0);
    setCashReceived(0);
  };

  return (
    <DashboardLayout role={currentUser?.role || 'cashier'}>
      <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-4">
        {!activeShift && isCashier && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Perhatian:</strong> Shift kasir belum dibuka. Buka shift di menu Shift agar transaksi tunai terekonsiliasi otomatis.
              </span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT: Product Catalog (7 Cols) */}
          <div className="xl:col-span-7 space-y-4">
            <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-headline-sm text-xl font-bold text-primary">Terminal Kasir (POS)</h1>
                  <p className="text-xs text-on-surface-variant">Pilih menu untuk ditambahkan ke keranjang transaksi</p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari menu atau SKU..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'coffee', label: 'Coffee' },
                  { id: 'non-coffee', label: 'Non-Coffee' },
                  { id: 'artisan-tea', label: 'Artisan Tea' },
                  { id: 'pastry', label: 'Pastry' },
                  { id: 'food', label: 'Food' },
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id as MenuCategory)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 ${
                      category === c.id
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredMenu.map((item) => (
                <button
                  key={item.id}
                  onClick={() => openItemCustomizer(item)}
                  disabled={!item.available}
                  className={`text-left bg-surface-container-lowest border rounded-2xl p-3 transition-all flex flex-col justify-between gap-2 ${
                    item.available
                      ? 'border-outline-variant/40 hover:border-primary hover:shadow-md active:scale-[0.98]'
                      : 'border-outline-variant/20 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <div className="relative h-28 rounded-xl overflow-hidden bg-surface-container mb-2.5">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      {!item.available && (
                        <span className="absolute inset-0 bg-black/60 text-white text-xs font-bold flex items-center justify-center">
                          Stok Habis
                        </span>
                      )}
                      {item.options && item.available && (
                        <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-black/60 text-white text-[9px] font-bold">
                          Custom
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-primary line-clamp-2 leading-snug">{item.name}</p>
                    <p className="text-[10px] text-on-surface-variant mt-0.5">{item.categoryLabel}</p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono font-bold text-xs text-primary">{formatPrice(item.price)}</span>
                    <span className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: POS Cart & Payment Checkout (5 Cols) */}
          <div className="xl:col-span-5 bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-5 shadow-md space-y-4 sticky top-20">
            <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
              <div>
                <h2 className="font-bold text-base text-primary">Nota Transaksi Aktif</h2>
                <p className="text-[11px] text-on-surface-variant">Kasir: {currentUser?.name}</p>
              </div>
              {posCart.length > 0 && (
                <button
                  onClick={() => setPosCart([])}
                  className="text-xs font-semibold text-error hover:underline"
                >
                  Kosongkan
                </button>
              )}
            </div>

            {/* Service Type & Customer Info */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="col-span-2 flex gap-2">
                {(['dine-in', 'takeaway'] as ServiceType[]).map((srv) => (
                  <button
                    key={srv}
                    type="button"
                    onClick={() => setServiceType(srv)}
                    className={`flex-1 py-2 rounded-xl font-bold capitalize border transition-all ${
                      serviceType === srv
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30'
                    }`}
                  >
                    {srv}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama Pelanggan"
                className="px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30"
              />
              {serviceType === 'dine-in' ? (
                <select
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 font-semibold"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.number}>
                      {t.number} ({t.status})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="No. HP (Opsional)"
                  className="px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30"
                />
              )}
            </div>

            {/* Cart Items */}
            <div className="max-h-56 overflow-y-auto divide-y divide-outline-variant/20 border border-outline-variant/30 rounded-2xl p-2 bg-surface-container-low/40">
              {posCart.length === 0 ? (
                <p className="text-xs text-on-surface-variant py-8 text-center">
                  Belum ada item di keranjang POS.
                </p>
              ) : (
                posCart.map((c) => (
                  <div key={c.cartId} className="py-2 px-1 flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-primary truncate">{c.name}</p>
                      {(c.temperature || c.milk || c.extraShot || c.notes) && (
                        <p className="text-[10px] text-on-surface-variant">
                          {[c.temperature, c.milk, c.extraShot ? '+Extra Shot' : '', c.notes]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                      )}
                      <p className="font-mono text-[11px] text-secondary font-semibold mt-0.5">
                        {formatPrice(c.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => updateQty(c.cartId, -1)}
                        className="w-6 h-6 rounded-lg bg-white border border-outline-variant/40 flex items-center justify-center hover:bg-surface-container"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-bold">{c.quantity}</span>
                      <button
                        onClick={() => updateQty(c.cartId, 1)}
                        className="w-6 h-6 rounded-lg bg-white border border-outline-variant/40 flex items-center justify-center hover:bg-surface-container"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setPosCart((prev) => prev.filter((x) => x.cartId !== c.cartId))}
                        className="p-1 text-error hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Order Notes & Discount */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Catatan pesanan untuk barista..."
                className="px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30"
              />
              {hasPermission('pos:discount') && (
                <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant/30 rounded-xl px-3 py-1.5">
                  <span className="text-[11px] font-semibold text-on-surface-variant shrink-0">
                    Diskon (%) {isCashier ? 'Max 15%' : ''}:
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={maxAllowedDiscount}
                    value={discountPercent}
                    onChange={(e) => handleDiscountChange(Number(e.target.value))}
                    className="w-full bg-transparent font-mono font-bold text-right focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-1 text-xs border-t border-outline-variant/30 pt-3">
              <div className="flex justify-between text-on-surface-variant">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-on-surface-variant">
                <span>Pajak ({settings.taxPercent}%)</span>
                <span className="font-mono">{formatPrice(tax)}</span>
              </div>
              {serviceCharge > 0 && (
                <div className="flex justify-between text-on-surface-variant">
                  <span>Service Charge ({settings.servicePercent}%)</span>
                  <span className="font-mono">{formatPrice(serviceCharge)}</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Diskon ({discountPercent}%)</span>
                  <span className="font-mono">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-primary pt-2 border-t border-outline-variant/30">
                <span>Grand Total</span>
                <span className="font-mono">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-primary">Metode Pembayaran</p>
              <div className="grid grid-cols-5 gap-1.5 text-[11px]">
                {[
                  { id: 'cash', label: 'Tunai', icon: Banknote },
                  { id: 'qris', label: 'QRIS', icon: QrCode },
                  { id: 'card', label: 'Kartu', icon: CreditCard },
                  { id: 'ewallet', label: 'E-Wallet', icon: CreditCard },
                  { id: 'split', label: 'Split', icon: Split },
                ].map((pm) => {
                  const Icon = pm.icon;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(pm.id as PaymentMethod);
                        if (pm.id === 'cash' && cashReceived < grandTotal) setCashReceived(grandTotal);
                        if (pm.id === 'split') setSplitAmount1(Math.round(grandTotal / 2));
                      }}
                      className={`py-2 px-1 rounded-xl border font-semibold flex flex-col items-center gap-1 transition-all ${
                        paymentMethod === pm.id
                          ? 'bg-primary text-on-primary border-primary shadow-sm'
                          : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{pm.label}</span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'cash' && (
                <div className="p-3 rounded-xl bg-surface-container-low space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-primary">Uang Diterima:</span>
                    <input
                      type="number"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(Number(e.target.value))}
                      className="w-36 px-2.5 py-1.5 rounded-lg bg-white border border-outline-variant/40 font-mono font-bold text-right"
                    />
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {[grandTotal, 50000, 100000, 150000, 200000].map((amt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCashReceived(amt)}
                        className="px-2 py-1 rounded-lg bg-white border border-outline-variant/40 text-[10px] font-bold hover:bg-primary hover:text-white"
                      >
                        {i === 0 ? 'Uang Pas' : formatPrice(amt)}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-between font-bold text-emerald-700 pt-1 border-t border-outline-variant/30">
                    <span>Kembalian:</span>
                    <span className="font-mono">{formatPrice(cashChange)}</span>
                  </div>
                </div>
              )}

              {paymentMethod === 'split' && (
                <div className="p-3 rounded-xl bg-surface-container-low space-y-2 text-xs">
                  <p className="font-bold text-primary">Pembayaran Terpisah (Split Payment)</p>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={splitMethod1}
                      onChange={(e) => setSplitMethod1(e.target.value as any)}
                      className="px-2 py-1.5 rounded-lg bg-white border border-outline-variant/40 font-semibold"
                    >
                      <option value="cash">Tunai</option>
                      <option value="qris">QRIS</option>
                      <option value="card">Kartu EDC</option>
                    </select>
                    <input
                      type="number"
                      value={splitAmount1}
                      onChange={(e) => setSplitAmount1(Number(e.target.value))}
                      className="px-2 py-1.5 rounded-lg bg-white border border-outline-variant/40 font-mono font-bold text-right"
                    />
                  </div>
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span>Sisa via {splitMethod2.toUpperCase()}:</span>
                    <select
                      value={splitMethod2}
                      onChange={(e) => setSplitMethod2(e.target.value as any)}
                      className="px-2 py-1 rounded-lg bg-white border border-outline-variant/40 font-semibold"
                    >
                      <option value="qris">QRIS</option>
                      <option value="card">Kartu EDC</option>
                      <option value="ewallet">E-Wallet</option>
                      <option value="cash">Tunai</option>
                    </select>
                    <span className="font-mono font-bold text-primary">
                      {formatPrice(Math.max(0, grandTotal - splitAmount1))}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleProcessPayment}
              disabled={posCart.length === 0}
              className="w-full py-3.5 rounded-2xl bg-primary hover:bg-primary-container disabled:opacity-50 text-on-primary font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Proses Pembayaran &amp; Kirim ke Barista</span>
            </button>
          </div>
        </div>
      </div>

      {/* Item Customization Modal */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/40 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-lg font-bold text-primary">{customizingItem.name}</h3>
              <button onClick={() => setCustomizingItem(null)} className="p-1 rounded-full hover:bg-surface-container">
                <X className="w-5 h-5" />
              </button>
            </div>

            {customizingItem.options?.temperatures && (
              <div>
                <p className="text-xs font-bold text-primary mb-1.5">Suhu</p>
                <div className="flex gap-2">
                  {customizingItem.options.temperatures.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setModTemp(t)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                        modTemp === t ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low border-outline-variant/30'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {customizingItem.options?.sweetnessLevels && (
              <div>
                <p className="text-xs font-bold text-primary mb-1.5">Tingkat Manis</p>
                <div className="flex flex-wrap gap-2">
                  {customizingItem.options.sweetnessLevels.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setModSweet(s)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                        modSweet === s ? 'bg-secondary text-on-secondary border-secondary' : 'bg-surface-container-low border-outline-variant/30'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {customizingItem.options?.milkOptions && (
              <div>
                <p className="text-xs font-bold text-primary mb-1.5">Pilihan Susu</p>
                <div className="space-y-1.5">
                  {customizingItem.options.milkOptions.map((m) => (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => {
                        setModMilk(m.name);
                        setModMilkPrice(m.price);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border flex justify-between ${
                        modMilk === m.name ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-container-low border-outline-variant/30'
                      }`}
                    >
                      <span>{m.name}</span>
                      <span>{m.price > 0 ? `+${formatPrice(m.price)}` : 'Gratis'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {customizingItem.options?.extraEspressoPrice && (
              <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 cursor-pointer text-xs">
                <span className="font-bold text-primary">+ Extra Espresso Shot</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono">+{formatPrice(customizingItem.options.extraEspressoPrice)}</span>
                  <input
                    type="checkbox"
                    checked={modExtraShot}
                    onChange={(e) => setModExtraShot(e.target.checked)}
                    className="w-4 h-4"
                  />
                </div>
              </label>
            )}

            <input
              type="text"
              value={modNotes}
              onChange={(e) => setModNotes(e.target.value)}
              placeholder="Catatan khusus item (misal: less ice)..."
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs"
            />

            <button
              type="button"
              onClick={handleConfirmCustomizer}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-bold text-sm hover:bg-primary-container"
            >
              Tambahkan ke Nota
            </button>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-outline-variant/40 space-y-4">
            <div className="text-center border-b border-dashed border-slate-300 pb-3">
              <h3 className="font-headline-sm font-bold text-lg text-primary">{settings.storeName}</h3>
              <p className="text-[11px] text-slate-500">{settings.address}</p>
              <p className="text-xs font-mono font-bold text-primary mt-2">{receiptOrder.orderNumber}</p>
              <p className="text-[11px] text-slate-500">
                {receiptOrder.createdAt} • Kasir: {receiptOrder.cashierName}
              </p>
            </div>

            <div className="space-y-1.5 text-xs border-b border-dashed border-slate-300 pb-3">
              {receiptOrder.items.map((it) => (
                <div key={it.cartId} className="flex justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {it.quantity}x {it.name}
                    </p>
                    {(it.temperature || it.milk) && (
                      <p className="text-[10px] text-slate-500">
                        {[it.temperature, it.milk].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="font-mono">{formatPrice(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(receiptOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Pajak ({settings.taxPercent}%)</span>
                <span className="font-mono">{formatPrice(receiptOrder.tax)}</span>
              </div>
              {receiptOrder.serviceCharge > 0 && (
                <div className="flex justify-between">
                  <span>Service Charge</span>
                  <span className="font-mono">{formatPrice(receiptOrder.serviceCharge)}</span>
                </div>
              )}
              {receiptOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Diskon</span>
                  <span className="font-mono">-{formatPrice(receiptOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-sm pt-1 border-t border-slate-200">
                <span>TOTAL ({receiptOrder.paymentMethod.toUpperCase()})</span>
                <span className="font-mono">{formatPrice(receiptOrder.total)}</span>
              </div>
              {receiptOrder.cashReceived !== undefined && (
                <>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>Tunai</span>
                    <span className="font-mono">{formatPrice(receiptOrder.cashReceived)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>Kembalian</span>
                    <span className="font-mono">{formatPrice(receiptOrder.cashChange || 0)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Cetak Struk
              </button>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="px-4 py-2.5 rounded-xl bg-surface-container text-primary text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default CashierPosPage;
