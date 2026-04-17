import React, { useState, useEffect } from 'react';
import { Product } from '@/src/types';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit,
  Package,
  Image as ImageIcon,
  BarChart3,
  ListFilter
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    image: '',
    category: '',
    currentPrice: 1000,
    floorPrice: 100,
    maxPrice: 1000000,
    volatility: 5
  });

  useEffect(() => {
    const loadProducts = () => {
      const savedProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
      setProducts(savedProducts);
    };
    loadMarketData();
    const interval = setInterval(loadMarketData, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadMarketData = () => {
    const savedProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
    setProducts(savedProducts);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) { // 500KB limit for local storage safety
        return toast.error('Ảnh quá lớn! Vui lòng chọn ảnh < 500KB');
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (isEdit && editingProduct) {
          setEditingProduct({ ...editingProduct, image: base64String });
        } else {
          setNewProduct({ ...newProduct, image: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      const allProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
      const filtered = allProducts.filter((p: any) => p.id !== id);
      localStorage.setItem('tomtrade_products', JSON.stringify(filtered));
      toast.success('Đã xóa sản phẩm');
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Math.random().toString(36).substring(2, 9);
    const code = 'TOM-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    
    const productToAdd = {
      ...newProduct,
      id,
      code: code,
      priceHistory: [{ timestamp: Date.now(), price: newProduct.currentPrice }],
      createdAt: Date.now()
    };
    
    const allProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
    localStorage.setItem('tomtrade_products', JSON.stringify([...allProducts, productToAdd]));
    
    toast.success('Thêm sản phẩm thành công');
    setIsAddModalOpen(false);
    setNewProduct({ name: '', image: '', category: 'Sản phẩm khác', currentPrice: 1000, floorPrice: 100, maxPrice: 1000000, volatility: 5 });
  };

  const handleUpdateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const allProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
    const updatedProducts = allProducts.map((p: Product) => 
      p.id === editingProduct.id ? editingProduct : p
    );
    
    localStorage.setItem('tomtrade_products', JSON.stringify(updatedProducts));
    toast.success('Cập nhật sản phẩm thành công');
    setIsEditModalOpen(false);
    setEditingProduct(null);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800">Quản lý sản phẩm</h1>
          <p className="text-slate-500 font-medium">Thiết lập các mã giao dịch trên thị trường</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700 rounded-2xl h-12 px-6 font-bold gap-2 shadow-lg shadow-blue-100"
          onClick={() => setIsAddModalOpen(true)}
        >
          <Plus className="w-5 h-5" />
          Thêm sản phẩm
        </Button>
      </div>

      <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 p-6">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input 
              placeholder="Tìm theo tên hoặc mã..." 
              className="pl-12 h-12 rounded-xl bg-slate-50 border-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-bold text-slate-600">Sản phẩm</TableHead>
                <TableHead className="font-bold text-slate-600">Mã</TableHead>
                <TableHead className="font-bold text-slate-600">Giá hiện tại</TableHead>
                <TableHead className="font-bold text-slate-600">Biên độ</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id} className="hover:bg-blue-50/30 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-100">
                        <img 
                          src={product.image || `https://picsum.photos/seed/${product.code}/100/100`} 
                          alt={product.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{product.name}</p>
                        <p className="text-xs text-slate-400 font-medium">{product.category}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="rounded-full px-3 font-bold border-slate-200 text-slate-600">
                      {product.code}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-black text-blue-600">
                    {product.currentPrice.toLocaleString()} đ
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-emerald-600 font-bold">
                      <BarChart3 className="w-4 h-4" />
                      ±{product.volatility}%
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-blue-500 hover:bg-blue-50 rounded-xl"
                        title="Sửa"
                        onClick={() => { setEditingProduct(product); setIsEditModalOpen(true); }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-red-500 hover:bg-red-50 rounded-xl"
                        onClick={() => handleDelete(product.id)}
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Product Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-8 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-slate-800">Chỉnh sửa sản phẩm</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Tên sản phẩm</Label>
                <div className="relative">
                  <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    placeholder="Tên sản phẩm" 
                    className="pl-12 h-12 rounded-xl bg-slate-50 border-none"
                    value={editingProduct?.name || ''}
                    onChange={(e) => setEditingProduct(editingProduct ? {...editingProduct, name: e.target.value} : null)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Ảnh sản phẩm (Tải lên từ PC)</Label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Input 
                      type="file" 
                      accept="image/*"
                      className="hidden" 
                      id="upload-edit"
                      onChange={(e) => handleImageUpload(e, true)}
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="w-full h-12 rounded-xl border-dashed border-2 font-bold text-slate-500 border-slate-200"
                      onClick={() => document.getElementById('upload-edit')?.click()}
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Chọn ảnh từ máy tính
                    </Button>
                    {editingProduct?.image && (
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                        <img src={editingProduct.image} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Danh mục sản phẩm</Label>
                <Select 
                  value={editingProduct?.category || ''} 
                  onValueChange={(val) => setEditingProduct(editingProduct ? {...editingProduct, category: val} : null)}
                >
                  <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none font-medium">
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-xl">
                    {PRODUCT_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat} className="font-medium">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Giá hiện tại</Label>
                  <Input 
                    type="number"
                    className="h-12 rounded-xl bg-slate-50 border-none"
                    value={editingProduct?.currentPrice || 0}
                    onChange={(e) => setEditingProduct(editingProduct ? {...editingProduct, currentPrice: parseInt(e.target.value)} : null)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Biên độ (%)</Label>
                  <Input 
                    type="number"
                    className="h-12 rounded-xl bg-slate-50 border-none"
                    value={editingProduct?.volatility || 0}
                    onChange={(e) => setEditingProduct(editingProduct ? {...editingProduct, volatility: parseInt(e.target.value)} : null)}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Giá sàn</Label>
                  <Input 
                    type="number"
                    className="h-12 rounded-xl bg-slate-50 border-none"
                    value={editingProduct?.floorPrice || 0}
                    onChange={(e) => setEditingProduct(editingProduct ? {...editingProduct, floorPrice: parseInt(e.target.value)} : null)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Giá tối đa</Label>
                  <Input 
                    type="number"
                    className="h-12 rounded-xl bg-slate-50 border-none"
                    value={editingProduct?.maxPrice || 0}
                    onChange={(e) => setEditingProduct(editingProduct ? {...editingProduct, maxPrice: parseInt(e.target.value)} : null)}
                    required
                  />
                </div>
              </div>
              <div className="pt-8 text-right">
                <Button type="submit" className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold">
                  Lưu thay đổi
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-8 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-slate-800">Thêm sản phẩm mới</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Tên sản phẩm</Label>
                <div className="relative">
                  <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    placeholder="Tên sản phẩm" 
                    className="pl-12 h-12 rounded-xl bg-slate-50 border-none"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Ảnh sản phẩm (Tải lên từ PC)</Label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Input 
                      type="file" 
                      accept="image/*"
                      className="hidden" 
                      id="upload-add"
                      onChange={(e) => handleImageUpload(e, false)}
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="w-full h-12 rounded-xl border-dashed border-2 font-bold text-slate-500 border-slate-200"
                      onClick={() => document.getElementById('upload-add')?.click()}
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Chọn ảnh từ máy tính
                    </Button>
                    {newProduct.image && (
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                        <img src={newProduct.image} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Danh mục sản phẩm</Label>
                <Select 
                  value={newProduct.category} 
                  onValueChange={(val) => setNewProduct({...newProduct, category: val})}
                >
                  <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none font-medium">
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-xl">
                    {PRODUCT_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat} className="font-medium">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Giá bán</Label>
                  <Input 
                    type="number"
                    className="h-12 rounded-xl bg-slate-50 border-none"
                    value={newProduct.currentPrice}
                    onChange={(e) => setNewProduct({...newProduct, currentPrice: parseInt(e.target.value)})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Biên độ (%)</Label>
                  <Input 
                    type="number"
                    className="h-12 rounded-xl bg-slate-50 border-none"
                    value={newProduct.volatility}
                    onChange={(e) => setNewProduct({...newProduct, volatility: parseInt(e.target.value)})}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Giá sàn</Label>
                  <Input 
                    type="number"
                    className="h-12 rounded-xl bg-slate-50 border-none"
                    value={newProduct.floorPrice}
                    onChange={(e) => setNewProduct({...newProduct, floorPrice: parseInt(e.target.value)})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Giá tối đa</Label>
                  <Input 
                    type="number"
                    className="h-12 rounded-xl bg-slate-50 border-none"
                    value={newProduct.maxPrice}
                    onChange={(e) => setNewProduct({...newProduct, maxPrice: parseInt(e.target.value)})}
                    required
                  />
                </div>
              </div>
              <div className="pt-8">
                <Button type="submit" className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 font-bold">
                  Tạo sản phẩm
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
