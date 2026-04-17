import React, { useState, useEffect } from 'react';
import { useAuth } from '@/src/hooks/useAuth';
import { UserProfile, Product, Transaction } from '@/src/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trophy, Medal, Crown, User as UserIcon, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function Ranking() {
  const [rankings, setRankings] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const loadData = () => {
      const savedProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
      setProducts(savedProducts);

      const users = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
      const txs = JSON.parse(localStorage.getItem('tomtrade_transactions') || '[]');

      const userRankings = users.map((user: any) => {
        const userTxs = txs.filter((tx: any) => tx.userId === user.uid);
        const assetMap: Record<string, number> = {};
        
        userTxs.forEach((tx: any) => {
          if (!assetMap[tx.productId]) assetMap[tx.productId] = 0;
          assetMap[tx.productId] += tx.type === 'buy' ? tx.quantity : -tx.quantity;
        });

        const assetValue = Object.entries(assetMap).reduce((total, [pid, qty]) => {
          const product = savedProducts.find((p: any) => p.id === pid);
          return total + (qty * (product?.currentPrice || 0));
        }, 0);

        return {
          ...user,
          totalAssets: user.balance + assetValue
        };
      });

      setRankings(userRankings.sort((a: any, b: any) => b.totalAssets - a.totalAssets));
    };

    loadData();
    const interval = setInterval(loadData, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-4 bg-main-blue rounded-3xl shadow-lg shadow-blue-100 mb-4">
          <Trophy className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl font-black text-slate-800 tracking-tight">Bảng Xếp Hạng</h1>
        <p className="text-slate-500 font-medium italic">Những nhà đầu tư tài ba nhất TomTrade</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {rankings.slice(0, 3).map((user, index) => (
          <div key={user.uid} className={cn(
            "card-artistic relative overflow-hidden",
            index === 0 ? "bg-main-blue text-white scale-110 z-10" : "bg-white"
          )}>
            <div className={cn(
              "absolute top-0 right-0 p-4",
              index === 0 ? "text-yellow-300" : index === 1 ? "text-slate-300" : "text-orange-300"
            )}>
              {index === 0 ? <Crown className="w-10 h-10" /> : <Medal className="w-8 h-8" />}
            </div>
            <div className="p-4 text-center space-y-4">
              <div className={cn(
                "w-20 h-20 rounded-full mx-auto flex items-center justify-center text-3xl font-black",
                index === 0 ? "bg-white/20" : "bg-soft-blue text-main-blue"
              )}>
                {user.username[0].toUpperCase()}
              </div>
              <div>
                <h3 className="text-xl font-black truncate">{user.username}</h3>
                <p className={cn(
                  "text-sm font-bold",
                  index === 0 ? "text-blue-100" : "text-slate-400"
                )}>Hạng {index + 1}</p>
              </div>
              <div className={cn(
                "py-2 px-4 rounded-2xl font-black",
                index === 0 ? "bg-white/20" : "bg-soft-blue text-main-blue"
              )}>
                {user.totalAssets.toLocaleString()} đ
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card-artistic overflow-hidden bg-white p-0">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="border-b border-slate-100">
              <TableHead className="w-20 text-center font-bold text-slate-500">Hạng</TableHead>
              <TableHead className="font-bold text-slate-500">Nhà đầu tư</TableHead>
              <TableHead className="font-bold text-right text-slate-500">Tổng tài sản</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rankings.map((user, index) => (
              <TableRow key={user.uid} className="hover:bg-soft-blue/30 transition-colors border-b border-slate-50 last:border-0">
                <TableCell className="text-center font-black text-slate-400">
                  {index + 1}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="bg-soft-blue p-2 rounded-xl">
                      <UserIcon className="w-5 h-5 text-main-blue" />
                    </div>
                    <span className="font-bold text-slate-800">{user.username}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-black text-main-blue">
                  {user.totalAssets.toLocaleString()} đ
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
