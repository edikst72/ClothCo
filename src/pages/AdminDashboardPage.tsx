import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  FolderKanban,
  Image as ImageIcon,
  Lock,
  MessageSquareQuote,
  Package,
  Plus,
  Settings,
  ShoppingCart,
  Trash2,
  Users,
  ClipboardList,
  Pencil,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DATABASE_BLUEPRINT_TABLES, REQUIRED_BACKEND_ENV_VARS } from '../config/integrations';
import { MEDIA } from '../config/media';
import { buildWhatsAppUrl, formatIDR, formatShortDate } from '../utils/format';
import type { CustomOrderStatus, OrderStatus, PortfolioItem, Product } from '../types';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'portfolio'
  | 'testimonials'
  | 'custom'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Konfirmasi',
  'Menunggu Pembayaran Backend',
  'Diproses Produksi',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
];

const CUSTOM_STATUSES: CustomOrderStatus[] = [
  'Inquiry Baru',
  'Konsultasi Bahan',
  'Penawaran Terkirim',
  'Sample Disetujui',
  'Produksi',
  'Selesai',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    currentUser,
    loginAsRole,
    settings,
    updateSettings,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    categories,
    addCategory,
    deleteCategory,
    orders,
    updateOrderStatus,
    customers,
    portfolio,
    addPortfolioItem,
    deletePortfolioItem,
    testimonials,
    addTestimonial,
    deleteTestimonial,
    customOrders,
    updateCustomOrderStatus,
    navigate,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Product Form Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'T-Shirt',
    price: '189000',
    stock: '25',
    material: '100% Cotton Combed 20s',
    description: '',
    badge: 'New Arrival',
    imageUrl: MEDIA.tee as string,
  });

  // Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Portfolio Form State
  const [portTitle, setPortTitle] = useState('');
  const [portClient, setPortClient] = useState('');
  const [portCat, setPortCat] = useState<PortfolioItem['category']>('Seragam Perusahaan');
  const [portQty, setPortQty] = useState('100 pcs');
  const [portFabric, setPortFabric] = useState('Heavy Cotton Twill 12oz');

  // Testimonial Form State
  const [testName, setTestName] = useState('');
  const [testRole, setTestRole] = useState('');
  const [testOrg, setTestOrg] = useState('');
  const [testQuote, setTestQuote] = useState('');

  // Settings local draft
  const [draftSettings, setDraftSettings] = useState(settings);

  const totalRevenue = useMemo(() => orders.reduce((s, o) => s + o.total, 0), [orders]);
  const totalStock = useMemo(() => products.reduce((s, p) => s + p.stock, 0), [products]);

  const categorySalesChart = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      map.set(p.category, (map.get(p.category) ?? 0) + p.stock);
    });
    return Array.from(map.entries()).slice(0, 6);
  }, [products]);
  const maxChartVal = Math.max(1, ...categorySalesChart.map(([, v]) => v));

  // RBAC Guard
  if (currentUser?.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white border border-[#E0E0DC] p-8 text-center space-y-5">
          <Lock className="w-8 h-8 mx-auto text-[#111110]" strokeWidth={1.5} />
          <div>
            <h1 className="font-display text-2xl font-bold text-[#111110]">Akses Khusus Administrator</h1>
            <p className="mt-2 text-sm text-[#5A5A56] leading-relaxed">
              Halaman dashboard dilindungi oleh Role-Based Access Control (RBAC). Pada produksi nyata, otorisasi diverifikasi melalui Supabase Auth &amp; Row Level Security.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => loginAsRole('admin')}
              className="px-6 py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] cursor-pointer"
            >
              Masuk sebagai Administrator (Preview)
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-6 py-3 border border-[#111110] text-[#111110] text-sm font-medium hover:bg-[#ECECEB] cursor-pointer"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  const openAddProduct = () => {
    setEditingProductId(null);
    setProdForm({
      name: '',
      category: 'T-Shirt',
      price: '189000',
      stock: '25',
      material: '100% Cotton Combed 20s',
      description: '',
      badge: 'New Arrival',
      imageUrl: MEDIA.tee,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      stock: String(p.stock),
      material: p.material,
      description: p.description,
      badge: p.badge || '',
      imageUrl: p.images[0]?.url || MEDIA.tee,
    });
    setProductModalOpen(true);
  };

  const handleProductPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProdForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const saveProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) return;
    const priceNum = Math.max(0, parseInt(prodForm.price, 10) || 0);
    const stockNum = Math.max(0, parseInt(prodForm.stock, 10) || 0);
    const slug = prodForm.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (editingProductId) {
      updateProduct(editingProductId, {
        name: prodForm.name.trim(),
        category: prodForm.category,
        price: priceNum,
        stock: stockNum,
        material: prodForm.material,
        description: prodForm.description || 'Deskripsi produk ready stock premium.',
        badge: prodForm.badge || undefined,
        images: [{ id: `img-${Date.now()}`, url: prodForm.imageUrl, alt: prodForm.name, label: 'Tampak Depan' }],
      });
    } else {
      addProduct({
        slug: `${slug}-${Date.now().toString().slice(-3)}`,
        sku: `YB-${Date.now().toString().slice(-4)}`,
        name: prodForm.name.trim(),
        category: prodForm.category,
        price: priceNum,
        stock: stockNum,
        material: prodForm.material,
        gsmWeight: '240 gsm',
        fit: 'Modern Fit',
        description: prodForm.description || 'Produk ready stock modern industrial fashion.',
        details: ['Material katun/twill pilihan', 'Jahitan double-needle rapi', 'QC sebelum pengiriman'],
        colors: [{ name: 'Charcoal', hex: '#2E2E2D' }],
        sizes: ['S', 'M', 'L', 'XL'],
        images: [{ id: `img-${Date.now()}`, url: prodForm.imageUrl, alt: prodForm.name, label: 'Tampak Depan' }],
        isNewArrival: prodForm.badge === 'New Arrival',
        isBestSeller: prodForm.badge === 'Best Seller',
        isFeatured: false,
        badge: prodForm.badge || undefined,
        sizeGuide: [
          { size: 'M', chest: '55 cm', length: '71 cm', shoulder: '49 cm' },
          { size: 'L', chest: '58 cm', length: '73 cm', shoulder: '52 cm' },
          { size: 'XL', chest: '61 cm', length: '76 cm', shoulder: '55 cm' },
        ],
      });
    }
    setProductModalOpen(false);
  };

  const navTabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Statistik', icon: BarChart3 },
    { id: 'products', label: 'Produk & Stok', icon: Package },
    { id: 'categories', label: 'Kategori', icon: FolderKanban },
    { id: 'orders', label: 'Pesanan', icon: ShoppingCart },
    { id: 'custom', label: 'Custom Order', icon: ClipboardList },
    { id: 'customers', label: 'Pelanggan', icon: Users },
    { id: 'portfolio', label: 'Portofolio', icon: ImageIcon },
    { id: 'testimonials', label: 'Testimoni', icon: MessageSquareQuote },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E0E0DC]">
        <div>
          <p className="text-xs font-medium text-[#5A5A56]">Administrator Workspace &middot; RBAC Aktif</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#111110]">
            Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="text-xs font-medium text-[#111110] underline underline-offset-4 hover:opacity-70 self-start sm:self-auto cursor-pointer"
        >
          Lihat Website Publik
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 xl:col-span-2">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
            {navTabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-[#111110] text-white'
                      : 'text-[#5A5A56] hover:bg-[#ECECEB] hover:text-[#111110]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 xl:col-span-10 space-y-8 min-w-0">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: 'Total Nilai Pesanan', value: formatIDR(totalRevenue), sub: `${orders.length} transaksi tercatat` },
                  { label: 'Total Pesanan', value: String(orders.length), sub: `${customOrders.length} inquiry custom` },
                  { label: 'Total Produk', value: String(products.length), sub: `${totalStock} unit stok tersedia` },
                  { label: 'Total Pelanggan', value: String(customers.length), sub: `${testimonials.length} testimoni aktif` },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-[#E0E0DC] p-5">
                    <p className="text-xs text-[#5A5A56]">{stat.label}</p>
                    <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#111110]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[#6B6B66]">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E0E0DC] p-6">
                  <h2 className="font-display text-base font-semibold text-[#111110] mb-5">
                    Distribusi Stok per Kategori
                  </h2>
                  <div className="space-y-3.5">
                    {categorySalesChart.map(([cat, count]) => (
                      <div key={cat} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#2A2A28]">{cat}</span>
                          <span className="font-mono tabular-nums text-[#111110]">{count} pcs</span>
                        </div>
                        <div className="h-2 bg-[#ECECEB] w-full">
                          <div
                            className="h-full bg-[#111110]"
                            style={{ width: `${Math.round((count / maxChartVal) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#E0E0DC] p-6">
                  <h2 className="font-display text-base font-semibold text-[#111110] mb-4">
                    Pesanan Terbaru
                  </h2>
                  <div className="divide-y divide-[#E0E0DC]">
                    {orders.slice(0, 4).map((o) => (
                      <div key={o.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-[#111110]">{o.orderNumber}</p>
                          <p className="text-xs text-[#5A5A56] truncate">{o.customerName} &middot; {o.orderStatus}</p>
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                          {formatIDR(o.total)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="bg-white border border-[#E0E0DC]">
              <div className="p-5 border-b border-[#E0E0DC] flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-base font-semibold text-[#111110]">
                  Manajemen Produk &amp; Stok ({products.length})
                </h2>
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="px-4 py-2 bg-[#111110] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Produk
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F8F8F7] border-b border-[#E0E0DC] text-[#5A5A56]">
                      <th className="py-3 px-4 font-medium">Produk</th>
                      <th className="py-3 px-4 font-medium">Kategori</th>
                      <th className="py-3 px-4 font-medium text-right">Harga</th>
                      <th className="py-3 px-4 font-medium text-right">Stok</th>
                      <th className="py-3 px-4 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E0E0DC]">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F8F8F7]/60">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.images[0]?.url}
                              alt={p.name}
                              className="w-10 h-10 object-cover bg-[#ECECEB] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-medium text-[#111110] truncate max-w-[200px]">{p.name}</p>
                              <p className="font-mono text-[11px] text-[#6B6B66]">{p.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#5A5A56]">{p.category}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#111110]">
                          {formatIDR(p.price)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#111110]">
                          {p.stock}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            aria-label={`Edit ${p.name}`}
                            className="p-1.5 text-[#5A5A56] hover:text-[#111110] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            aria-label={`Hapus ${p.name}`}
                            className="p-1.5 text-[#5A5A56] hover:text-[#991B1B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCatName.trim()) return;
                  addCategory({
                    name: newCatName.trim(),
                    slug: newCatName.toLowerCase().replace(/\s+/g, '-'),
                    description: newCatDesc.trim() || 'Kategori koleksi toko online.',
                    kind: 'shop',
                    imageUrl: MEDIA.tee,
                  });
                  setNewCatName('');
                  setNewCatDesc('');
                }}
                className="lg:col-span-4 bg-white border border-[#E0E0DC] p-5 space-y-3"
              >
                <h2 className="font-display text-base font-semibold text-[#111110]">Tambah Kategori</h2>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Nama kategori"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                />
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Deskripsi singkat"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#111110] text-white text-xs font-medium cursor-pointer"
                >
                  Simpan Kategori
                </button>
              </form>
              <div className="lg:col-span-8 bg-white border border-[#E0E0DC] divide-y divide-[#E0E0DC]">
                {categories.map((cat) => (
                  <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#111110]">{cat.name}</p>
                      <p className="text-xs text-[#5A5A56]">{cat.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat.id)}
                      className="p-1.5 text-[#5A5A56] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-[#E0E0DC]">
              <div className="p-5 border-b border-[#E0E0DC]">
                <h2 className="font-display text-base font-semibold text-[#111110]">
                  Manajemen Pesanan ({orders.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F8F8F7] border-b border-[#E0E0DC] text-[#5A5A56]">
                      <th className="py-3 px-4 font-medium">No. Pesanan</th>
                      <th className="py-3 px-4 font-medium">Pelanggan</th>
                      <th className="py-3 px-4 font-medium">Pembayaran</th>
                      <th className="py-3 px-4 font-medium text-right">Total</th>
                      <th className="py-3 px-4 font-medium">Status Pesanan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E0E0DC]">
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-3 px-4">
                          <p className="font-mono font-semibold text-[#111110]">{ord.orderNumber}</p>
                          <p className="text-[11px] text-[#6B6B66]">{formatShortDate(ord.createdAt)}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#111110]">{ord.customerName}</p>
                          <p className="text-[11px] text-[#6B6B66]">{ord.city}</p>
                        </td>
                        <td className="py-3 px-4 text-[#5A5A56]">{ord.paymentStatus}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                          {formatIDR(ord.total)}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={ord.orderStatus}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                            className="px-2.5 py-1.5 border border-[#D4D4CE] bg-white text-xs outline-none focus:border-[#111110]"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CUSTOM ORDERS */}
          {activeTab === 'custom' && (
            <div className="space-y-4">
              {customOrders.map((c) => (
                <div key={c.id} className="bg-white border border-[#E0E0DC] p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E0E0DC]">
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#111110]">
                        {c.referenceCode} &middot; {c.garmentType}
                      </p>
                      <p className="text-xs text-[#5A5A56]">
                        {c.customerName} ({c.organization}) &middot; {c.quantity} pcs &middot; {formatShortDate(c.createdAt)}
                      </p>
                    </div>
                    <select
                      value={c.status}
                      onChange={(e) => updateCustomOrderStatus(c.id, e.target.value as CustomOrderStatus)}
                      className="px-2.5 py-1.5 border border-[#D4D4CE] bg-white text-xs outline-none focus:border-[#111110]"
                    >
                      {CUSTOM_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#5A5A56]">
                    <p><strong className="text-[#111110]">Bahan:</strong> {c.fabric}</p>
                    <p><strong className="text-[#111110]">Warna:</strong> {c.color}</p>
                    <p><strong className="text-[#111110]">Ukuran:</strong> {c.sizeDetails}</p>
                    <p><strong className="text-[#111110]">WhatsApp:</strong> {c.whatsapp}</p>
                  </div>
                  <p className="text-sm text-[#2A2A28]">{c.description}</p>
                  {c.designPreviewUrl && (
                    <img
                      src={c.designPreviewUrl}
                      alt="Referensi desain"
                      className="h-24 border border-[#E0E0DC] object-contain bg-[#F8F8F7] p-1"
                    />
                  )}
                  <a
                    href={buildWhatsAppUrl(
                      c.whatsapp,
                      `Halo ${c.customerName}, kami dari ${settings.brandName} menindaklanjuti inquiry ${c.referenceCode} (${c.garmentType}, ${c.quantity} pcs).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#111110] underline underline-offset-4"
                  >
                    Follow up WhatsApp
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="bg-white border border-[#E0E0DC] overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F8F7] border-b border-[#E0E0DC] text-[#5A5A56]">
                    <th className="py-3 px-4 font-medium">Nama</th>
                    <th className="py-3 px-4 font-medium">Email</th>
                    <th className="py-3 px-4 font-medium">Telepon</th>
                    <th className="py-3 px-4 font-medium">Perusahaan</th>
                    <th className="py-3 px-4 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0E0DC]">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 px-4 font-medium text-[#111110]">{c.fullName}</td>
                      <td className="py-3 px-4 text-[#5A5A56]">{c.email}</td>
                      <td className="py-3 px-4 font-mono text-[#5A5A56]">{c.phone}</td>
                      <td className="py-3 px-4 text-[#5A5A56]">{c.company || '-'}</td>
                      <td className="py-3 px-4 font-medium text-[#111110]">{c.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PORTFOLIO */}
          {activeTab === 'portfolio' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!portTitle.trim() || !portClient.trim()) return;
                  addPortfolioItem({
                    title: portTitle.trim(),
                    client: portClient.trim(),
                    category: portCat,
                    year: String(new Date().getFullYear()),
                    quantity: portQty.trim(),
                    fabric: portFabric.trim(),
                    summary: `Proyek produksi ${portCat} untuk ${portClient.trim()}.`,
                    imageUrl: MEDIA.jacket,
                  });
                  setPortTitle('');
                  setPortClient('');
                }}
                className="lg:col-span-4 bg-white border border-[#E0E0DC] p-5 space-y-3"
              >
                <h2 className="font-display text-base font-semibold text-[#111110]">Tambah Portofolio</h2>
                <input
                  type="text"
                  value={portTitle}
                  onChange={(e) => setPortTitle(e.target.value)}
                  placeholder="Judul proyek"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                />
                <input
                  type="text"
                  value={portClient}
                  onChange={(e) => setPortClient(e.target.value)}
                  placeholder="Nama klien / perusahaan"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                />
                <select
                  value={portCat}
                  onChange={(e) => setPortCat(e.target.value as PortfolioItem['category'])}
                  className="w-full px-3 py-2 border border-[#D4D4CE] bg-white text-sm outline-none"
                >
                  <option>Seragam Perusahaan</option>
                  <option>Seragam Komunitas</option>
                  <option>Jaket Custom</option>
                  <option>Kaos Custom</option>
                  <option>Workwear</option>
                  <option>Fashion Apparel</option>
                </select>
                <input
                  type="text"
                  value={portQty}
                  onChange={(e) => setPortQty(e.target.value)}
                  placeholder="Jumlah (mis. 150 pcs)"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none"
                />
                <input
                  type="text"
                  value={portFabric}
                  onChange={(e) => setPortFabric(e.target.value)}
                  placeholder="Material"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#111110] text-white text-xs font-medium cursor-pointer"
                >
                  Simpan Portofolio
                </button>
              </form>
              <div className="lg:col-span-8 bg-white border border-[#E0E0DC] divide-y divide-[#E0E0DC]">
                {portfolio.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={item.imageUrl} alt={item.title} className="w-12 h-10 object-cover bg-[#ECECEB] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#111110] truncate">{item.title}</p>
                        <p className="text-xs text-[#5A5A56]">{item.client} &middot; {item.category} &middot; {item.quantity}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePortfolioItem(item.id)}
                      className="p-1.5 text-[#5A5A56] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!testName.trim() || !testQuote.trim()) return;
                  addTestimonial({
                    name: testName.trim(),
                    role: testRole.trim() || 'Client',
                    organization: testOrg.trim() || '-',
                    projectType: 'Custom Apparel',
                    quote: testQuote.trim(),
                    outcome: 'Hasil produksi sesuai spesifikasi dan jadwal.',
                  });
                  setTestName('');
                  setTestRole('');
                  setTestOrg('');
                  setTestQuote('');
                }}
                className="lg:col-span-4 bg-white border border-[#E0E0DC] p-5 space-y-3"
              >
                <h2 className="font-display text-base font-semibold text-[#111110]">Tambah Testimoni</h2>
                <input
                  type="text"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder="Nama klien"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none"
                />
                <input
                  type="text"
                  value={testRole}
                  onChange={(e) => setTestRole(e.target.value)}
                  placeholder="Jabatan"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none"
                />
                <input
                  type="text"
                  value={testOrg}
                  onChange={(e) => setTestOrg(e.target.value)}
                  placeholder="Perusahaan / komunitas"
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none"
                />
                <textarea
                  rows={3}
                  value={testQuote}
                  onChange={(e) => setTestQuote(e.target.value)}
                  placeholder="Kutipan testimoni..."
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#111110] text-white text-xs font-medium cursor-pointer"
                >
                  Simpan Testimoni
                </button>
              </form>
              <div className="lg:col-span-8 bg-white border border-[#E0E0DC] divide-y divide-[#E0E0DC]">
                {testimonials.map((t) => (
                  <div key={t.id} className="p-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-[#111110]">&ldquo;{t.quote}&rdquo;</p>
                      <p className="mt-1.5 text-xs text-[#5A5A56]">{t.name} &middot; {t.role}, {t.organization}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteTestimonial(t.id)}
                      className="p-1.5 text-[#5A5A56] hover:text-[#991B1B] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS & BACKEND INTEGRATIONS */}
          {activeTab === 'settings' && (
            <div className="space-y-8">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSettings(draftSettings);
                }}
                className="bg-white border border-[#E0E0DC] p-6 space-y-5"
              >
                <h2 className="font-display text-base font-semibold text-[#111110]">
                  Pengaturan Identitas &amp; Perusahaan
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#111110] mb-1">Nama Brand (Header &amp; SEO)</label>
                    <input
                      type="text"
                      value={draftSettings.brandName}
                      onChange={(e) => setDraftSettings({ ...draftSettings, brandName: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#111110] mb-1">Nomor WhatsApp (62...)</label>
                    <input
                      type="text"
                      value={draftSettings.whatsappNumber}
                      onChange={(e) => setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4D4CE] text-sm font-mono outline-none focus:border-[#111110]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#111110] mb-1">Hero Headline</label>
                    <input
                      type="text"
                      value={draftSettings.heroHeadline}
                      onChange={(e) => setDraftSettings({ ...draftSettings, heroHeadline: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#111110] mb-1">Hero Subheadline</label>
                    <input
                      type="text"
                      value={draftSettings.heroSubheadline}
                      onChange={(e) => setDraftSettings({ ...draftSettings, heroSubheadline: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#111110] mb-1">Email</label>
                    <input
                      type="email"
                      value={draftSettings.email}
                      onChange={(e) => setDraftSettings({ ...draftSettings, email: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#111110] mb-1">Default MOQ (pcs)</label>
                    <input
                      type="number"
                      min={1}
                      value={draftSettings.defaultMoq}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, defaultMoq: parseInt(e.target.value, 10) || 24 })
                      }
                      className="w-full px-3 py-2 border border-[#D4D4CE] text-sm font-mono outline-none focus:border-[#111110]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#111110] mb-1">Alamat Workshop</label>
                    <input
                      type="text"
                      value={draftSettings.address}
                      onChange={(e) => setDraftSettings({ ...draftSettings, address: e.target.value })}
                      className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#111110] text-white text-xs font-medium hover:bg-[#2A2A28] cursor-pointer"
                >
                  Simpan Pengaturan
                </button>
              </form>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E0E0DC] p-6">
                  <h3 className="font-display text-sm font-semibold text-[#111110] mb-3">
                    Rancangan Skema Database (Supabase / PostgreSQL)
                  </h3>
                  <ul className="space-y-2 text-xs">
                    {DATABASE_BLUEPRINT_TABLES.map((tb) => (
                      <li key={tb.name} className="pb-2 border-b border-[#E0E0DC]/70 last:border-0">
                        <span className="font-mono font-semibold text-[#111110]">{tb.name}</span>
                        <span className="block text-[#5A5A56] mt-0.5">{tb.purpose}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-[#E0E0DC] p-6">
                  <h3 className="font-display text-sm font-semibold text-[#111110] mb-3">
                    Konfigurasi Backend Pembayaran &amp; Pengiriman
                  </h3>
                  <p className="text-xs text-[#5A5A56] mb-3 leading-relaxed">
                    Kunci API wajib disimpan di environment server (bukan di browser). Tidak ada simulasi transaksi palsu.
                  </p>
                  <ul className="space-y-2 text-xs">
                    {REQUIRED_BACKEND_ENV_VARS.map((ev) => (
                      <li key={ev.key} className="pb-2 border-b border-[#E0E0DC]/70 last:border-0">
                        <span className="font-mono font-semibold text-[#111110]">{ev.key}</span>
                        <span className="block text-[#5A5A56] mt-0.5">{ev.note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/50" onClick={() => setProductModalOpen(false)} />
          <form
            onSubmit={saveProductForm}
            className="relative z-10 w-full max-w-lg bg-white p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E0E0DC]">
              <h2 className="font-display text-base font-bold text-[#111110]">
                {editingProductId ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1 text-[#5A5A56] hover:text-[#111110] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Nama Produk *</label>
              <input
                type="text"
                required
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none focus:border-[#111110]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Kategori</label>
                <select
                  value={prodForm.category}
                  onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-[#D4D4CE] bg-white text-sm outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Badge</label>
                <select
                  value={prodForm.badge}
                  onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })}
                  className="w-full px-3 py-2 border border-[#D4D4CE] bg-white text-sm outline-none"
                >
                  <option value="">Tanpa Badge</option>
                  <option value="New Arrival">New Arrival</option>
                  <option value="Best Seller">Best Seller</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Harga (IDR)</label>
                <input
                  type="number"
                  min={0}
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Stok</label>
                <input
                  type="number"
                  min={0}
                  value={prodForm.stock}
                  onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-[#D4D4CE] text-sm font-mono outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Material</label>
              <input
                type="text"
                value={prodForm.material}
                onChange={(e) => setProdForm({ ...prodForm, material: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Deskripsi</label>
              <textarea
                rows={3}
                value={prodForm.description}
                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                className="w-full px-3 py-2 border border-[#D4D4CE] text-sm outline-none resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Foto Produk</label>
              <div className="flex items-center gap-3">
                <img src={prodForm.imageUrl} alt="Preview" className="w-14 h-14 object-cover bg-[#ECECEB]" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProductPhotoUpload}
                  className="text-xs text-[#5A5A56]"
                />
              </div>
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2 border border-[#D4D4CE] text-xs font-medium cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#111110] text-white text-xs font-medium cursor-pointer"
              >
                Simpan Produk
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
