import type { Category } from './types.ts';

export interface SeedProductInput {
  id: string;
  name: string;
  price: number;
  category: Category;
  imageKey: string;
  description: string;
  inStock: boolean;
}

export const STARTER_CATALOG: SeedProductInput[] = [
  {
    id: 'sony-bravia-tv',
    name: 'Sony Bravia TV',
    price: 50000,
    category: 'TV',
    imageKey: 'preset:tv',
    description: '55-inch 4K OLED smart display with vivid HDR contrast and Dolby Atmos.',
    inStock: true,
  },
  {
    id: 'boat-xtend-smartwatch',
    name: 'Boat Xtend Smartwatch',
    price: 999,
    category: 'Accessories',
    imageKey: 'preset:watch',
    description: 'Everyday fitness smartwatch with heart-rate tracking and 7-day battery.',
    inStock: true,
  },
  {
    id: 'vivo-v70',
    name: 'Vivo V70',
    price: 53999,
    category: 'Mobiles',
    imageKey: 'preset:phone-slate',
    description: 'Night-portrait telephoto camera paired with flagship Snapdragon performance.',
    inStock: true,
  },
  {
    id: 'oppo-a5-pro-5g',
    name: 'Oppo A5 Pro 5g',
    price: 21999,
    category: 'Mobiles',
    imageKey: 'preset:phone-violet',
    description: 'Slim 5G handset with bright AMOLED screen and all-day fast charging.',
    inStock: true,
  },
  {
    id: 'iphone-17-pro-max',
    name: 'Apple iPhone 17 Pro Max (Cosmic orange)',
    price: 144900,
    category: 'Mobiles',
    imageKey: 'preset:phone-copper',
    description: 'Flagship titanium smartphone with pro camera array and high-efficiency chip.',
    inStock: true,
  },
  {
    id: 'samsung-laptop',
    name: 'Samsung Laptop',
    price: 64000,
    category: 'Laptops',
    imageKey: 'preset:laptop',
    description: 'Lightweight aluminum ultrabook built for fast multitasking and crisp visuals.',
    inStock: true,
  },
  {
    id: 'bluetooth-speaker',
    name: 'Bluetooth speaker',
    price: 599,
    category: 'Audio',
    imageKey: 'preset:speaker',
    description: 'Compact portable speaker delivering clear stereo sound with bass boost.',
    inStock: true,
  },
  {
    id: 'bluetooth-keyboard',
    name: 'Bluetooth keyboard',
    price: 499,
    category: 'Accessories',
    imageKey: 'preset:keyboard',
    description: 'Quiet low-profile wireless keyboard compatible with laptops and tablets.',
    inStock: true,
  },
  {
    id: 'sony-wh1000xm5',
    name: 'Sony WH-1000XM5 Headphones',
    price: 24990,
    category: 'Audio',
    imageKey: 'preset:headphones',
    description: 'Over-ear wireless headphones with adaptive noise cancellation.',
    inStock: true,
  },
  {
    id: 'dell-ultrasharp-monitor',
    name: 'Dell UltraSharp Monitor',
    price: 32500,
    category: 'Accessories',
    imageKey: 'preset:monitor',
    description: '27-inch IPS QHD monitor calibrated for crisp office and design work.',
    inStock: true,
  },
];
