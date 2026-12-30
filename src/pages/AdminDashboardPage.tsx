import { Package, Plus, Trash2 } from 'lucide-react';
import type { AppRoute } from '../lib/types.ts';

interface AdminDashboardPageProps {
  counts: { totalProducts: number; totalUsers: number; totalOrders: number };
  loading: boolean;
  error: string | null;
  catalogSeeded: boolean;
  seeding: boolean;
  onSeedCatalog: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function AdminDashboardPage({
  counts,
  loading,
  error,
  catalogSeeded,
  seeding,
  onSeedCatalog,
  onNavigate,
}: AdminDashboardPageProps) {
  const stats = [
    { label: 'Total Products', value: counts.totalProducts },
    { label: 'Total Users', value: counts.totalUsers },
    { label: 'Total Orders', value: counts.totalOrders },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3] py-14 px-6">
      <div className="max-w-4xl mx-auto">
        {error && (
          <div className="bg-red-50 border border-red-200 text-[#dc3545] rounded-xl p-4 mb-8 text-sm">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl shadow-[0_6px_22px_rgba(28,35,51,0.06)] border border-slate-200/70 py-10 px-6 text-center"
            >
              <div className="text-4xl font-extrabold text-[#0f7b84] tabular-nums mb-2">
                {loading ? '—' : stat.value}
              </div>
              <div className="text-sm font-medium text-slate-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('add-product')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-[#0f7b84] hover:bg-[#0c656d] text-white font-bold text-sm shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-[#0f7b84] hover:bg-[#0c656d] text-white font-bold text-sm shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Package className="w-4 h-4" />
            View Orders
          </button>
          <button
            type="button"
            onClick={() => onNavigate('delete-product')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-[#0f7b84] hover:bg-[#0c656d] text-white font-bold text-sm shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Delete Products
          </button>
        </div>

        {!catalogSeeded && (
          <div className="mt-10 bg-white rounded-2xl border border-slate-200/80 shadow-sm max-w-xl mx-auto p-6 text-center">
            <p className="text-sm text-slate-600 mb-4">
              Want to populate your store quickly? Load the 10 starter ShopEasy products (TV,
              Smartwatch, Mobiles, Laptop, Audio &amp; Accessories). This runs only once.
            </p>
            <button
              type="button"
              disabled={seeding}
              onClick={onSeedCatalog}
              className="px-6 py-2.5 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] disabled:opacity-60 text-[#1c2333] font-bold text-sm transition-colors cursor-pointer"
            >
              {seeding ? 'Loading Sample Catalog...' : 'Load Sample Catalog'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
