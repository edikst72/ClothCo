export type UserRole = 'customer' | 'admin';

export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'shop'
  | 'product'
  | 'portfolio'
  | 'custom-order'
  | 'checkout'
  | 'account'
  | 'contact'
  | 'admin';

export interface UserAccount {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone: string;
  company?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  createdAt: string;
}

export interface ProductColor {
  name: string;
  hex: string;
  cssFilter?: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  colorName: string;
  size: string;
  sku: string;
  stock: number;
  priceDelta?: number;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  label: string;
  cssFilter?: string;
  objectPosition?: string;
  scale?: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  details: string[];
  material: string;
  gsmWeight: string;
  fit: string;
  colors: ProductColor[];
  sizes: string[];
  stock: number;
  images: ProductImage[];
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  badge?: string;
  sizeGuide: {
    size: string;
    chest: string;
    length: string;
    shoulder: string;
  }[];
  createdAt: string;
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  productCount?: number;
  imageUrl?: string;
  imageFilter?: string;
  kind: 'shop' | 'service';
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  group: 'Seragam & Korporat' | 'Kaos & Kasual' | 'Outerwear & Workwear' | 'Bawahan & Finishing';
  summary: string;
  description: string;
  materials: string[];
  colorOptions: ProductColor[];
  sizeOptions: string[];
  moq: number;
  leadTime: string;
  productionMethods: string[];
  customOptions: string[];
  imageUrl: string;
  imageFilter?: string;
  imagePosition?: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category: 'Seragam Perusahaan' | 'Seragam Komunitas' | 'Jaket Custom' | 'Kaos Custom' | 'Workwear' | 'Fashion Apparel';
  year: string;
  quantity: string;
  fabric: string;
  summary: string;
  imageUrl: string;
  imageFilter?: string;
  imagePosition?: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  projectType: string;
  quote: string;
  outcome: string;
}

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  productSlug: string;
  imageUrl: string;
  imageFilter?: string;
  price: number;
  colorName: string;
  colorHex: string;
  size: string;
  quantity: number;
  maxStock: number;
}

export type OrderStatus =
  | 'Menunggu Konfirmasi'
  | 'Menunggu Pembayaran Backend'
  | 'Diproses Produksi'
  | 'Dikirim'
  | 'Selesai'
  | 'Dibatalkan';

export interface OrderItemRecord {
  productId: string;
  productName: string;
  colorName: string;
  size: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  shippingCourier: string;
  shippingService: string;
  shippingCost: number;
  paymentProvider: 'midtrans' | 'xendit' | 'manual_transfer';
  paymentMethod: string;
  paymentStatus: 'Menunggu Integrasi Gateway' | 'Menunggu Verifikasi Manual' | 'Belum Dibayar';
  orderStatus: OrderStatus;
  notes?: string;
  items: OrderItemRecord[];
  subtotal: number;
  total: number;
  createdAt: string;
}

export type CustomOrderStatus =
  | 'Inquiry Baru'
  | 'Konsultasi Bahan'
  | 'Penawaran Terkirim'
  | 'Sample Disetujui'
  | 'Produksi'
  | 'Selesai';

export interface CustomOrderInquiry {
  id: string;
  referenceCode: string;
  customerName: string;
  organization: string;
  whatsapp: string;
  garmentType: string;
  quantity: number;
  fabric: string;
  color: string;
  sizeDetails: string;
  description: string;
  designFileName?: string;
  designPreviewUrl?: string;
  status: CustomOrderStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  whatsappNumber: string;
  email: string;
  instagramHandle: string;
  address: string;
  city: string;
  operationalHours: string;
  defaultMoq: number;
  freeShippingThreshold: number;
  mapsEmbedUrl: string;
}
