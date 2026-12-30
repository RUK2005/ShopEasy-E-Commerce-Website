import type { Timestamp } from 'firebase/firestore';

export type Category = 'Mobiles' | 'TV' | 'Laptops' | 'Audio' | 'Accessories';

export type PaymentMethod =
  | 'Cash on Delivery'
  | 'UPI Payment'
  | 'Debit / Credit Card'
  | 'Net Banking';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export type AppRoute =
  | 'home'
  | 'login'
  | 'register'
  | 'cart'
  | 'invoice'
  | 'my-orders'
  | 'admin'
  | 'add-product'
  | 'delete-product'
  | 'orders';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: Category;
  imageKey: string;
  description?: string;
  inStock: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageKey: string;
  category: Category;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageKey: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  invoiceNo: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  itemCount: number;
  productSummary: string;
  subtotal: number;
  gst: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  dateLabel: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'customer';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ImagePresetOption {
  value: string;
  label: string;
  category: Category;
}
