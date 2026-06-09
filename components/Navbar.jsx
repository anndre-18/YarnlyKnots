'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { User } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [email, setEmail] = useState('admin@yarnlyknots.com');

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch('/api/auth/profile');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.admin) {
            setEmail(data.admin.email);
          }
        }
      } catch (err) {
        console.error('Failed to fetch profile in navbar:', err);
      }
    }
    fetchProfile();
  }, []);

  const getPageTitle = () => {
    if (pathname.includes('/dashboard')) return 'Dashboard Overview';
    if (pathname.includes('/products')) {
      if (pathname.includes('/new')) return 'Add New Crochet Product';
      if (pathname.includes('/edit')) return 'Edit Crochet Product';
      return 'Product Management';
    }
    if (pathname.includes('/categories')) return 'Category Management';
    if (pathname.includes('/orders')) return 'Order Operations';
    if (pathname.includes('/profile')) return 'Admin Profile Settings';
    return 'Admin Control Panel';
  };

  return (
    <header className="h-16 bg-white border-b border-zinc-100 flex items-center justify-between px-8 shrink-0">
      {/* Title */}
      <div>
        <h2 className="text-base font-bold text-zinc-900 tracking-tight">{getPageTitle()}</h2>
      </div>

      {/* Right Action Bar */}
      <div className="flex items-center gap-4">
        {/* Profile Card */}
        <div className="flex items-center gap-2.5">
          <div className="bg-zinc-100 p-2 rounded-full border border-zinc-200">
            <User className="w-4 h-4 text-zinc-600" />
          </div>
          <div className="text-left hidden md:block">
            <p className="text-xs font-semibold text-zinc-800 leading-tight">YarnlyKnots Admin</p>
            <p className="text-[10px] text-zinc-400 max-w-[140px] truncate leading-none mt-0.5">{email}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
