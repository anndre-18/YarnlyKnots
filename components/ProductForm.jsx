'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, X, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ProductForm({ initialData = null, isEdit = false }) {
  const router = useRouter();

  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [price, setPrice] = useState(initialData?.price || '');
  const [category, setCategory] = useState(
    typeof initialData?.category === 'object' ? initialData.category._id : initialData?.category || ''
  );
  const [stock, setStock] = useState(initialData?.stock !== undefined ? initialData.stock : '');
  const [images, setImages] = useState(initialData?.images || []);
  
  const [categories, setCategories] = useState([]);
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/categories');
        const data = await res.json();
        if (data.success) {
          setCategories(data.categories);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }
    fetchCategories();
  }, []);

  // Handle auto-slugification
  const handleTitleChange = (val) => {
    setTitle(val);
    if (!isSlugEdited && !isEdit) {
      const formattedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setSlug(formattedSlug);
    }
  };

  const handleSlugChange = (val) => {
    setSlug(val);
    setIsSlugEdited(true);
  };

  // Upload images
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    setError('');

    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setImages((prev) => [...prev, ...data.urls]);
      } else {
        setError(data.error || 'Failed to upload images');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during image upload');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || price === undefined || !category || stock === undefined) {
      setError('Title, Category, Price, and Stock are required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const productPayload = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      description,
      price: parseFloat(price),
      category,
      images,
      stock: parseInt(stock),
    };

    try {
      const url = isEdit ? `/api/products/${initialData._id}` : '/api/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productPayload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        router.push('/admin/products');
        router.refresh();
      } else {
        setError(data.error || 'Failed to save product');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while saving the product');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-650 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left column - main inputs */}
        <div className="md:col-span-2 space-y-5 bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">Product Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g., Crochet Teddy Bear"
              className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 focus:bg-white text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all"
              required
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">Slug (URL identifier)</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="e.g., crochet-teddy-bear"
              className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 focus:bg-white text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all font-mono"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write about materials used, sizing, washing instructions, etc."
              rows={5}
              className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 focus:bg-white text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all"
            />
          </div>
        </div>

        {/* Right column - details & stats */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-5">
            {/* Category selection */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 focus:bg-white text-xs text-zinc-900 font-medium transition-all"
                required
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Price (₹ INR)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 focus:bg-white text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all"
                required
              />
            </div>

            {/* Stock */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Stock Quantity</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="0"
                className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 focus:bg-white text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all"
                required
              />
            </div>
          </div>
        </div>
      </div>

      {/* Images Section */}
      <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-4">
        <div>
          <h3 className="text-xs font-bold text-zinc-900">Product Images</h3>
          <p className="text-zinc-600 text-[10px] mt-0.5">Upload one or multiple images showing the product details.</p>
        </div>

        {/* Thumbnail gallery */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {images.map((imgUrl, index) => (
            <div
              key={index}
              className="group relative aspect-square rounded-xl bg-zinc-50 border border-zinc-200 overflow-hidden"
            >
              <img
                src={imgUrl}
                alt={`Product image ${index + 1}`}
                className="object-cover w-full h-full"
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-1.5 right-1.5 p-1.5 bg-white/95 text-zinc-650 hover:text-red-600 shadow-md hover:scale-105 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
              {index === 0 && (
                <span className="absolute bottom-1.5 left-1.5 bg-rose-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow">
                  Cover
                </span>
              )}
            </div>
          ))}

          {/* Upload Button Box */}
          <label className={`aspect-square border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 hover:bg-zinc-50/50 ${
            isUploading ? 'border-zinc-300 bg-zinc-50' : 'border-zinc-200 hover:border-rose-550/50'
          }`}>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              disabled={isUploading}
              className="hidden"
            />
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 text-zinc-400 animate-spin" />
                <span className="text-[10px] text-zinc-500 font-semibold mt-2">Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 text-zinc-400 group-hover:text-zinc-600" />
                <span className="text-[9px] text-zinc-500 font-semibold mt-2">Upload Images</span>
              </>
            )}
          </label>
        </div>
      </div>

      {/* Form Actions Footer */}
      <div className="flex items-center justify-end gap-3.5">
        <Link
          href="/admin/products"
          className="px-5 py-2.5 bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 rounded-xl transition-all font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3 h-3" />
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white disabled:bg-rose-400 shadow-md shadow-rose-600/10 rounded-xl transition-all font-semibold text-xs flex items-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Saving...
            </>
          ) : isEdit ? (
            'Update Product'
          ) : (
            'Create Product'
          )}
        </button>
      </div>
    </form>
  );
}
