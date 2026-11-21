export type StaffRole = 'owner' | 'manager' | 'cashier' | 'barista' | 'waiter';
export type UserRole = 'customer' | 'cashier' | 'barista' | 'manager' | 'owner';

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  phone: string;
  role: UserRole;
  roleTitle: string;
  avatarUrl?: string;
  pin?: string;
  passwordHash?: string;
  shift?: 'Pagi' | 'Siang' | 'Penuh';
  active: boolean;
  createdAt: string;
  loyaltyPoints?: number;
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
}

export type MenuCategory = 'all' | 'coffee' | 'non-coffee' | 'artisan-tea' | 'food' | 'pastry';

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
export type PaymentMethod = 'qris' | 'kasir' | 'va' | 'ewallet' | 'cash' | 'card';

export interface Order {
  id: string;
  orderNumber: string;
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
  paymentStatus: 'lunas' | 'belum_bayar';
  status: OrderStatus;
  createdAt: string;
  timeElapsed?: string;
  cashierName?: string;
  baristaName?: string;
  notes?: string;
  voidReason?: string;
  voidTimestamp?: string;
  voidAuthorizedBy?: string;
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
  investigationStatus: 'tervalidasi' | 'perlu_review';
  auditTrail: AuditTrailItem[];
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
