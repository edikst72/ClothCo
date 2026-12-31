import React, { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types';
import { formatIDR } from '../../utils/format';
import { SmartImage } from '../common/SmartImage';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart, navigate } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');

  if (!product) return null;

  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const activeSize = selectedSize && product.sizes.includes(selectedSize)
    ? selectedSize
    : product.sizes[0] ?? 'All Size';

  const handleAdd = () => {
    addToCart({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      imageUrl: product.images[0]?.url || '',
      imageFilter: activeColor?.cssFilter || product.images[0]?.cssFilter,
      price: product.price,
      colorName: activeColor?.name || 'Standard',
      colorHex: activeColor?.hex || '#111110',
      size: activeSize,
      quantity: 1,
      maxStock: product.stock,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
    >
      <div className="fixed inset-0 bg-black/50 animate-fade-in" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl bg-white grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl animate-slide-up max-h-[90vh]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup quick view"
          className="absolute top-3 right-3 z-20 p-2 bg-white/90 text-[#111110] hover:bg-[#ECECEB] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#ECECEB] aspect-[4/4] md:aspect-auto md:h-full overflow-hidden">
          <SmartImage
            src={product.images[0]?.url || ''}
            alt={product.name}
            cssFilter={activeColor?.cssFilter || product.images[0]?.cssFilter}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-7 flex flex-col justify-between overflow-y-auto">
          <div>
            <p className="text-xs text-[#5A5A56]">{product.category} &middot; {product.sku}</p>
            <h2 className="mt-1 font-display text-xl font-semibold text-[#111110]">{product.name}</h2>
            <p className="mt-2 font-mono text-base font-semibold tabular-nums text-[#111110]">
              {formatIDR(product.price)}
            </p>
            <p className="mt-3 text-sm text-[#5A5A56] leading-relaxed">{product.description}</p>

            {/* Color selector */}
            <div className="mt-5">
              <p className="text-xs font-medium text-[#111110] mb-2">
                Warna: <span className="text-[#5A5A56] font-normal">{activeColor?.name}</span>
              </p>
              <div className="flex items-center gap-2">
                {product.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    title={c.name}
                    aria-label={`Pilih warna ${c.name}`}
                    className={`w-7 h-7 p-0.5 border transition-colors cursor-pointer ${
                      idx === selectedColorIdx ? 'border-[#111110]' : 'border-[#D4D4CE]'
                    }`}
                  >
                    <span className="block w-full h-full" style={{ backgroundColor: c.hex }} />
                  </button>
                ))}
              </div>
            </div>

            {/* Size selector */}
            <div className="mt-5">
              <p className="text-xs font-medium text-[#111110] mb-2">Ukuran</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                      activeSize === s
                        ? 'bg-[#111110] text-white border-[#111110]'
                        : 'bg-white text-[#111110] border-[#D4D4CE] hover:border-[#111110]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E0E0DC] space-y-2.5">
            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="w-full py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] disabled:bg-[#9B9B96] transition-colors cursor-pointer"
            >
              {product.stock > 0 ? 'Add to Cart' : 'Stok Habis'}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('product', { slug: product.slug });
              }}
              className="w-full py-2.5 text-xs font-medium text-[#111110] flex items-center justify-center gap-1.5 hover:opacity-70 cursor-pointer"
            >
              Lihat Detail Lengkap &amp; Panduan Ukuran
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
