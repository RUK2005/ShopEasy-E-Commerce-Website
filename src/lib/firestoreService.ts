import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { STARTER_CATALOG } from './catalogSeed.ts';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase.ts';
import type {
  CartItem,
  Category,
  OrderItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  Product,
  UserProfile,
} from './types.ts';
import {
  computeGstTotals,
  formatDateLabel,
  generateInvoiceNo,
  isValidImageKey,
  sanitizeOrderSummary,
  VALIDATION_LIMITS,
} from './validation.ts';

export async function checkIsAdmin(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.active === true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncUserProfile(
  uid: string,
  email: string,
  preferredName?: string,
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const cleanName = (preferredName?.trim() || email.split('@')[0] || 'Customer').slice(
    0,
    VALIDATION_LIMITS.displayNameMax,
  );
  const cleanEmail = email.trim().slice(0, 120);

  try {
    const ref = doc(db, 'users', uid);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        displayName: cleanName,
        email: cleanEmail,
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        uid,
        displayName: cleanName,
        email: cleanEmail,
        role: 'customer',
      };
    }

    const data = existing.data() as UserProfile;
    if (preferredName && preferredName.trim() && preferredName.trim() !== data.displayName) {
      const nextName = preferredName.trim().slice(0, VALIDATION_LIMITS.displayNameMax);
      await updateDoc(ref, {
        displayName: nextName,
        updatedAt: serverTimestamp(),
      });
      return { ...data, displayName: nextName };
    }
    return data;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addProduct(input: {
  name: string;
  price: number;
  category: Category;
  imageKey: string;
  description?: string;
}): Promise<Product> {
  const name = input.name.trim();
  const imageKey = input.imageKey.trim();
  const description = (input.description ?? '').trim();
  if (name.length < VALIDATION_LIMITS.productNameMin || name.length > VALIDATION_LIMITS.productNameMax) {
    throw new Error('Product name must be between 1 and 120 characters.');
  }
  if (!Number.isFinite(input.price) || input.price < VALIDATION_LIMITS.productPriceMin || input.price > VALIDATION_LIMITS.productPriceMax) {
    throw new Error('Price must be a valid amount between ₹0 and ₹1,00,00,000.');
  }
  if (!isValidImageKey(imageKey)) {
    throw new Error('Please choose a built-in illustration or enter a valid https:// image URL.');
  }
  if (description.length > VALIDATION_LIMITS.productDescriptionMax) {
    throw new Error('Description must be 500 characters or fewer.');
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const id = `${slug || 'product'}-${Date.now().toString(36)}`;
  const path = `products/${id}`;

  try {
    const payload = {
      name,
      price: Math.round(input.price * 100) / 100,
      category: input.category,
      imageKey,
      ...(description ? { description } : {}),
      inStock: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'products', id), payload);
    return {
      id,
      name,
      price: payload.price,
      category: input.category,
      imageKey,
      ...(description ? { description } : {}),
      inStock: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkCatalogSeeded(): Promise<boolean> {
  const path = 'meta/catalog_seeded';
  try {
    const snap = await getDoc(doc(db, 'meta', 'catalog_seeded'));
    return snap.exists() && snap.data()?.seeded === true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function seedStarterCatalog(adminUid: string): Promise<number> {
  const metaRef = doc(db, 'meta', 'catalog_seeded');
  try {
    const existingMeta = await getDoc(metaRef);
    if (existingMeta.exists() && existingMeta.data()?.seeded === true) {
      return 0;
    }
    const batch = writeBatch(db);
    for (const item of STARTER_CATALOG) {
      const ref = doc(db, 'products', item.id);
      batch.set(ref, {
        name: item.name,
        price: item.price,
        category: item.category,
        imageKey: item.imageKey,
        description: item.description,
        inStock: item.inStock,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(metaRef, {
      seeded: true,
      seededBy: adminUid,
      seededAt: serverTimestamp(),
    });
    await batch.commit();
    return STARTER_CATALOG.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function createOrder(input: {
  userId: string;
  customerName: string;
  customerEmail: string;
  cartItems: CartItem[];
  paymentMethod: PaymentMethod;
}): Promise<OrderRecord> {
  if (input.cartItems.length === 0 || input.cartItems.length > VALIDATION_LIMITS.maxCartItems) {
    throw new Error('Your cart must contain between 1 and 25 products.');
  }

  const orderItems: OrderItem[] = input.cartItems.map((item) => ({
    productId: item.productId,
    name: item.name.slice(0, VALIDATION_LIMITS.productNameMax),
    price: Math.round(item.price * 100) / 100,
    quantity: Math.min(Math.max(Math.round(item.quantity), 1), VALIDATION_LIMITS.maxQuantityPerItem),
    imageKey: isValidImageKey(item.imageKey) ? item.imageKey : 'preset:phone-slate',
  }));

  const rawSubtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const { subtotal, gst, total } = computeGstTotals(rawSubtotal);
  const itemCount = orderItems.reduce((sum, i) => sum + i.quantity, 0);
  const invoiceNo = generateInvoiceNo();
  const dateLabel = formatDateLabel(new Date());
  const customerName = (input.customerName.trim() || 'Customer').slice(0, VALIDATION_LIMITS.displayNameMax);
  const customerEmail = input.customerEmail.trim().slice(0, 120);
  const productSummary = sanitizeOrderSummary(orderItems.map((i) => i.name));
  const orderId = `ord-${Date.now().toString(36)}-${Math.floor(Math.random() * 9999)}`;
  const path = `orders/${orderId}`;

  try {
    await setDoc(doc(db, 'orders', orderId), {
      userId: input.userId,
      invoiceNo,
      customerName,
      customerEmail,
      items: orderItems,
      itemCount,
      productSummary,
      subtotal,
      gst,
      total,
      paymentMethod: input.paymentMethod,
      status: 'Pending' as OrderStatus,
      dateLabel,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      id: orderId,
      userId: input.userId,
      invoiceNo,
      customerName,
      customerEmail,
      items: orderItems,
      itemCount,
      productSummary,
      subtotal,
      gst,
      total,
      paymentMethod: input.paymentMethod,
      status: 'Pending',
      dateLabel,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyOrders(userId: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllOrders(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAdminCounts(): Promise<{
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
}> {
  try {
    const [productsAgg, usersAgg, ordersAgg] = await Promise.all([
      getCountFromServer(collection(db, 'products')),
      getCountFromServer(collection(db, 'users')),
      getCountFromServer(collection(db, 'orders')),
    ]);
    return {
      totalProducts: productsAgg.data().count,
      totalUsers: usersAgg.data().count,
      totalOrders: ordersAgg.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-counts');
  }
}
