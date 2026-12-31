import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatIDR } from '../../utils/format';
import { SmartImage } from '../common/SmartImage';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    navigate,
    settings,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingFreeShip = Math.max(0, settings.freeShippingThreshold - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / settings.freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Keranjang Belanja">
      <div
        className="fixed inset-0 bg-black/45 animate-fade-in"
        onClick={() => setCartOpen(false)}
      />
      <div className="relative z-10 w-full max-w-md bg-[#F8F8F7] h-full flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E0E0DC] flex items-center justify-between bg-white">
          <h2 className="font-display text-base font-semibold text-[#111110]">
            Keranjang Belanja ({cart.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Tutup keranjang"
            className="p-2 -mr-2 text-[#5A5A56] hover:text-[#111110] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#ECECEB] border-b border-[#E0E0DC]">
            <p className="text-xs text-[#2A2A28]">
              {remainingFreeShip > 0 ? (
                <>
                  Tambah <span className="font-semibold tabular-nums">{formatIDR(remainingFreeShip)}</span> lagi untuk estimasi gratis ongkir reguler.
                </>
              ) : (
                <span className="font-medium text-[#111110]">Pesanan memenuhi syarat estimasi gratis ongkir reguler.</span>
              )}
            </p>
            <div className="mt-2 h-1 w-full bg-[#D8D8D2]">
              <div
                className="h-full bg-[#111110] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#9B9B96] mb-3" strokeWidth={1.3} />
              <p className="text-sm font-medium text-[#111110]">Keranjang Anda masih kosong</p>
              <p className="text-xs text-[#5A5A56] mt-1 max-w-[220px]">
                Jelajahi koleksi ready stock kami untuk mulai berbelanja.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('shop');
                }}
                className="mt-5 px-5 py-2.5 bg-[#111110] text-white text-xs font-medium hover:bg-[#2A2A28] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E0E0DC]">
              {cart.map((item) => (
                <div key={item.key} className="py-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('product', { slug: item.productSlug });
                    }}
                    className="w-20 h-24 bg-[#ECECEB] shrink-0 overflow-hidden cursor-pointer"
                  >
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.productName}
                      cssFilter={item.imageFilter}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-[#111110] leading-snug line-clamp-2">
                          {item.productName}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Hapus ${item.productName}`}
                          className="p-1 text-[#7A7A75] hover:text-[#7F1D1D] transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#5A5A56] mt-1">
                        {item.colorName} &middot; Ukuran {item.size}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#D4D4CE] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          aria-label="Kurangi jumlah"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#ECECEB] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          aria-label="Tambah jumlah"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#ECECEB] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold font-mono tabular-nums text-[#111110]">
                        {formatIDR(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#E0E0DC] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5A5A56]">Subtotal</span>
              <span className="font-semibold font-mono tabular-nums text-[#111110]">
                {formatIDR(cartSubtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#6B6B66]">
              Ongkos kirim dihitung di halaman checkout (integrasi backend RajaOngkir / Biteship).
            </p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('checkout');
              }}
              className="w-full py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] transition-colors cursor-pointer"
            >
              Lanjut ke Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
