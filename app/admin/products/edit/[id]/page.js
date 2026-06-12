'use client';

import { useState, useEffect, use } from 'react';
import { Loader2 } from 'lucide-react';
import ProductForm from '@/components/ProductForm';

export default function EditProductPage({ params }) {
  const { id } = use(params);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setProduct(data.product);
        } else {
          setError(data.error || 'Failed to fetch product data');
        }
      } catch (err) {
        console.error(err);
        setError('An error occurred while loading the product details');
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      fetchProduct();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
        <span className="text-xs text-zinc-600 font-medium">Fetching product details...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-650 rounded-xl text-xs font-semibold max-w-xl">
        {error || 'Product not found'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ProductForm initialData={product} isEdit={true} />
    </div>
  );
}
