import { Check, PackageOpen, Search, ShoppingCart, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductVisual } from '../components/ProductVisual.tsx';
import type { Category, Product } from '../lib/types.ts';
import { formatINR, PRODUCT_CATEGORIES } from '../lib/validation.ts';

interface StorefrontPageProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  seeding: boolean;
  onSeedCatalog: () => void;
  onAddToCart: (product: Product) => void;
  onRetry: () => void;
  onNavigateAddProduct: () => void;
  onNavigateAdmin: () => void;
}

export function StorefrontPage({
  products,
  loading,
  error,
  isAdmin,
  seeding,
  onSeedCatalog,
  onAddToCart,
  onRetry,
  onNavigateAddProduct,
  onNavigateAdmin,
}: StorefrontPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [searchDraft, setSearchDraft] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.description ?? '').toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, selectedCategory, appliedQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery(searchDraft);
  };

  const handleAdd = (product: Product) => {
    onAddToCart(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1100);
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Hero Banner */}
      <section className="bg-[#1c2333] text-white pt-14 pb-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h1
            className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3"
            style={{ textWrap: 'balance' }}
          >
            Welcome to Our Store
          </h1>
          <p className="text-base md:text-lg text-slate-300 font-medium">
            Best Products at Affordable Prices
          </p>
        </div>
      </section>

      {/* Overlapping Search Bar */}
      <section className="px-4 md:px-6 -mt-8 relative z-10">
        <form
          onSubmit={handleSearchSubmit}
          className="max-w-5xl mx-auto bg-white rounded-2xl md:rounded-full shadow-[0_10px_30px_rgba(28,35,51,0.08)] border border-slate-200/70 p-2 md:p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2"
        >
          <div className="md:w-48 shrink-0">
            <label htmlFor="category-filter" className="sr-only">
              Category
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'All' | Category)}
              className="w-full h-11 px-4 rounded-xl md:rounded-full bg-transparent text-sm font-medium text-[#1c2333] focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden md:block w-px h-7 bg-slate-200" aria-hidden="true" />

          <div className="flex-1 flex items-center gap-2 px-3 bg-slate-50 md:bg-transparent rounded-xl">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <label htmlFor="store-search" className="sr-only">
              Search products
            </label>
            <input
              id="store-search"
              type="text"
              value={searchDraft}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                if (e.target.value === '') {
                  setAppliedQuery('');
                }
              }}
              placeholder="Search products..."
              className="w-full h-11 bg-transparent text-sm text-[#1c2333] placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="h-11 px-8 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] text-white font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl w-full mx-auto px-6 py-10 flex-1">
        {error && (
          <div className="bg-red-50 border border-red-200 text-[#dc3545] rounded-xl p-4 mb-6 flex items-center justify-between gap-4">
            <span className="text-sm font-medium">{error}</span>
            <button
              type="button"
              onClick={onRetry}
              className="text-sm font-semibold underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/70 p-4 animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-200 rounded-xl mb-4" />
                <div className="h-3 bg-slate-200 rounded w-16 mb-2" />
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-3" />
                <div className="h-5 bg-slate-200 rounded w-24 mb-4" />
                <div className="h-10 bg-slate-200 rounded-full w-full" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm max-w-xl mx-auto p-10 text-center my-8">
            <PackageOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#1c2333] mb-2">No products in the store yet</h2>
            <p className="text-sm text-slate-600 mb-6">
              {isAdmin
                ? 'Load the 10 starter ShopEasy products or add your own product to open the catalog.'
                : 'Products will appear here once the store owner adds inventory.'}
            </p>
            {isAdmin && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={onSeedCatalog}
                  className="px-6 py-2.5 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] disabled:opacity-60 text-[#1c2333] font-bold text-sm transition-colors cursor-pointer"
                >
                  {seeding ? 'Loading Catalog...' : 'Load Sample Catalog'}
                </button>
                <button
                  type="button"
                  onClick={onNavigateAddProduct}
                  className="px-6 py-2.5 rounded-full bg-[#1c2333] hover:bg-[#263046] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Add Product Manually
                </button>
              </div>
            )}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 max-w-md mx-auto p-10 text-center my-8">
            <h2 className="text-lg font-bold text-[#1c2333] mb-2">No matching products</h2>
            <p className="text-sm text-slate-600 mb-5">
              Try a different keyword or switch back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchDraft('');
                setAppliedQuery('');
              }}
              className="px-5 py-2 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] text-[#1c2333] font-semibold text-sm transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const isJustAdded = addedId === product.id;
              return (
                <article
                  key={product.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(28,35,51,0.04)] hover:shadow-[0_10px_24px_rgba(28,35,51,0.09)] hover:-translate-y-0.5 transition-all duration-150 flex flex-col p-4"
                >
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="block w-full text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-[#efa231] rounded-xl"
                  >
                    <ProductVisual
                      imageKey={product.imageKey}
                      alt={product.name}
                      className="aspect-[4/3] w-full mb-4"
                    />
                  </button>

                  <div className="text-xs font-medium text-slate-500 mb-1">
                    {product.category}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="text-left text-[15px] font-bold text-[#1c2333] leading-snug line-clamp-2 hover:text-[#0f7b84] transition-colors cursor-pointer mb-2"
                  >
                    {product.name}
                  </button>

                  <div className="mt-auto pt-2 flex flex-col gap-3">
                    <div className="text-lg font-extrabold text-[#1c2333] tabular-nums">
                      {formatINR(product.price)}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAdd(product)}
                      className={`w-full h-10 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        isJustAdded
                          ? 'bg-[#1a9455] text-white'
                          : 'bg-[#efa231] hover:bg-[#dd8f1e] text-[#1c2333]'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          Added to Cart
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4" />
                          Add to Cart
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Product Quick View Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#1c2333]/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#f4f5f7] p-6 flex items-center justify-center">
              <ProductVisual
                imageKey={activeProduct.imageKey}
                alt={activeProduct.name}
                className="aspect-[4/3] w-full"
              />
            </div>
            <div className="p-6 flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-2">
                <span className="text-xs font-medium text-slate-500">
                  {activeProduct.category} · {activeProduct.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  aria-label="Close product details"
                  className="text-slate-400 hover:text-[#1c2333] p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2
                id="product-modal-title"
                className="text-xl font-extrabold text-[#1c2333] mb-3 leading-tight"
              >
                {activeProduct.name}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {activeProduct.description ||
                  'Quality electronics backed by ShopEasy billing and instant GST invoicing.'}
              </p>
              <div className="mt-auto">
                <div className="text-2xl font-extrabold text-[#1c2333] tabular-nums mb-1">
                  {formatINR(activeProduct.price)}
                </div>
                <p className="text-xs text-slate-500 mb-4">Exclusive of 18% GST calculated at checkout</p>
                <button
                  type="button"
                  onClick={() => {
                    handleAdd(activeProduct);
                    setActiveProduct(null);
                  }}
                  className="w-full h-11 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] text-[#1c2333] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-auto py-6 px-6 text-center text-xs text-slate-500 flex flex-wrap items-center justify-center gap-3">
        <span>© {new Date().getFullYear()} ShopEasy. All rights reserved.</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={onNavigateAdmin}
          className="font-semibold text-[#0f7b84] hover:underline cursor-pointer"
        >
          Admin Dashboard
        </button>
      </footer>
    </main>
  );
}
