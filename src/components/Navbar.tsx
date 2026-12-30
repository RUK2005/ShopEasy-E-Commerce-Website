import { LogOut, ShoppingBag, ShoppingCart } from 'lucide-react';
import type { AppRoute } from '../lib/types.ts';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  cartCount: number;
  userEmail: string | null;
  userName: string | null;
  isAdmin: boolean;
  onLogout: () => void;
}

export function Navbar({
  route,
  onNavigate,
  cartCount,
  userEmail,
  userName,
  isAdmin,
  onLogout,
}: NavbarProps) {
  const isAuthPage = route === 'login' || route === 'register';
  const isAdminArea =
    route === 'admin' || route === 'add-product' || route === 'delete-product' || route === 'orders';

  const brandLabel = isAdminArea
    ? route === 'admin'
      ? 'Admin Dashboard'
      : 'ShopEasy Admin'
    : 'ShopEasy';

  if (isAuthPage) {
    return (
      <header className="bg-[#1c2333] text-white h-16 px-6 md:px-10 flex items-center justify-between gap-8 no-print">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5 text-white shrink-0" />
          <span>ShopEasy</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          ← Back to store
        </button>
      </header>
    );
  }

  return (
    <header className="bg-[#1c2333] text-white h-16 px-6 md:px-10 flex items-center justify-between gap-6 no-print">
      <button
        type="button"
        onClick={() => onNavigate(isAdminArea ? 'admin' : 'home')}
        className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
      >
        <ShoppingBag className="w-5 h-5 text-white shrink-0" />
        <span>{brandLabel}</span>
      </button>

      <nav className="flex items-center gap-5 md:gap-7 text-sm font-medium text-slate-200">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            route === 'home' ? 'text-white underline underline-offset-4 decoration-[#efa231] decoration-2' : ''
          }`}
        >
          Home
        </button>

        {isAdminArea ? (
          <>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route === 'admin' ? 'text-white underline underline-offset-4 decoration-[#efa231] decoration-2' : ''
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route === 'orders' ? 'text-white underline underline-offset-4 decoration-[#efa231] decoration-2' : ''
              }`}
            >
              Orders
            </button>
          </>
        ) : (
          <>
            {userEmail ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('my-orders')}
                  className={`hidden sm:inline-block hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    route === 'my-orders'
                      ? 'text-white underline underline-offset-4 decoration-[#efa231] decoration-2'
                      : ''
                  }`}
                >
                  My Orders
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Admin
                  </button>
                )}
                <button
                  type="button"
                  onClick={onLogout}
                  title={`Sign out (${userName || userEmail})`}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="hidden sm:inline-block hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="inline-flex items-center gap-1.5 text-white font-semibold hover:text-[#efa231] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">Cart {cartCount}</span>
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
