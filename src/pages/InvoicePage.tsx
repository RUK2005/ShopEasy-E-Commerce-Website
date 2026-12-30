import { Printer } from 'lucide-react';
import type { OrderRecord } from '../lib/types.ts';
import { formatINR } from '../lib/validation.ts';

interface InvoicePageProps {
  order: OrderRecord | null;
  onBackHome: () => void;
}

export function InvoicePage({ order, onBackHome }: InvoicePageProps) {
  if (!order) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md w-full p-8 text-center">
          <h1 className="text-xl font-bold text-[#1c2333] mb-2">No invoice selected</h1>
          <p className="text-sm text-slate-600 mb-6">
            Place an order or open one from My Orders to view its invoice.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="px-6 py-2.5 rounded-lg bg-[#1a9455] hover:bg-[#147a46] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3] py-10 px-4 md:px-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 max-w-2xl mx-auto p-8 md:p-10 print-only-card">
        <h1 className="text-3xl font-extrabold text-[#1c2333] text-center mb-8">
          ShopEasy Invoice
        </h1>

        <div className="space-y-1.5 text-sm text-[#1c2333] pb-6 border-b border-slate-200">
          <p>
            <span className="font-bold">Invoice No :</span>{' '}
            <span className="tabular-nums">{order.invoiceNo}</span>
          </p>
          <p>
            <span className="font-bold">Date :</span>{' '}
            <span className="tabular-nums">{order.dateLabel}</span>
          </p>
          <p>
            <span className="font-bold">Customer :</span> {order.customerName}
          </p>
          <p>
            <span className="font-bold">Payment :</span> {order.paymentMethod}
          </p>
          <p>
            <span className="font-bold">Status :</span>{' '}
            <span className="font-bold text-[#1a9455]">
              {order.status === 'Pending' ? 'Confirmed' : order.status}
            </span>
          </p>
        </div>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-sm font-bold text-[#1c2333]">
                <th className="py-3 pr-4">Product</th>
                <th className="py-3 px-4 text-center">Quantity</th>
                <th className="py-3 pl-4 text-right">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {order.items.map((item, idx) => (
                <tr key={`${item.productId}-${idx}`}>
                  <td className="py-3.5 pr-4 font-medium text-[#1c2333]">{item.name}</td>
                  <td className="py-3.5 px-4 text-center tabular-nums">{item.quantity}</td>
                  <td className="py-3.5 pl-4 text-right tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 pt-5 space-y-1.5 text-right text-sm text-[#1c2333]">
          <p className="tabular-nums">
            <span className="text-slate-600">Subtotal : </span>
            <span className="font-semibold">{formatINR(order.subtotal)}</span>
          </p>
          <p className="tabular-nums">
            <span className="text-slate-600">GST (18%) : </span>
            <span className="font-semibold">{formatINR(order.gst, true)}</span>
          </p>
          <p className="text-lg font-extrabold text-[#b45309] pt-2 tabular-nums">
            Grand Total : {formatINR(order.total, true)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-9 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#1c2333] hover:bg-[#263046] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Invoice
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-[#1a9455] hover:bg-[#147a46] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    </main>
  );
}
