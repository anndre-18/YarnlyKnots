'use client';

import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  if (isLoginPage) {
    return <div className="min-h-screen bg-zinc-950 text-white">{children}</div>;
  }

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Panel Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar />

        {/* Dynamic Page Scroll Content */}
        <main className="flex-1 overflow-y-auto p-8 bg-zinc-50/50">
          {children}
        </main>
      </div>
    </div>
  );
}
