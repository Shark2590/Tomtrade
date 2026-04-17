import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/src/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TrendingUp, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Đăng nhập thành công!');
      navigate('/');
    } catch (error: any) {
      toast.error('Lỗi đăng nhập: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-4 bg-blue-500 rounded-3xl shadow-lg shadow-blue-200 mb-4">
            <TrendingUp className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-black text-blue-600 tracking-tight">TomTrade</h1>
          <p className="text-slate-500 font-medium italic">"Tôi là người giàu nhất"</p>
        </div>

        <Card className="border-none shadow-2xl shadow-blue-100 rounded-[2.5rem] overflow-hidden">
          <CardHeader className="bg-white pt-10 pb-6 text-center">
            <CardTitle className="text-2xl font-bold text-slate-800">Chào mừng trở lại!</CardTitle>
            <CardDescription>Nhập thông tin để tiếp tục cuộc đua làm giàu</CardDescription>
          </CardHeader>
          <CardContent className="p-8 pt-0">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    type="email" 
                    placeholder="Email của bạn" 
                    className="pl-12 h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white transition-all"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    type="password" 
                    placeholder="Mật khẩu" 
                    className="pl-12 h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white transition-all"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full h-14 rounded-2xl bg-blue-500 hover:bg-blue-600 text-lg font-bold shadow-lg shadow-blue-100 transition-all active:scale-[0.98]"
                disabled={loading}
              >
                {loading ? 'Đang xử lý...' : 'Đăng nhập ngay'}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-slate-500 font-medium">
                Chưa có tài khoản?{' '}
                <Link to="/register" className="text-blue-500 font-bold hover:underline">
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
