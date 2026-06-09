'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  FolderTree, 
  Receipt, 
  User, 
  LogOut, 
  Scissors 
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', path: '/admin/products', icon: ShoppingBag },
    { name: 'Categories', path: '/admin/categories', icon: FolderTree },
    { name: 'Orders', path: '/admin/orders', icon: Receipt },
    { name: 'Profile', path: '/admin/profile', icon: User },
  ];

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/admin/login');
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <aside className="w-64 bg-zinc-950 border-r border-zinc-800 text-zinc-300 flex flex-col h-full shrink-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-zinc-850 flex items-center gap-3">
        <div className="bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
          <Scissors className="w-5 h-5 text-rose-450" />
        </div>
        <div>
          <h1 className="font-bold text-white text-md tracking-wider leading-none">YarnlyKnots</h1>
          <span className="text-[10px] text-rose-450 font-bold tracking-widest uppercase mt-1 block">Admin Suite</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 group font-medium text-sm ${
                isActive
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/15'
                  : 'hover:bg-zinc-900 hover:text-zinc-100'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 transition-transform duration-200 group-hover:scale-105 ${
                isActive ? 'text-white' : 'text-zinc-400 group-hover:text-rose-450'
              }`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-zinc-900">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-zinc-400 hover:bg-rose-950/10 hover:text-rose-450 transition-all duration-200 font-medium text-sm cursor-pointer"
        >
          <LogOut className="w-4.5 h-4.5" />
          Logout
        </button>
      </div>
    </aside>
  );
}
