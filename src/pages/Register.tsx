import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/src/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { TrendingUp, User, Mail, Phone, Lock, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: '',
    relationship: '',
    referralCode: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Mật khẩu nhập lại không khớp!');
    }

    setLoading(true);
    try {
      await register(formData);
      toast.success('Đăng ký thành công! Bạn nhận được 500.000.000đ vốn khởi nghiệp.');
      navigate('/');
    } catch (error: any) {
      toast.error('Lỗi đăng ký: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4 py-12">
      <div className="w-full max-w-xl space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-4 bg-blue-500 rounded-3xl shadow-lg shadow-blue-200 mb-4">
            <TrendingUp className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-black text-blue-600 tracking-tight">TomTrade</h1>
          <p className="text-slate-500 font-medium italic">Bắt đầu hành trình làm giàu của bạn</p>
        </div>

        <Card className="border-none shadow-2xl shadow-blue-100 rounded-[2.5rem] overflow-hidden">
          <CardHeader className="bg-white pt-10 pb-6 text-center">
            <CardTitle className="text-2xl font-bold text-slate-800">Tạo tài khoản mới</CardTitle>
            <CardDescription>Nhận ngay 500.000.000đ khi tham gia</CardDescription>
          </CardHeader>
          <CardContent className="p-8 pt-0">
            <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-slate-600 font-bold ml-1">Tên đăng nhập</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input name="username" placeholder="Tên của bạn" className="pl-12 h-12 rounded-xl bg-slate-50" value={formData.username} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-600 font-bold ml-1">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input name="email" type="email" placeholder="email@example.com" className="pl-12 h-12 rounded-xl bg-slate-50" value={formData.email} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-600 font-bold ml-1">Số điện thoại</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input name="phone" placeholder="090..." className="pl-12 h-12 rounded-xl bg-slate-50" value={formData.phone} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-600 font-bold ml-1">Giới tính</Label>
                <Select onValueChange={(v) => setFormData({...formData, gender: v})}>
                  <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Chọn giới tính" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Nam</SelectItem>
                    <SelectItem value="female">Nữ</SelectItem>
                    <SelectItem value="other">Khác</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-600 font-bold ml-1">Mật khẩu</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input name="password" type="password" placeholder="••••••••" className="pl-12 h-12 rounded-xl bg-slate-50" value={formData.password} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-600 font-bold ml-1">Nhập lại mật khẩu</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input name="confirmPassword" type="password" placeholder="••••••••" className="pl-12 h-12 rounded-xl bg-slate-50" value={formData.confirmPassword} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-600 font-bold ml-1">Mã giới thiệu (nếu có)</Label>
                <div className="relative">
                  <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input name="referralCode" placeholder="ABCXYZ" className="pl-12 h-12 rounded-xl bg-slate-50" value={formData.referralCode} onChange={handleChange} />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-600 font-bold ml-1">Quan hệ với người giới thiệu</Label>
                <Input name="relationship" placeholder="Bạn bè, người thân..." className="h-12 rounded-xl bg-slate-50" value={formData.relationship} onChange={handleChange} />
              </div>
              
              <Button 
                type="submit" 
                className="col-span-1 md:col-span-2 h-14 rounded-2xl bg-blue-500 hover:bg-blue-600 text-lg font-bold shadow-lg shadow-blue-100 mt-4 transition-all active:scale-[0.98]"
                disabled={loading}
              >
                {loading ? 'Đang tạo tài khoản...' : 'Đăng ký ngay'}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-slate-500 font-medium">
                Đã có tài khoản?{' '}
                <Link to="/login" className="text-blue-500 font-bold hover:underline">
                  Đăng nhập
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
