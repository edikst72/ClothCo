// Backend integration blueprints & public configuration metadata.
// Secrets and private API keys must NEVER be stored in frontend code.

export interface ShippingOptionConfig {
  id: string;
  provider: 'rajaongkir' | 'biteship';
  courier: string;
  service: string;
  eta: string;
  estimatedRate: number;
}

export interface PaymentGatewayOption {
  id: string;
  provider: 'midtrans' | 'xendit' | 'manual_transfer';
  label: string;
  description: string;
  channels: string[];
  backendEndpoint: string;
}

export const SHIPPING_OPTIONS: ShippingOptionConfig[] = [
  {
    id: 'jne-reg',
    provider: 'rajaongkir',
    courier: 'JNE Express',
    service: 'REG (Estimasi Backend)',
    eta: '2–4 hari kerja',
    estimatedRate: 18000,
  },
  {
    id: 'sicepat-reg',
    provider: 'biteship',
    courier: 'SiCepat',
    service: 'BEST / Next Day (Estimasi Backend)',
    eta: '1–2 hari kerja',
    estimatedRate: 26000,
  },
  {
    id: 'jnt-cargo',
    provider: 'rajaongkir',
    courier: 'J&T Cargo',
    service: 'Cargo / Partai Besar (Estimasi Backend)',
    eta: '3–6 hari kerja',
    estimatedRate: 45000,
  },
];

export const PAYMENT_OPTIONS: PaymentGatewayOption[] = [
  {
    id: 'midtrans-snap',
    provider: 'midtrans',
    label: 'Midtrans Snap (QRIS, VA, E-Wallet, Kartu)',
    description: 'Memerlukan endpoint backend POST /api/payments/midtrans/create-transaction menggunakan Server Key di server.',
    channels: ['QRIS', 'BCA VA', 'Mandiri VA', 'BNI VA', 'GoPay', 'Kartu Kredit'],
    backendEndpoint: '/api/payments/midtrans/create-transaction',
  },
  {
    id: 'xendit-invoice',
    provider: 'xendit',
    label: 'Xendit Invoice (VA, QRIS, Retail)',
    description: 'Memerlukan endpoint backend POST /api/payments/xendit/create-invoice dan webhook verifikasi signature.',
    channels: ['QRIS', 'BRI VA', 'Permata VA', 'OVO', 'ShopeePay'],
    backendEndpoint: '/api/payments/xendit/create-invoice',
  },
  {
    id: 'manual-transfer',
    provider: 'manual_transfer',
    label: 'Transfer Bank / Konfirmasi Invoice Manual',
    description: 'Untuk pemesanan ready stock maupun partai besar. Invoice resmi dikirim oleh tim admin melalui WhatsApp.',
    channels: ['BCA Corporate', 'Mandiri Corporate', 'Faktur / PO Perusahaan'],
    backendEndpoint: '/api/orders/create-manual-invoice',
  },
];

export const DATABASE_BLUEPRINT_TABLES = [
  { name: 'users & profiles', purpose: 'Akun autentikasi dan role-based access control (customer / admin)' },
  { name: 'products & categories', purpose: 'Katalog produk ready stock dan taksonomi kategori' },
  { name: 'product_images & product_variants', purpose: 'Galeri multi-sudut, SKU warna/ukuran' },
  { name: 'inventory', purpose: 'Stok aktual dan riwayat mutasi gudang' },
  { name: 'carts & cart_items', purpose: 'Keranjang belanja persisten per pengguna' },
  { name: 'orders & order_items', purpose: 'Transaksi pesanan e-commerce dan detail line item' },
  { name: 'payments & shipping', purpose: 'Webhook Midtrans/Xendit dan resi RajaOngkir/Biteship' },
  { name: 'custom_orders', purpose: 'Inquiry konveksi custom apparel beserta lampiran referensi desain' },
  { name: 'portfolio & testimonials', purpose: 'Galeri produksi dan testimoni klien untuk company profile' },
] as const;

export const REQUIRED_BACKEND_ENV_VARS = [
  { key: 'DATABASE_URL / SUPABASE_URL', note: 'Koneksi database PostgreSQL / Supabase dan Storage bucket' },
  { key: 'SUPABASE_ANON_KEY', note: 'Akses klien dengan Row Level Security (RLS) aktif' },
  { key: 'MIDTRANS_SERVER_KEY', note: 'Hanya di backend untuk pembuatan transaksi Snap & verifikasi webhook' },
  { key: 'XENDIT_SECRET_KEY', note: 'Hanya di backend untuk pembuatan Invoice Xendit' },
  { key: 'RAJAONGKIR_API_KEY', note: 'Hanya di backend untuk cek tarif ongkir real-time seluruh Indonesia' },
  { key: 'BITESHIP_API_KEY', note: 'Alternatif backend untuk kurir instan, reguler, dan tracking resi' },
] as const;
