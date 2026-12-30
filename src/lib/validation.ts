import type { Category, ImagePresetOption, OrderStatus, PaymentMethod } from './types.ts';

// Synchronized verbatim with firebase-blueprint.json
export const PRODUCT_CATEGORIES: Category[] = ['Mobiles', 'TV', 'Laptops', 'Audio', 'Accessories'];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash on Delivery',
  'UPI Payment',
  'Debit / Credit Card',
  'Net Banking',
];

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const VALIDATION_LIMITS = {
  productNameMin: 1,
  productNameMax: 120,
  productPriceMin: 0,
  productPriceMax: 10000000,
  productDescriptionMax: 500,
  imageKeyMin: 1,
  imageKeyMax: 300,
  displayNameMin: 1,
  displayNameMax: 80,
  maxCartItems: 25,
  maxQuantityPerItem: 100,
  productSummaryMax: 400,
};

export const IMAGE_KEY_PATTERN = /^(preset:[a-z0-9-]+|https:\/\/.+)$/;
export const INVOICE_NO_PATTERN = /^INV[0-9]{4,12}$/;

export const IMAGE_PRESETS: ImagePresetOption[] = [
  { value: 'preset:tv', label: 'OLED Smart TV', category: 'TV' },
  { value: 'preset:watch', label: 'Smartwatch', category: 'Accessories' },
  { value: 'preset:phone-slate', label: 'Flagship Phone (Slate)', category: 'Mobiles' },
  { value: 'preset:phone-violet', label: 'Smartphone (Aurora)', category: 'Mobiles' },
  { value: 'preset:phone-copper', label: 'Pro Phone (Cosmic Copper)', category: 'Mobiles' },
  { value: 'preset:laptop', label: 'Laptop', category: 'Laptops' },
  { value: 'preset:speaker', label: 'Bluetooth Speaker', category: 'Audio' },
  { value: 'preset:keyboard', label: 'Wireless Keyboard', category: 'Accessories' },
  { value: 'preset:headphones', label: 'Over-Ear Headphones', category: 'Audio' },
  { value: 'preset:monitor', label: 'Studio Monitor', category: 'Accessories' },
];

export function isValidImageKey(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length >= VALIDATION_LIMITS.imageKeyMin &&
    trimmed.length <= VALIDATION_LIMITS.imageKeyMax &&
    IMAGE_KEY_PATTERN.test(trimmed)
  );
}

export function isSafeExternalImageUrl(value: string): boolean {
  if (!value.startsWith('https://')) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatINR(amount: number, showDecimals = false): string {
  const rounded = showDecimals ? amount : Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  })}`;
}

export function formatDateLabel(date = new Date()): string {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function generateInvoiceNo(): string {
  const suffix = Math.floor(100000 + Math.random() * 899999);
  return `INV${suffix}`;
}

export function sanitizeOrderSummary(names: string[]): string {
  const joined = names.join(', ').trim();
  if (joined.length <= VALIDATION_LIMITS.productSummaryMax) {
    return joined;
  }
  return `${joined.slice(0, VALIDATION_LIMITS.productSummaryMax - 3)}...`;
}

export function computeGstTotals(subtotal: number): { subtotal: number; gst: number; total: number } {
  const cleanSubtotal = Math.round(subtotal * 100) / 100;
  const gst = Math.round(cleanSubtotal * 0.18 * 100) / 100;
  const total = Math.round((cleanSubtotal + gst) * 100) / 100;
  return { subtotal: cleanSubtotal, gst, total };
}

export function parseFriendlyError(err: unknown): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.includes('Missing or insufficient permissions')) {
          return 'You do not have permission to perform this action.';
        }
        return parsed.error;
      }
    } catch {
      // Plain error message
    }
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}
