import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ProductVisual } from '../components/ProductVisual.tsx';
import type { Product } from '../lib/types.ts';
import { formatINR } from '../lib/validation.ts';

interface DeleteProductsPageProps {
  products: Product[];
  loading: boolean;
  onDeleteProduct: (productId: string) => Promise<void>;
  onBackDashboard: () => void;
}

export function DeleteProductsPage({
  products,
  loading,
  onDeleteProduct,
  onBackDashboard,
}: DeleteProductsPageProps) {
  const [confirmTarget, setConfirmTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    await onDeleteProduct(confirmTarget.id);
    setDeleting(false);
    setConfirmTarget(null);
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3] py-8 px-4 md:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-extrabold text-[#1c2333]">Delete Products</h1>
          <button
            type="button"
            onClick={onBackDashboard}
            className="px-5 py-2 rounded-full bg-[#1c2333] hover:bg-[#263046] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-[#1c2333] text-white text-sm font-bold">
                  <th className="py-4 px-6 text-center w-28">Image</th>
                  <th className="py-4 px-4">Product Name</th>
                  <th className="py-4 px-4 text-center">Price</th>
                  <th className="py-4 px-4 text-center">Category</th>
                  <th className="py-4 px-6 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      Loading products...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      No products found in the catalog.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-6">
                        <ProductVisual
                          imageKey={product.imageKey}
                          alt={product.name}
                          compact
                          className="w-16 h-12 mx-auto"
                        />
                      </td>
                      <td className="py-4 px-4 font-semibold text-[#1c2333]">{product.name}</td>
                      <td className="py-4 px-4 text-center text-slate-700 tabular-nums">
                        {formatINR(product.price, true)}
                      </td>
                      <td className="py-4 px-4 text-center text-slate-700">{product.category}</td>
                      <td className="py-4 px-6 text-center">
                        <button
                          type="button"
                          onClick={() => setConfirmTarget(product)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#dc3545] hover:bg-[#c02837] text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Inline Confirm Modal (replaces window.confirm) */}
      {confirmTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#1c2333]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-7 text-center">
            <h2 className="text-lg font-extrabold text-[#1c2333] mb-2">Delete Product?</h2>
            <p className="text-sm text-slate-600 mb-6">
              Remove <span className="font-semibold text-[#1c2333]">{confirmTarget.name}</span> from
              the store catalog?
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmTarget(null)}
                className="flex-1 h-10 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex-1 h-10 rounded-lg bg-[#dc3545] hover:bg-[#c02837] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
