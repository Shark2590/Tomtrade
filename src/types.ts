export type UserRole = 'admin' | 'player';

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  phone: string;
  balance: number;
  role: UserRole;
  referralCode: string;
  referredBy?: string;
  gender?: string;
  relationship?: string;
  isLocked: boolean;
  createdAt: number;
}

export interface Product {
  id: string;
  name: string;
  image: string;
  category: string;
  code: string;
  currentPrice: number;
  floorPrice: number;
  maxPrice: number;
  volatility: number;
  priceHistory: { timestamp: number; price: number }[];
  createdAt: number;
}

export interface Transaction {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  timestamp: number;
}

export interface News {
  id: string;
  title: string;
  content: string;
  impact: 'positive' | 'negative' | 'neutral';
  timestamp: number;
}

export interface UserAsset {
  productId: string;
  productName: string;
  quantity: number;
  averagePrice: number;
  lastUpdated: number;
}
