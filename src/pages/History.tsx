import React, { useState, useEffect } from 'react';
import { useAuth } from '@/src/hooks/useAuth';
import { Transaction } from '@/src/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { History as HistoryIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function History() {
  const { profile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (profile?.uid) {
      const loadTransactions = () => {
        const allTransactions = JSON.parse(localStorage.getItem('tomtrade_transactions') || '[]');
        const userTxs = allTransactions
          .filter((tx: any) => tx.userId === profile.uid)
          .sort((a: any, b: any) => b.timestamp - a.timestamp);
        setTransactions(userTxs);
      };
      loadTransactions();
      const interval = setInterval(loadTransactions, 1000);
      return () => clearInterval(interval);
    }
  }, [profile?.uid]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <div className="bg-main-blue p-3 rounded-2xl shadow-lg shadow-blue-100">
          <HistoryIcon className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-800">Lịch sử giao dịch</h1>
          <p className="text-slate-500 font-medium">Xem lại các lệnh mua bán của bạn</p>
        </div>
      </div>

      <div className="card-artistic overflow-hidden bg-white p-0">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="border-b border-slate-100">
              <TableHead className="font-bold text-slate-500">Thời gian</TableHead>
              <TableHead className="font-bold text-slate-500">Sản phẩm</TableHead>
              <TableHead className="font-bold text-slate-500">Loại</TableHead>
              <TableHead className="font-bold text-right text-slate-500">Số lượng</TableHead>
              <TableHead className="font-bold text-right text-slate-500">Giá khớp</TableHead>
              <TableHead className="font-bold text-right text-slate-500">Tổng tiền</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => (
              <TableRow key={tx.id} className="hover:bg-soft-blue/30 transition-colors border-b border-slate-50 last:border-0">
                <TableCell className="text-slate-400 font-medium text-xs">
                  {new Date(tx.timestamp).toLocaleString()}
                </TableCell>
                <TableCell>
                  <span className="font-bold text-slate-800">{tx.productName}</span>
                </TableCell>
                <TableCell>
                  <span className={cn(
                    "rounded-lg px-2 py-1 font-black text-[10px]",
                    tx.type === 'buy' ? "bg-emerald-50 text-fresh-green" : "bg-rose-50 text-warning-red"
                  )}>
                    {tx.type === 'buy' ? 'MUA' : 'BÁN'}
                  </span>
                </TableCell>
                <TableCell className="text-right font-bold text-slate-600">
                  {tx.quantity}
                </TableCell>
                <TableCell className="text-right font-bold text-slate-600">
                  {tx.price.toLocaleString()} đ
                </TableCell>
                <TableCell className="text-right font-black text-main-blue">
                  {(tx.price * tx.quantity).toLocaleString()} đ
                </TableCell>
              </TableRow>
            ))}
            {transactions.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-400 italic font-medium">
                  Bạn chưa thực hiện giao dịch nào
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
