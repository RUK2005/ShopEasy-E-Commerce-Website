import type { OrderRecord, OrderStatus } from '../lib/types.ts';
import { formatINR, ORDER_STATUSES } from '../lib/validation.ts';

interface AdminOrdersPageProps {
  orders: OrderRecord[];
  loading: boolean;
  error: string | null;
  onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onViewInvoice: (order: OrderRecord) => void;
}

export function AdminOrdersPage({
  orders,
  loading,
  error,
  onUpdateStatus,
  onViewInvoice,
}: AdminOrdersPageProps) {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3] py-10 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-extrabold text-[#1c2333] text-center mb-8">
          Customer Orders
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-[#dc3545] rounded-xl p-4 mb-6 text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left border-collapse">
              <thead>
                <tr className="bg-[#1c2333] text-white text-sm font-bold">
                  <th className="py-4 px-5 text-center">Order ID</th>
                  <th className="py-4 px-4">Customer</th>
                  <th className="py-4 px-4">Product</th>
                  <th className="py-4 px-3 text-center">Quantity</th>
                  <th className="py-4 px-4 text-center">Price</th>
                  <th className="py-4 px-4 text-center">Payment</th>
                  <th className="py-4 px-4 text-center">Date</th>
                  <th className="py-4 px-5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      Loading customer orders...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      No customer orders yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((order, idx) => (
                    <tr
                      key={order.id}
                      className={`${idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'} hover:bg-slate-50 transition-colors`}
                    >
                      <td className="py-4 px-5 text-center tabular-nums">
                        <button
                          type="button"
                          onClick={() => onViewInvoice(order)}
                          className="font-semibold text-[#0f7b84] hover:underline cursor-pointer"
                          title="Open printable invoice"
                        >
                          {order.invoiceNo}
                        </button>
                      </td>
                      <td className="py-4 px-4 font-medium text-[#1c2333]">{order.customerName}</td>
                      <td className="py-4 px-4 text-slate-700 max-w-xs truncate">
                        {order.productSummary}
                      </td>
                      <td className="py-4 px-3 text-center tabular-nums">{order.itemCount}</td>
                      <td className="py-4 px-4 text-center text-[#1c2333] font-semibold tabular-nums">
                        {formatINR(order.total, true)}
                      </td>
                      <td className="py-4 px-4 text-center text-slate-700">
                        {order.paymentMethod}
                      </td>
                      <td className="py-4 px-4 text-center text-slate-600 tabular-nums">
                        {order.dateLabel}
                      </td>
                      <td className="py-4 px-5 text-center">
                        <select
                          aria-label={`Order status for ${order.invoiceNo}`}
                          value={order.status}
                          onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
                          className={`text-xs font-bold bg-transparent border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-[#0f7b84] cursor-pointer ${
                            order.status === 'Cancelled' ? 'text-[#dc3545]' : 'text-[#1a9455]'
                          }`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
