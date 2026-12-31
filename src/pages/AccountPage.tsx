import React, { useState } from 'react';
import { LogOut, ShieldCheck, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { ProductCard } from '../components/shop/ProductCard';
import { formatIDR, formatShortDate } from '../utils/format';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    loginAsRole,
    logout,
    orders,
    customOrders,
    products,
    wishlist,
    navigate,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'custom' | 'wishlist'>('orders');
  const wishedProducts = products.filter((p) => wishlist.includes(p.id));

  if (!currentUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 lg:py-24">
        <div className="bg-white border border-[#E0E0DC] p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#5A5A56]">Akses Akun (Mode Preview RBAC)</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#111110]">Masuk ke Akun Anda</h1>
            <p className="mt-2 text-xs text-[#5A5A56] leading-relaxed">
              Autentikasi produksi siap dihubungkan ke Supabase Auth &amp; Row Level Security. Untuk keperluan preview frontend ini, pilih peran untuk mencoba alur pelanggan maupun administrator.
            </p>
          </div>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => loginAsRole('customer')}
              className="w-full py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] cursor-pointer"
            >
              Masuk sebagai Pelanggan
            </button>
            <button
              type="button"
              onClick={() => {
                loginAsRole('admin');
                navigate('admin');
              }}
              className="w-full py-3 border border-[#111110] text-[#111110] text-sm font-medium hover:bg-[#ECECEB] cursor-pointer"
            >
              Masuk sebagai Administrator
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'Akun' }]} />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E0E0DC]">
        <div>
          <p className="text-xs font-medium text-[#5A5A56]">
            Peran Aktif: <strong className="text-[#111110]">{currentUser.role === 'admin' ? 'Administrator' : 'Pelanggan'}</strong>
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#111110]">{currentUser.fullName}</h1>
          <p className="mt-1 text-sm text-[#5A5A56]">{currentUser.email} &middot; {currentUser.phone}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {currentUser.role === 'admin' ? (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-4 py-2.5 bg-[#111110] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Buka Admin Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                loginAsRole('admin');
                navigate('admin');
              }}
              className="px-4 py-2.5 border border-[#111110] text-[#111110] text-xs font-medium hover:bg-[#ECECEB] inline-flex items-center gap-1.5 cursor-pointer"
            >
              Beralih ke Mode Admin (Preview)
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2.5 border border-[#D4D4CE] text-xs font-medium text-[#5A5A56] hover:text-[#111110] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-7 flex items-center gap-2 border-b border-[#E0E0DC]">
        {[
          { id: 'orders', label: `Riwayat Pesanan (${orders.length})` },
          { id: 'custom', label: `Custom Orders (${customOrders.length})` },
          { id: 'wishlist', label: `Wishlist (${wishedProducts.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`pb-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              tab === t.id
                ? 'border-[#111110] text-[#111110]'
                : 'border-transparent text-[#5A5A56] hover:text-[#111110]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-[#5A5A56]">Belum ada riwayat pesanan.</p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="bg-white border border-[#E0E0DC] p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E0E0DC]">
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#111110]">{ord.orderNumber}</p>
                      <p className="text-xs text-[#5A5A56] mt-0.5">
                        {formatShortDate(ord.createdAt)} &middot; {ord.shippingCourier} &middot; {ord.paymentStatus}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#111110]">{ord.orderStatus}</span>
                  </div>
                  <div className="py-4 space-y-2">
                    {ord.items.map((it) => (
                      <div key={`${it.productId}-${it.size}-${it.colorName}`} className="flex justify-between text-sm">
                        <span className="text-[#2A2A28]">
                          {it.productName} ({it.colorName}, {it.size}) &times; {it.quantity}
                        </span>
                        <span className="font-mono tabular-nums text-[#111110]">{formatIDR(it.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-[#E0E0DC] flex justify-between text-sm font-semibold">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">{formatIDR(ord.total)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'custom' && (
          <div className="space-y-4">
            {customOrders.length === 0 ? (
              <p className="text-sm text-[#5A5A56]">Belum ada inquiry custom apparel.</p>
            ) : (
              customOrders.map((c) => (
                <div key={c.id} className="bg-white border border-[#E0E0DC] p-6 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="font-mono text-sm font-semibold text-[#111110]">
                      {c.referenceCode} &middot; {c.garmentType}
                    </p>
                    <span className="text-xs font-semibold text-[#3F4A3C]">{c.status}</span>
                  </div>
                  <p className="text-xs text-[#5A5A56]">
                    {c.organization} &middot; {c.quantity} pcs &middot; {c.fabric} &middot; {formatShortDate(c.createdAt)}
                  </p>
                  <p className="text-sm text-[#2A2A28] pt-1">{c.description}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'wishlist' && (
          <div>
            {wishedProducts.length === 0 ? (
              <div className="bg-white border border-[#E0E0DC] py-12 text-center">
                <p className="text-sm text-[#5A5A56]">Wishlist Anda masih kosong.</p>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="mt-4 px-5 py-2.5 bg-[#111110] text-white text-xs font-medium cursor-pointer"
                >
                  Jelajahi Produk
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {wishedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
