import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/src/hooks/useAuth';
import { useMarket, updateMarketPrices } from '@/src/hooks/useMarket';
import { Product, UserAsset, Transaction } from '@/src/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight,
  ShoppingBag,
  LineChart,
  Newspaper,
  LayoutDashboard,
  Trophy,
  History as HistoryIcon,
  User,
  LogOut,
  Activity,
  Plus,
  ListFilter,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'motion/react';

const PRODUCT_CATEGORIES = [
  'Thời trang & Phụ kiện',
  'Mỹ phẩm',
  'Đồ gia dụng & Nội thất',
  'Thực phẩm & Đồ uống',
  'Mẹ & Bé',
  'Đồ công nghệ',
  'Ô tô & xe máy',
  'Sản phẩm khác'
];

export default function PlayerDashboard() {
  const { profile, updateProfile, logout } = useAuth();
  const { products, news, countdown, loading } = useMarket();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [analysisTab, setAnalysisTab] = useState('Tất cả');
  const [assets, setAssets] = useState<UserAsset[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [tradeQuantity, setTradeQuantity] = useState(1);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [assetDisplayLimit, setAssetDisplayLimit] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  // Fetch user assets from local storage
  useEffect(() => {
    if (profile?.uid) {
      const loadAssets = () => {
        const allTransactions = JSON.parse(localStorage.getItem('tomtrade_transactions') || '[]');
        const userTxs = allTransactions.filter((tx: any) => tx.userId === profile.uid);
        
        const assetMap: Record<string, UserAsset> = {};
        
        userTxs.forEach((tx: any) => {
          if (!assetMap[tx.productId]) {
            assetMap[tx.productId] = { productId: tx.productId, productName: tx.productName, quantity: 0, averagePrice: 0, lastUpdated: 0 };
          }
          if (tx.type === 'buy') {
            const totalCost = assetMap[tx.productId].quantity * assetMap[tx.productId].averagePrice + tx.quantity * tx.price;
            assetMap[tx.productId].quantity += tx.quantity;
            assetMap[tx.productId].averagePrice = totalCost / assetMap[tx.productId].quantity;
          } else {
            assetMap[tx.productId].quantity -= tx.quantity;
          }
          assetMap[tx.productId].lastUpdated = Math.max(assetMap[tx.productId].lastUpdated || 0, tx.timestamp);
        });

        // Filter out empty assets and sort by lastUpdated descending (recency)
        const sortedAssets = Object.values(assetMap)
          .filter(a => a.quantity > 0)
          .sort((a, b) => b.lastUpdated - a.lastUpdated);

        setAssets(sortedAssets);
      };

      loadAssets();
      const interval = setInterval(loadAssets, 1000);
      return () => clearInterval(interval);
    }
  }, [profile?.uid]);

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => 
      (selectedCategory === 'Tất cả' || p.category === selectedCategory) &&
      (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.code.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (analysisTab === 'Tăng mạnh') {
      result = result
        .filter(p => {
          const prevPrice = p.priceHistory[p.priceHistory.length - 2]?.price || p.currentPrice;
          return p.currentPrice > prevPrice;
        })
        .sort((a, b) => {
          const changeA = (a.currentPrice - (a.priceHistory[a.priceHistory.length - 2]?.price || a.currentPrice)) / (a.priceHistory[a.priceHistory.length - 2]?.price || 1);
          const changeB = (b.currentPrice - (b.priceHistory[b.priceHistory.length - 2]?.price || b.currentPrice)) / (b.priceHistory[b.priceHistory.length - 2]?.price || 1);
          return changeB - changeA;
        });
    } else if (analysisTab === 'Giảm sâu') {
      result = result
        .filter(p => {
          const prevPrice = p.priceHistory[p.priceHistory.length - 2]?.price || p.currentPrice;
          return p.currentPrice < prevPrice;
        })
        .sort((a, b) => {
          const changeA = (a.currentPrice - (a.priceHistory[a.priceHistory.length - 2]?.price || a.currentPrice)) / (a.priceHistory[a.priceHistory.length - 2]?.price || 1);
          const changeB = (b.currentPrice - (b.priceHistory[b.priceHistory.length - 2]?.price || b.currentPrice)) / (b.priceHistory[b.priceHistory.length - 2]?.price || 1);
          return changeA - changeB;
        });
    } else if (analysisTab === 'Tiềm năng') {
      result = result.sort((a, b) => b.volatility - a.volatility);
    }

    return result;
  }, [products, searchTerm, selectedCategory, analysisTab]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    return filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredProducts, currentPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, analysisTab]);

  const categories = useMemo(() => ['All', ...new Set(products.map(p => p.category))], [products]);

  const investedValue = useMemo(() => {
    return assets.reduce((total, asset) => total + (asset.quantity * asset.averagePrice), 0);
  }, [assets]);

  const totalAssetValue = useMemo(() => {
    const assetValue = assets.reduce((total, asset) => {
      const product = products.find(p => p.id === asset.productId);
      return total + (asset.quantity * (product?.currentPrice || 0));
    }, 0);
    return (profile?.balance || 0) + assetValue;
  }, [assets, products, profile?.balance]);

  const profit = totalAssetValue - 500000000;
  const profitPercent = (profit / 500000000) * 100;

  const handleTrade = async () => {
    if (!selectedProduct || !profile) return;
    
    const totalCost = selectedProduct.currentPrice * tradeQuantity;
    
    if (tradeType === 'buy') {
      if (profile.balance < totalCost) {
        return toast.error('Số dư không đủ!');
      }
      
      const newTransaction = {
        id: 'tx_' + Date.now(),
        userId: profile.uid,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        type: 'buy',
        quantity: tradeQuantity,
        price: selectedProduct.currentPrice,
        timestamp: Date.now()
      };

      const allTransactions = JSON.parse(localStorage.getItem('tomtrade_transactions') || '[]');
      localStorage.setItem('tomtrade_transactions', JSON.stringify([...allTransactions, newTransaction]));
      
      updateProfile({ balance: profile.balance - totalCost });
      
      toast.success(`Đã mua ${tradeQuantity} ${selectedProduct.name}`);
      setIsTradeModalOpen(false);
    } else {
      const asset = assets.find(a => a.productId === selectedProduct.id);
      if (!asset || asset.quantity < tradeQuantity) {
        return toast.error('Không đủ số lượng để bán!');
      }
      
      const newTransaction = {
        id: 'tx_' + Date.now(),
        userId: profile.uid,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        type: 'sell',
        quantity: tradeQuantity,
        price: selectedProduct.currentPrice,
        timestamp: Date.now()
      };

      const allTransactions = JSON.parse(localStorage.getItem('tomtrade_transactions') || '[]');
      localStorage.setItem('tomtrade_transactions', JSON.stringify([...allTransactions, newTransaction]));
      
      updateProfile({ balance: profile.balance + totalCost });
      
      toast.success(`Đã bán ${tradeQuantity} ${selectedProduct.name}`);
      setIsTradeModalOpen(false);
    }
  };

  const rankings = useMemo(() => {
    const users = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
    const txs = JSON.parse(localStorage.getItem('tomtrade_transactions') || '[]');
    const savedProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');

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

    return userRankings.sort((a: any, b: any) => b.totalAssets - a.totalAssets);
  }, [products]);

  if (loading) return <div className="flex items-center justify-center h-screen">Loading Market...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_220px] gap-6 max-w-[1260px] mx-auto">
      {/* Left Sidebar: Menu */}
      <aside className="space-y-6 hidden lg:block">
        <div className="card-artistic space-y-4 bg-main-blue text-white">
          <div className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider opacity-80">
            <Wallet className="w-4 h-4" />
            Tài chính
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase opacity-60">Tổng tài sản</p>
              <p className="text-lg font-black">{totalAssetValue.toLocaleString()} đ</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase opacity-60">Số dư</p>
              <p className="text-sm font-bold">{(profile?.balance || 0).toLocaleString()} đ</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase opacity-60">Lợi nhuận</p>
              <p className={cn(
                "text-sm font-bold",
                profit >= 0 ? "text-emerald-300" : "text-rose-300"
              )}>
                {profit >= 0 ? '+' : ''}{profit.toLocaleString()} đ
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase opacity-60">Giá trị đầu tư</p>
              <p className="text-sm font-bold">{investedValue.toLocaleString()} đ</p>
            </div>
          </div>
        </div>

        <div className="card-artistic space-y-4">
          <div className="text-sm font-bold text-main-blue flex items-center gap-2 uppercase tracking-wider">
            <ListFilter className="w-4 h-4" />
            Danh mục sản phẩm
          </div>
          <div className="space-y-1">
            <button 
              onClick={() => setSelectedCategory('Tất cả')}
              className={cn(
                "w-full flex items-center gap-3 p-2.5 rounded-xl font-bold text-[11px] transition-all",
                selectedCategory === 'Tất cả' ? "bg-soft-blue text-main-blue" : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <div className={cn("w-1.5 h-1.5 rounded-full", selectedCategory === 'Tất cả' ? "bg-main-blue" : "bg-slate-200")} />
              Tất cả
            </button>
            {PRODUCT_CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "w-full flex items-center gap-3 p-2.5 rounded-xl font-bold text-[11px] transition-all",
                  selectedCategory === cat ? "bg-soft-blue text-main-blue" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <div className={cn("w-1.5 h-1.5 rounded-full", selectedCategory === cat ? "bg-main-blue" : "bg-slate-200")} />
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-2 text-[11px] text-slate-400 font-medium">
          Mã giới thiệu: <strong className="text-main-blue">{profile?.referralCode}</strong>
        </div>
      </aside>

      {/* Center Content: Market */}
      <div className="space-y-6 min-w-0">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-800">Sàn Giao Dịch</h2>
            <p className="text-[11px] text-slate-500 font-medium">Hệ thống: {new Date().toLocaleString()}</p>
          </div>
          <div className="w-14 h-14 border-4 border-main-blue rounded-full flex items-center justify-center font-black text-main-blue bg-white shadow-sm">
            {countdown}s
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Tìm kiếm sản phẩm cute..." 
            className="w-full h-12 pl-12 pr-4 bg-white border-2 border-soft-blue rounded-2xl font-medium focus:outline-none focus:border-main-blue transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Market News ticker Section */}
        <div className="bg-white border-2 border-soft-blue rounded-2xl overflow-hidden relative h-10 flex items-center shadow-sm w-full">
          <div className="absolute left-0 top-0 bottom-0 px-3 bg-main-blue text-white z-10 flex items-center shrink-0">
            <Newspaper className="w-4 h-4 mr-2" />
            <span className="text-[10px] font-black uppercase tracking-wider whitespace-nowrap">Tin Sàn</span>
          </div>
          <div className="flex whitespace-nowrap animate-marquee hover:pause-marquee pl-28">
            {news.map((item, idx) => (
              <div key={`news-${item.id}-${idx}`} className="inline-flex items-center gap-2 px-6">
                <span className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  item.impact === 'positive' ? "bg-fresh-green" : "bg-warning-red"
                )} />
                <span className="text-[10px] font-bold text-slate-400">
                  [{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]
                </span>
                <span className="text-xs font-black text-slate-700">{item.title}</span>
              </div>
            ))}
            {/* Duplicate for seamless loop */}
            {news.slice(0, 5).map((item, idx) => (
              <div key={`news-dup-${item.id}-${idx}`} className="inline-flex items-center gap-2 px-6">
                <span className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  item.impact === 'positive' ? "bg-fresh-green" : "bg-warning-red"
                )} />
                <span className="text-[10px] font-bold text-slate-400">
                  [{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]
                </span>
                <span className="text-xs font-black text-slate-700">{item.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          {['Tất cả', 'Tăng mạnh', 'Giảm sâu', 'Tiềm năng'].map(tab => (
            <button 
              key={tab}
              onClick={() => setAnalysisTab(tab)}
              className={cn(
                "flex-1 py-2 rounded-lg text-xs font-bold transition-all",
                tab === analysisTab ? "bg-white text-main-blue shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {paginatedProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-[20px] p-3 border border-slate-100 shadow-sm relative group hover:shadow-md transition-all">
              <span className="absolute top-3 right-3 bg-cute-pink text-white text-[9px] font-black px-1.5 py-0.5 rounded-lg z-10">
                {product.category}
              </span>
              <div className="aspect-video bg-slate-50 rounded-xl mb-3 overflow-hidden flex items-center justify-center text-3xl">
                {product.image ? (
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  "🧸"
                )}
              </div>
              <div className="space-y-2">
                <div>
                  <h3 className="font-black text-slate-800 text-sm leading-tight truncate">{product.name}</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{product.code}</p>
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Giá</p>
                    <p className="text-base font-black text-slate-800">{product.currentPrice.toLocaleString()} đ</p>
                  </div>
                  <div className={cn(
                    "flex items-center gap-0.5 font-black text-[11px]",
                    (product.priceHistory[product.priceHistory.length - 1]?.price || 0) >= (product.priceHistory[product.priceHistory.length - 2]?.price || 0)
                      ? "text-fresh-green" : "text-warning-red"
                  )}>
                    {(product.priceHistory[product.priceHistory.length - 1]?.price || 0) >= (product.priceHistory[product.priceHistory.length - 2]?.price || 0) 
                      ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {Math.abs(((product.currentPrice - (product.priceHistory[product.priceHistory.length - 2]?.price || product.currentPrice)) / (product.priceHistory[product.priceHistory.length - 2]?.price || 1)) * 100).toFixed(1)}%
                  </div>
                </div>

                <div className="h-7 flex items-center">
                  {assets.find(a => a.productId === product.id) && (
                    <div className="w-full bg-soft-blue/30 p-1.5 rounded-lg flex justify-between items-center">
                      <span className="text-[9px] font-bold text-main-blue truncate">Sở hữu: {assets.find(a => a.productId === product.id)?.quantity}</span>
                      <span className="text-[9px] font-black text-main-blue">
                        {((assets.find(a => a.productId === product.id)?.quantity || 0) * product.currentPrice).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <Button 
                    onClick={() => { setSelectedProduct(product); setTradeType('buy'); setIsTradeModalOpen(true); }}
                    className="bg-fresh-green hover:bg-emerald-600 text-white font-black rounded-lg h-8 text-[11px]"
                  >
                    Mua
                  </Button>
                  <Button 
                    onClick={() => { setSelectedProduct(product); setTradeType('sell'); setIsTradeModalOpen(true); }}
                    className="bg-warning-red hover:bg-rose-600 text-white font-black rounded-lg h-8 text-[11px]"
                  >
                    Bán
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl border-soft-blue hover:bg-soft-blue text-main-blue"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <span className="text-sm font-black text-slate-800">
              Trang {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl border-soft-blue hover:bg-soft-blue text-main-blue"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        )}
      </div>

      {/* Right Sidebar: Assets & Ranking */}
      <aside className="space-y-6">
        {/* My Assets Section */}
        <div className="card-artistic relative">
          <div className="text-sm font-bold text-main-blue flex items-center gap-2 uppercase tracking-wider mb-4">
            <ShoppingBag className="w-4 h-4" />
            Tài sản của tôi
          </div>
          <button 
            onClick={() => setAssetDisplayLimit(prev => prev === 5 ? assets.length : 5)}
            className="absolute top-4 right-4 text-main-blue hover:bg-soft-blue p-1 rounded-lg transition-colors"
          >
            <Plus className={cn("w-4 h-4 transition-transform", assetDisplayLimit > 5 && "rotate-45")} />
          </button>
          <div className="space-y-3">
            {assets.slice(0, assetDisplayLimit).map((asset) => {
              const product = products.find(p => p.id === asset.productId);
              const currentPrice = product?.currentPrice || 0;
              const profitLoss = (currentPrice - asset.averagePrice) * asset.quantity;
              const isProfit = profitLoss >= 0;

              return (
                <div 
                  key={asset.productId} 
                  className="border-b border-slate-50 last:border-0 pb-2 last:pb-0 hover:bg-soft-blue/30 cursor-pointer rounded-lg transition-colors p-1"
                  onClick={() => {
                    const product = products.find(p => p.id === asset.productId);
                    if (product) {
                      setSelectedProduct(product);
                      setTradeType('sell');
                      setIsTradeModalOpen(true);
                      setTradeQuantity(1);
                    }
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-800 text-xs truncate max-w-[100px]">{asset.productName}</p>
                      <p className="text-[10px] text-slate-400 font-medium">SL: {asset.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "font-black text-xs",
                        isProfit ? "text-fresh-green" : "text-warning-red"
                      )}>
                        {isProfit ? '+' : ''}{profitLoss.toLocaleString()}
                      </p>
                      <p className="text-[9px] text-slate-400 font-bold">Lãi: {Math.round((profitLoss / (asset.quantity * asset.averagePrice)) * 100) || 0}%</p>
                    </div>
                  </div>
                </div>
              );
            })}
            {assets.length === 0 && (
              <p className="text-center text-slate-400 text-[10px] py-2 italic">Chưa có tài sản</p>
            )}
            {assets.length > 5 && assetDisplayLimit === 5 && (
              <p className="text-center text-[9px] text-slate-400 font-bold uppercase mt-2">
                +{assets.length - 5} sản phẩm khác
              </p>
            )}
          </div>
        </div>

        {/* BXH Đại Gia Section */}
        <div className="card-artistic">
          <div className="text-sm font-bold text-main-blue flex items-center gap-2 uppercase tracking-wider mb-4">
            <Trophy className="w-4 h-4" />
            BXH Đại Gia
          </div>
          <div className="space-y-3">
            {rankings.slice(0, 5).map((user, idx) => (
              <div key={user.uid} className="flex justify-between items-center text-xs border-b border-slate-50 last:border-0 pb-2 last:pb-0">
                <span className="font-bold text-slate-700 truncate max-w-[100px]">
                  {idx + 1}. {user.username}
                </span>
                <span className="font-black text-fresh-green shrink-0">
                  {(user.totalAssets / 1000000).toFixed(1)}M đ
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-artistic space-y-4">
          <div className="text-sm font-bold text-main-blue flex items-center gap-2 uppercase tracking-wider">
            <User className="w-4 h-4" />
            Tài khoản
          </div>
          <div className="space-y-1">
            <Link to="/profile" className="flex items-center gap-3 p-3 rounded-xl font-bold text-slate-600 hover:bg-soft-blue/50 hover:text-main-blue transition-all text-xs">
              <User className="w-4 h-4" />
              Thông tin
            </Link>
            <button onClick={() => logout()} className="flex items-center gap-3 p-3 rounded-xl font-bold text-warning-red hover:bg-red-50 w-full text-left transition-all text-xs">
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          </div>
        </div>
      </aside>

      {/* Trade Modal */}
      <Dialog open={isTradeModalOpen} onOpenChange={setIsTradeModalOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden max-w-sm">
          <div className={cn(
            "p-8 text-white",
            tradeType === 'buy' ? "bg-fresh-green" : "bg-warning-red"
          )}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-center text-white">
                {tradeType === 'buy' ? 'MUA SẢN PHẨM' : 'BÁN SẢN PHẨM'}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-6 text-center space-y-2">
              <h2 className="text-3xl font-black">{selectedProduct?.name}</h2>
              <p className="text-white/80 font-bold uppercase tracking-widest">{selectedProduct?.code}</p>
              <div className="bg-white/20 py-2 px-4 rounded-full inline-block font-black">
                {selectedProduct?.currentPrice.toLocaleString()} đ / sp
              </div>
            </div>
          </div>
          <div className="p-8 space-y-6 bg-white">
            {/* Ownership Info */}
            {(() => {
              const asset = assets.find(a => a.productId === selectedProduct?.id);
              if (!asset) return null;
              const currentPrice = selectedProduct?.currentPrice || 0;
              const profitLoss = (currentPrice - asset.averagePrice) * asset.quantity;
              const isProfit = profitLoss >= 0;

              return (
                <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-2">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Đang sở hữu</p>
                      <p className="text-sm font-black text-slate-800">{asset.quantity} sp</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Giá trị sở hữu</p>
                      <p className="text-sm font-black text-slate-800">{(asset.quantity * currentPrice).toLocaleString()} đ</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Vốn trung bình</p>
                      <p className="text-xs font-bold text-slate-700">{asset.averagePrice.toLocaleString()} đ</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Lợi nhuận</p>
                      <p className={cn("text-xs font-black", isProfit ? "text-fresh-green" : "text-warning-red")}>
                        {isProfit ? '+' : ''}{profitLoss.toLocaleString()} đ
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-xl border border-emerald-100">
              <span className="text-[10px] font-bold text-emerald-600 uppercase">Số dư giao dịch</span>
              <span className="text-sm font-black text-emerald-700">
                {profile?.balance.toLocaleString()} đ
              </span>
            </div>

            <div className="space-y-2">
              <Label className="font-black text-slate-600">Số lượng</Label>
              <Input 
                type="number" 
                min="1" 
                className="h-14 rounded-2xl bg-slate-50 border-none text-xl font-black text-center"
                value={tradeQuantity}
                onChange={(e) => setTradeQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>
            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-2xl">
              <span className="font-bold text-slate-500">Tổng thanh toán</span>
              <span className="text-xl font-black text-blue-600">
                {((selectedProduct?.currentPrice || 0) * tradeQuantity).toLocaleString()} đ
              </span>
            </div>
            <DialogFooter className="flex-col sm:flex-col gap-3">
              <Button 
                className={cn(
                  "w-full h-14 rounded-2xl text-lg font-black shadow-lg transition-all active:scale-95",
                  tradeType === 'buy' ? "bg-fresh-green hover:bg-emerald-600 shadow-emerald-100" : "bg-warning-red hover:bg-rose-600 shadow-rose-100"
                )}
                onClick={handleTrade}
              >
                XÁC NHẬN {tradeType === 'buy' ? 'MUA' : 'BÁN'}
              </Button>
              <Button variant="ghost" className="w-full h-12 rounded-2xl font-bold text-slate-400" onClick={() => setIsTradeModalOpen(false)}>
                Hủy bỏ
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
