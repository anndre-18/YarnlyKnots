'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShoppingBag, 
  Receipt, 
  IndianRupee, 
  ArrowUpRight,
  Loader2,
  Clock
} from 'lucide-react';
import { formatRupee } from '@/lib/currency';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setStats(data.stats);
          }
        }
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
        <span className="text-xs text-zinc-550 font-medium">Loading metrics...</span>
      </div>
    );
  }

  const { totalProducts = 0, totalOrders = 0, totalRevenue = 0, recentOrders = [] } = stats || {};

  const statCards = [
    {
      name: 'Total Revenue',
      value: formatRupee(totalRevenue),
      icon: IndianRupee,
      color: 'bg-green-500/10 text-green-600 border-green-200/30',
      description: 'Accumulated checkout totals',
    },
    {
      name: 'Total Orders',
      value: totalOrders,
      icon: Receipt,
      color: 'bg-indigo-500/10 text-indigo-650 border-indigo-200/30',
      description: 'Placed customer transactions',
    },
    {
      name: 'Total Products',
      value: totalProducts,
      icon: ShoppingBag,
      color: 'bg-rose-500/10 text-rose-600 border-rose-200/30',
      description: 'Active catalog crochet items',
    },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-600 border-amber-105';
      case 'Processing':
        return 'bg-blue-50 text-blue-600 border-blue-105';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-650 border-indigo-105';
      case 'Delivered':
        return 'bg-green-50 text-green-600 border-green-105';
      default:
        return 'bg-zinc-50 text-zinc-650 border-zinc-105';
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="bg-zinc-950 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-lg border border-zinc-900">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-650/15 rounded-full blur-3xl translate-x-20 -translate-y-20 pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight">Welcome to YarnlyKnots Suite</h1>
          <p className="text-zinc-400 text-xs max-w-md leading-relaxed">
            Monitor orders, manage crochet products, add custom categories, and track business metrics in real-time.
          </p>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">{card.name}</p>
                  <p className="text-xl font-bold text-zinc-900 mt-2 tracking-tight">{card.value}</p>
                </div>
                <div className={`p-3 rounded-xl border ${card.color}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-[10px] text-zinc-400 mt-4 leading-normal">{card.description}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-zinc-900">Recent Orders</h3>
            <p className="text-zinc-400 text-[10px] mt-0.5">The latest 5 transactions placed on the customer panel.</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-[10px] text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 transition-colors"
          >
            Manage Orders
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-8 text-center text-zinc-400 text-xs">
            No orders found. When customers place orders, they will show up here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/50 border-b border-zinc-100 text-zinc-500 font-semibold text-[10px] uppercase tracking-wider">
                  <th className="px-6 py-3">Order ID</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Items Count</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-600 text-xs">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-zinc-50/30 transition-colors">
                    <td className="px-6 py-4 font-mono font-semibold text-zinc-900">
                      #{order._id.substring(order._id.length - 8).toUpperCase()}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-zinc-800">{order.customer?.name}</p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">{order.customer?.email}</p>
                    </td>
                    <td className="px-6 py-4 font-medium text-zinc-650">
                      {order.items?.reduce((sum, item) => sum + item.quantity, 0)} items
                    </td>
                    <td className="px-6 py-4 font-semibold text-zinc-900">
                      {formatRupee(order.totalPrice)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${getStatusStyle(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-zinc-450 font-medium">
                      <div className="flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3 text-zinc-405" />
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
