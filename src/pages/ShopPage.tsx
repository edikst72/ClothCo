import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { ProductCard } from '../components/shop/ProductCard';
import { QuickViewModal } from '../components/shop/QuickViewModal';
import type { Product } from '../types';

const SPECIAL_CATS = ['Semua', 'New Arrivals', 'Best Sellers'];

export const ShopPage: React.FC = () => {
  const {
    products,
    categories,
    shopCategoryFilter,
    setShopCategoryFilter,
    shopSearchQuery,
    setShopSearchQuery,
  } = useStore();

  const [priceRange, setPriceRange] = useState<'all' | 'under250' | '250to400' | 'over400'>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('Semua');
  const [colorFilter, setColorFilter] = useState<string>('Semua');
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const allCategoryTabs = useMemo(() => {
    const names = categories.filter((c) => c.kind === 'shop').map((c) => c.name);
    return [...SPECIAL_CATS, ...names];
  }, [categories]);

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return ['Semua', ...Array.from(set)];
  }, [products]);

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) =>
      p.colors.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      })
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (shopCategoryFilter === 'New Arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (shopCategoryFilter === 'Best Sellers') {
      list = list.filter((p) => p.isBestSeller);
    } else if (shopCategoryFilter !== 'Semua') {
      list = list.filter((p) => p.category.toLowerCase() === shopCategoryFilter.toLowerCase());
    }

    if (shopSearchQuery.trim()) {
      const q = shopSearchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    if (priceRange === 'under250') list = list.filter((p) => p.price < 250000);
    if (priceRange === '250to400') list = list.filter((p) => p.price >= 250000 && p.price <= 400000);
    if (priceRange === 'over400') list = list.filter((p) => p.price > 400000);

    if (sizeFilter !== 'Semua') {
      list = list.filter((p) => p.sizes.includes(sizeFilter));
    }

    if (colorFilter !== 'Semua') {
      list = list.filter((p) => p.colors.some((c) => c.name === colorFilter));
    }

    switch (sortBy) {
      case 'newest':
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return list;
  }, [products, shopCategoryFilter, shopSearchQuery, priceRange, sizeFilter, colorFilter, sortBy]);

  const resetFilters = () => {
    setShopCategoryFilter('Semua');
    setShopSearchQuery('');
    setPriceRange('all');
    setSizeFilter('Semua');
    setColorFilter('Semua');
    setSortBy('featured');
  };

  const hasActiveFilter =
    shopCategoryFilter !== 'Semua' ||
    shopSearchQuery.trim() !== '' ||
    priceRange !== 'all' ||
    sizeFilter !== 'Semua' ||
    colorFilter !== 'Semua';

  const FilterControls = (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <h3 className="text-xs font-semibold text-[#111110] mb-3">Kategori</h3>
        <div className="flex flex-col gap-1">
          {allCategoryTabs.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setShopCategoryFilter(cat)}
              className={`py-1.5 text-left text-sm transition-colors cursor-pointer ${
                shopCategoryFilter === cat
                  ? 'text-[#111110] font-semibold'
                  : 'text-[#5A5A56] hover:text-[#111110]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="pt-5 border-t border-[#E0E0DC]">
        <h3 className="text-xs font-semibold text-[#111110] mb-3">Rentang Harga</h3>
        <div className="flex flex-col gap-2 text-sm">
          {[
            { id: 'all', label: 'Semua Harga' },
            { id: 'under250', label: 'Di bawah Rp250.000' },
            { id: '250to400', label: 'Rp250.000 – Rp400.000' },
            { id: 'over400', label: 'Di atas Rp400.000' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPriceRange(opt.id as typeof priceRange)}
              className={`text-left transition-colors cursor-pointer ${
                priceRange === opt.id ? 'text-[#111110] font-semibold' : 'text-[#5A5A56] hover:text-[#111110]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div className="pt-5 border-t border-[#E0E0DC]">
        <h3 className="text-xs font-semibold text-[#111110] mb-3">Ukuran</h3>
        <div className="flex flex-wrap gap-1.5">
          {allSizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSizeFilter(s)}
              className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                sizeFilter === s
                  ? 'bg-[#111110] text-white border-[#111110]'
                  : 'bg-white text-[#5A5A56] border-[#E0E0DC] hover:border-[#111110]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="pt-5 border-t border-[#E0E0DC]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-[#111110]">Warna</h3>
          {colorFilter !== 'Semua' && (
            <button
              type="button"
              onClick={() => setColorFilter('Semua')}
              className="text-[11px] text-[#5A5A56] hover:text-[#111110] cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {allColors.map((c) => (
            <button
              key={c.name}
              type="button"
              title={c.name}
              aria-label={`Filter warna ${c.name}`}
              onClick={() => setColorFilter(colorFilter === c.name ? 'Semua' : c.name)}
              className={`w-6 h-6 p-0.5 border cursor-pointer ${
                colorFilter === c.name ? 'border-[#111110]' : 'border-[#D4D4CE]'
              }`}
            >
              <span className="block w-full h-full" style={{ backgroundColor: c.hex }} />
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilter && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 border border-[#111110] text-xs font-medium text-[#111110] hover:bg-[#ECECEB] transition-colors cursor-pointer"
        >
          Reset Semua Filter
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'Shop' }]} />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E0E0DC]">
        <div>
          <p className="text-xs font-medium text-[#5A5A56]">Ready Stock Online Store</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111110]">
            {shopCategoryFilter === 'Semua' ? 'Semua Koleksi' : shopCategoryFilter}
          </h1>
        </div>
        <p className="text-xs text-[#5A5A56] tabular-nums">
          Menampilkan {filteredProducts.length} dari {products.length} produk
        </p>
      </div>

      {/* Toolbar: Search + Mobile Filter + Sort */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#7A7A75] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={shopSearchQuery}
            onChange={(e) => setShopSearchQuery(e.target.value)}
            placeholder="Cari nama produk, kategori, bahan..."
            className="w-full pl-9 pr-8 py-2.5 bg-white border border-[#E0E0DC] text-sm focus:border-[#111110] outline-none"
          />
          {shopSearchQuery && (
            <button
              type="button"
              onClick={() => setShopSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A7A75] hover:text-[#111110] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden px-4 py-2.5 bg-white border border-[#E0E0DC] text-xs font-medium text-[#111110] inline-flex items-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filter
          </button>

          <select
            aria-label="Urutkan produk"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3.5 py-2.5 bg-white border border-[#E0E0DC] text-xs font-medium text-[#111110] focus:border-[#111110] outline-none cursor-pointer"
          >
            <option value="featured">Urutkan: Unggulan</option>
            <option value="newest">Terbaru</option>
            <option value="price-asc">Harga: Terendah</option>
            <option value="price-desc">Harga: Tertinggi</option>
          </select>
        </div>
      </div>

      {/* Main layout */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 pr-4">
          <div className="sticky top-24">{FilterControls}</div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 xl:col-span-10">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E0E0DC] py-20 px-6 text-center">
              <p className="font-display text-lg font-semibold text-[#111110]">Produk tidak ditemukan</p>
              <p className="mt-1.5 text-sm text-[#5A5A56]">
                Coba ubah kata kunci pencarian atau reset filter untuk melihat koleksi kami lainnya.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 bg-[#111110] text-white text-xs font-medium hover:bg-[#2A2A28] cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div className="fixed inset-0 bg-black/45" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative z-10 w-[85%] max-w-xs bg-[#F8F8F7] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E0E0DC] mb-6">
              <h2 className="font-display text-base font-semibold text-[#111110]">Filter Produk</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Tutup filter"
                className="p-1.5 text-[#111110]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterControls}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-3 bg-[#111110] text-white text-sm font-medium"
            >
              Terapkan ({filteredProducts.length} Produk)
            </button>
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
