import React, { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, User, X, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatIDR } from '../../utils/format';
import { SmartImage } from '../common/SmartImage';
import type { PageRoute } from '../../types';

const NAV_ITEMS: { label: string; page: PageRoute }[] = [
  { label: 'Home', page: 'home' },
  { label: 'About', page: 'about' },
  { label: 'Services', page: 'services' },
  { label: 'Shop', page: 'shop' },
  { label: 'Portfolio', page: 'portfolio' },
  { label: 'Contact', page: 'contact' },
];

export const Header: React.FC = () => {
  const {
    route,
    settings,
    navigate,
    cartCount,
    setCartOpen,
    isSearchOpen,
    setSearchOpen,
    products,
    setShopSearchQuery,
    currentUser,
  } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const searchResults = query.trim()
    ? products
        .filter((p) => {
          const q = query.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.material.toLowerCase().includes(q)
          );
        })
        .slice(0, 4)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShopSearchQuery(query.trim());
    setSearchOpen(false);
    navigate('shop', { category: 'Semua', search: query.trim() });
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
          scrolled
            ? 'bg-[#F8F8F7]/95 backdrop-blur-md border-b border-[#E0E0DC]'
            : 'bg-[#F8F8F7] border-b border-[#E0E0DC]/70'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 -ml-2 text-[#111110] hover:opacity-70 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#111110] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {settings.brandName}
            </button>
          </div>

          {/* Zone 2: Clean Typography Nav Links */}
          <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const active =
                route === item.page ||
                (item.page === 'shop' && route === 'product') ||
                (item.page === 'services' && route === 'custom-order');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigate(item.page)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#111110]' : 'text-[#5A5A56] hover:text-[#111110]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#111110] transition-opacity duration-150 ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Essential Commerce Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(!isSearchOpen)}
              aria-label="Cari produk"
              className="w-10 h-10 flex items-center justify-center text-[#111110] hover:bg-[#ECECEB] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => navigate(currentUser?.role === 'admin' ? 'admin' : 'account')}
              aria-label="Akun pengguna"
              className="w-10 h-10 flex items-center justify-center text-[#111110] hover:bg-[#ECECEB] transition-colors cursor-pointer"
              title={currentUser?.role === 'admin' ? 'Admin Dashboard' : 'Akun & Pesanan'}
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Keranjang belanja, ${cartCount} item`}
              className="relative w-10 h-10 flex items-center justify-center text-[#111110] hover:bg-[#ECECEB] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1 min-w-[16px] h-4 px-1 bg-[#111110] text-white text-[10px] font-semibold tabular-nums flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {isSearchOpen && (
          <div className="border-t border-[#E0E0DC] bg-[#FFFFFF] animate-fade-in">
            <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-4">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-[#111110] pb-2">
                <Search className="w-4 h-4 text-[#5A5A56] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari kaos heavyweight, chore jacket, cargo pants, hoodie..."
                  className="w-full text-sm bg-transparent outline-none placeholder:text-[#8A8A84]"
                />
                <button
                  type="submit"
                  className="text-xs font-semibold text-[#111110] hover:opacity-70 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cari
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Tutup pencarian"
                  className="p-1 text-[#5A5A56] hover:text-[#111110] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>

              {searchResults.length > 0 && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('product', { slug: item.slug });
                      }}
                      className="flex items-center gap-3 p-2 hover:bg-[#F8F8F7] text-left transition-colors cursor-pointer"
                    >
                      <SmartImage
                        src={item.images[0]?.url}
                        alt={item.name}
                        cssFilter={item.images[0]?.cssFilter}
                        className="w-14 h-14 object-cover bg-[#ECECEB] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-[#5A5A56]">{item.category}</p>
                        <p className="text-sm font-medium text-[#111110] truncate">{item.name}</p>
                        <p className="text-xs font-mono tabular-nums text-[#111110] mt-0.5">
                          {formatIDR(item.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {query.trim() && searchResults.length === 0 && (
                <p className="mt-4 text-xs text-[#5A5A56]">
                  Tidak ada produk cocok untuk &ldquo;{query}&rdquo;. Coba kata kunci lain seperti Jacket, Hoodie, atau T-Shirt.
                </p>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[82%] max-w-xs bg-[#F8F8F7] h-full flex flex-col justify-between p-6 shadow-xl">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E0E0DC]">
                <span className="font-display text-lg font-bold tracking-tight text-[#111110]">
                  {settings.brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Tutup menu"
                  className="p-2 -mr-2 text-[#111110]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(item.page);
                    }}
                    className={`flex items-center justify-between py-3 px-1 border-b border-[#E0E0DC]/60 text-sm font-medium text-left ${
                      route === item.page ? 'text-[#111110]' : 'text-[#5A5A56]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('custom-order');
                  }}
                  className="mt-4 py-3 px-4 bg-[#111110] text-white text-sm font-medium text-center"
                >
                  Custom Apparel Inquiry
                </button>
              </nav>
            </div>
            <div className="pt-4 border-t border-[#E0E0DC] space-y-2 text-xs text-[#5A5A56]">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('account');
                }}
                className="block w-full text-left py-1.5 text-[#111110] font-medium"
              >
                Akun &amp; Riwayat Pesanan
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('admin');
                }}
                className="block w-full text-left py-1.5 text-[#111110] font-medium"
              >
                Admin Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
