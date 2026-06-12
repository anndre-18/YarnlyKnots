import Link from 'next/link';
import { Edit2, Trash2, AlertCircle } from 'lucide-react';
import { formatRupee } from '@/lib/currency';

export default function ProductTable({ products, onDelete }) {
  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-zinc-200">
        <AlertCircle className="w-12 h-12 text-zinc-400 mb-4" />
        <h3 className="text-base font-semibold text-zinc-600">No Products Found</h3>
        <p className="text-zinc-400 text-xs mt-1">Get started by creating your first crochet product.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-2xl border border-zinc-100 shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-zinc-50/50 border-b border-zinc-100 text-zinc-500 font-semibold text-xs uppercase tracking-wider">
            <th className="px-6 py-4">Product</th>
            <th className="px-6 py-4">Category</th>
            <th className="px-6 py-4">Price</th>
            <th className="px-6 py-4">Stock</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 text-zinc-600 text-xs">
          {products.map((product) => {
            const hasImages = product.images && product.images.length > 0;
            const primaryImage = hasImages ? product.images[0] : null;

            return (
              <tr key={product._id} className="hover:bg-zinc-50/30 transition-colors">
                {/* Product Info */}
                <td className="px-6 py-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-zinc-150 border border-zinc-250 relative overflow-hidden flex items-center justify-center shrink-0">
                    {primaryImage ? (
                      <img
                        src={primaryImage}
                        alt={product.title}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="text-[10px] text-zinc-400 font-semibold uppercase">Yarn</div>
                    )}
                  </div>
                  <div className="max-w-[200px] sm:max-w-xs truncate">
                    <p className="font-bold text-zinc-900 truncate">{product.title}</p>
                    <p className="text-[10px] text-zinc-450 truncate mt-0.5">{product.slug}</p>
                  </div>
                </td>

                {/* Category */}
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100">
                    {product.category?.name || 'Uncategorized'}
                  </span>
                </td>

                {/* Price */}
                <td className="px-6 py-4 font-semibold text-zinc-900">
                  {formatRupee(product.price)}
                </td>

                {/* Stock */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${
                      product.stock === 0
                        ? 'bg-red-500'
                        : product.stock <= 5
                        ? 'bg-amber-500'
                        : 'bg-green-500'
                    }`} />
                    <span className={`font-medium ${
                      product.stock === 0
                        ? 'text-red-600 font-semibold'
                        : product.stock <= 5
                        ? 'text-amber-600 font-semibold'
                        : 'text-zinc-650'
                    }`}>
                      {product.stock} left
                    </span>
                  </div>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/products/edit/${product._id}`}
                      className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl transition-colors cursor-pointer"
                      title="Edit Product"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      onClick={() => onDelete(product._id)}
                      className="p-2 text-zinc-500 hover:text-red-650 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
