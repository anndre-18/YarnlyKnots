'use client';

import { useState, useEffect } from 'react';
import { Truck, Loader2, Search, Edit2, Check, X, Clock } from 'lucide-react';
import { formatRupee } from '@/lib/currency';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  
  // Tracking number edit state
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [tempTrackingNumber, setTempTrackingNumber] = useState('');
  const [savingTrackingId, setSavingTrackingId] = useState(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      } else {
        setError(data.error || 'Failed to fetch orders');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while fetching orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders((prev) =>
          prev.map((order) => (order._id === id ? { ...order, status: newStatus } : order))
        );
      } else {
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while updating the order status');
    }
  };

  const startEditTracking = (order) => {
    setEditingOrderId(order._id);
    setTempTrackingNumber(order.trackingNumber || '');
  };

  const cancelEditTracking = () => {
    setEditingOrderId(null);
    setTempTrackingNumber('');
  };

  const saveTrackingNumber = async (id) => {
    setSavingTrackingId(id);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingNumber: tempTrackingNumber }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders((prev) =>
          prev.map((order) => (order._id === id ? { ...order, trackingNumber: tempTrackingNumber } : order))
        );
        setEditingOrderId(null);
      } else {
        alert(data.error || 'Failed to update tracking number');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while saving the tracking number');
    } finally {
      setSavingTrackingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Processing':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-650 border-indigo-100';
      case 'Delivered':
        return 'bg-green-50 text-green-600 border-green-100';
      default:
        return 'bg-zinc-50 text-zinc-650 border-zinc-100';
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesFilter = filter === 'All' || order.status === filter;
    
    const term = searchQuery.toLowerCase();
    const customerName = order.customer?.name || '';
    const customerEmail = order.customer?.email || '';
    const trackingNum = order.trackingNumber || '';

    const matchesSearch = 
      order._id.toLowerCase().includes(term) ||
      customerName.toLowerCase().includes(term) ||
      customerEmail.toLowerCase().includes(term) ||
      trackingNum.toLowerCase().includes(term);

    return matchesFilter && matchesSearch;
  });

  const filterTabs = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered'];

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-650 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Action Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Tabs */}
        <div className="flex bg-white p-1 rounded-xl border border-zinc-150 shadow-sm w-fit gap-1">
          {filterTabs.map((tab) => {
            const count = tab === 'All' 
              ? orders.length 
              : orders.filter((o) => o.status === tab).length;

            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  filter === tab
                    ? 'bg-rose-50 text-rose-600 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                {tab}
                <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] ${
                  filter === tab ? 'bg-rose-100 text-rose-600' : 'bg-zinc-100 text-zinc-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full lg:w-72">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, name, email or tracking..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all"
          />
        </div>
      </div>

      {/* Orders List display */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-2 bg-white rounded-2xl border border-zinc-100 shadow-sm">
          <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
          <span className="text-xs text-zinc-600 font-medium">Loading customer orders...</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-zinc-200 text-center">
          <Truck className="w-12 h-12 text-zinc-400 mb-4" />
          <h3 className="text-base font-semibold text-zinc-600">No Orders Found</h3>
          <p className="text-zinc-400 text-xs mt-1">There are no orders matching your current filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 space-y-6 hover:shadow-md transition-shadow"
            >
              {/* Order Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-150">
                    <Truck className="w-4.5 h-4.5 text-zinc-500" />
                  </div>
                  <div>
                    <h4 className="font-mono font-bold text-zinc-900 text-xs">
                      #{order._id.substring(order._id.length - 8).toUpperCase()}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[9px] text-zinc-400 mt-1 font-medium">
                      <Clock className="w-3 h-3" />
                      Ordered: {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Status update dropdown */}
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500/10 ${getStatusStyle(
                      order.status
                    )}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                  </select>

                  <span className="font-bold text-zinc-900 text-xs pl-2">
                    {formatRupee(order.totalPrice)}
                  </span>
                </div>
              </div>

              {/* Order Details Body */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-zinc-650">
                {/* Column 1: Customer Details */}
                <div className="space-y-2.5">
                  <h5 className="font-bold text-zinc-800 uppercase tracking-widest text-[9px]">Customer Details</h5>
                  <div>
                    <p className="font-semibold text-zinc-900">{order.customer?.name}</p>
                    <p className="text-zinc-450 mt-0.5">{order.customer?.email}</p>
                    <p className="text-zinc-450 mt-0.5">{order.customer?.phone}</p>
                  </div>
                </div>

                {/* Column 2: Shipping Info */}
                <div className="space-y-2.5">
                  <h5 className="font-bold text-zinc-800 uppercase tracking-widest text-[9px]">Shipping Address</h5>
                  <p className="leading-relaxed text-zinc-900 whitespace-pre-line">
                    {order.customer?.address}
                  </p>
                </div>

                {/* Column 3: Tracking details */}
                <div className="space-y-2.5">
                  <h5 className="font-bold text-zinc-800 uppercase tracking-widest text-[9px]">Shipment Tracking</h5>
                  {editingOrderId === order._id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={tempTrackingNumber}
                        onChange={(e) => setTempTrackingNumber(e.target.value)}
                        placeholder="e.g. TRK123456"
                        className="flex-1 bg-zinc-50 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:bg-white font-medium"
                      />
                      <button
                        onClick={() => saveTrackingNumber(order._id)}
                        disabled={savingTrackingId === order._id}
                        className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors cursor-pointer"
                        title="Save tracking"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        onClick={cancelEditTracking}
                        className="p-2 bg-zinc-105 hover:bg-zinc-200 text-zinc-500 rounded-lg transition-colors cursor-pointer"
                        title="Cancel"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-zinc-50 border border-zinc-150 rounded-xl p-3">
                      <div>
                        <p className="text-[9px] text-zinc-400 font-semibold uppercase tracking-wider">Tracking ID</p>
                        <p className={`font-mono text-[10px] font-semibold mt-0.5 ${
                          order.trackingNumber ? 'text-zinc-900' : 'text-zinc-400 italic'
                        }`}>
                          {order.trackingNumber || 'Unassigned'}
                        </p>
                      </div>
                      <button
                        onClick={() => startEditTracking(order)}
                        className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-150 rounded-lg transition-all cursor-pointer"
                        title="Edit tracking number"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-zinc-100 rounded-xl overflow-hidden bg-zinc-50/20">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-50/55 border-b border-zinc-100 text-zinc-500 font-semibold text-[9px] uppercase tracking-wider">
                      <th className="px-4 py-2">Item Name</th>
                      <th className="px-4 py-2 text-center">Qty</th>
                      <th className="px-4 py-2 text-right">Price</th>
                      <th className="px-4 py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 text-zinc-600">
                    {order.items?.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-2 font-semibold text-zinc-850">
                          {item.product?.title || 'Unknown Product'}
                        </td>
                        <td className="px-4 py-2 text-center font-medium text-zinc-650">
                          x{item.quantity}
                        </td>
                        <td className="px-4 py-2 text-right text-zinc-500">
                          {formatRupee(item.price)}
                        </td>
                        <td className="px-4 py-2 text-right font-semibold text-zinc-900">
                          {formatRupee(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
