import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  MenuItem,
  CartItem,
  Order,
  OrderStatus,
  TableItem,
  TableReservation,
  Staff,
  VoidAuditLog,
  CafeSettings,
  ToastMessage,
  ServiceType,
  PaymentMethod,
  SplitPaymentDetail,
  CategoryItem,
  InventoryItem,
  StockMovement,
  Supplier,
  ExpenseItem,
  AttendanceRecord,
  CashierShift,
  SystemAuditLog,
  Permission,
  UserRole,
} from '../types';
import {
  INITIAL_MENU_ITEMS,
  INITIAL_STAFF,
  INITIAL_TABLES,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_VOID_LOGS,
  INITIAL_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_INVENTORY,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_SUPPLIERS,
  INITIAL_EXPENSES,
  INITIAL_ATTENDANCE,
  INITIAL_SHIFTS,
  INITIAL_SYSTEM_AUDIT_LOGS,
} from '../data/mockData';
import { useAuth } from './AuthContext';

interface CreateOrderInput {
  customerId?: string;
  customerName: string;
  customerPhone: string;
  tableNumber?: string;
  serviceType: ServiceType;
  items: CartItem[];
  paymentMethod: PaymentMethod;
  splitPayments?: SplitPaymentDetail[];
  cashReceived?: number;
  cashChange?: number;
  notes?: string;
  discount?: number;
  priority?: boolean;
}

interface CafeContextType {
  // Menu & Categories
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  toggleMenuAvailability: (id: string) => void;

  categories: CategoryItem[];
  addCategory: (cat: Omit<CategoryItem, 'id'>) => void;
  updateCategory: (id: string, data: Partial<CategoryItem>) => void;
  deleteCategory: (id: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'cartId'>) => void;
  updateCartQuantity: (cartId: string, quantity: number) => void;
  removeFromCart: (cartId: string) => void;
  clearCart: () => void;
  cartTotalCount: number;
  cartSubtotal: number;

  // Orders
  orders: Order[];
  createOrder: (data: CreateOrderInput) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  toggleOrderPriority: (orderId: string) => void;
  voidOrder: (
    orderId: string,
    reasonCategory: string,
    detailedReason: string,
    authorizerPin: string
  ) => { success: boolean; error?: string; voidLog?: VoidAuditLog };
  refundOrder: (
    orderId: string,
    reasonCategory: string,
    detailedReason: string,
    authorizerPin: string
  ) => { success: boolean; error?: string; voidLog?: VoidAuditLog };

  // Tables & Reservations
  tables: TableItem[];
  updateTableStatus: (tableId: string, status: 'tersedia' | 'terisi' | 'dipesan', guestName?: string) => void;
  reservations: TableReservation[];
  createReservation: (
    data: Omit<TableReservation, 'id' | 'reservationNumber' | 'createdAt' | 'status'>
  ) => TableReservation;
  updateReservationStatus: (
    id: string,
    status: 'menunggu' | 'dikonfirmasi' | 'selesai' | 'dibatalkan'
  ) => void;

  // Staff & Auth-derived Session Info
  staffList: Staff[];
  currentRole: UserRole;
  currentStaff: Staff | null;
  addStaff: (data: Omit<Staff, 'id' | 'staffId' | 'lastActive'>) => void;
  updateStaff: (id: string, data: Partial<Staff>) => void;
  resetStaffPin: (id: string, newPin: string, reason: string) => boolean;
  toggleStaffActive: (id: string) => void;

  // Inventory & Suppliers
  inventory: InventoryItem[];
  stockMovements: StockMovement[];
  adjustStock: (
    itemId: string,
    delta: number,
    reason: string,
    type: StockMovement['type']
  ) => { success: boolean; error?: string };
  suppliers: Supplier[];
  addSupplier: (data: Omit<Supplier, 'id' | 'code'>) => void;
  updateSupplier: (id: string, data: Partial<Supplier>) => void;
  toggleSupplierActive: (id: string) => void;

  // Expenses
  expenses: ExpenseItem[];
  addExpense: (data: Omit<ExpenseItem, 'id' | 'recordedBy' | 'status'>) => { success: boolean; error?: string };
  deleteExpense: (id: string) => { success: boolean; error?: string };

  // Attendance
  attendanceRecords: AttendanceRecord[];
  checkInStaff: (staffId: string) => void;
  checkOutStaff: (staffId: string) => void;
  updateAttendanceStatus: (id: string, status: AttendanceRecord['status'], notes?: string) => void;

  // Cashier Shift
  shifts: CashierShift[];
  activeShift: CashierShift | null;
  openShift: (openingCash: number, notes?: string) => { success: boolean; error?: string };
  closeShift: (actualClosingCash: number, notes?: string) => { success: boolean; error?: string; shift?: CashierShift };

  // Audit Logs (immutable — no delete methods)
  voidLogs: VoidAuditLog[];
  systemAuditLogs: SystemAuditLog[];
  logSystemActivity: (
    action: string,
    module: string,
    target: string,
    details: string,
    severity?: SystemAuditLog['severity']
  ) => void;

  // Settings
  settings: CafeSettings;
  updateSettings: (newSettings: Partial<CafeSettings>) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const CafeContext = createContext<CafeContextType | undefined>(undefined);

const loadState = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const CafeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, hasPermission } = useAuth();

  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => loadState('bnb_menu', INITIAL_MENU_ITEMS));
  const [categories, setCategories] = useState<CategoryItem[]>(() => loadState('bnb_categories', INITIAL_CATEGORIES));
  const [cart, setCart] = useState<CartItem[]>(() => loadState('bnb_cart', []));
  const [orders, setOrders] = useState<Order[]>(() => loadState('bnb_orders', INITIAL_ORDERS));
  const [tables, setTables] = useState<TableItem[]>(() => loadState('bnb_tables', INITIAL_TABLES));
  const [reservations, setReservations] = useState<TableReservation[]>(() =>
    loadState('bnb_reservations', INITIAL_RESERVATIONS)
  );
  const [staffList, setStaffList] = useState<Staff[]>(() => loadState('bnb_staff', INITIAL_STAFF));
  const [voidLogs, setVoidLogs] = useState<VoidAuditLog[]>(() => loadState('bnb_void_logs', INITIAL_VOID_LOGS));
  const [systemAuditLogs, setSystemAuditLogs] = useState<SystemAuditLog[]>(() =>
    loadState('bnb_system_audit_logs', INITIAL_SYSTEM_AUDIT_LOGS)
  );
  const [inventory, setInventory] = useState<InventoryItem[]>(() => loadState('bnb_inventory', INITIAL_INVENTORY));
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() =>
    loadState('bnb_stock_movements', INITIAL_STOCK_MOVEMENTS)
  );
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => loadState('bnb_suppliers', INITIAL_SUPPLIERS));
  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => loadState('bnb_expenses', INITIAL_EXPENSES));
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() =>
    loadState('bnb_attendance', INITIAL_ATTENDANCE)
  );
  const [shifts, setShifts] = useState<CashierShift[]>(() => loadState('bnb_shifts', INITIAL_SHIFTS));
  const [settings, setSettings] = useState<CafeSettings>(() => loadState('bnb_settings', INITIAL_SETTINGS));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Derived from authenticated user in AuthContext — never spoofed via local role switcher
  const currentRole: UserRole = currentUser?.role || 'customer';
  const currentStaff: Staff | null =
    currentUser && currentUser.role !== 'customer'
      ? staffList.find(
          (s) =>
            s.email.toLowerCase() === currentUser.email.toLowerCase() || s.role === currentUser.role
        ) || null
      : null;

  // Persist states
  useEffect(() => localStorage.setItem('bnb_menu', JSON.stringify(menuItems)), [menuItems]);
  useEffect(() => localStorage.setItem('bnb_categories', JSON.stringify(categories)), [categories]);
  useEffect(() => localStorage.setItem('bnb_cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('bnb_orders', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('bnb_tables', JSON.stringify(tables)), [tables]);
  useEffect(() => localStorage.setItem('bnb_reservations', JSON.stringify(reservations)), [reservations]);
  useEffect(() => localStorage.setItem('bnb_staff', JSON.stringify(staffList)), [staffList]);
  useEffect(() => localStorage.setItem('bnb_void_logs', JSON.stringify(voidLogs)), [voidLogs]);
  useEffect(() => localStorage.setItem('bnb_system_audit_logs', JSON.stringify(systemAuditLogs)), [systemAuditLogs]);
  useEffect(() => localStorage.setItem('bnb_inventory', JSON.stringify(inventory)), [inventory]);
  useEffect(() => localStorage.setItem('bnb_stock_movements', JSON.stringify(stockMovements)), [stockMovements]);
  useEffect(() => localStorage.setItem('bnb_suppliers', JSON.stringify(suppliers)), [suppliers]);
  useEffect(() => localStorage.setItem('bnb_expenses', JSON.stringify(expenses)), [expenses]);
  useEffect(() => localStorage.setItem('bnb_attendance', JSON.stringify(attendanceRecords)), [attendanceRecords]);
  useEffect(() => localStorage.setItem('bnb_shifts', JSON.stringify(shifts)), [shifts]);
  useEffect(() => localStorage.setItem('bnb_settings', JSON.stringify(settings)), [settings]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => removeToast(id), 4500);
    },
    [removeToast]
  );

  const requirePerm = (perm: Permission, actionLabel: string): boolean => {
    if (!hasPermission(perm)) {
      addToast({
        type: 'error',
        title: 'Akses Ditolak (Unauthorized)',
        message: `Role ${currentRole.toUpperCase()} tidak memiliki izin untuk: ${actionLabel}.`,
      });
      return false;
    }
    return true;
  };

  const formatTimestampNow = () => {
    const now = new Date();
    return now.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';
  };

  const logSystemActivity = useCallback(
    (
      action: string,
      module: string,
      target: string,
      details: string,
      severity: SystemAuditLog['severity'] = 'info'
    ) => {
      const entry: SystemAuditLog = {
        id: 'sys-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
        timestamp: formatTimestampNow(),
        actorId: currentUser?.id || 'guest',
        actorName: currentUser?.name || 'Sistem / Tamu',
        actorRole: currentUser?.role || 'system',
        action,
        module,
        target,
        details,
        severity,
      };
      setSystemAuditLogs((prev) => [entry, ...prev].slice(0, 200));
    },
    [currentUser]
  );

  // Menu Methods
  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    if (!requirePerm('menu:manage', 'menambah menu')) return;
    const newItem: MenuItem = {
      ...item,
      id: 'menu-' + (menuItems.length + 1) + '-' + Date.now().toString().slice(-4),
    };
    setMenuItems((prev) => [newItem, ...prev]);
    logSystemActivity('TAMBAH_MENU', 'Menu', newItem.name, `Menambahkan menu ${newItem.name} (${newItem.sku}) seharga Rp${newItem.price.toLocaleString('id-ID')}.`);
    addToast({
      type: 'success',
      title: 'Menu Berhasil Ditambahkan',
      message: `${newItem.name} siap ditampilkan di katalog.`,
    });
  };

  const updateMenuItem = (id: string, updatedFields: Partial<MenuItem>) => {
    if (!requirePerm('menu:manage', 'mengubah menu')) return;
    setMenuItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item)));
    logSystemActivity('UBAH_MENU', 'Menu', updatedFields.name || id, 'Memperbarui detail atau harga menu.');
    addToast({
      type: 'success',
      title: 'Perubahan Disimpan',
      message: 'Data menu telah diperbarui secara langsung.',
    });
  };

  const deleteMenuItem = (id: string) => {
    if (!requirePerm('menu:manage', 'menghapus menu')) return;
    const target = menuItems.find((i) => i.id === id);
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    logSystemActivity('HAPUS_MENU', 'Menu', target?.name || id, `Menghapus menu ${target?.name || id} dari katalog.`, 'warning');
    addToast({
      type: 'info',
      title: 'Menu Dihapus',
      message: `${target?.name || 'Menu'} telah dihapus dari katalog.`,
    });
  };

  const toggleMenuAvailability = (id: string) => {
    if (!requirePerm('menu:manage', 'mengubah ketersediaan menu')) return;
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextState = !item.available;
          addToast({
            type: nextState ? 'success' : 'warning',
            title: nextState ? 'Menu Diaktifkan' : 'Menu Ditandai Habis',
            message: `${item.name} sekarang ${nextState ? 'Tersedia' : 'Habis'}.`,
          });
          return { ...item, available: nextState };
        }
        return item;
      })
    );
  };

  // Categories
  const addCategory = (cat: Omit<CategoryItem, 'id'>) => {
    if (!requirePerm('category:manage', 'menambah kategori menu')) return;
    const newCat: CategoryItem = { ...cat, id: 'cat-' + Date.now() };
    setCategories((prev) => [...prev, newCat]);
    logSystemActivity('TAMBAH_KATEGORI', 'Categories', newCat.name, `Kategori ${newCat.name} ditambahkan.`);
    addToast({ type: 'success', title: 'Kategori Ditambahkan', message: `${newCat.name} berhasil dibuat.` });
  };

  const updateCategory = (id: string, data: Partial<CategoryItem>) => {
    if (!requirePerm('category:manage', 'mengubah kategori menu')) return;
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)));
    addToast({ type: 'success', title: 'Kategori Diperbarui', message: 'Perubahan kategori telah disimpan.' });
  };

  const deleteCategory = (id: string) => {
    if (!requirePerm('category:manage', 'menghapus kategori menu')) return;
    const target = categories.find((c) => c.id === id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    logSystemActivity('HAPUS_KATEGORI', 'Categories', target?.name || id, 'Menghapus kategori menu.', 'warning');
    addToast({ type: 'info', title: 'Kategori Dihapus', message: `${target?.name || 'Kategori'} dihapus.` });
  };

  // Cart Methods
  const addToCart = (item: Omit<CartItem, 'cartId'>) => {
    const cartId = 'cart-' + Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setCart((prev) => [...prev, { ...item, cartId }]);
    addToast({
      type: 'success',
      title: 'Ditambahkan ke Keranjang',
      message: `${item.quantity}x ${item.name} berhasil dimasukkan.`,
    });
  };

  const updateCartQuantity = (cartId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartId);
      return;
    }
    setCart((prev) => prev.map((item) => (item.cartId === cartId ? { ...item, quantity } : item)));
  };

  const removeFromCart = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const clearCart = () => setCart([]);

  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Active Cashier Shift
  const activeShift = shifts.find((s) => s.status === 'open') || null;

  // Order Methods
  const createOrder = (data: CreateOrderInput): Order => {
    const subtotal = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * (settings.taxPercent / 100));
    const serviceCharge = data.serviceType === 'dine-in' ? Math.round(subtotal * (settings.servicePercent / 100)) : 0;
    const discount = data.discount || 0;
    const total = Math.max(0, subtotal + tax + serviceCharge - discount);

    const orderNum = '#ORD-' + String(orders.length + 893).padStart(4, '0');
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

    const newOrder: Order = {
      id: 'ord-' + Date.now(),
      orderNumber: orderNum,
      customerId: data.customerId || (currentUser?.role === 'customer' ? currentUser.id : undefined),
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      tableNumber: data.tableNumber,
      serviceType: data.serviceType,
      items: data.items,
      subtotal,
      tax,
      serviceCharge,
      discount,
      total,
      cashReceived: data.cashReceived,
      cashChange: data.cashChange,
      paymentMethod: data.paymentMethod,
      splitPayments: data.splitPayments,
      paymentStatus: 'lunas',
      status: 'menunggu',
      createdAt: timeStr,
      createdAtIso: now.toISOString(),
      timeElapsed: 'Baru saja',
      cashierName: currentUser?.role !== 'customer' ? currentUser?.name || 'Kasir POS' : 'Self-Order Web',
      notes: data.notes,
      priority: data.priority,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Update active shift cash if cash or split with cash
    const cashPortion =
      data.paymentMethod === 'cash' || data.paymentMethod === 'kasir'
        ? total
        : data.paymentMethod === 'split'
        ? (data.splitPayments || []).filter((sp) => sp.method === 'cash' || sp.method === 'kasir').reduce((s, sp) => s + sp.amount, 0)
        : 0;

    if (cashPortion > 0) {
      setShifts((prev) =>
        prev.map((sh) =>
          sh.status === 'open'
            ? {
                ...sh,
                cashSales: sh.cashSales + cashPortion,
                expectedCash: sh.openingCash + sh.cashSales + cashPortion,
              }
            : sh
        )
      );
    }

    if (data.serviceType === 'dine-in' && data.tableNumber) {
      setTables((prev) =>
        prev.map((t) =>
          t.number.toLowerCase() === data.tableNumber?.toLowerCase()
            ? { ...t, status: 'terisi', currentGuestName: data.customerName, timeSlot: timeStr }
            : t
        )
      );
    }

    clearCart();
    logSystemActivity('PESANAN_BARU', 'Orders & POS', orderNum, `Pesanan ${orderNum} (${data.customerName}) senilai Rp${total.toLocaleString('id-ID')} via ${data.paymentMethod.toUpperCase()}.`);

    addToast({
      type: 'success',
      title: 'Pesanan Diterima!',
      message: `No. Pesanan ${orderNum} telah diteruskan ke dapur barista.`,
    });

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    if (status === 'void') {
      addToast({ type: 'error', title: 'Gunakan Otorisasi Void', message: 'Pembatalan nota wajib melalui proses otorisasi PIN & alasan.' });
      return;
    }
    const isKitchenStage = status === 'menunggu' || status === 'proses' || status === 'siap';
    if (isKitchenStage && !requirePerm('orders:update_kitchen', 'mengubah status dapur')) return;
    if (status === 'selesai' && !requirePerm('orders:update_complete', 'menyelesaikan pesanan')) return;

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          addToast({
            type: 'info',
            title: 'Status Pesanan Berubah',
            message: `${order.orderNumber} diubah ke status ${status.toUpperCase()}.`,
          });
          return {
            ...order,
            status,
            baristaName: status === 'proses' || status === 'siap' ? currentUser?.name || order.baristaName : order.baristaName,
          };
        }
        return order;
      })
    );
  };

  const toggleOrderPriority = (orderId: string) => {
    if (!requirePerm('orders:update_kitchen', 'mengubah prioritas pesanan')) return;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, priority: !o.priority } : o)));
  };

  const executeVoidOrRefund = (
    type: 'void' | 'refund',
    orderId: string,
    reasonCategory: string,
    detailedReason: string,
    authorizerPin: string
  ): { success: boolean; error?: string; voidLog?: VoidAuditLog } => {
    if (!hasPermission('orders:void_request') && !hasPermission('orders:void_authorize')) {
      return { success: false, error: 'Anda tidak memiliki izin mengajukan void atau refund.' };
    }
    if (!reasonCategory.trim() || !detailedReason.trim()) {
      return { success: false, error: 'Alasan void/refund wajib diisi lengkap untuk pencatatan audit.' };
    }

    const validAuthorizers = staffList.filter((s) => (s.role === 'owner' || s.role === 'manager') && s.active);
    const authorizer = validAuthorizers.find((s) => s.pin === authorizerPin);

    if (!authorizer) {
      return {
        success: false,
        error: 'PIN Otorisasi Supervisor (General Manager / Owner) salah atau tidak memiliki wewenang!',
      };
    }

    const orderToVoid = orders.find((o) => o.id === orderId);
    if (!orderToVoid) {
      return { success: false, error: 'Pesanan tidak ditemukan!' };
    }

    const now = new Date();
    const timeFormatted = formatTimestampNow();
    const simpleTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const prefix = type === 'refund' ? 'REF' : 'VOID';
    const newVoidNumber = `${prefix}-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${String(voidLogs.length + 1).padStart(2, '0')}`;

    const newVoidLog: VoidAuditLog = {
      id: `${type}-` + Date.now(),
      type,
      voidNumber: newVoidNumber,
      originalOrderNumber: orderToVoid.orderNumber,
      orderTotal: orderToVoid.total,
      voidAmount: orderToVoid.total,
      items: orderToVoid.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price * i.quantity,
        notes: i.notes || `${i.temperature || ''} ${i.milk || ''}`.trim(),
      })),
      reasonCategory,
      detailedReason,
      cashierId: currentStaff?.staffId || currentUser?.id || 'STF-003',
      cashierName: currentUser?.name || currentStaff?.name || 'Kasir POS',
      authorizerId: authorizer.staffId,
      authorizerName: `${authorizer.name} (${authorizer.roleTitle})`,
      authorizerPin: authorizer.pin,
      voidTimestamp: timeFormatted,
      investigationStatus: 'tervalidasi',
      auditTrail: [
        { time: orderToVoid.createdAt, action: 'Pesanan dicatat di sistem', actor: orderToVoid.cashierName || 'Kasir' },
        { time: simpleTime, action: `Permintaan ${type.toUpperCase()} diajukan`, actor: currentUser?.name || 'Kasir' },
        { time: simpleTime, action: `Otorisasi disetujui via PIN Supervisor`, actor: authorizer.name },
        { time: simpleTime, action: `${type === 'refund' ? 'Dana dikembalikan' : 'Nota dibatalkan'} & dicatat di Audit Log`, actor: 'Sistem POS' },
      ],
    };

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'void',
              paymentStatus: type === 'refund' ? 'refund' : o.paymentStatus,
              voidReason: reasonCategory,
              voidTimestamp: timeFormatted,
              voidAuthorizedBy: authorizer.name,
              refundAmount: type === 'refund' ? o.total : undefined,
              refundReason: type === 'refund' ? detailedReason : undefined,
              refundTimestamp: type === 'refund' ? timeFormatted : undefined,
            }
          : o
      )
    );

    if (orderToVoid.tableNumber) {
      setTables((prev) =>
        prev.map((t) =>
          t.number.toLowerCase() === orderToVoid.tableNumber?.toLowerCase()
            ? { ...t, status: 'tersedia', currentGuestName: undefined, timeSlot: undefined }
            : t
        )
      );
    }

    setVoidLogs((prev) => [newVoidLog, ...prev]);
    logSystemActivity(
      type === 'refund' ? 'REFUND_TRANSAKSI' : 'VOID_PESANAN',
      'Audit Void & Refund',
      orderToVoid.orderNumber,
      `${type.toUpperCase()} Rp${orderToVoid.total.toLocaleString('id-ID')} (${reasonCategory}) diotorisasi oleh ${authorizer.name}.`,
      'critical'
    );

    addToast({
      type: 'warning',
      title: type === 'refund' ? 'Refund Disetujui & Tercatat' : 'Nota Dibatalkan (Void Selesai)',
      message: `${orderToVoid.orderNumber} tercatat permanen di Log Audit.`,
    });

    return { success: true, voidLog: newVoidLog };
  };

  const voidOrder = (
    orderId: string,
    reasonCategory: string,
    detailedReason: string,
    authorizerPin: string
  ) => executeVoidOrRefund('void', orderId, reasonCategory, detailedReason, authorizerPin);

  const refundOrder = (
    orderId: string,
    reasonCategory: string,
    detailedReason: string,
    authorizerPin: string
  ) => executeVoidOrRefund('refund', orderId, reasonCategory, detailedReason, authorizerPin);

  // Tables
  const updateTableStatus = (tableId: string, status: 'tersedia' | 'terisi' | 'dipesan', guestName?: string) => {
    if (!hasPermission('reservations:checkin') && !hasPermission('reservations:manage')) {
      requirePerm('reservations:manage', 'mengubah status meja');
      return;
    }
    setTables((prev) => prev.map((t) => (t.id === tableId ? { ...t, status, currentGuestName: guestName } : t)));
  };

  // Reservations
  const createReservation = (
    data: Omit<TableReservation, 'id' | 'reservationNumber' | 'createdAt' | 'status'>
  ): TableReservation => {
    const now = new Date();
    const resNumber = `RES-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${String(reservations.length + 1).padStart(3, '0')}`;
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

    const newRes: TableReservation = {
      ...data,
      customerId: data.customerId || (currentUser?.role === 'customer' ? currentUser.id : undefined),
      id: 'res-' + Date.now(),
      reservationNumber: resNumber,
      status: 'menunggu',
      createdAt: timeStr,
    };

    setReservations((prev) => [newRes, ...prev]);
    logSystemActivity('BUAT_RESERVASI', 'Reservations', resNumber, `Reservasi baru ${resNumber} atas nama ${data.guestName} (${data.guestCount} tamu).`);
    addToast({
      type: 'success',
      title: 'Reservasi Berhasil Diajukan',
      message: `Kode ${resNumber} untuk ${data.guestName} (${data.guestCount} Tamu).`,
    });

    return newRes;
  };

  const updateReservationStatus = (
    id: string,
    status: 'menunggu' | 'dikonfirmasi' | 'selesai' | 'dibatalkan'
  ) => {
    if (!hasPermission('reservations:manage') && !hasPermission('reservations:checkin')) {
      requirePerm('reservations:manage', 'memperbarui status reservasi');
      return;
    }
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          addToast({
            type: status === 'dibatalkan' ? 'warning' : 'success',
            title: 'Status Reservasi Diperbarui',
            message: `${r.reservationNumber} diubah ke ${status.toUpperCase()}.`,
          });
          return { ...r, status };
        }
        return r;
      })
    );
  };

  // Staff Methods (with strict GM vs Owner protection!)
  const addStaff = (data: Omit<Staff, 'id' | 'staffId' | 'lastActive'>) => {
    if (!requirePerm('staff:manage', 'menambah akun staf')) return;
    if (data.role === 'owner' && currentRole !== 'owner') {
      addToast({ type: 'error', title: 'Akses Ditolak', message: 'Hanya Owner yang dapat menambahkan role Owner.' });
      return;
    }
    const staffId = `STF-${String(staffList.length + 1).padStart(3, '0')}`;
    const newStaff: Staff = {
      ...data,
      id: 'stf-' + Date.now(),
      staffId,
      lastActive: 'Baru ditambahkan',
    };
    setStaffList((prev) => [...prev, newStaff]);
    logSystemActivity('TAMBAH_STAF', 'Staff & RBAC', `${newStaff.name} (${staffId})`, `Menambahkan staf role ${newStaff.role}.`, 'warning');
    addToast({
      type: 'success',
      title: 'Akun Staf Dibuat',
      message: `${newStaff.name} telah terdaftar dengan ID ${staffId}.`,
    });
  };

  const updateStaff = (id: string, data: Partial<Staff>) => {
    if (!requirePerm('staff:manage', 'mengubah data staf')) return;
    const target = staffList.find((s) => s.id === id);
    if (target?.role === 'owner' && currentRole !== 'owner') {
      addToast({ type: 'error', title: 'Akses Ditolak', message: 'General Manager tidak boleh mengubah data atau akses Owner.' });
      return;
    }
    setStaffList((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)));
    logSystemActivity('UBAH_STAF', 'Staff & RBAC', target?.name || id, 'Memperbarui data staf.', 'info');
    addToast({
      type: 'success',
      title: 'Data Staf Diperbarui',
      message: 'Perubahan hak akses / info staf berhasil disimpan.',
    });
  };

  const resetStaffPin = (id: string, newPin: string, reason: string): boolean => {
    if (!requirePerm('staff:manage', 'mereset PIN otorisasi staf')) return false;
    const target = staffList.find((s) => s.id === id);
    if (target?.role === 'owner' && currentRole !== 'owner') {
      addToast({ type: 'error', title: 'Akses Ditolak', message: 'General Manager tidak boleh mereset PIN Owner.' });
      return false;
    }
    setStaffList((prev) => prev.map((s) => (s.id === id ? { ...s, pin: newPin, pinStatus: 'aktif' } : s)));
    logSystemActivity('RESET_PIN_STAF', 'Staff & Security', target?.name || id, `PIN direset. Alasan: ${reason}.`, 'critical');
    addToast({
      type: 'success',
      title: 'PIN Otorisasi Diperbarui',
      message: `PIN baru telah disetujui. Alasan: ${reason}.`,
    });
    return true;
  };

  const toggleStaffActive = (id: string) => {
    if (!requirePerm('staff:manage', 'mengubah status aktif staf')) return;
    const target = staffList.find((s) => s.id === id);
    if (target?.role === 'owner' && currentRole !== 'owner') {
      addToast({ type: 'error', title: 'Akses Ditolak', message: 'General Manager tidak boleh menonaktifkan akun Owner.' });
      return;
    }
    setStaffList((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const nextActive = !s.active;
          logSystemActivity('STATUS_STAF', 'Staff & RBAC', s.name, `Akun staf ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`, 'warning');
          addToast({
            type: nextActive ? 'success' : 'warning',
            title: nextActive ? 'Staf Diaktifkan' : 'Staf Dinonaktifkan',
            message: `Akun ${s.name} ${nextActive ? 'dapat bertugas kembali' : 'telah dinonaktifkan'}.`,
          });
          return { ...s, active: nextActive };
        }
        return s;
      })
    );
  };

  // Inventory & Stock Methods
  const adjustStock = (
    itemId: string,
    delta: number,
    reason: string,
    type: StockMovement['type']
  ): { success: boolean; error?: string } => {
    const neededPerm: Permission = type === 'restock' ? 'inventory:restock' : 'inventory:adjust';
    if (!requirePerm(neededPerm, 'mengubah stok inventori')) {
      return { success: false, error: 'Tidak memiliki izin mengelola inventori.' };
    }
    const target = inventory.find((i) => i.id === itemId);
    if (!target) return { success: false, error: 'Bahan tidak ditemukan.' };

    const nextStock = Math.max(0, target.currentStock + delta);
    const todayStr = new Date().toISOString().split('T')[0];

    setInventory((prev) =>
      prev.map((i) =>
        i.id === itemId
          ? {
              ...i,
              currentStock: nextStock,
              lastRestocked: type === 'restock' ? todayStr : i.lastRestocked,
            }
          : i
      )
    );

    const movement: StockMovement = {
      id: 'sm-' + Date.now(),
      inventoryItemId: itemId,
      itemName: target.name,
      type,
      delta,
      unit: target.unit,
      reason,
      actorName: currentUser?.name || 'Staf',
      timestamp: formatTimestampNow(),
    };
    setStockMovements((prev) => [movement, ...prev]);

    logSystemActivity(
      type === 'restock' ? 'RESTOCK_BAHAN' : 'PENYESUAIAN_STOK',
      'Inventory',
      target.name,
      `${delta >= 0 ? '+' : ''}${delta} ${target.unit} (${reason}). Stok kini: ${nextStock} ${target.unit}.`,
      type === 'waste' ? 'warning' : 'info'
    );

    addToast({
      type: 'success',
      title: type === 'restock' ? 'Restock Berhasil Dicatat' : 'Stok Bahan Diperbarui',
      message: `${target.name}: ${nextStock} ${target.unit}`,
    });

    return { success: true };
  };

  // Suppliers
  const addSupplier = (data: Omit<Supplier, 'id' | 'code'>) => {
    if (!requirePerm('supplier:manage', 'menambah supplier')) return;
    const code = `SUP-${String(suppliers.length + 1).padStart(3, '0')}`;
    const newSupplier: Supplier = { ...data, id: 'sup-' + Date.now(), code };
    setSuppliers((prev) => [newSupplier, ...prev]);
    logSystemActivity('TAMBAH_SUPPLIER', 'Suppliers', newSupplier.name, `Menambahkan supplier ${newSupplier.name} (${code}).`);
    addToast({ type: 'success', title: 'Supplier Ditambahkan', message: `${newSupplier.name} berhasil didaftarkan.` });
  };

  const updateSupplier = (id: string, data: Partial<Supplier>) => {
    if (!requirePerm('supplier:manage', 'mengubah data supplier')) return;
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)));
    addToast({ type: 'success', title: 'Supplier Diperbarui', message: 'Perubahan data supplier disimpan.' });
  };

  const toggleSupplierActive = (id: string) => {
    if (!requirePerm('supplier:manage', 'mengubah status supplier')) return;
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  };

  // Expenses (Owner-scoped financial control)
  const addExpense = (
    data: Omit<ExpenseItem, 'id' | 'recordedBy' | 'status'>
  ): { success: boolean; error?: string } => {
    if (!requirePerm('expenses:manage', 'mencatat pengeluaran bisnis')) {
      return { success: false, error: 'Hanya Owner / pihak berwenang yang dapat mencatat pengeluaran.' };
    }
    const newExp: ExpenseItem = {
      ...data,
      id: 'exp-' + Date.now(),
      recordedBy: currentUser?.name || 'Owner',
      status: 'disetujui',
    };
    setExpenses((prev) => [newExp, ...prev]);
    logSystemActivity('CATAT_PENGELUARAN', 'Expenses', newExp.description, `Pengeluaran ${newExp.category} sebesar Rp${newExp.amount.toLocaleString('id-ID')}.`, 'warning');
    addToast({
      type: 'success',
      title: 'Pengeluaran Dicatat',
      message: `${newExp.description} (Rp${newExp.amount.toLocaleString('id-ID')})`,
    });
    return { success: true };
  };

  const deleteExpense = (id: string): { success: boolean; error?: string } => {
    if (!requirePerm('expenses:manage', 'menghapus catatan pengeluaran')) {
      return { success: false, error: 'Akses ditolak.' };
    }
    const target = expenses.find((e) => e.id === id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    logSystemActivity('HAPUS_PENGELUARAN', 'Expenses', target?.description || id, 'Menghapus entri pengeluaran.', 'critical');
    return { success: true };
  };

  // Attendance
  const checkInStaff = (staffId: string) => {
    if (!requirePerm('staff:attendance', 'mencatat kehadiran staf')) return;
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    setAttendanceRecords((prev) =>
      prev.map((rec) =>
        rec.staffId === staffId ? { ...rec, checkInTime: nowTime, status: 'hadir' } : rec
      )
    );
    addToast({ type: 'success', title: 'Check-In Tercatat', message: `Kehadiran ${staffId} pukul ${nowTime}.` });
  };

  const checkOutStaff = (staffId: string) => {
    if (!requirePerm('staff:attendance', 'mencatat check-out staf')) return;
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    setAttendanceRecords((prev) =>
      prev.map((rec) => (rec.staffId === staffId ? { ...rec, checkOutTime: nowTime } : rec))
    );
    addToast({ type: 'info', title: 'Check-Out Tercatat', message: `Staf ${staffId} selesai shift pukul ${nowTime}.` });
  };

  const updateAttendanceStatus = (id: string, status: AttendanceRecord['status'], notes?: string) => {
    if (!requirePerm('staff:attendance', 'memperbarui status kehadiran')) return;
    setAttendanceRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status, notes: notes ?? r.notes } : r)));
    addToast({ type: 'success', title: 'Absensi Diperbarui', message: 'Status kehadiran staf berhasil disimpan.' });
  };

  // Cashier Shift Management
  const openShift = (openingCash: number, notes?: string): { success: boolean; error?: string } => {
    if (!requirePerm('pos:shift_manage', 'membuka shift kasir')) {
      return { success: false, error: 'Tidak memiliki izin mengelola shift kasir.' };
    }
    if (activeShift) {
      return { success: false, error: 'Masih ada shift kasir yang sedang aktif. Tutup shift terlebih dahulu.' };
    }
    const newShift: CashierShift = {
      id: 'shift-' + Date.now(),
      cashierId: currentUser?.id || 'usr-cashier-1',
      cashierName: currentUser?.name || 'Kasir POS',
      shiftName: `Shift ${currentUser?.shift || 'Harian'} POS`,
      openedAt: formatTimestampNow(),
      openingCash,
      cashSales: 0,
      expectedCash: openingCash,
      status: 'open',
      notes,
    };
    setShifts((prev) => [newShift, ...prev]);
    logSystemActivity('BUKA_SHIFT', 'Cashier Shift', newShift.shiftName, `Membuka shift dengan kas awal Rp${openingCash.toLocaleString('id-ID')}.`);
    addToast({ type: 'success', title: 'Shift Kasir Dibuka', message: `Kas awal: Rp${openingCash.toLocaleString('id-ID')}` });
    return { success: true };
  };

  const closeShift = (
    actualClosingCash: number,
    notes?: string
  ): { success: boolean; error?: string; shift?: CashierShift } => {
    if (!requirePerm('pos:shift_manage', 'menutup shift kasir')) {
      return { success: false, error: 'Tidak memiliki izin menutup shift kasir.' };
    }
    if (!activeShift) {
      return { success: false, error: 'Tidak ada shift aktif untuk ditutup.' };
    }
    const discrepancy = actualClosingCash - activeShift.expectedCash;
    const closed: CashierShift = {
      ...activeShift,
      closedAt: formatTimestampNow(),
      actualClosingCash,
      discrepancy,
      status: 'closed',
      notes: notes || activeShift.notes,
    };
    setShifts((prev) => prev.map((s) => (s.id === activeShift.id ? closed : s)));
    logSystemActivity(
      'TUTUP_SHIFT',
      'Cashier Shift',
      closed.shiftName,
      `Tutup shift. Ekspektasi: Rp${closed.expectedCash.toLocaleString('id-ID')}, Aktual: Rp${actualClosingCash.toLocaleString('id-ID')}, Selisih: Rp${discrepancy.toLocaleString('id-ID')}.`,
      discrepancy !== 0 ? 'warning' : 'info'
    );
    addToast({
      type: discrepancy === 0 ? 'success' : 'warning',
      title: 'Shift Ditutup & Direkonsiliasi',
      message: discrepancy === 0 ? 'Kas fisik cocok 100% dengan catatan POS.' : `Selisih kas tercatat: Rp${discrepancy.toLocaleString('id-ID')}.`,
    });
    return { success: true, shift: closed };
  };

  // Settings (Strictly Owner for core business & tax configuration!)
  const updateSettings = (newSettings: Partial<CafeSettings>) => {
    if (!requirePerm('settings:business_security', 'mengubah konfigurasi bisnis inti')) return;
    setSettings((prev) => ({ ...prev, ...newSettings }));
    logSystemActivity('UBAH_PENGATURAN', 'Settings', newSettings.storeName || 'Konfigurasi Kedai', 'Memperbarui profil bisnis, jam buka, atau tarif pajak.', 'warning');
    addToast({
      type: 'success',
      title: 'Pengaturan Disimpan',
      message: 'Profil kedai dan konfigurasi operasional telah diperbarui.',
    });
  };

  return (
    <CafeContext.Provider
      value={{
        menuItems,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleMenuAvailability,

        categories,
        addCategory,
        updateCategory,
        deleteCategory,

        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartTotalCount,
        cartSubtotal,

        orders,
        createOrder,
        updateOrderStatus,
        toggleOrderPriority,
        voidOrder,
        refundOrder,

        tables,
        updateTableStatus,
        reservations,
        createReservation,
        updateReservationStatus,

        staffList,
        currentRole,
        currentStaff,
        addStaff,
        updateStaff,
        resetStaffPin,
        toggleStaffActive,

        inventory,
        stockMovements,
        adjustStock,
        suppliers,
        addSupplier,
        updateSupplier,
        toggleSupplierActive,

        expenses,
        addExpense,
        deleteExpense,

        attendanceRecords,
        checkInStaff,
        checkOutStaff,
        updateAttendanceStatus,

        shifts,
        activeShift,
        openShift,
        closeShift,

        voidLogs,
        systemAuditLogs,
        logSystemActivity,

        settings,
        updateSettings,

        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </CafeContext.Provider>
  );
};

export const useCafe = () => {
  const context = useContext(CafeContext);
  if (!context) {
    throw new Error('useCafe must be used within a CafeProvider');
  }
  return context;
};
