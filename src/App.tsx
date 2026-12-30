import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { auth, googleAuthProvider } from './lib/firebase.ts';
import {
  addProduct,
  checkCatalogSeeded,
  checkIsAdmin,
  createOrder,
  fetchAdminCounts,
  fetchAllOrders,
  fetchMyOrders,
  fetchProducts,
  removeProduct,
  seedStarterCatalog,
  syncUserProfile,
  updateOrderStatus,
} from './lib/firestoreService.ts';
import type {
  AppRoute,
  CartItem,
  Category,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  Product,
  UserProfile,
} from './lib/types.ts';
import { parseFriendlyError, VALIDATION_LIMITS } from './lib/validation.ts';
import { AddProductPage } from './pages/AddProductPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AdminOrdersPage } from './pages/AdminOrdersPage.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { CartPage } from './pages/CartPage.tsx';
import { DeleteProductsPage } from './pages/DeleteProductsPage.tsx';
import { InvoicePage } from './pages/InvoicePage.tsx';
import { MyOrdersPage } from './pages/MyOrdersPage.tsx';
import { StorefrontPage } from './pages/StorefrontPage.tsx';

const CART_STORAGE_KEY = 'shopeasy_cart_v1';

function readInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is CartItem =>
          Boolean(entry) &&
          typeof entry.productId === 'string' &&
          typeof entry.name === 'string' &&
          typeof entry.price === 'number' &&
          typeof entry.quantity === 'number' &&
          entry.quantity >= 1,
      )
      .slice(0, VALIDATION_LIMITS.maxCartItems);
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingAdminRedirect, setPendingAdminRedirect] = useState(false);

  // Storefront state
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [catalogSeeded, setCatalogSeeded] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Cart & checkout state (persisted in localStorage to avoid chatty writes)
  const [cart, setCart] = useState<CartItem[]>(() => readInitialCart());
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [activeInvoice, setActiveInvoice] = useState<OrderRecord | null>(null);

  // Orders & Admin state
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [myOrdersLoading, setMyOrdersLoading] = useState(false);
  const [myOrdersError, setMyOrdersError] = useState<string | null>(null);

  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [adminOrdersLoading, setAdminOrdersLoading] = useState(false);
  const [adminOrdersError, setAdminOrdersError] = useState<string | null>(null);

  const [adminCounts, setAdminCounts] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
  });
  const [adminCountsLoading, setAdminCountsLoading] = useState(false);
  const [adminCountsError, setAdminCountsError] = useState<string | null>(null);

  // Save cart to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const [prof, adminFlag] = await Promise.all([
            syncUserProfile(
              nextUser.uid,
              nextUser.email ?? `${nextUser.uid}@example.com`,
              nextUser.displayName ?? undefined,
            ),
            checkIsAdmin(nextUser.uid, nextUser.email, nextUser.emailVerified),
          ]);
          setProfile(prof);
          setIsAdmin(adminFlag);
          if (adminFlag) {
            const seeded = await checkCatalogSeeded();
            setCatalogSeeded(seeded);
          }
        } catch (err) {
          console.error('Failed to sync user session:', err);
          setIsAdmin(false);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
        setCatalogSeeded(false);
        setMyOrders([]);
        setAdminOrders([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load public products catalog once
  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const list = await fetchProducts();
      setProducts(list);
    } catch (err) {
      setProductsError(parseFriendlyError(err));
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  // Load contextual route data
  const loadAdminOverview = useCallback(async () => {
    if (!isAdmin) return;
    setAdminCountsLoading(true);
    setAdminCountsError(null);
    try {
      const [counts, seeded] = await Promise.all([fetchAdminCounts(), checkCatalogSeeded()]);
      setAdminCounts(counts);
      setCatalogSeeded(seeded);
    } catch (err) {
      setAdminCountsError(parseFriendlyError(err));
    } finally {
      setAdminCountsLoading(false);
    }
  }, [isAdmin]);

  const loadAdminOrders = useCallback(async () => {
    if (!isAdmin) return;
    setAdminOrdersLoading(true);
    setAdminOrdersError(null);
    try {
      const rows = await fetchAllOrders();
      setAdminOrders(rows);
    } catch (err) {
      setAdminOrdersError(parseFriendlyError(err));
    } finally {
      setAdminOrdersLoading(false);
    }
  }, [isAdmin]);

  const loadMyOrders = useCallback(async () => {
    if (!user) return;
    setMyOrdersLoading(true);
    setMyOrdersError(null);
    try {
      const rows = await fetchMyOrders(user.uid);
      setMyOrders(rows);
    } catch (err) {
      setMyOrdersError(parseFriendlyError(err));
    } finally {
      setMyOrdersLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authReady) return;
    if (route === 'admin' && isAdmin) {
      void loadAdminOverview();
    } else if (route === 'orders' && isAdmin) {
      void loadAdminOrders();
    } else if (route === 'my-orders' && user) {
      void loadMyOrders();
    }
  }, [authReady, route, isAdmin, user, loadAdminOverview, loadAdminOrders, loadMyOrders]);

  // Route guard for admin views
  const handleNavigate = (next: AppRoute) => {
    const adminRoutes: AppRoute[] = ['admin', 'add-product', 'delete-product', 'orders'];
    if (adminRoutes.includes(next) && !isAdmin) {
      setOrderError(null);
      if (user) {
        setAuthError(null);
        setRoute('home');
      } else {
        setPendingAdminRedirect(true);
        setAuthError('Sign in with your admin Google account (rukshanarev@gmail.com) to access the Admin Dashboard.');
        setRoute('login');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPendingAdminRedirect(false);
    setOrderError(null);
    setAuthError(null);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sign in with Google popup
  const handleGoogleSignIn = async (preferredName?: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const prof = await syncUserProfile(
        cred.user.uid,
        cred.user.email ?? `${cred.user.uid}@example.com`,
        preferredName || cred.user.displayName || undefined,
      );
      setProfile(prof);
      const adminFlag = await checkIsAdmin(
        cred.user.uid,
        cred.user.email,
        cred.user.emailVerified,
      );
      setIsAdmin(adminFlag);
      if (pendingAdminRedirect && adminFlag) {
        setPendingAdminRedirect(false);
        setRoute('admin');
      } else {
        setPendingAdminRedirect(false);
        setRoute('home');
      }
    } catch (err) {
      setAuthError(parseFriendlyError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setRoute('home');
  };

  // Cart handlers
  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, VALIDATION_LIMITS.maxQuantityPerItem) }
            : item,
        );
      }
      if (prev.length >= VALIDATION_LIMITS.maxCartItems) {
        return prev;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          imageKey: product.imageKey,
          category: product.category,
        },
      ];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(item.quantity + delta, VALIDATION_LIMITS.maxQuantityPerItem) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handlePlaceOrder = async (paymentMethod: PaymentMethod): Promise<OrderRecord | null> => {
    if (!user) {
      setRoute('login');
      return null;
    }
    setPlacingOrder(true);
    setOrderError(null);
    try {
      const order = await createOrder({
        userId: user.uid,
        customerName: profile?.displayName || user.displayName || 'Customer',
        customerEmail: user.email || '',
        cartItems: cart,
        paymentMethod,
      });
      setCart([]);
      setActiveInvoice(order);
      return order;
    } catch (err) {
      setOrderError(parseFriendlyError(err));
      return null;
    } finally {
      setPlacingOrder(false);
    }
  };

  // Admin handlers
  const handleSeedCatalog = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    try {
      await seedStarterCatalog(user.uid);
      setCatalogSeeded(true);
      await loadProducts();
      await loadAdminOverview();
    } catch (err) {
      setProductsError(parseFriendlyError(err));
    } finally {
      setSeeding(false);
    }
  };

  const handleAddProduct = async (input: {
    name: string;
    price: number;
    category: Category;
    imageKey: string;
    description?: string;
  }): Promise<boolean> => {
    try {
      const created = await addProduct(input);
      setProducts((prev) => [created, ...prev]);
      return true;
    } catch (err) {
      setProductsError(parseFriendlyError(err));
      return false;
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await removeProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      setProductsError(parseFriendlyError(err));
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status);
      setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    } catch (err) {
      setAdminOrdersError(parseFriendlyError(err));
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#1c2333]">
      <Navbar
        route={route}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        userEmail={user?.email ?? null}
        userName={profile?.displayName || user?.displayName || null}
        isAdmin={isAdmin}
        onLogout={handleLogout}
      />

      {route === 'home' && (
        <StorefrontPage
          products={products}
          loading={productsLoading}
          error={productsError}
          isAdmin={isAdmin}
          seeding={seeding}
          onSeedCatalog={handleSeedCatalog}
          onAddToCart={handleAddToCart}
          onRetry={loadProducts}
          onNavigateAddProduct={() => handleNavigate('add-product')}
          onNavigateAdmin={() => handleNavigate('admin')}
        />
      )}

      {(route === 'login' || route === 'register') && (
        <AuthPage
          mode={route}
          authLoading={authLoading}
          authError={authError}
          onGoogleSignIn={handleGoogleSignIn}
          onSwitchMode={(m) => handleNavigate(m)}
        />
      )}

      {route === 'cart' && (
        <CartPage
          items={cart}
          isSignedIn={Boolean(user)}
          placingOrder={placingOrder}
          orderError={orderError}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onPlaceOrder={handlePlaceOrder}
          onNavigateLogin={() => handleNavigate('login')}
          onNavigateHome={() => handleNavigate('home')}
          onViewInvoice={(ord) => {
            setActiveInvoice(ord);
            handleNavigate('invoice');
          }}
        />
      )}

      {route === 'invoice' && (
        <InvoicePage order={activeInvoice} onBackHome={() => handleNavigate('home')} />
      )}

      {route === 'my-orders' && (
        <MyOrdersPage
          orders={myOrders}
          loading={myOrdersLoading}
          error={myOrdersError}
          onViewInvoice={(ord) => {
            setActiveInvoice(ord);
            handleNavigate('invoice');
          }}
          onBrowseHome={() => handleNavigate('home')}
        />
      )}

      {route === 'admin' && (
        <AdminDashboardPage
          counts={adminCounts}
          loading={adminCountsLoading}
          error={adminCountsError}
          catalogSeeded={catalogSeeded}
          seeding={seeding}
          onSeedCatalog={handleSeedCatalog}
          onNavigate={handleNavigate}
        />
      )}

      {route === 'add-product' && (
        <AddProductPage
          onAddProduct={handleAddProduct}
          onBackDashboard={() => handleNavigate('admin')}
        />
      )}

      {route === 'delete-product' && (
        <DeleteProductsPage
          products={products}
          loading={productsLoading}
          onDeleteProduct={handleDeleteProduct}
          onBackDashboard={() => handleNavigate('admin')}
        />
      )}

      {route === 'orders' && (
        <AdminOrdersPage
          orders={adminOrders}
          loading={adminOrdersLoading}
          error={adminOrdersError}
          onUpdateStatus={handleUpdateOrderStatus}
          onViewInvoice={(ord) => {
            setActiveInvoice(ord);
            handleNavigate('invoice');
          }}
        />
      )}
    </div>
  );
}
