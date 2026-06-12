'use client';

import { useState, useEffect } from 'react';
import { FolderTree, Trash2, Edit2, Plus, Loader2 } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [editId, setEditId] = useState(null);
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleNameChange = (val) => {
    setName(val);
    if (!isSlugEdited && !editId) {
      const formattedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setSlug(formattedSlug);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      name: name.trim(),
      slug: slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    };

    try {
      const url = editId ? `/api/categories/${editId}` : '/api/categories';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(editId ? 'Category updated successfully!' : 'Category created successfully!');
        setName('');
        setSlug('');
        setEditId(null);
        setIsSlugEdited(false);
        fetchCategories();
      } else {
        setError(data.error || 'Failed to save category');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditId(category._id);
    setName(category.name);
    setSlug(category.slug);
    setIsSlugEdited(true);
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setName('');
    setSlug('');
    setIsSlugEdited(false);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    setDeletingId(id);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess('Category deleted successfully!');
        fetchCategories();
      } else {
        setError(data.error || 'Failed to delete category');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during deletion');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-650 rounded-xl text-xs font-semibold animate-pulse">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-600 rounded-xl text-xs font-semibold">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Category Form */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm h-fit">
          <h3 className="text-xs font-bold text-zinc-900 mb-5 flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-rose-500" />
            {editId ? 'Edit Category' : 'Create New Category'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-extrabold text-zinc-700 tracking-wider mb-1.5 uppercase">Category Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g., Keychains"
                className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 focus:bg-white text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all"
              />
            </div>

            <div>
              <label className="block text-[9px] font-extrabold text-zinc-700 tracking-wider mb-1.5 uppercase">Slug (URL path)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setIsSlugEdited(true);
                }}
                placeholder="e.g., keychains"
                className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 focus:bg-white text-xs text-zinc-900 placeholder:text-zinc-400 font-medium transition-all font-mono"
              />
            </div>

            <div className="flex gap-2 pt-2">
              {editId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="flex-1 py-2.5 px-4 bg-white border border-zinc-200 text-zinc-650 rounded-xl hover:bg-zinc-50 text-xs font-semibold transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 px-4 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white rounded-xl font-bold shadow-md shadow-rose-600/10 hover:shadow-rose-600/15 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : editId ? (
                  'Update'
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Add Category
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Categories List */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-100">
            <h3 className="text-xs font-bold text-zinc-900">Current Categories</h3>
            <p className="text-zinc-400 text-[10px] mt-0.5">Manage existing categories. Slugs govern customer panel URLs.</p>
          </div>

          {loading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-2 text-zinc-400">
              <Loader2 className="w-6 h-6 text-rose-500 animate-spin" />
              <span className="text-xs">Loading categories...</span>
            </div>
          ) : categories.length === 0 ? (
            <div className="p-12 text-center text-zinc-400 text-xs font-medium">
              No categories found. Create one using the form.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50/50 border-b border-zinc-100 text-zinc-500 font-semibold text-[10px] uppercase tracking-wider">
                    <th className="px-6 py-3">Category Name</th>
                    <th className="px-6 py-3">Slug</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-zinc-600 text-xs">
                  {categories.map((cat) => (
                    <tr key={cat._id} className="hover:bg-zinc-50/30 transition-colors">
                      <td className="px-6 py-4 font-bold text-zinc-900">{cat.name}</td>
                      <td className="px-6 py-4 font-mono text-zinc-450">{cat.slug}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(cat)}
                            className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl transition-colors cursor-pointer"
                            title="Edit Category"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(cat._id)}
                            disabled={deletingId === cat._id}
                            className="p-2 text-zinc-500 hover:text-red-650 hover:bg-red-50 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                            title="Delete Category"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
    </div>
  );
}
