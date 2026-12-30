import { FileText } from 'lucide-react';
import type { OrderRecord } from '../lib/types.ts';
import { formatINR } from '../lib/validation.ts';

interface MyOrdersPageProps {
  orders: OrderRecord[];
  loading: boolean;
  error: string | null;
  onViewInvoice: (order: OrderRecord) => void;
  onBrowseHome: () => void;
}

export function MyOrdersPage({
  orders,
  loading,
  error,
  onViewInvoice,
  onBrowseHome,
}: MyOrdersPageProps) {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3] py-10 px-4 md:px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-extrabold text-[#1c2333] text-center mb-8">My Orders</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-[#dc3545] rounded-xl p-4 mb-6 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md mx-auto p-10 text-center">
            <p className="text-sm text-slate-600 mb-5">You haven&apos;t placed any orders yet.</p>
            <button
              type="button"
              onClick={onBrowseHome}
              className="px-6 py-2.5 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] text-[#1c2333] font-bold text-sm transition-colors cursor-pointer"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#1c2333] text-white text-sm font-bold">
                    <th className="py-4 px-5">Invoice</th>
                    <th className="py-4 px-4">Products</th>
                    <th className="py-4 px-4 text-center">Qty</th>
                    <th className="py-4 px-4 text-center">Total</th>
                    <th className="py-4 px-4 text-center">Payment</th>
                    <th className="py-4 px-4 text-center">Date</th>
                    <th className="py-4 px-4 text-center">Status</th>
                    <th className="py-4 px-5 text-center">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-sm">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="py-4 px-5 font-semibold text-[#1c2333] tabular-nums">
                        {order.invoiceNo}
                      </td>
                      <td className="py-4 px-4 text-slate-700 max-w-xs truncate">
                        {order.productSummary}
                      </td>
                      <td className="py-4 px-4 text-center tabular-nums">{order.itemCount}</td>
                      <td className="py-4 px-4 text-center font-semibold text-[#1c2333] tabular-nums">
                        {formatINR(order.total, true)}
                      </td>
                      <td className="py-4 px-4 text-center text-slate-600">
                        {order.paymentMethod}
                      </td>
                      <td className="py-4 px-4 text-center text-slate-600 tabular-nums">
                        {order.dateLabel}
                      </td>
                      <td className="py-4 px-4 text-center font-bold text-[#1a9455]">
                        {order.status}
                      </td>
                      <td className="py-4 px-5 text-center">
                        <button
                          type="button"
                          onClick={() => onViewInvoice(order)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1c2333] hover:bg-[#263046] text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Invoice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
