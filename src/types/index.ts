export type StaffRole = 'owner' | 'manager' | 'cashier' | 'barista' | 'waiter';
export type UserRole = 'customer' | 'cashier' | 'barista' | 'manager' | 'owner';

export type Permission =
  | 'dashboard:owner'
  | 'dashboard:manager'
  | 'dashboard:cashier'
  | 'dashboard:barista'
  | 'dashboard:customer'
  | 'pos:access'
  | 'pos:discount'
  | 'pos:split_payment'
  | 'pos:shift_manage'
  | 'orders:view_all'
  | 'orders:view_kitchen'
  | 'orders:view_own'
  | 'orders:create'
  | 'orders:update_kitchen'
  | 'orders:update_complete'
  | 'orders:void_request'
  | 'orders:void_authorize'
  | 'orders:refund_authorize'
  | 'menu:view'
  | 'menu:manage'
  | 'category:manage'
  | 'inventory:view'
  | 'inventory:adjust'
  | 'inventory:restock'
  | 'supplier:manage'
  | 'expenses:view'
  | 'expenses:manage'
  | 'reports:operational'
  | 'reports:financial'
  | 'reports:profit_full'
  | 'reports:export'
  | 'staff:view'
  | 'staff:manage'
  | 'staff:manage_security'
  | 'staff:attendance'
  | 'roles:manage'
  | 'reservations:view'
  | 'reservations:manage'
  | 'reservations:checkin'
  | 'reservations:own'
  | 'customers:view'
  | 'customers:manage'
  | 'audit:view_all'
  | 'audit:view_operational'
  | 'audit:export'
  | 'settings:operational'
  | 'settings:business_security';

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  phone: string;
  address?: string;
  role: UserRole;
  roleTitle: string;
  avatarUrl?: string;
  pin?: string;
  /**
   * Simulated salted SHA-256 hex digest in frontend demo mode.
   * Never store or transmit plaintext passwords in production; replace with backend auth API.
   */
  passwordHash?: string;
  shift?: 'Pagi' | 'Siang' | 'Penuh';
  active: boolean;
  createdAt: string;
  loyaltyPoints?: number;
  loyaltyStamps?: number;
  favoriteItems?: string[];
}

export interface Staff {
  id: string;
  staffId: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  roleTitle: string;
  pin: string;
  pinStatus: 'aktif' | 'belum_diatur';
  shift: 'Pagi' | 'Siang' | 'Penuh';
  active: boolean;
  lastActive: string;
  avatarUrl?: string;
  ordersHandledToday?: number;
  avgPrepMinutes?: number;
  rating?: number;
}

export type MenuCategory = 'all' | 'coffee' | 'non-coffee' | 'artisan-tea' | 'food' | 'pastry';

export interface CategoryItem {
  id: string;
  slug: Exclude<MenuCategory, 'all'> | string;
  name: string;
  description: string;
  icon: string;
  active: boolean;
  sortOrder: number;
}

export interface MenuItemOption {
  temperatures?: ('Dingin' | 'Hangat')[];
  sweetnessLevels?: string[];
  milkOptions?: { name: string; price: number }[];
  extraEspressoPrice?: number;
}

export interface MenuItem {
  id: string;
  sku: string;
  name: string;
  category: MenuCategory;
  categoryLabel: string;
  description: string;
  tastingNotes?: string;
  price: number;
  image: string;
  badge?: 'Signature' | 'Favorit' | 'Baru' | 'Best Seller';
  available: boolean;
  rating?: number;
  salesCount?: number;
  options?: MenuItemOption;
}

export interface CartItem {
  cartId: string;
  menuItemId: string;
  name: string;
  price: number;
  basePrice: number;
  quantity: number;
  temperature?: 'Dingin' | 'Hangat';
  sweetness?: string;
  milk?: string;
  extraShot?: boolean;
  notes?: string;
  image?: string;
}

export type OrderStatus = 'menunggu' | 'proses' | 'siap' | 'selesai' | 'void';
export type ServiceType = 'dine-in' | 'takeaway';
export type PaymentMethod = 'qris' | 'kasir' | 'va' | 'ewallet' | 'cash' | 'card' | 'split';

export interface SplitPaymentDetail {
  method: Exclude<PaymentMethod, 'split'>;
  amount: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  tableNumber?: string;
  serviceType: ServiceType;
  items: CartItem[];
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount: number;
  total: number;
  cashReceived?: number;
  cashChange?: number;
  paymentMethod: PaymentMethod;
  splitPayments?: SplitPaymentDetail[];
  paymentStatus: 'lunas' | 'belum_bayar' | 'refund';
  status: OrderStatus;
  createdAt: string;
  createdAtIso?: string;
  timeElapsed?: string;
  cashierName?: string;
  baristaName?: string;
  notes?: string;
  voidReason?: string;
  voidTimestamp?: string;
  voidAuthorizedBy?: string;
  refundAmount?: number;
  refundReason?: string;
  refundTimestamp?: string;
  priority?: boolean;
}

export type TableZone = 'indoor' | 'outdoor' | 'mezzanine';

export interface TableItem {
  id: string;
  number: string;
  zone: TableZone;
  zoneLabel: string;
  capacity: number;
  status: 'tersedia' | 'terisi' | 'dipesan';
  currentGuestName?: string;
  timeSlot?: string;
}

export interface TableReservation {
  id: string;
  reservationNumber: string;
  customerId?: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  guestCount: number;
  date: string;
  timeSlot: string;
  zone: TableZone;
  zoneLabel: string;
  tableNumber?: string;
  specialRequest?: string;
  status: 'menunggu' | 'dikonfirmasi' | 'selesai' | 'dibatalkan';
  createdAt: string;
}

export interface AuditTrailItem {
  time: string;
  action: string;
  actor: string;
}

export interface VoidAuditLog {
  id: string;
  type?: 'void' | 'refund';
  voidNumber: string;
  originalOrderNumber: string;
  orderTotal: number;
  voidAmount: number;
  items: { name: string; quantity: number; price: number; notes?: string }[];
  reasonCategory: string;
  detailedReason: string;
  cashierId: string;
  cashierName: string;
  authorizerId: string;
  authorizerName: string;
  authorizerPin: string;
  voidTimestamp: string;
  investigationStatus: 'tervalidasi' | 'perlu_review' | 'ditolak';
  auditTrail: AuditTrailItem[];
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole | 'system';
  action: string;
  module: string;
  target: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Biji Kopi' | 'Susu & Dairy' | 'Sirup & Pembuat Rasa' | 'Teh & Matcha' | 'Pastry & Bakery' | 'Kemasan';
  currentStock: number;
  unit: string;
  minThreshold: number;
  maxCapacity: number;
  costPerUnit: number;
  supplierId: string;
  supplierName: string;
  lastRestocked: string;
}

export interface StockMovement {
  id: string;
  inventoryItemId: string;
  itemName: string;
  type: 'restock' | 'adjustment' | 'usage' | 'waste';
  delta: number;
  unit: string;
  reason: string;
  actorName: string;
  timestamp: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  category: string;
  leadTimeDays: number;
  active: boolean;
  lastOrderDate?: string;
}

export interface ExpenseItem {
  id: string;
  date: string;
  category: 'Bahan Baku' | 'Gaji Staf' | 'Utilitas' | 'Sewa & Pemeliharaan' | 'Pemasaran' | 'Operasional Lain';
  description: string;
  amount: number;
  paymentMethod: string;
  recordedBy: string;
  status: 'disetujui' | 'menunggu';
}

export interface AttendanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  role: StaffRole;
  date: string;
  shift: 'Pagi' | 'Siang' | 'Penuh';
  scheduledTime: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: 'hadir' | 'terlambat' | 'izin' | 'belum_hadir';
  notes?: string;
}

export interface CashierShift {
  id: string;
  cashierId: string;
  cashierName: string;
  shiftName: string;
  openedAt: string;
  closedAt?: string;
  openingCash: number;
  cashSales: number;
  expectedCash: number;
  actualClosingCash?: number;
  discrepancy?: number;
  status: 'open' | 'closed';
  notes?: string;
}

export interface OperatingHour {
  day: string;
  openTime: string;
  closeTime: string;
  isOpen: boolean;
}

export interface CafeSettings {
  storeName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  googleMapsUrl?: string;
  openHours: OperatingHour[];
  tableDurationMinutes: number;
  minOrder: number;
  gracePeriodMinutes: number;
  taxPercent: number;
  servicePercent: number;
  currency: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}
