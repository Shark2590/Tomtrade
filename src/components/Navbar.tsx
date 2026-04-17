import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/src/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  User, 
  History as HistoryIcon, 
  Trophy, 
  Settings, 
  LogOut,
  TrendingUp,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Thị trường', path: '/', icon: LayoutDashboard },
    { label: 'Xếp hạng', path: '/ranking', icon: Trophy },
    { label: 'Lịch sử', path: '/history', icon: HistoryIcon },
    { label: 'Tài khoản', path: '/profile', icon: User },
  ];

  if (profile?.role === 'admin') {
    navItems.push({ label: 'Quản trị', path: '/admin', icon: Settings });
  }

  return (
    <nav className="bg-main-blue text-white sticky top-0 z-50 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)]">
      <div className="max-w-[1260px] mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="logo-area">
              <h1 className="text-2xl font-extrabold tracking-tighter leading-none">TomTrade 🧸</h1>
              <span className="text-[12px] italic opacity-90">Tôi là người giàu nhất</span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path}>
                <Button 
                  variant="ghost" 
                  className={cn(
                    "gap-2 px-4 h-10 rounded-xl transition-all font-bold",
                    location.pathname === item.path ? "bg-white/20 text-white" : "text-white/80 hover:text-white hover:bg-white/10"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Button>
              </Link>
            ))}
            <div className="w-px h-6 bg-white/20 mx-2" />
            <Button 
              variant="ghost" 
              onClick={handleLogout}
              className="gap-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl font-bold"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="text-white">
              {isOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-blue-50 p-4 space-y-2 animate-in slide-in-from-top duration-200">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl font-medium transition-colors",
                location.pathname === item.path ? "bg-blue-50 text-blue-600" : "text-slate-600"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          ))}
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 rounded-xl font-medium text-red-500 w-full text-left"
          >
            <LogOut className="w-5 h-5" />
            Đăng xuất
          </button>
        </div>
      )}
    </nav>
  );
}
