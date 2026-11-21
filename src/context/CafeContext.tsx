import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  MenuItem,
  CartItem,
  Order,
  OrderStatus,
  TableItem,
  TableReservation,
  Staff,
  StaffRole,
  VoidAuditLog,
  CafeSettings,
  ToastMessage,
  ServiceType,
  PaymentMethod,
} from '../types';
import {
  INITIAL_MENU_ITEMS,
  INITIAL_STAFF,
  INITIAL_TABLES,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_VOID_LOGS,
  INITIAL_SETTINGS,
} from '../data/mockData';

interface CafeContextType {
  // Menu
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  toggleMenuAvailability: (id: string) => void;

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
  createOrder: (data: {
    customerName: string;
    customerPhone: string;
    tableNumber?: string;
    serviceType: ServiceType;
    items: CartItem[];
    paymentMethod: PaymentMethod;
    notes?: string;
    discount?: number;
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  voidOrder: (
    orderId: string,
    reasonCategory: string,
    detailedReason: string,
    authorizerPin: string
  ) => { success: boolean; error?: string; voidLog?: VoidAuditLog };

  // Tables & Reservations
  tables: TableItem[];
  updateTableStatus: (tableId: string, status: 'tersedia' | 'terisi' | 'dipesan', guestName?: string) => void;
  reservations: TableReservation[];
  createReservation: (data: Omit<TableReservation, 'id' | 'reservationNumber' | 'createdAt' | 'status'>) => TableReservation;
  updateReservationStatus: (id: string, status: 'menunggu' | 'dikonfirmasi' | 'selesai' | 'dibatalkan') => void;

  // Staff & RBAC
  staffList: Staff[];
  currentRole: StaffRole | 'customer';
  setCurrentRole: (role: StaffRole | 'customer') => void;
  currentUser: Staff | null;
  addStaff: (data: Omit<Staff, 'id' | 'staffId' | 'lastActive'>) => void;
  updateStaff: (id: string, data: Partial<Staff>) => void;
  resetStaffPin: (id: string, newPin: string, reason: string) => boolean;
  toggleStaffActive: (id: string) => void;

  // Void Audit Logs
  voidLogs: VoidAuditLog[];

  // Settings
  settings: CafeSettings;
  updateSettings: (newSettings: Partial<CafeSettings>) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const CafeContext = createContext<CafeContextType | undefined>(undefined);

export const CafeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from localStorage or initial mock data
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('bnb_menu');
    return saved ? JSON.parse(saved) : INITIAL_MENU_ITEMS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('bnb_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('bnb_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [tables, setTables] = useState<TableItem[]>(() => {
    const saved = localStorage.getItem('bnb_tables');
    return saved ? JSON.parse(saved) : INITIAL_TABLES;
  });

  const [reservations, setReservations] = useState<TableReservation[]>(() => {
    const saved = localStorage.getItem('bnb_reservations');
    return saved ? JSON.parse(saved) : INITIAL_RESERVATIONS;
  });

  const [staffList, setStaffList] = useState<Staff[]>(() => {
    const saved = localStorage.getItem('bnb_staff');
    return saved ? JSON.parse(saved) : INITIAL_STAFF;
  });

  const [voidLogs, setVoidLogs] = useState<VoidAuditLog[]>(() => {
    const saved = localStorage.getItem('bnb_void_logs');
    return saved ? JSON.parse(saved) : INITIAL_VOID_LOGS;
  });

  const [settings, setSettings] = useState<CafeSettings>(() => {
    const saved = localStorage.getItem('bnb_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [currentRole, setCurrentRole] = useState<StaffRole | 'customer'>('owner');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Current logged in user based on currentRole
  const currentUser = staffList.find((s) => s.role === currentRole) || (currentRole === 'customer' ? null : staffList[0]);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('bnb_menu', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('bnb_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('bnb_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('bnb_tables', JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    localStorage.setItem('bnb_reservations', JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem('bnb_staff', JSON.stringify(staffList));
  }, [staffList]);

  useEffect(() => {
    localStorage.setItem('bnb_void_logs', JSON.stringify(voidLogs));
  }, [voidLogs]);

  useEffect(() => {
    localStorage.setItem('bnb_settings', JSON.stringify(settings));
  }, [settings]);

  // Toast Helper
  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Menu Methods
  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: 'menu-' + (menuItems.length + 1) + '-' + Date.now().toString().slice(-4),
    };
    setMenuItems((prev) => [newItem, ...prev]);
    addToast({
      type: 'success',
      title: 'Menu Berhasil Ditambahkan',
      message: `${newItem.name} siap ditampilkan di katalog.`,
    });
  };

  const updateMenuItem = (id: string, updatedFields: Partial<MenuItem>) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
    );
    addToast({
      type: 'success',
      title: 'Perubahan Disimpan',
      message: 'Data menu telah diperbarui secara langsung.',
    });
  };

  const deleteMenuItem = (id: string) => {
    const target = menuItems.find((i) => i.id === id);
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    addToast({
      type: 'info',
      title: 'Menu Dihapus',
      message: `${target?.name || 'Menu'} telah dihapus dari katalog.`,
    });
  };

  const toggleMenuAvailability = (id: string) => {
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
    setCart((prev) =>
      prev.map((item) => (item.cartId === cartId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Order Methods
  const createOrder = (data: {
    customerName: string;
    customerPhone: string;
    tableNumber?: string;
    serviceType: ServiceType;
    items: CartItem[];
    paymentMethod: PaymentMethod;
    notes?: string;
    discount?: number;
  }): Order => {
    const subtotal = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * (settings.taxPercent / 100));
    const serviceCharge = data.serviceType === 'dine-in' ? Math.round(subtotal * (settings.servicePercent / 100)) : 0;
    const discount = data.discount || 0;
    const total = subtotal + tax + serviceCharge - discount;

    const orderNum = '#ORD-' + String(orders.length + 893).padStart(4, '0');
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

    const newOrder: Order = {
      id: 'ord-' + Date.now(),
      orderNumber: orderNum,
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
      paymentMethod: data.paymentMethod,
      paymentStatus: 'lunas',
      status: 'menunggu',
      createdAt: timeStr,
      timeElapsed: '1 mnt',
      cashierName: currentUser?.name || 'Anita R. (POS 1)',
      notes: data.notes,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // If dine in and table chosen, update table status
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

    addToast({
      type: 'success',
      title: 'Pesanan Diterima!',
      message: `No. Pesanan ${orderNum} telah diteruskan ke dapur barista.`,
    });

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          addToast({
            type: 'info',
            title: 'Status Pesanan Berubah',
            message: `${order.orderNumber} diubah ke status ${status.toUpperCase()}.`,
          });
          return { ...order, status };
        }
        return order;
      })
    );
  };

  const voidOrder = (
    orderId: string,
    reasonCategory: string,
    detailedReason: string,
    authorizerPin: string
  ): { success: boolean; error?: string; voidLog?: VoidAuditLog } => {
    // Validate PIN against managers or owners
    const validAuthorizers = staffList.filter((s) => s.role === 'owner' || s.role === 'manajer');
    const authorizer = validAuthorizers.find((s) => s.pin === authorizerPin);

    if (!authorizer) {
      return {
        success: false,
        error: 'PIN Otorisasi Supervisor salah atau tidak memiliki wewenang void!',
      };
    }

    const orderToVoid = orders.find((o) => o.id === orderId);
    if (!orderToVoid) {
      return { success: false, error: 'Pesanan tidak ditemukan!' };
    }

    const now = new Date();
    const timeFormatted = `${now.getDate()} Okt 2024, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')} WIB`;
    const simpleTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newVoidNumber = `VOID-20241024-${String(voidLogs.length + 1).padStart(2, '0')}`;

    const newVoidLog: VoidAuditLog = {
      id: 'void-' + Date.now(),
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
      cashierId: currentUser?.staffId || 'STF-003',
      cashierName: currentUser?.name || 'Anita Rahmawati (Kasir)',
      authorizerId: authorizer.staffId,
      authorizerName: `${authorizer.name} (${authorizer.roleTitle})`,
      authorizerPin: authorizer.pin,
      voidTimestamp: timeFormatted,
      investigationStatus: 'tervalidasi',
      auditTrail: [
        { time: orderToVoid.createdAt, action: 'Pesanan dibuat di POS', actor: orderToVoid.cashierName || 'Kasir' },
        { time: simpleTime, action: 'Permintaan Void diajukan kasir', actor: currentUser?.name || 'Kasir' },
        { time: simpleTime, action: `Otorisasi disetujui via PIN #${authorizer.pin}`, actor: authorizer.name },
        { time: simpleTime, action: 'Nota dibatalkan & transaksi dicatat di Audit Log', actor: 'Sistem POS' },
      ],
    };

    // Update order status to void
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'void',
              voidReason: reasonCategory,
              voidTimestamp: timeFormatted,
              voidAuthorizedBy: authorizer.name,
            }
          : o
      )
    );

    // Free table if it was dine in
    if (orderToVoid.tableNumber) {
      setTables((prev) =>
        prev.map((t) =>
          t.number.toLowerCase() === orderToVoid.tableNumber?.toLowerCase()
            ? { ...t, status: 'tersedia', currentGuestName: undefined, timeSlot: undefined }
            : t
        )
      );
    }

    // Add to audit logs
    setVoidLogs((prev) => [newVoidLog, ...prev]);

    addToast({
      type: 'warning',
      title: 'Nota Dibatalkan (Void Selesai)',
      message: `${orderToVoid.orderNumber} dibatalkan & tercatat di Log Audit.`,
    });

    return { success: true, voidLog: newVoidLog };
  };

  // Tables
  const updateTableStatus = (tableId: string, status: 'tersedia' | 'terisi' | 'dipesan', guestName?: string) => {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, status, currentGuestName: guestName } : t))
    );
  };

  // Reservations
  const createReservation = (data: Omit<TableReservation, 'id' | 'reservationNumber' | 'createdAt' | 'status'>): TableReservation => {
    const resNumber = `RES-20241024-${String(reservations.length + 1).padStart(3, '0')}`;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

    const newRes: TableReservation = {
      ...data,
      id: 'res-' + Date.now(),
      reservationNumber: resNumber,
      status: 'menunggu',
      createdAt: timeStr,
    };

    setReservations((prev) => [newRes, ...prev]);
    addToast({
      type: 'success',
      title: 'Reservasi Berhasil Diajukan',
      message: `Kode ${resNumber} untuk ${data.guestName} (${data.guestCount} Tamu).`,
    });

    return newRes;
  };

  const updateReservationStatus = (id: string, status: 'menunggu' | 'dikonfirmasi' | 'selesai' | 'dibatalkan') => {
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

  // Staff Methods
  const addStaff = (data: Omit<Staff, 'id' | 'staffId' | 'lastActive'>) => {
    const staffId = `STF-${String(staffList.length + 1).padStart(3, '0')}`;
    const newStaff: Staff = {
      ...data,
      id: 'stf-' + Date.now(),
      staffId,
      lastActive: 'Baru ditambahkan',
    };
    setStaffList((prev) => [...prev, newStaff]);
    addToast({
      type: 'success',
      title: 'Akun Staf Dibuat',
      message: `${newStaff.name} telah terdaftar dengan ID ${staffId}.`,
    });
  };

  const updateStaff = (id: string, data: Partial<Staff>) => {
    setStaffList((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...data } : s))
    );
    addToast({
      type: 'success',
      title: 'Data Staf Diperbarui',
      message: 'Perubahan hak akses / info staf berhasil disimpan.',
    });
  };

  const resetStaffPin = (id: string, newPin: string, reason: string): boolean => {
    setStaffList((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          return { ...s, pin: newPin, pinStatus: 'aktif' };
        }
        return s;
      })
    );
    addToast({
      type: 'success',
      title: 'PIN Otorisasi Diperbarui',
      message: `PIN baru telah disetujui. Alasan: ${reason}.`,
    });
    return true;
  };

  const toggleStaffActive = (id: string) => {
    setStaffList((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const nextActive = !s.active;
          addToast({
            type: nextActive ? 'success' : 'warning',
            title: nextActive ? 'Staf Diaktifkan' : 'Staf Dinonaktifkan',
            message: `Akun ${s.name} ${nextActive ? 'dapat login kembali' : 'telah dinonaktifkan'}.`,
          });
          return { ...s, active: nextActive };
        }
        return s;
      })
    );
  };

  // Settings
  const updateSettings = (newSettings: Partial<CafeSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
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
        voidOrder,

        tables,
        updateTableStatus,
        reservations,
        createReservation,
        updateReservationStatus,

        staffList,
        currentRole,
        setCurrentRole,
        currentUser,
        addStaff,
        updateStaff,
        resetStaffPin,
        toggleStaffActive,

        voidLogs,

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
