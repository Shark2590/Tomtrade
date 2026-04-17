import React, { useState } from 'react';
import { useAuth } from '@/src/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Phone, Mail, Lock, Gift, Share2, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function Profile() {
  const { profile, updateProfile } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return toast.error('Mật khẩu không khớp!');
    }
    if (newPassword.length < 6) {
      return toast.error('Mật khẩu phải từ 6 ký tự!');
    }

    setLoading(true);
    try {
      updateProfile({ password: newPassword } as any);
      toast.success('Đổi mật khẩu thành công!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast.error('Lỗi: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyReferral = () => {
    if (profile?.referralCode) {
      navigator.clipboard.writeText(profile.referralCode);
      toast.success('Đã sao chép mã giới thiệu!');
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* User Info */}
      <div className="md:col-span-1 space-y-6">
        <div className="card-artistic overflow-hidden p-0">
          <div className="h-24 bg-main-blue" />
          <div className="px-6 pb-8 -mt-12 text-center">
            <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-lg mx-auto flex items-center justify-center text-4xl font-black text-main-blue">
              {profile?.username[0].toUpperCase()}
            </div>
            <div className="mt-4">
              <h2 className="text-2xl font-black text-slate-800">{profile?.username}</h2>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">{profile?.role}</p>
            </div>
            <div className="mt-6 space-y-3 text-left">
              <div className="flex items-center gap-3 text-slate-600">
                <Mail className="w-4 h-4 text-main-blue" />
                <span className="text-sm font-medium">{profile?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <Phone className="w-4 h-4 text-main-blue" />
                <span className="text-sm font-medium">{profile?.phone}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card-artistic bg-main-blue text-white">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Gift className="w-6 h-6 text-yellow-300" />
              <h3 className="text-lg font-black">Mã giới thiệu</h3>
            </div>
            <p className="text-blue-100 text-xs font-medium">Chia sẻ mã này để nhận 100.000.000đ khi bạn bè tham gia!</p>
            <div className="flex gap-2">
              <div className="flex-1 bg-white/20 rounded-xl h-12 flex items-center justify-center font-black text-xl tracking-widest">
                {profile?.referralCode}
              </div>
              <Button variant="secondary" size="icon" className="h-12 w-12 rounded-xl bg-white text-main-blue hover:bg-soft-blue" onClick={copyReferral}>
                <Copy className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="md:col-span-2 space-y-6">
        <div className="card-artistic bg-white">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <Lock className="w-6 h-6 text-main-blue" />
              Đổi mật khẩu
            </h3>
          </div>
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div className="space-y-2">
              <Label className="font-bold text-slate-600">Mật khẩu mới</Label>
              <Input 
                type="password"
                placeholder="Nhập mật khẩu mới" 
                className="h-12 rounded-xl bg-slate-50 border-none"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-600">Xác nhận mật khẩu</Label>
              <Input 
                type="password"
                placeholder="Nhập lại mật khẩu mới" 
                className="h-12 rounded-xl bg-slate-50 border-none"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full h-12 rounded-xl bg-main-blue hover:bg-blue-700 font-bold mt-4" disabled={loading}>
              {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </Button>
          </form>
        </div>

        <div className="card-artistic bg-white">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <Share2 className="w-6 h-6 text-main-blue" />
              Thông tin bổ sung
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Giới tính</p>
              <p className="text-lg font-black text-slate-800 capitalize">{profile?.gender || 'Chưa cập nhật'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quan hệ người giới thiệu</p>
              <p className="text-lg font-black text-slate-800">{profile?.relationship || 'Không có'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ngày tham gia</p>
              <p className="text-lg font-black text-slate-800">{new Date(profile?.createdAt || 0).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
