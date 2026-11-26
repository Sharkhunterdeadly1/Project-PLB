import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Permission, User, UserRole } from '../types';
import {
  DEFAULT_ROLE_PERMISSIONS,
  getDefaultDashboardPath,
  hashSecretSync,
  hasPermission as checkPermission,
  sanitizeUserForSession,
  verifySecretSync,
} from '../utils/rbac';

interface SessionPayload {
  userId: string;
  role: UserRole;
  token: string;
  issuedAt: string;
}

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionToken: string | null;
  login: (
    emailOrUsername: string,
    passwordOrPin: string,
    rememberMe?: boolean
  ) => Promise<{ success: boolean; error?: string; user?: User; redirectPath?: string }>;
  loginCustomer: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<{ success: boolean; error?: string; user?: User }>;
  registerCustomer: (
    name: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<{ success: boolean; error?: string; user?: User }>;
  loginStaff: (
    emailOrUsername: string,
    passwordOrPin: string,
    rememberMe?: boolean
  ) => Promise<{ success: boolean; error?: string; user?: User; redirectPath?: string }>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string; code?: string }>;
  resetPassword: (
    email: string,
    code: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (data: Partial<User>) => void;
  toggleFavoriteItem: (menuItemId: string) => boolean;
  users: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => { success: boolean; error?: string };
  updateUser: (id: string, data: Partial<User>) => { success: boolean; error?: string };
  deleteUser: (id: string) => { success: boolean; error?: string };
  toggleUserActive: (id: string) => { success: boolean; error?: string };
  rolePermissions: Record<UserRole, Permission[]>;
  updateRolePermissions: (role: UserRole, permissions: Permission[]) => { success: boolean; error?: string };
  hasPermission: (permission: Permission) => boolean;
}

const USERS_STORAGE_KEY = 'bnb_users_v2';
const SESSION_STORAGE_KEY = 'bnb_auth_session_v2';
const ROLE_PERMS_STORAGE_KEY = 'bnb_role_permissions_v2';

// NOTE: Demo accounts for frontend simulation. Passwords are stored as deterministic salted hashes,
// not plaintext. Production deployments MUST move authentication and session issuance to a backend API.
const INITIAL_USERS: User[] = [
  {
    id: 'usr-customer-1',
    name: 'Sarah Amelia',
    email: 'pelanggan@brewandbloom.id',
    phone: '+62 812-9876-5432',
    address: 'Jl. Dharmawangsa Raya No. 14, Kebayoran Baru, Jakarta Selatan',
    role: 'customer',
    roleTitle: 'Pelanggan Setia (Loyalty Member)',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    passwordHash: hashSecretSync('password123'),
    active: true,
    loyaltyPoints: 240,
    loyaltyStamps: 7,
    createdAt: '2024-01-15',
    favoriteItems: ['menu-1', 'menu-2', 'menu-10'],
  },
  {
    id: 'usr-cashier-1',
    name: 'Anita Rahmawati',
    email: 'kasir@brewandbloom.id',
    username: 'anita.kasir',
    phone: '+62 856-1122-3344',
    role: 'cashier',
    roleTitle: 'Kasir POS & Front of House',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    pin: hashSecretSync('1234'),
    passwordHash: hashSecretSync('kasir123'),
    shift: 'Pagi',
    active: true,
    createdAt: '2024-02-01',
  },
  {
    id: 'usr-barista-1',
    name: 'Dimas Prasetyo',
    email: 'barista@brewandbloom.id',
    username: 'dimas.barista',
    phone: '+62 813-8877-6655',
    role: 'barista',
    roleTitle: 'Barista Lead (Head Barista)',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    pin: hashSecretSync('4412'),
    passwordHash: hashSecretSync('barista123'),
    shift: 'Pagi',
    active: true,
    createdAt: '2024-02-01',
  },
  {
    id: 'usr-manager-1',
    name: 'Sarah Administrator',
    email: 'manager@brewandbloom.id',
    username: 'sarah.manager',
    phone: '+62 812-3456-7890',
    role: 'manager',
    roleTitle: 'General Manager & Supervisor',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    pin: hashSecretSync('9901'),
    passwordHash: hashSecretSync('manager123'),
    shift: 'Siang',
    active: true,
    createdAt: '2023-11-10',
  },
  {
    id: 'usr-owner-1',
    name: 'Budi Santoso',
    email: 'owner@brewandbloom.id',
    username: 'budi.owner',
    phone: '+62 811-9988-7766',
    role: 'owner',
    roleTitle: 'Pemilik Usaha (Café Owner)',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    pin: hashSecretSync('8821'),
    passwordHash: hashSecretSync('owner123'),
    shift: 'Penuh',
    active: true,
    createdAt: '2023-08-01',
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const loadStoredSession = (): SessionPayload | null => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY) || sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionPayload;
    if (!parsed?.userId || !parsed?.token) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(USERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as User[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore corrupted storage
    }
    return INITIAL_USERS;
  });

  const [session, setSession] = useState<SessionPayload | null>(() => loadStoredSession());
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, Permission[]>>(() => {
    try {
      const saved = localStorage.getItem(ROLE_PERMS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_ROLE_PERMISSIONS, ...JSON.parse(saved), owner: DEFAULT_ROLE_PERMISSIONS.owner };
      }
    } catch {
      // ignore
    }
    return DEFAULT_ROLE_PERMISSIONS;
  });

  // Derive authenticated user from the server/user store rather than trusting raw localStorage role blindly
  const rawCurrentUser = session ? users.find((u) => u.id === session.userId && u.active) || null : null;
  const currentUser = rawCurrentUser ? sanitizeUserForSession(rawCurrentUser) : null;

  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(ROLE_PERMS_STORAGE_KEY, JSON.stringify(rolePermissions));
  }, [rolePermissions]);

  // Clear invalid/inactive sessions automatically
  useEffect(() => {
    if (session && !rawCurrentUser) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      setSession(null);
    }
  }, [session, rawCurrentUser]);

  const persistSession = (user: User, rememberMe: boolean) => {
    const newSession: SessionPayload = {
      userId: user.id,
      role: user.role,
      token: 'bnb_tok_' + Math.random().toString(36).slice(2) + Date.now().toString(36),
      issuedAt: new Date().toISOString(),
    };
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    if (rememberMe) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    }
    setSession(newSession);
  };

  const login = async (
    emailOrUsername: string,
    passwordOrPin: string,
    rememberMe = false
  ): Promise<{ success: boolean; error?: string; user?: User; redirectPath?: string }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 450));

    const identifier = emailOrUsername.trim().toLowerCase();
    const secret = passwordOrPin.trim();

    if (!identifier || !secret) {
      setIsLoading(false);
      return { success: false, error: 'Email/username dan kata sandi wajib diisi.' };
    }

    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === identifier || (u.username && u.username.toLowerCase() === identifier)
    );

    if (!matchedUser) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Akun tidak ditemukan. Periksa kembali alamat email atau username Anda.',
      };
    }

    const isPasswordValid = verifySecretSync(secret, matchedUser.passwordHash);
    const isPinValid = matchedUser.role !== 'customer' && verifySecretSync(secret, matchedUser.pin);

    if (!isPasswordValid && !isPinValid) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Kata sandi atau PIN yang Anda masukkan salah.',
      };
    }

    if (!matchedUser.active) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Akun Anda saat ini dinonaktifkan. Hubungi General Manager atau Owner.',
      };
    }

    persistSession(matchedUser, rememberMe);
    setIsLoading(false);

    const safeUser = sanitizeUserForSession(matchedUser);
    return {
      success: true,
      user: safeUser,
      redirectPath: getDefaultDashboardPath(safeUser.role),
    };
  };

  const loginCustomer = async (
    email: string,
    password: string,
    rememberMe = false
  ): Promise<{ success: boolean; error?: string; user?: User }> => {
    const res = await login(email, password, rememberMe);
    if (!res.success || !res.user) return { success: false, error: res.error };
    if (res.user.role !== 'customer') {
      return { success: false, error: 'Akun ini bukan akun pelanggan.' };
    }
    return { success: true, user: res.user };
  };

  const loginStaff = async (
    emailOrUsername: string,
    passwordOrPin: string,
    rememberMe = false
  ): Promise<{ success: boolean; error?: string; user?: User; redirectPath?: string }> => {
    const res = await login(emailOrUsername, passwordOrPin, rememberMe);
    if (!res.success || !res.user) return res;
    if (res.user.role === 'customer') {
      return { success: false, error: 'Akun pelanggan tidak memiliki akses ke portal staf.' };
    }
    return res;
  };

  const registerCustomer = async (
    name: string,
    email: string,
    phone: string,
    password: string
  ): Promise<{ success: boolean; error?: string; user?: User }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 500));

    const normalizedEmail = email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);

    if (exists) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Alamat email ini sudah terdaftar. Silakan login langsung.',
      };
    }

    const newUser: User = {
      id: 'usr-customer-' + Date.now(),
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      role: 'customer',
      roleTitle: 'Pelanggan Baru Brew & Bloom',
      passwordHash: hashSecretSync(password),
      active: true,
      loyaltyPoints: 50,
      loyaltyStamps: 1,
      createdAt: new Date().toISOString().split('T')[0],
      favoriteItems: [],
    };

    setUsers((prev) => [...prev, newUser]);
    persistSession(newUser, true);
    setIsLoading(false);

    return { success: true, user: sanitizeUserForSession(newUser) };
  };

  const logout = useCallback(() => {
    setSession(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    // Also clean legacy session keys if present
    localStorage.removeItem('bnb_current_user');
  }, []);

  const forgotPassword = async (email: string): Promise<{ success: boolean; error?: string; code?: string }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setIsLoading(false);

    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      return {
        success: false,
        error: 'Email tidak ditemukan di sistem Brew & Bloom Café.',
      };
    }

    const verificationCode = '882914';
    return { success: true, code: verificationCode };
  };

  const resetPassword = async (
    email: string,
    code: string,
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setIsLoading(false);

    if (code !== '882914') {
      return { success: false, error: 'Kode verifikasi reset salah atau kedaluwarsa.' };
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.email.toLowerCase() === email.trim().toLowerCase()
          ? { ...u, passwordHash: hashSecretSync(newPassword) }
          : u
      )
    );

    return { success: true };
  };

  const updateProfile = (data: Partial<User>) => {
    if (!currentUser) return;
    // Prevent self-escalation of role or active state through profile update
    const { role: _r, active: _a, id: _id, ...safeData } = data;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              ...safeData,
              passwordHash: safeData.passwordHash ? hashSecretSync(safeData.passwordHash) : u.passwordHash,
            }
          : u
      )
    );
  };

  const toggleFavoriteItem = (menuItemId: string): boolean => {
    if (!currentUser) return false;
    const currentFavs = currentUser.favoriteItems || [];
    const exists = currentFavs.includes(menuItemId);
    const nextFavs = exists ? currentFavs.filter((id) => id !== menuItemId) : [...currentFavs, menuItemId];
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, favoriteItems: nextFavs } : u))
    );
    return !exists;
  };

  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      return checkPermission(currentUser, permission, rolePermissions);
    },
    [currentUser, rolePermissions]
  );

  const addUser = (userData: Omit<User, 'id' | 'createdAt'>): { success: boolean; error?: string } => {
    if (!hasPermission('staff:manage')) {
      return { success: false, error: 'Tidak memiliki izin menambah akun pengguna.' };
    }
    if (userData.role === 'owner' && currentUser?.role !== 'owner') {
      return { success: false, error: 'Hanya Owner yang dapat membuat akun dengan role Owner.' };
    }
    const newUser: User = {
      ...userData,
      id: 'usr-' + Date.now(),
      passwordHash: userData.passwordHash ? hashSecretSync(userData.passwordHash) : hashSecretSync('123456'),
      pin: userData.pin ? hashSecretSync(userData.pin) : undefined,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUsers((prev) => [...prev, newUser]);
    return { success: true };
  };

  const updateUser = (id: string, data: Partial<User>): { success: boolean; error?: string } => {
    const target = users.find((u) => u.id === id);
    if (!target) return { success: false, error: 'Pengguna tidak ditemukan.' };
    if (target.role === 'owner' && currentUser?.role !== 'owner') {
      return { success: false, error: 'General Manager tidak diizinkan mengubah data atau akses Owner.' };
    }
    if (data.role === 'owner' && currentUser?.role !== 'owner') {
      return { success: false, error: 'Hanya Owner yang dapat menetapkan role Owner.' };
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              ...data,
              passwordHash: data.passwordHash ? hashSecretSync(data.passwordHash) : u.passwordHash,
              pin: data.pin ? hashSecretSync(data.pin) : u.pin,
            }
          : u
      )
    );
    return { success: true };
  };

  const deleteUser = (id: string): { success: boolean; error?: string } => {
    const target = users.find((u) => u.id === id);
    if (!target) return { success: false, error: 'Pengguna tidak ditemukan.' };
    if (target.role === 'owner') {
      return { success: false, error: 'Akun Owner tidak boleh dihapus demi keamanan sistem.' };
    }
    if (!hasPermission('staff:manage')) {
      return { success: false, error: 'Tidak memiliki izin menghapus akun.' };
    }
    setUsers((prev) => prev.filter((u) => u.id !== id));
    return { success: true };
  };

  const toggleUserActive = (id: string): { success: boolean; error?: string } => {
    const target = users.find((u) => u.id === id);
    if (!target) return { success: false, error: 'Pengguna tidak ditemukan.' };
    if (target.role === 'owner' && currentUser?.role !== 'owner') {
      return { success: false, error: 'General Manager tidak boleh menonaktifkan akun Owner.' };
    }
    if (target.id === currentUser?.id) {
      return { success: false, error: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' };
    }
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)));
    return { success: true };
  };

  const updateRolePermissions = (role: UserRole, permissions: Permission[]): { success: boolean; error?: string } => {
    if (currentUser?.role !== 'owner') {
      return { success: false, error: 'Hanya Owner yang dapat mengubah matriks Role & Permission.' };
    }
    if (role === 'owner') {
      return { success: false, error: 'Hak akses Owner bersifat penuh dan tidak dapat dibatasi.' };
    }
    // Enforce invariant: non-owner roles can never receive owner-security permissions
    const forbiddenForNonOwner: Permission[] = ['staff:manage_security', 'roles:manage', 'settings:business_security'];
    const sanitizedPerms = permissions.filter((p) => !forbiddenForNonOwner.includes(p));
    setRolePermissions((prev) => ({
      ...prev,
      [role]: sanitizedPerms,
    }));
    return { success: true };
  };

  // Expose sanitized users list (without exposing password hashes or raw PINs to components)
  const safeUsers = users.map(sanitizeUserForSession);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        sessionToken: session?.token || null,
        login,
        loginCustomer,
        registerCustomer,
        loginStaff,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile,
        toggleFavoriteItem,
        users: safeUsers,
        addUser,
        updateUser,
        deleteUser,
        toggleUserActive,
        rolePermissions,
        updateRolePermissions,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
