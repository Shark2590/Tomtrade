import React, { useState, useEffect } from 'react';
import { UserProfile, Product, Transaction } from '@/src/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  Package, 
  ArrowUpRight, 
  TrendingUp, 
  Activity,
  DollarSign
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
} from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalVolume: 0,
    activeUsers: 0
  });
  const [topProducts, setTopProducts] = useState<any[]>([]);

  useEffect(() => {
    const loadStats = () => {
      const users = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
      const products = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
      const transactions = JSON.parse(localStorage.getItem('tomtrade_transactions') || '[]');

      const volume = transactions.reduce((sum: number, tx: any) => sum + (tx.price * tx.quantity), 0);

      setStats({
        totalUsers: users.length,
        totalProducts: products.length,
        totalVolume: volume,
        activeUsers: users.filter((u: any) => !u.isLocked).length
      });

      setTopProducts(products.slice(0, 5).map((p: any) => ({ name: p.code, price: p.currentPrice })));
    };

    loadStats();
    const interval = setInterval(loadStats, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">Tổng quan hệ thống</h1>
          <p className="text-slate-500 font-medium">Chào mừng trở lại, Quản trị viên!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/admin/users">
          <div className="card-artistic hover:shadow-xl transition-all group cursor-pointer flex items-center gap-4">
            <div className="bg-soft-blue p-4 rounded-2xl group-hover:bg-main-blue transition-colors">
              <Users className="w-6 h-6 text-main-blue group-hover:text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Người dùng</p>
              <p className="text-2xl font-black text-slate-800">{stats.totalUsers}</p>
            </div>
          </div>
        </Link>

        <Link to="/admin/products">
          <div className="card-artistic hover:shadow-xl transition-all group cursor-pointer flex items-center gap-4">
            <div className="bg-emerald-50 p-4 rounded-2xl group-hover:bg-fresh-green transition-colors">
              <Package className="w-6 h-6 text-fresh-green group-hover:text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Sản phẩm</p>
              <p className="text-2xl font-black text-slate-800">{stats.totalProducts}</p>
            </div>
          </div>
        </Link>

        <div className="card-artistic flex items-center gap-4">
          <div className="bg-orange-50 p-4 rounded-2xl">
            <DollarSign className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Tổng khối lượng</p>
            <p className="text-base lg:text-lg font-black text-slate-800">{stats.totalVolume.toLocaleString()} đ</p>
          </div>
        </div>

        <div className="card-artistic flex items-center gap-4">
          <div className="bg-indigo-50 p-4 rounded-2xl">
            <Activity className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Giao dịch</p>
            <p className="text-2xl font-black text-slate-800">Active</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-artistic overflow-hidden">
          <div className="p-4 pb-0">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-main-blue" />
              Giá trị sản phẩm tiêu biểu
            </h3>
          </div>
          <div className="p-4 h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="price" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-artistic flex items-center justify-center text-slate-400 italic">
          <div className="text-center space-y-2">
            <div className="bg-slate-50 p-6 rounded-full inline-block">
              <ArrowUpRight className="w-12 h-12" />
            </div>
            <p className="font-bold">Đang theo dõi các biến động...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
