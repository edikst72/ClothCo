import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOM_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_MESSAGES,
  INITIAL_ORDERS,
  INITIAL_PORTFOLIO,
  INITIAL_PRODUCTS,
  INITIAL_SERVICES,
  INITIAL_TESTIMONIALS,
} from '../data/seedData';
import type {
  CartItem,
  CategoryItem,
  ContactMessage,
  CustomOrderInquiry,
  CustomOrderStatus,
  OrderRecord,
  OrderStatus,
  PageRoute,
  PortfolioItem,
  Product,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
  UserAccount,
  UserRole,
} from '../types';
import { generateCode } from '../utils/format';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface NavigateOptions {
  slug?: string;
  category?: string;
  search?: string;
  serviceSlug?: string;
}

interface StoreContextValue {
  // Navigation
  route: PageRoute;
  activeSlug: string | null;
  shopCategoryFilter: string;
  shopSearchQuery: string;
  activeServiceSlug: string | null;
  navigate: (page: PageRoute, options?: NavigateOptions) => void;
  setShopCategoryFilter: (cat: string) => void;
  setShopSearchQuery: (q: string) => void;
  setActiveServiceSlug: (slug: string | null) => void;

  // Data
  settings: SiteSettings;
  products: Product[];
  categories: CategoryItem[];
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  testimonials: TestimonialItem[];
  customers: UserAccount[];
  orders: OrderRecord[];
  customOrders: CustomOrderInquiry[];
  messages: ContactMessage[];

  // User & RBAC (Preview state)
  currentUser: UserAccount | null;
  loginAsRole: (role: UserRole, name?: string, email?: string) => void;
  logout: () => void;

  // Cart & Wishlist
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: Omit<CartItem, 'key'>, openDrawer?: boolean) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  // Checkout & Custom Orders & Contact
  placeOrder: (payload: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAt' | 'orderStatus' | 'paymentStatus'>) => OrderRecord;
  submitCustomOrder: (payload: Omit<CustomOrderInquiry, 'id' | 'referenceCode' | 'status' | 'createdAt'>) => CustomOrderInquiry;
  submitContactMessage: (payload: Omit<ContactMessage, 'id' | 'createdAt'>) => void;

  // Admin Mutations
  updateSettings: (next: Partial<SiteSettings>) => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (cat: Omit<CategoryItem, 'id'>) => void;
  deleteCategory: (id: string) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  updateCustomOrderStatus: (id: string, status: CustomOrderStatus) => void;
  addPortfolioItem: (item: Omit<PortfolioItem, 'id'>) => void;
  deletePortfolioItem: (id: string) => void;
  addTestimonial: (item: Omit<TestimonialItem, 'id'>) => void;
  deleteTestimonial: (id: string) => void;

  // Toast
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: () => void;
}

const STORAGE_KEY = 'your_brand_apparel_state_v1';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function parseHash(): { page: PageRoute; slug: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash || hash === '/') return { page: 'home', slug: null };
  const [head, rest] = hash.split('/');
  const validPages: PageRoute[] = [
    'home',
    'about',
    'services',
    'shop',
    'product',
    'portfolio',
    'custom-order',
    'checkout',
    'account',
    'contact',
    'admin',
  ];
  if (validPages.includes(head as PageRoute)) {
    return { page: head as PageRoute, slug: rest || null };
  }
  return { page: 'home', slug: null };
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSaved = useMemo(() => loadSavedState(), []);
  const initialHash = useMemo(() => parseHash(), []);

  const [route, setRoute] = useState<PageRoute>(initialHash.page);
  const [activeSlug, setActiveSlug] = useState<string | null>(initialHash.slug);
  const [shopCategoryFilter, setShopCategoryFilter] = useState<string>('Semua');
  const [shopSearchQuery, setShopSearchQuery] = useState<string>('');
  const [activeServiceSlug, setActiveServiceSlug] = useState<string | null>(
    initialHash.page === 'services' ? initialHash.slug : null
  );

  const [settings, setSettings] = useState<SiteSettings>(() => {
    const saved = initialSaved?.settings;
    if (!saved) return DEFAULT_SETTINGS;
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      brandName: saved.brandName === 'YOUR BRAND' ? 'Cloth.Co' : saved.brandName,
      email:
        saved.email === 'hello@yourbrand-apparel.id' || saved.email === 'hello@clothco-apparel.id'
          ? 'edikst@gmail.com'
          : saved.email,
      instagramHandle: saved.instagramHandle === '@yourbrand.apparel' ? '@cloth.co' : saved.instagramHandle,
      address:
        saved.address === 'Jl. Industri Kreatif No. 48, Kebayoran Lama'
          ? 'Jl. Karya Utama Gg. Karya 6 No. 8, Rt. 009 Rw. 03, Gandaria Utara'
          : saved.address,
      city:
        saved.city === 'Jakarta Selatan, DKI Jakarta 12240'
          ? 'Kebayoran Baru - Jakarta Selatan 12140'
          : saved.city,
      mapsEmbedUrl:
        saved.mapsEmbedUrl === 'https://www.google.com/maps?q=Kebayoran+Lama,Jakarta+Selatan&output=embed'
          ? DEFAULT_SETTINGS.mapsEmbedUrl
          : saved.mapsEmbedUrl,
    };
  });
  const [products, setProducts] = useState<Product[]>(initialSaved?.products ?? INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(initialSaved?.categories ?? INITIAL_CATEGORIES);
  const [services] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(initialSaved?.portfolio ?? INITIAL_PORTFOLIO);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(initialSaved?.testimonials ?? INITIAL_TESTIMONIALS);
  const [customers, setCustomers] = useState<UserAccount[]>(initialSaved?.customers ?? INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<OrderRecord[]>(initialSaved?.orders ?? INITIAL_ORDERS);
  const [customOrders, setCustomOrders] = useState<CustomOrderInquiry[]>(
    initialSaved?.customOrders ?? INITIAL_CUSTOM_ORDERS
  );
  const [messages, setMessages] = useState<ContactMessage[]>(initialSaved?.messages ?? INITIAL_MESSAGES);

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(
    initialSaved?.currentUser ?? INITIAL_CUSTOMERS[1]
  );
  const [cart, setCart] = useState<CartItem[]>(initialSaved?.cart ?? []);
  const [wishlist, setWishlist] = useState<string[]>(initialSaved?.wishlist ?? ['prod-2']);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

  // Persist key store state locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          settings,
          products,
          categories,
          portfolio,
          testimonials,
          customers,
          orders,
          customOrders,
          messages,
          currentUser,
          cart,
          wishlist,
        })
      );
    } catch {
      // Ignore quota errors in restricted sandboxes
    }
  }, [settings, products, categories, portfolio, testimonials, customers, orders, customOrders, messages, currentUser, cart, wishlist]);

  // Keep browser hash in sync with state & handle back/forward buttons
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.page);
      setActiveSlug(parsed.slug);
      if (parsed.page === 'services') {
        setActiveServiceSlug(parsed.slug);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Dynamic SEO document title synced with brandName & active route
  useEffect(() => {
    const pageLabels: Record<PageRoute, string> = {
      home: `${settings.brandName} – Modern Industrial Fashion & Custom Apparel`,
      about: `Tentang Kami | ${settings.brandName}`,
      services: `Layanan Custom Apparel & Konveksi | ${settings.brandName}`,
      shop: `Shop Online Store | ${settings.brandName}`,
      product: `Detail Produk | ${settings.brandName}`,
      portfolio: `Portofolio Produksi | ${settings.brandName}`,
      'custom-order': `Pemesanan Custom Apparel | ${settings.brandName}`,
      checkout: `Checkout | ${settings.brandName}`,
      account: `Akun & Riwayat Pesanan | ${settings.brandName}`,
      contact: `Hubungi Kami | ${settings.brandName}`,
      admin: `Admin Dashboard | ${settings.brandName}`,
    };
    document.title = pageLabels[route] || settings.brandName;
  }, [route, settings.brandName]);

  const navigate = (page: PageRoute, options?: NavigateOptions) => {
    setIsSearchClosedIfOpen(setSearchOpen);
    if (options?.category !== undefined) {
      setShopCategoryFilter(options.category);
    }
    if (options?.search !== undefined) {
      setShopSearchQuery(options.search);
    }
    if (options?.serviceSlug !== undefined) {
      setActiveServiceSlug(options.serviceSlug);
    }
    setRoute(page);
    setActiveSlug(options?.slug ?? options?.serviceSlug ?? null);
    const targetHash =
      page === 'home'
        ? '#/'
        : options?.slug
          ? `#/${page}/${options.slug}`
          : options?.serviceSlug
            ? `#/${page}/${options.serviceSlug}`
            : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginAsRole = (role: UserRole, name?: string, email?: string) => {
    if (role === 'admin') {
      const adminAcc = customers.find((c) => c.role === 'admin') ?? INITIAL_CUSTOMERS[0];
      setCurrentUser(adminAcc);
      showToast('Masuk sebagai Administrator (mode preview RBAC)', 'info');
      return;
    }
    const existing = customers.find((c) => c.role === 'customer' && (!email || c.email === email));
    if (existing && !name) {
      setCurrentUser(existing);
      showToast(`Selamat datang kembali, ${existing.fullName}`, 'success');
      return;
    }
    const newAcc: UserAccount = {
      id: `usr-${Date.now()}`,
      email: email || 'pelanggan@contoh.id',
      role: 'customer',
      fullName: name || 'Pelanggan Baru',
      phone: '081200000000',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setCustomers((prev) => [newAcc, ...prev]);
    setCurrentUser(newAcc);
    showToast(`Akun aktif sebagai ${newAcc.fullName}`, 'success');
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('Anda telah keluar dari akun', 'info');
  };

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.quantity, 0), [cart]);

  const addToCart = (item: Omit<CartItem, 'key'>, openDrawer = true) => {
    const key = `${item.productId}::${item.colorName}::${item.size}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(i.quantity + item.quantity, Math.max(1, i.maxStock)) }
            : i
        );
      }
      return [...prev, { ...item, key }];
    });
    showToast(`${item.productName} (${item.size}) ditambahkan ke keranjang`, 'success');
    if (openDrawer) setCartOpen(true);
  };

  const updateCartQty = (key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(quantity, Math.max(1, i.maxStock)) } : i))
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
    showToast('Produk dihapus dari keranjang', 'info');
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Dihapus dari wishlist' : 'Disimpan ke wishlist', 'info');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const placeOrder = (
    payload: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAt' | 'orderStatus' | 'paymentStatus'>
  ): OrderRecord => {
    const paymentStatus: OrderRecord['paymentStatus'] =
      payload.paymentProvider === 'manual_transfer'
        ? 'Menunggu Verifikasi Manual'
        : 'Menunggu Integrasi Gateway';

    const orderStatus: OrderStatus =
      payload.paymentProvider === 'manual_transfer'
        ? 'Menunggu Konfirmasi'
        : 'Menunggu Pembayaran Backend';

    const newOrder: OrderRecord = {
      ...payload,
      id: `ord-${Date.now()}`,
      orderNumber: generateCode('ORD'),
      paymentStatus,
      orderStatus,
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [newOrder, ...prev]);
    // Decrement local preview stock
    setProducts((prev) =>
      prev.map((p) => {
        const bought = payload.items
          .filter((it) => it.productId === p.id)
          .reduce((acc, it) => acc + it.quantity, 0);
        if (bought > 0) {
          return { ...p, stock: Math.max(0, p.stock - bought) };
        }
        return p;
      })
    );
    setCart([]);
    showToast(`Pesanan ${newOrder.orderNumber} dicatat (menunggu konfirmasi pembayaran)`, 'success');
    return newOrder;
  };

  const submitCustomOrder = (
    payload: Omit<CustomOrderInquiry, 'id' | 'referenceCode' | 'status' | 'createdAt'>
  ): CustomOrderInquiry => {
    const entry: CustomOrderInquiry = {
      ...payload,
      id: `cst-${Date.now()}`,
      referenceCode: generateCode('CST'),
      status: 'Inquiry Baru',
      createdAt: new Date().toISOString(),
    };
    setCustomOrders((prev) => [entry, ...prev]);
    showToast(`Inquiry ${entry.referenceCode} berhasil dikirim`, 'success');
    return entry;
  };

  const submitContactMessage = (payload: Omit<ContactMessage, 'id' | 'createdAt'>) => {
    const msg: ContactMessage = {
      ...payload,
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [msg, ...prev]);
    showToast('Pesan Anda telah diterima. Tim kami akan segera menghubungi Anda.', 'success');
  };

  // Admin CRUD
  const updateSettings = (next: Partial<SiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
    showToast('Pengaturan perusahaan berhasil diperbarui', 'success');
  };

  const addProduct = (product: Omit<Product, 'id' | 'createdAt'>) => {
    const next: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setProducts((prev) => [next, ...prev]);
    showToast(`Produk "${next.name}" ditambahkan`, 'success');
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    showToast('Data produk diperbarui', 'success');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Produk dihapus dari katalog', 'info');
  };

  const addCategory = (cat: Omit<CategoryItem, 'id'>) => {
    setCategories((prev) => [...prev, { ...cat, id: `cat-${Date.now()}` }]);
    showToast(`Kategori "${cat.name}" ditambahkan`, 'success');
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    showToast('Kategori dihapus', 'info');
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, orderStatus: status } : o)));
    showToast(`Status pesanan diubah ke "${status}"`, 'success');
  };

  const updateCustomOrderStatus = (id: string, status: CustomOrderStatus) => {
    setCustomOrders((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    showToast(`Status inquiry diubah ke "${status}"`, 'success');
  };

  const addPortfolioItem = (item: Omit<PortfolioItem, 'id'>) => {
    setPortfolio((prev) => [{ ...item, id: `port-${Date.now()}` }, ...prev]);
    showToast('Portofolio ditambahkan', 'success');
  };

  const deletePortfolioItem = (id: string) => {
    setPortfolio((prev) => prev.filter((p) => p.id !== id));
    showToast('Portofolio dihapus', 'info');
  };

  const addTestimonial = (item: Omit<TestimonialItem, 'id'>) => {
    setTestimonials((prev) => [{ ...item, id: `test-${Date.now()}` }, ...prev]);
    showToast('Testimoni ditambahkan', 'success');
  };

  const deleteTestimonial = (id: string) => {
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    showToast('Testimoni dihapus', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        route,
        activeSlug,
        shopCategoryFilter,
        shopSearchQuery,
        activeServiceSlug,
        navigate,
        setShopCategoryFilter,
        setShopSearchQuery,
        setActiveServiceSlug,
        settings,
        products,
        categories,
        services,
        portfolio,
        testimonials,
        customers,
        orders,
        customOrders,
        messages,
        currentUser,
        loginAsRole,
        logout,
        cart,
        wishlist,
        isCartOpen,
        setCartOpen,
        isSearchOpen,
        setSearchOpen,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        placeOrder,
        submitCustomOrder,
        submitContactMessage,
        updateSettings,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        deleteCategory,
        updateOrderStatus,
        updateCustomOrderStatus,
        addPortfolioItem,
        deletePortfolioItem,
        addTestimonial,
        deleteTestimonial,
        toast,
        showToast,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

function setIsSearchClosedIfOpen(fn: (open: boolean) => void) {
  fn(false);
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
