import React, { useEffect, useMemo, useState } from 'react';
import { Heart, Minus, Plus, Ruler, X, ZoomIn } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SmartImage } from '../components/common/SmartImage';
import { ProductCard } from '../components/shop/ProductCard';
import { formatIDR } from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { activeSlug, products, addToCart, navigate, wishlist, toggleWishlist } = useStore();

  const product = useMemo(() => {
    return products.find((p) => p.slug === activeSlug) ?? products[0];
  }, [products, activeSlug]);

  const [imgIdx, setImgIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');

  useEffect(() => {
    setImgIdx(0);
    setColorIdx(0);
    setSelectedSize(product?.sizes[0] ?? 'All Size');
    setQty(1);
  }, [product?.id]);

  if (!product) return null;

  const activeColor = product.colors[colorIdx] ?? product.colors[0];
  const activeImg = product.images[imgIdx] ?? product.images[0];
  const isWished = wishlist.includes(product.id);
  const related = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.isFeatured))
    .slice(0, 4);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };

  const handleAddToCart = (goToCheckout = false) => {
    addToCart(
      {
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        imageUrl: product.images[0]?.url || '',
        imageFilter: activeColor?.cssFilter || product.images[0]?.cssFilter,
        price: product.price,
        colorName: activeColor?.name || 'Standard',
        colorHex: activeColor?.hex || '#111110',
        size: selectedSize || product.sizes[0] || 'All Size',
        quantity: qty,
        maxStock: product.stock,
      },
      !goToCheckout
    );
    if (goToCheckout) {
      navigate('checkout');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb
        items={[
          { label: 'Shop', page: 'shop', category: 'Semua' },
          { label: product.category, page: 'shop', category: product.category },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Multi-Image Gallery with Zoom */}
        <div className="lg:col-span-7 space-y-4">
          <div
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={handleMouseMove}
            onClick={() => setZoomActive((z) => !z)}
            className="relative aspect-[4/4] sm:aspect-[5/4] bg-[#ECECEB] overflow-hidden cursor-zoom-in"
          >
            <div
              className="w-full h-full transition-transform duration-200 ease-out"
              style={{
                transformOrigin: zoomOrigin,
                transform: zoomActive ? 'scale(1.85)' : 'scale(1)',
              }}
            >
              <SmartImage
                src={activeImg?.url || ''}
                alt={activeImg?.alt || product.name}
                cssFilter={imgIdx === 0 ? activeColor?.cssFilter || activeImg?.cssFilter : activeImg?.cssFilter}
                objectPosition={activeImg?.objectPosition}
                scale={activeImg?.scale}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute bottom-3 right-3 px-2.5 py-1.5 bg-white/90 text-[#111110] text-[11px] font-medium flex items-center gap-1.5 pointer-events-none">
              <ZoomIn className="w-3.5 h-3.5" />
              {zoomActive ? 'Zoom aktif' : 'Arahkan / klik untuk zoom'}
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {product.images.map((im, idx) => (
                <button
                  key={im.id}
                  type="button"
                  onClick={() => setImgIdx(idx)}
                  className={`aspect-[4/4] bg-[#ECECEB] overflow-hidden border transition-colors cursor-pointer ${
                    idx === imgIdx ? 'border-[#111110]' : 'border-transparent hover:border-[#9B9B96]'
                  }`}
                >
                  <SmartImage
                    src={im.url}
                    alt={im.label}
                    cssFilter={im.cssFilter}
                    objectPosition={im.objectPosition}
                    scale={im.scale}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="pb-5 border-b border-[#E0E0DC]">
            <p className="text-xs text-[#5A5A56]">
              {product.category} &middot; SKU {product.sku}
              {product.badge ? ` · ${product.badge}` : ''}
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110]">
              {product.name}
            </h1>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#111110]">
                {formatIDR(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="font-mono text-sm tabular-nums text-[#8A8A84] line-through">
                  {formatIDR(product.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-[#5A5A56] leading-relaxed">{product.description}</p>

          {/* Color Selector */}
          <div>
            <p className="text-xs font-semibold text-[#111110] mb-2.5">
              Warna: <span className="font-normal text-[#5A5A56]">{activeColor?.name}</span>
            </p>
            <div className="flex items-center gap-2.5">
              {product.colors.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setColorIdx(idx);
                    setImgIdx(0);
                  }}
                  title={c.name}
                  aria-label={`Pilih warna ${c.name}`}
                  className={`w-9 h-9 p-0.5 border transition-colors cursor-pointer ${
                    idx === colorIdx ? 'border-[#111110]' : 'border-[#D4D4CE] hover:border-[#7A7A75]'
                  }`}
                >
                  <span className="block w-full h-full" style={{ backgroundColor: c.hex }} />
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector + Size Guide */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs font-semibold text-[#111110]">
                Ukuran: <span className="font-normal text-[#5A5A56]">{selectedSize}</span>
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="text-xs font-medium text-[#111110] underline underline-offset-4 hover:opacity-70 inline-flex items-center gap-1 cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                Panduan Ukuran
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSize(s)}
                  className={`min-w-[48px] px-3.5 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                    selectedSize === s
                      ? 'bg-[#111110] text-white border-[#111110]'
                      : 'bg-white text-[#111110] border-[#D4D4CE] hover:border-[#111110]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Stock & Quantity */}
          <div className="flex items-center justify-between pt-2">
            <div className="inline-flex items-center border border-[#D4D4CE] bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
                className="w-10 h-10 flex items-center justify-center hover:bg-[#ECECEB] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-12 text-center text-sm font-medium tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                aria-label="Tambah jumlah"
                className="w-10 h-10 flex items-center justify-center hover:bg-[#ECECEB] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-[#5A5A56] tabular-nums">
              {product.stock > 0 ? `Tersedia: ${product.stock} pcs` : 'Stok habis'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAddToCart(false)}
                className="flex-1 py-3.5 bg-[#111110] text-white text-sm font-semibold hover:bg-[#2A2A28] disabled:bg-[#9B9B96] transition-colors cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Simpan ke wishlist"
                className="w-12 border border-[#111110] flex items-center justify-center hover:bg-[#ECECEB] transition-colors cursor-pointer"
              >
                <Heart className="w-4 h-4" fill={isWished ? '#111110' : 'none'} />
              </button>
            </div>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="w-full py-3.5 border border-[#111110] text-[#111110] text-sm font-semibold hover:bg-[#ECECEB] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Buy Now
            </button>
          </div>

          {/* Technical Specs */}
          <div className="pt-5 border-t border-[#E0E0DC] space-y-3">
            <h2 className="text-xs font-semibold text-[#111110]">Spesifikasi Produk</h2>
            <dl className="grid grid-cols-2 gap-y-2 text-xs">
              <dt className="text-[#5A5A56]">Material</dt>
              <dd className="text-[#111110] font-medium text-right">{product.material}</dd>
              <dt className="text-[#5A5A56]">Gramasi</dt>
              <dd className="text-[#111110] font-mono tabular-nums text-right">{product.gsmWeight}</dd>
              <dt className="text-[#5A5A56]">Potongan</dt>
              <dd className="text-[#111110] font-medium text-right">{product.fit}</dd>
            </dl>
            <ul className="pt-2 space-y-1.5 text-xs text-[#5A5A56]">
              {product.details.map((d) => (
                <li key={d}>&middot; {d}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#E0E0DC]">
          <h2 className="font-display text-2xl font-bold text-[#111110] mb-8">
            Rekomendasi Produk Terkait
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/50 animate-fade-in" onClick={() => setSizeGuideOpen(false)} />
          <div className="relative z-10 w-full max-w-lg bg-white p-6 sm:p-8 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between pb-4 border-b border-[#E0E0DC]">
              <h2 className="font-display text-lg font-bold text-[#111110]">Panduan Ukuran</h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Tutup panduan ukuran"
                className="p-1.5 text-[#5A5A56] hover:text-[#111110] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-xs text-[#5A5A56]">
              {product.name} &middot; {product.fit} (toleransi ukuran &plusmn;1–2 cm).
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#111110]">
                    <th className="py-2.5 pr-3 font-semibold text-[#111110]">Size</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111110]">Lebar / Lingkar</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111110]">Panjang</th>
                    <th className="py-2.5 pl-3 font-semibold text-[#111110]">Bahu / Hem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0E0DC] font-mono tabular-nums">
                  {product.sizeGuide.map((row) => (
                    <tr key={row.size}>
                      <td className="py-2.5 pr-3 font-semibold text-[#111110]">{row.size}</td>
                      <td className="py-2.5 px-3 text-[#5A5A56]">{row.chest}</td>
                      <td className="py-2.5 px-3 text-[#5A5A56]">{row.length}</td>
                      <td className="py-2.5 pl-3 text-[#5A5A56]">{row.shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
