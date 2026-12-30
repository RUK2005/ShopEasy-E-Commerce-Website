import { useState } from 'react';
import { ProductVisual } from '../components/ProductVisual.tsx';
import type { Category } from '../lib/types.ts';
import {
  IMAGE_PRESETS,
  isValidImageKey,
  PRODUCT_CATEGORIES,
  VALIDATION_LIMITS,
} from '../lib/validation.ts';

interface AddProductPageProps {
  onAddProduct: (input: {
    name: string;
    price: number;
    category: Category;
    imageKey: string;
    description?: string;
  }) => Promise<boolean>;
  onBackDashboard: () => void;
}

export function AddProductPage({ onAddProduct, onBackDashboard }: AddProductPageProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<Category>('Mobiles');
  const [presetKey, setPresetKey] = useState<string>('preset:phone-slate');
  const [customUrl, setCustomUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const effectiveImageKey = customUrl.trim() ? customUrl.trim() : presetKey;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsedPrice = Number(price);
    if (!name.trim()) {
      setError('Please enter a product name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > VALIDATION_LIMITS.productPriceMax) {
      setError('Please enter a valid price between 0 and 1,00,00,000.');
      return;
    }
    if (!isValidImageKey(effectiveImageKey)) {
      setError('Custom image URL must start with https:// (or leave blank to use the selected illustration).');
      return;
    }

    setSubmitting(true);
    const ok = await onAddProduct({
      name: name.trim(),
      price: parsedPrice,
      category,
      imageKey: effectiveImageKey,
      description: description.trim() || undefined,
    });
    setSubmitting(false);

    if (ok) {
      setSuccess(`"${name.trim()}" added to the storefront.`);
      setName('');
      setPrice('');
      setCustomUrl('');
      setDescription('');
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3] py-10 px-4">
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-8">
          <h1 className="text-2xl font-extrabold text-[#1c2333] text-center mb-6">
            Add New Product
          </h1>

          <div className="flex justify-center mb-6">
            <ProductVisual
              imageKey={isValidImageKey(effectiveImageKey) ? effectiveImageKey : 'preset:phone-slate'}
              alt={name || 'Product preview'}
              className="w-44 aspect-[4/3] border border-slate-200/60"
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="prod-name" className="sr-only">
                Product Name
              </label>
              <input
                id="prod-name"
                type="text"
                maxLength={VALIDATION_LIMITS.productNameMax}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Samsung Mobile Phone"
                className="w-full h-11 px-4 rounded-lg bg-[#f3f3f1] border border-slate-200 text-sm text-[#1c2333] placeholder:text-slate-400 focus:outline-none focus:border-[#0f7b84] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="prod-price" className="sr-only">
                Price in INR
              </label>
              <input
                id="prod-price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="20000"
                className="w-full h-11 px-4 rounded-lg bg-[#f3f3f1] border border-slate-200 text-sm text-[#1c2333] placeholder:text-slate-400 focus:outline-none focus:border-[#0f7b84] focus:bg-white tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="prod-preset" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Illustration Style
              </label>
              <select
                id="prod-preset"
                value={presetKey}
                onChange={(e) => setPresetKey(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#f3f3f1] border border-slate-200 text-sm text-[#1c2333] focus:outline-none focus:border-[#0f7b84]"
              >
                {IMAGE_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-url" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Optional HTTPS Image URL
              </label>
              <input
                id="prod-url"
                type="url"
                maxLength={VALIDATION_LIMITS.imageKeyMax}
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://example.com/product.png"
                className="w-full h-11 px-4 rounded-lg bg-[#f3f3f1] border border-slate-200 text-sm text-[#1c2333] placeholder:text-slate-400 focus:outline-none focus:border-[#0f7b84] focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="prod-category" className="text-sm font-semibold text-[#1c2333] shrink-0">
                Category
              </label>
              <select
                id="prod-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#1c2333] focus:outline-none focus:border-[#0f7b84]"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-desc" className="sr-only">
                Description
              </label>
              <textarea
                id="prod-desc"
                rows={2}
                maxLength={VALIDATION_LIMITS.productDescriptionMax}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short product description (optional)"
                className="w-full p-3 rounded-lg bg-[#f3f3f1] border border-slate-200 text-sm text-[#1c2333] placeholder:text-slate-400 focus:outline-none focus:border-[#0f7b84] focus:bg-white resize-none"
              />
            </div>

            {error && (
              <div className="text-xs font-medium text-[#dc3545] bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                {error}
              </div>
            )}

            {success && (
              <div className="text-xs font-medium text-[#1a9455] bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#1c2333] hover:bg-[#263046] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {submitting ? 'Saving Product...' : 'Add Product'}
            </button>
          </form>
        </div>

        <button
          type="button"
          onClick={onBackDashboard}
          className="mt-5 w-full h-11 rounded-full bg-[#1c2333] hover:bg-[#263046] text-white font-bold text-sm transition-colors cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    </main>
  );
}
