import React, { useState, useEffect } from 'react';
import { UserProfile } from '@/src/types';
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
import { cn } from '@/lib/utils';
import { 
  UserPlus, 
  Search, 
  Lock, 
  Unlock, 
  Trash2, 
  Edit,
  Shield,
  User as UserIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'player' as 'admin' | 'player'
  });

  useEffect(() => {
    const loadUsers = () => {
      const savedUsers = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
      setUsers(savedUsers);
    };
    loadUsers();
    const interval = setInterval(loadUsers, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleLock = (user: UserProfile) => {
    const allUsers = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
    const index = allUsers.findIndex((u: any) => u.uid === user.uid);
    if (index !== -1) {
      allUsers[index].isLocked = !allUsers[index].isLocked;
      localStorage.setItem('tomtrade_users', JSON.stringify(allUsers));
      toast.success(`${user.isLocked ? 'Mở khóa' : 'Khóa'} người dùng thành công`);
    }
  };

  const handleDelete = (uid: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) {
      const allUsers = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
      const filtered = allUsers.filter((u: any) => u.uid !== uid);
      localStorage.setItem('tomtrade_users', JSON.stringify(filtered));
      toast.success('Đã xóa người dùng');
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUser.password !== newUser.confirmPassword) {
      return toast.error('Mật khẩu không khớp!');
    }
    
    const allUsers = JSON.parse(localStorage.getItem('tomtrade_users') || '[]');
    if (allUsers.find((u: any) => u.email === newUser.email)) {
      return toast.error('Email đã tồn tại!');
    }

    const uid = 'user_' + Math.random().toString(36).substring(2, 9);
    const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const userToAdd = {
      uid,
      username: newUser.username,
      email: newUser.email,
      phone: newUser.phone,
      password: newUser.password,
      balance: 500000000,
      role: newUser.role,
      referralCode: referralCode,
      isLocked: false,
      createdAt: Date.now()
    };
    
    localStorage.setItem('tomtrade_users', JSON.stringify([...allUsers, userToAdd]));
    toast.success('Thêm người dùng thành công');
    setIsAddModalOpen(false);
    setNewUser({ username: '', email: '', phone: '', password: '', confirmPassword: '', role: 'player' });
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800">Quản lý người dùng</h1>
          <p className="text-slate-500 font-medium">Theo dõi và quản lý thành viên TomTrade</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700 rounded-2xl h-12 px-6 font-bold gap-2 shadow-lg shadow-blue-100"
          onClick={() => setIsAddModalOpen(true)}
        >
          <UserPlus className="w-5 h-5" />
          Thêm người dùng
        </Button>
      </div>

      <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 p-6">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input 
              placeholder="Tìm theo tên hoặc email..." 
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
                <TableHead className="font-bold text-slate-600">Người dùng</TableHead>
                <TableHead className="font-bold text-slate-600">Vai trò</TableHead>
                <TableHead className="font-bold text-slate-600">Số dư</TableHead>
                <TableHead className="font-bold text-slate-600">Trạng thái</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.uid} className="hover:bg-blue-50/30 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded-xl">
                        <UserIcon className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{user.username}</p>
                        <p className="text-xs text-slate-400 font-medium">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="rounded-full px-3 font-bold">
                      {user.role === 'admin' ? <Shield className="w-3 h-3 mr-1" /> : null}
                      {user.role === 'admin' ? 'Admin' : 'Player'}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-black text-blue-600">
                    {user.balance?.toLocaleString()} đ
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "rounded-full px-3 font-bold",
                      user.isLocked ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"
                    )}>
                      {user.isLocked ? 'Đã khóa' : 'Hoạt động'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className={cn(
                          "rounded-xl",
                          user.isLocked ? "text-emerald-500 hover:bg-emerald-50" : "text-orange-500 hover:bg-orange-50"
                        )}
                        onClick={() => handleToggleLock(user)}
                        title={user.isLocked ? 'Mở khóa' : 'Khóa'}
                      >
                        {user.isLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-blue-500 hover:bg-blue-50 rounded-xl"
                        title="Sửa"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-red-500 hover:bg-red-50 rounded-xl"
                        onClick={() => handleDelete(user.uid)}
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

      {/* Add User Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-8 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-slate-800">Thêm người dùng mới</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddUser} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="font-bold text-slate-600">Tên đăng nhập</Label>
              <Input 
                placeholder="Tên hiển thị" 
                className="h-12 rounded-xl bg-slate-50 border-none"
                value={newUser.username}
                onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-600">Email</Label>
              <Input 
                type="email"
                placeholder="email@example.com" 
                className="h-12 rounded-xl bg-slate-50 border-none"
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-600">Số điện thoại</Label>
              <Input 
                placeholder="090..." 
                className="h-12 rounded-xl bg-slate-50 border-none"
                value={newUser.phone}
                onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-600">Vai trò</Label>
              <Select onValueChange={(v: any) => setNewUser({...newUser, role: v})} defaultValue="player">
                <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none">
                  <SelectValue placeholder="Chọn vai trò" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="player">Người chơi</SelectItem>
                  <SelectItem value="admin">Quản trị viên</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Mật khẩu</Label>
                <Input 
                  type="password"
                  placeholder="••••••••" 
                  className="h-12 rounded-xl bg-slate-50 border-none"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Nhập lại</Label>
                <Input 
                  type="password"
                  placeholder="••••••••" 
                  className="h-12 rounded-xl bg-slate-50 border-none"
                  value={newUser.confirmPassword}
                  onChange={(e) => setNewUser({...newUser, confirmPassword: e.target.value})}
                  required
                />
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="submit" className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 font-bold">
                Tạo người dùng
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
