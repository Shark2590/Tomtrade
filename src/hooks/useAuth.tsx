import React, { useState, useEffect, createContext, useContext } from 'react';
import { UserProfile } from '@/src/types';

interface AuthContextType {
  user: { uid: string; email: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType>(null!);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<{ uid: string; email: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize default data if empty
    const users = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
    if (users.length === 0) {
      const adminUser = {
        uid: 'admin_1',
        username: 'Admin Tom',
        email: 'admin@tomtrade.com',
        password: 'admin',
        phone: '0123456789',
        balance: 1000000000,
        role: 'admin',
        referralCode: 'ADMIN1',
        isLocked: false,
        createdAt: Date.now()
      };
      localStorage.setItem('tomtrade_users', JSON.stringify([adminUser]));
    }

    const products = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
    if (products.length === 0) {
      const initialProducts = [
        {
          id: 'p1',
          name: 'Vàng SJC',
          code: 'GOLD',
          category: 'Kim loại',
          currentPrice: 85000000,
          floorPrice: 70000000,
          maxPrice: 100000000,
          volatility: 2,
          priceHistory: [{ timestamp: Date.now(), price: 85000000 }],
          createdAt: Date.now(),
          image: 'https://picsum.photos/seed/gold/400/400'
        },
        {
          id: 'p2',
          name: 'Bitcoin',
          code: 'BTC',
          category: 'Crypto',
          currentPrice: 1500000000,
          floorPrice: 1000000000,
          maxPrice: 2000000000,
          volatility: 8,
          priceHistory: [{ timestamp: Date.now(), price: 1500000000 }],
          createdAt: Date.now(),
          image: 'https://picsum.photos/seed/btc/400/400'
        },
        {
          id: 'p3',
          name: 'Bất động sản Quận 1',
          code: 'RE-Q1',
          category: 'Bất động sản',
          currentPrice: 500000000,
          floorPrice: 400000000,
          maxPrice: 800000000,
          volatility: 1,
          priceHistory: [{ timestamp: Date.now(), price: 500000000 }],
          createdAt: Date.now(),
          image: 'https://picsum.photos/seed/house/400/400'
        }
      ];
      localStorage.setItem('tomtrade_products', JSON.stringify(initialProducts));
    }

    const savedUser = localStorage.getItem('tomtrade_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      
      const currentUsers = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
      const userProfile = currentUsers.find((u: any) => u.uid === userData.uid);
      if (userProfile) {
        setProfile(userProfile);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const users = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
    const foundUser = users.find((u: any) => u.email === email && u.password === password);
    
    if (!foundUser) {
      throw new Error('Email hoặc mật khẩu không chính xác');
    }

    if (foundUser.isLocked) {
      throw new Error('Tài khoản của bạn đã bị khóa');
    }

    const userData = { uid: foundUser.uid, email: foundUser.email };
    setUser(userData);
    setProfile(foundUser);
    localStorage.setItem('tomtrade_user', JSON.stringify(userData));
  };

  const register = async (data: any) => {
    const users = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
    if (users.find((u: any) => u.email === data.email)) {
      throw new Error('Email đã được sử dụng');
    }

    const uid = 'user_' + Math.random().toString(36).substring(2, 9);
    const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const newUser: UserProfile = {
      uid,
      username: data.username,
      email: data.email,
      phone: data.phone,
      balance: 500000000,
      role: 'player',
      referralCode,
      isLocked: false,
      createdAt: Date.now(),
      gender: data.gender,
      relationship: data.relationship
    };

    // Handle referral bonus
    if (data.referralCode) {
      const referrerIndex = users.findIndex((u: any) => u.referralCode === data.referralCode);
      if (referrerIndex !== -1) {
        users[referrerIndex].balance += 100000000;
      }
    }

    users.push({ ...newUser, password: data.password });
    localStorage.setItem('tomtrade_users', JSON.stringify(users));
    
    const userData = { uid: newUser.uid, email: newUser.email };
    setUser(userData);
    setProfile(newUser);
    localStorage.setItem('tomtrade_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem('tomtrade_user');
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    if (!profile) return;
    const users = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
    const index = users.findIndex((u: any) => u.uid === profile.uid);
    if (index !== -1) {
      const updatedProfile = { ...users[index], ...data };
      users[index] = updatedProfile;
      localStorage.setItem('tomtrade_users', JSON.stringify(users));
      setProfile(updatedProfile);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
