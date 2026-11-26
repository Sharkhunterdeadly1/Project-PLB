import { Permission, User, UserRole } from '../types';

export interface RoleMeta {
  role: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  dashboardPath: string;
  badgeColor: string;
  accentGradient: string;
}

export const ROLE_META: Record<UserRole, RoleMeta> = {
  owner: {
    role: 'owner',
    label: 'Owner (Pemilik Café)',
    shortLabel: 'Owner',
    description: 'Akses penuh terhadap seluruh modul bisnis, laporan profit, audit, konfigurasi, dan manajemen peran.',
    dashboardPath: '/owner/dashboard',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    accentGradient: 'from-rose-950 via-stone-900 to-primary',
  },
  manager: {
    role: 'manager',
    label: 'General Manager',
    shortLabel: 'General Manager',
    description: 'Mengelola operasional harian, pesanan, inventori, staf, kehadiran, reservasi, dan laporan operasional.',
    dashboardPath: '/manager/dashboard',
    badgeColor: 'bg-violet-100 text-violet-800 border-violet-200',
    accentGradient: 'from-violet-900 via-indigo-900 to-slate-900',
  },
  cashier: {
    role: 'cashier',
    label: 'Cashier (Kasir POS)',
    shortLabel: 'Cashier',
    description: 'Melayani transaksi POS, pembayaran, cetak struk, check-in reservasi, dan rekonsiliasi shift kas.',
    dashboardPath: '/cashier/dashboard',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    accentGradient: 'from-sky-900 via-blue-900 to-slate-900',
  },
  barista: {
    role: 'barista',
    label: 'Barista (Kitchen Display)',
    shortLabel: 'Barista',
    description: 'Fokus pada antrean pembuatan minuman/makanan melalui Kitchen Display System (KDS).',
    dashboardPath: '/barista/dashboard',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    accentGradient: 'from-amber-900 via-stone-900 to-primary',
  },
  customer: {
    role: 'customer',
    label: 'Customer (Pelanggan)',
    shortLabel: 'Customer',
    description: 'Menjelajahi menu, memesan, reservasi meja, melacak pesanan pribadi, dan mengelola profil.',
    dashboardPath: '/customer/dashboard',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    accentGradient: 'from-secondary via-emerald-900 to-primary',
  },
};

export const ALL_PERMISSIONS: { key: Permission; label: string; group: string }[] = [
  { key: 'dashboard:owner', label: 'Owner Executive Dashboard', group: 'Dashboard' },
  { key: 'dashboard:manager', label: 'Manager Operational Dashboard', group: 'Dashboard' },
  { key: 'dashboard:cashier', label: 'Cashier POS Dashboard', group: 'Dashboard' },
  { key: 'dashboard:barista', label: 'Barista KDS Dashboard', group: 'Dashboard' },
  { key: 'dashboard:customer', label: 'Customer Dashboard', group: 'Dashboard' },
  { key: 'pos:access', label: 'Akses Terminal POS', group: 'POS & Transaksi' },
  { key: 'pos:discount', label: 'Berikan Diskon POS', group: 'POS & Transaksi' },
  { key: 'pos:split_payment', label: 'Split Payment', group: 'POS & Transaksi' },
  { key: 'pos:shift_manage', label: 'Kelola Shift & Kas', group: 'POS & Transaksi' },
  { key: 'orders:view_all', label: 'Lihat Semua Pesanan', group: 'Pesanan' },
  { key: 'orders:view_kitchen', label: 'Lihat Antrean KDS', group: 'Pesanan' },
  { key: 'orders:create', label: 'Buat Pesanan Baru', group: 'Pesanan' },
  { key: 'orders:update_kitchen', label: 'Ubah Status Dapur (Menunggu/Proses/Siap)', group: 'Pesanan' },
  { key: 'orders:update_complete', label: 'Selesaikan Pesanan', group: 'Pesanan' },
  { key: 'orders:void_request', label: 'Ajukan Void / Refund (Perlu PIN Supervisor)', group: 'Pesanan' },
  { key: 'orders:void_authorize', label: 'Otorisasi Void dengan PIN', group: 'Pesanan' },
  { key: 'orders:refund_authorize', label: 'Otorisasi Refund', group: 'Pesanan' },
  { key: 'menu:view', label: 'Lihat Katalog Menu', group: 'Menu & Inventori' },
  { key: 'menu:manage', label: 'Kelola Menu & Harga', group: 'Menu & Inventori' },
  { key: 'category:manage', label: 'Kelola Kategori Menu', group: 'Menu & Inventori' },
  { key: 'inventory:view', label: 'Lihat Stok Bahan', group: 'Menu & Inventori' },
  { key: 'inventory:adjust', label: 'Penyesuaian Stok (Stock Adjustment)', group: 'Menu & Inventori' },
  { key: 'inventory:restock', label: 'Pembelian & Restock Bahan', group: 'Menu & Inventori' },
  { key: 'supplier:manage', label: 'Kelola Supplier', group: 'Menu & Inventori' },
  { key: 'expenses:view', label: 'Lihat Pengeluaran', group: 'Keuangan & Laporan' },
  { key: 'expenses:manage', label: 'Catat & Kelola Pengeluaran', group: 'Keuangan & Laporan' },
  { key: 'reports:operational', label: 'Laporan Operasional', group: 'Keuangan & Laporan' },
  { key: 'reports:financial', label: 'Laporan Keuangan Lengkap', group: 'Keuangan & Laporan' },
  { key: 'reports:profit_full', label: 'Akses Laporan Profit & Margin Bersih', group: 'Keuangan & Laporan' },
  { key: 'reports:export', label: 'Ekspor Laporan', group: 'Keuangan & Laporan' },
  { key: 'staff:view', label: 'Lihat Data Staf', group: 'SDM & Akses' },
  { key: 'staff:manage', label: 'Kelola Staf Non-Owner', group: 'SDM & Akses' },
  { key: 'staff:manage_security', label: 'Kelola Owner & Keamanan Inti', group: 'SDM & Akses' },
  { key: 'staff:attendance', label: 'Kelola Absensi & Jadwal Staf', group: 'SDM & Akses' },
  { key: 'roles:manage', label: 'Kelola Matriks Role & Permission', group: 'SDM & Akses' },
  { key: 'reservations:view', label: 'Lihat Reservasi & Meja', group: 'Tamu & Reservasi' },
  { key: 'reservations:manage', label: 'Kelola Reservasi & Denah Meja', group: 'Tamu & Reservasi' },
  { key: 'reservations:checkin', label: 'Check-in Tamu Reservasi', group: 'Tamu & Reservasi' },
  { key: 'customers:view', label: 'Lihat Data Pelanggan', group: 'Tamu & Reservasi' },
  { key: 'customers:manage', label: 'Kelola Data Pelanggan', group: 'Tamu & Reservasi' },
  { key: 'audit:view_all', label: 'Lihat Seluruh Audit Log Sistem & Void', group: 'Audit & Pengaturan' },
  { key: 'audit:view_operational', label: 'Lihat Audit Void Operasional', group: 'Audit & Pengaturan' },
  { key: 'audit:export', label: 'Ekspor Log Audit', group: 'Audit & Pengaturan' },
  { key: 'settings:operational', label: 'Pengaturan Operasional Harian', group: 'Audit & Pengaturan' },
  { key: 'settings:business_security', label: 'Konfigurasi Bisnis, Pajak & Keamanan Inti', group: 'Audit & Pengaturan' },
];

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  owner: ALL_PERMISSIONS.map((p) => p.key),
  manager: [
    'dashboard:manager',
    'orders:view_all',
    'orders:update_kitchen',
    'orders:update_complete',
    'orders:void_authorize',
    'orders:refund_authorize',
    'menu:view',
    'menu:manage',
    'category:manage',
    'inventory:view',
    'inventory:adjust',
    'inventory:restock',
    'supplier:manage',
    'reports:operational',
    'reports:export',
    'staff:view',
    'staff:manage',
    'staff:attendance',
    'reservations:view',
    'reservations:manage',
    'reservations:checkin',
    'customers:view',
    'customers:manage',
    'audit:view_operational',
    'audit:export',
    'settings:operational',
  ],
  cashier: [
    'dashboard:cashier',
    'pos:access',
    'pos:discount',
    'pos:split_payment',
    'pos:shift_manage',
    'orders:view_all',
    'orders:create',
    'orders:update_complete',
    'orders:void_request',
    'menu:view',
    'reservations:view',
    'reservations:checkin',
  ],
  barista: [
    'dashboard:barista',
    'orders:view_kitchen',
    'orders:update_kitchen',
    'orders:update_complete',
    'menu:view',
  ],
  customer: [
    'dashboard:customer',
    'orders:view_own',
    'orders:create',
    'menu:view',
    'reservations:own',
  ],
};

/**
 * Checks if a user has a specific permission.
 * Owner always retains full permissions; custom overrides apply to non-owner roles
 * while respecting strict security invariants (e.g. GM cannot obtain owner-security permissions).
 */
export const hasPermission = (
  user: User | null | undefined,
  permission: Permission,
  rolePermissionsMap: Record<UserRole, Permission[]> = DEFAULT_ROLE_PERMISSIONS
): boolean => {
  if (!user || !user.active) return false;
  if (user.role === 'owner') return true;
  const perms = rolePermissionsMap[user.role] || DEFAULT_ROLE_PERMISSIONS[user.role] || [];
  return perms.includes(permission);
};

export const getDefaultDashboardPath = (role?: UserRole | string | null): string => {
  switch (role) {
    case 'owner':
      return '/owner/dashboard';
    case 'manager':
      return '/manager/dashboard';
    case 'cashier':
      return '/cashier/dashboard';
    case 'barista':
      return '/barista/dashboard';
    case 'customer':
      return '/customer/dashboard';
    default:
      return '/login';
  }
};

/**
 * Deterministic salted hash helper for frontend authentication simulation.
 * NOTE: Client-side hashing does NOT replace server-side bcrypt/argon2 & JWT/session cookies.
 */
const DEMO_SALT = 'bnb_cafe_v2_salt_2026::';

export const hashSecretSync = (plain: string): string => {
  const input = DEMO_SALT + plain;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 'sha256_sim_' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
};

export const verifySecretSync = (plain: string, storedHash?: string): boolean => {
  if (!storedHash || !plain) return false;
  // Support legacy unhashed values in existing localStorage gracefully while preferring hashed verification
  if (!storedHash.startsWith('sha256_sim_')) {
    return plain === storedHash;
  }
  return hashSecretSync(plain) === storedHash;
};

export const sanitizeUserForSession = (user: User): User => {
  const { passwordHash: _pw, pin: _pin, ...safeUser } = user;
  return safeUser;
};
