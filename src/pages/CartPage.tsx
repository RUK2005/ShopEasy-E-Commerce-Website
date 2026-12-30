import { CheckCircle2, CreditCard, Landmark, Minus, Plus, Smartphone, Trash2, Wallet } from 'lucide-react';
import { useRef, useState } from 'react';
import { ProductVisual } from '../components/ProductVisual.tsx';
import type { CartItem, OrderRecord, PaymentMethod } from '../lib/types.ts';
import { computeGstTotals, formatINR, PAYMENT_METHODS } from '../lib/validation.ts';

interface CartPageProps {
  items: CartItem[];
  isSignedIn: boolean;
  placingOrder: boolean;
  orderError: string | null;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrder: (paymentMethod: PaymentMethod) => Promise<OrderRecord | null>;
  onNavigateLogin: () => void;
  onNavigateHome: () => void;
  onViewInvoice: (order: OrderRecord) => void;
}

function PaymentIcon({ method }: { method: PaymentMethod }) {
  switch (method) {
    case 'Cash on Delivery':
      return <Wallet className="w-4 h-4 text-[#1a9455] shrink-0" />;
    case 'UPI Payment':
      return <Smartphone className="w-4 h-4 text-[#0f7b84] shrink-0" />;
    case 'Debit / Credit Card':
      return <CreditCard className="w-4 h-4 text-[#1c2333] shrink-0" />;
    case 'Net Banking':
      return <Landmark className="w-4 h-4 text-[#64748b] shrink-0" />;
  }
}

export function CartPage({
  items,
  isSignedIn,
  placingOrder,
  orderError,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onNavigateLogin,
  onNavigateHome,
  onViewInvoice,
}: CartPageProps) {
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const paymentRef = useRef<HTMLDivElement | null>(null);

  const rawSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { subtotal, gst, total } = computeGstTotals(rawSubtotal);

  const handleProceed = () => {
    setShowPayment(true);
    window.setTimeout(() => {
      paymentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleCheckout = async () => {
    if (!isSignedIn) {
      onNavigateLogin();
      return;
    }
    const order = await onPlaceOrder(paymentMethod);
    if (order) {
      setPlacedOrder(order);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3]">
      <section className="bg-[#1c2333] text-white py-12 px-6 text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">
          Your Shopping Cart
        </h1>
        <p className="text-sm md:text-base text-slate-300">
          Review your products and proceed to secure checkout.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-4 md:px-6 py-10 space-y-8">
        {items.length === 0 && !placedOrder ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm max-w-lg mx-auto p-10 text-center">
            <h2 className="text-xl font-bold text-[#1c2333] mb-2">Your cart is empty</h2>
            <p className="text-sm text-slate-600 mb-6">
              Explore our storefront to add electronics, mobiles, and accessories.
            </p>
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-7 py-2.5 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] text-[#1c2333] font-bold text-sm transition-colors cursor-pointer"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <>
            {items.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left border-collapse">
                    <thead>
                      <tr className="bg-[#1c2333] text-white text-sm font-bold">
                        <th className="py-4 px-6">Product</th>
                        <th className="py-4 px-4 text-center">Price</th>
                        <th className="py-4 px-4 text-center">Quantity</th>
                        <th className="py-4 px-4 text-center">Total</th>
                        <th className="py-4 px-6 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80">
                      {items.map((item) => (
                        <tr key={item.productId} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-5 px-6">
                            <div className="flex items-center gap-4">
                              <ProductVisual
                                imageKey={item.imageKey}
                                alt={item.name}
                                compact
                                className="w-16 h-12 shrink-0"
                              />
                              <span className="font-bold text-[#1c2333] text-sm md:text-[15px]">
                                {item.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-5 px-4 text-center text-sm font-medium text-slate-700 tabular-nums">
                            {formatINR(item.price)}
                          </td>
                          <td className="py-5 px-4">
                            <div className="flex items-center justify-center gap-3">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.name}`}
                                onClick={() => onUpdateQty(item.productId, -1)}
                                className="w-10 h-8 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] text-[#1c2333] inline-flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-bold text-[#1c2333] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.name}`}
                                onClick={() => onUpdateQty(item.productId, 1)}
                                className="w-10 h-8 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] text-[#1c2333] inline-flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="py-5 px-4 text-center text-sm font-semibold text-[#1c2333] tabular-nums">
                            {formatINR(item.price * item.quantity)}
                          </td>
                          <td className="py-5 px-6 text-center">
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.productId)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#dc3545] hover:bg-[#c02837] text-white text-xs font-bold transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Order Summary Card */}
            {items.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 max-w-md mx-auto p-8 text-center">
                <h2 className="text-2xl font-extrabold text-[#1c2333] mb-4">Order Summary</h2>
                <div className="space-y-1.5 text-sm text-slate-600 mb-5">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#1c2333] tabular-nums">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18%)</span>
                    <span className="font-medium tabular-nums">{formatINR(gst, true)}</span>
                  </div>
                </div>
                <div className="text-lg font-extrabold text-[#b45309] tabular-nums mb-6">
                  Total : {formatINR(total, true)}
                </div>
                <button
                  type="button"
                  onClick={handleProceed}
                  className="w-full h-12 rounded-lg bg-[#1a9455] hover:bg-[#147a46] text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  Proceed to Buy
                </button>
              </div>
            )}

            {/* Payment Method Card */}
            {items.length > 0 && showPayment && (
              <div
                ref={paymentRef}
                className="bg-white rounded-2xl shadow-sm border border-slate-200/70 max-w-md mx-auto p-8"
              >
                <h2 className="text-xl font-extrabold text-[#c83226] text-center mb-6">
                  Select Payment Method
                </h2>

                <div className="space-y-4 mb-6">
                  {PAYMENT_METHODS.map((method) => {
                    const checked = paymentMethod === method;
                    return (
                      <label
                        key={method}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#1a9455] bg-emerald-50/40'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method}
                          checked={checked}
                          onChange={() => setPaymentMethod(method)}
                          className="accent-[#1a9455] w-4 h-4"
                        />
                        <PaymentIcon method={method} />
                        <span className="text-sm font-medium text-[#1c2333]">{method}</span>
                      </label>
                    );
                  })}
                </div>

                {orderError && (
                  <div className="mb-4 text-xs font-medium text-[#dc3545] bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                    {orderError}
                  </div>
                )}

                {!isSignedIn && (
                  <p className="text-xs text-slate-600 text-center mb-3">
                    Please sign in with Google before placing your order.
                  </p>
                )}

                <button
                  type="button"
                  disabled={placingOrder}
                  onClick={handleCheckout}
                  className="w-full h-12 rounded-lg bg-[#1a9455] hover:bg-[#147a46] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  {placingOrder
                    ? 'Placing Order...'
                    : isSignedIn
                      ? 'Place Order'
                      : 'Sign In to Place Order'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Confirmation Modal (replaces window.alert) */}
      {placedOrder && (
        <div
          className="fixed inset-0 z-50 bg-[#1c2333]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#1a9455] mx-auto mb-3" />
            <h2 className="text-xl font-extrabold text-[#1c2333] mb-2">
              Order Placed Successfully!
            </h2>
            <p className="text-sm text-slate-600 mb-6 tabular-nums">
              Invoice {placedOrder.invoiceNo} has been generated for {formatINR(placedOrder.total, true)}.
            </p>
            <button
              type="button"
              onClick={() => onViewInvoice(placedOrder)}
              className="w-full h-11 rounded-lg bg-[#1c2333] hover:bg-[#263046] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              View Invoice
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
