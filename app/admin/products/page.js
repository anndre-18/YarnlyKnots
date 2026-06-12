'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search, Loader2, Filter } from 'lucide-react';
import ProductTable from '@/components/ProductTable';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch products');
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories()]).then(() => {
      setLoading(false);
    });
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProducts((prev) => prev.filter((p) => p._id !== id));
      } else {
        alert(data.error || 'Failed to delete product');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during deletion');
    }
  };

  const filteredProducts = products.filter((product) => {
    const titleVal = product.title || '';
    const slugVal = product.slug || '';
    const matchesSearch = titleVal.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          slugVal.toLowerCase().includes(searchQuery.toLowerCase());
    
    const productCatId = typeof product.category === 'object' ? product.category?._id : product.category;
    const matchesCategory = selectedCategory === '' || productCatId === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-650 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-2xl">
          {/* Search bar */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by title or slug..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="relative min-w-[160px]">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400 pointer-events-none">
              <Filter className="w-3.5 h-3.5" />
            </span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 text-xs transition-all appearance-none cursor-pointer font-bold text-zinc-800"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* CTA button */}
        <Link
          href="/admin/products/new"
          className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md shadow-rose-600/10 hover:shadow-rose-600/15 transition-all text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 animate-fade-in"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      {/* Main product display */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-2 bg-white rounded-2xl border border-zinc-100 shadow-sm">
          <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
          <span className="text-xs text-zinc-600 font-medium">Loading catalog items...</span>
        </div>
      ) : (
        <ProductTable products={filteredProducts} onDelete={handleDelete} />
      )}
    </div>
  );
}
