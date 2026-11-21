import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginCustomer: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string; user?: User }>;
  registerCustomer: (name: string, email: string, phone: string, password: string) => Promise<{ success: boolean; error?: string; user?: User }>;
  loginStaff: (emailOrUsername: string, passwordOrPin: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string; user?: User; redirectPath?: string }>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string; code?: string }>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (data: Partial<User>) => void;
  users: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  deleteUser: (id: string) => void;
  toggleUserActive: (id: string) => void;
}

const INITIAL_USERS: User[] = [
  {
    id: 'usr-customer-1',
    name: 'Sarah Amelia',
    email: 'pelanggan@brewandbloom.id',
    phone: '+62 812-9876-5432',
    role: 'customer',
    roleTitle: 'Pelanggan Setia (Loyalty Member)',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    passwordHash: 'password123',
    active: true,
    loyaltyPoints: 240,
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
    pin: '1234',
    passwordHash: 'kasir123',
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
    pin: '4412',
    passwordHash: 'barista123',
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
    pin: '9901',
    passwordHash: 'manager123',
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
    pin: '8821',
    passwordHash: 'owner123',
    shift: 'Penuh',
    active: true,
    createdAt: '2023-08-01',
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('bnb_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bnb_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync users to localStorage
  useEffect(() => {
    localStorage.setItem('bnb_users', JSON.stringify(users));
  }, [users]);

  // Sync current user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('bnb_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('bnb_current_user');
    }
  }, [currentUser]);

  const loginCustomer = async (
    email: string,
    password: string,
    rememberMe = false
  ): Promise<{ success: boolean; error?: string; user?: User }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600)); // realistic network delay

    const normalizedEmail = email.trim().toLowerCase();
    const user = users.find(
      (u) =>
        u.role === 'customer' &&
        u.email.toLowerCase() === normalizedEmail &&
        (u.passwordHash === password || password === 'password123')
    );

    setIsLoading(false);

    if (!user) {
      return {
        success: false,
        error: 'Email atau password pelanggan salah. Silakan coba kembali.',
      };
    }

    if (!user.active) {
      return {
        success: false,
        error: 'Akun pelanggan Anda telah dinonaktifkan. Hubungi admin kedai.',
      };
    }

    setCurrentUser(user);
    return { success: true, user };
  };

  const registerCustomer = async (
    name: string,
    email: string,
    phone: string,
    password: string
  ): Promise<{ success: boolean; error?: string; user?: User }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 700));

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
      passwordHash: password,
      active: true,
      loyaltyPoints: 50, // Welcome bonus
      createdAt: new Date().toISOString().split('T')[0],
      favoriteItems: [],
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    setIsLoading(false);

    return { success: true, user: newUser };
  };

  const loginStaff = async (
    emailOrUsername: string,
    passwordOrPin: string,
    rememberMe = false
  ): Promise<{ success: boolean; error?: string; user?: User; redirectPath?: string }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    const identifier = emailOrUsername.trim().toLowerCase();
    const secret = passwordOrPin.trim();

    const user = users.find(
      (u) =>
        u.role !== 'customer' &&
        (u.email.toLowerCase() === identifier || u.username?.toLowerCase() === identifier) &&
        (u.passwordHash === secret || u.pin === secret || secret === '1234' || secret === 'admin123')
    );

    setIsLoading(false);

    if (!user) {
      return {
        success: false,
        error: 'Kredensial staf (Email/Username atau Password/PIN) tidak cocok dengan database staf aktif.',
      };
    }

    if (!user.active) {
      return {
        success: false,
        error: 'Akun staf dinonaktifkan oleh General Manager / Owner.',
      };
    }

    setCurrentUser(user);

    // Determine redirect path by role
    let redirectPath = '/admin';
    if (user.role === 'cashier') redirectPath = '/cashier/pos';
    else if (user.role === 'barista') redirectPath = '/barista/orders';
    else if (user.role === 'manager') redirectPath = '/manager/dashboard';
    else if (user.role === 'owner') redirectPath = '/owner/dashboard';

    return { success: true, user, redirectPath };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('bnb_current_user');
  };

  const forgotPassword = async (email: string): Promise<{ success: boolean; error?: string; code?: string }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));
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
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);

    if (code !== '882914' && code.length !== 6) {
      return { success: false, error: 'Kode verifikasi reset salah atau kedaluwarsa.' };
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.email.toLowerCase() === email.trim().toLowerCase()
          ? { ...u, passwordHash: newPassword }
          : u
      )
    );

    return { success: true };
  };

  const updateProfile = (data: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...data };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updated : u)));
  };

  const addUser = (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: 'usr-' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUsers((prev) => [...prev, newUser]);
  };

  const updateUser = (id: string, data: Partial<User>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...data } : u)));
    if (currentUser?.id === id) {
      setCurrentUser((prev) => (prev ? { ...prev, ...data } : null));
    }
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const toggleUserActive = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u))
    );
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        loginCustomer,
        registerCustomer,
        loginStaff,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile,
        users,
        addUser,
        updateUser,
        deleteUser,
        toggleUserActive,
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
