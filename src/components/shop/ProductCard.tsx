import React from 'react';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types';
import { formatIDR } from '../../utils/format';
import { SmartImage } from '../common/SmartImage';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { navigate, wishlist, toggleWishlist, addToCart } = useStore();
  const isWished = wishlist.includes(product.id);
  const primaryImg = product.images[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultColor = product.colors[0] ?? { name: 'Standard', hex: '#2A2A28' };
    const defaultSize = product.sizes.includes('L') ? 'L' : product.sizes[0] ?? 'All Size';
    addToCart({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      imageUrl: primaryImg?.url || '',
      imageFilter: defaultColor.cssFilter || primaryImg?.cssFilter,
      price: product.price,
      colorName: defaultColor.name,
      colorHex: defaultColor.hex,
      size: defaultSize,
      quantity: 1,
      maxStock: product.stock,
    });
  };

  return (
    <article className="group flex flex-col bg-transparent transition-transform duration-200 hover:-translate-y-0.5">
      <div
        onClick={() => navigate('product', { slug: product.slug })}
        className="relative aspect-[4/5] w-full bg-[#ECECEB] overflow-hidden cursor-pointer"
      >
        <SmartImage
          src={primaryImg?.url || ''}
          alt={product.name}
          cssFilter={primaryImg?.cssFilter}
          objectPosition={primaryImg?.objectPosition}
          scale={primaryImg?.scale}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Single quiet unboxed text label when applicable */}
        {product.badge && (
          <span className="absolute top-3 left-3 text-[11px] font-medium tracking-tight text-[#111110] bg-[#F8F8F7]/90 px-2 py-0.5">
            {product.badge}
          </span>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isWished ? `Hapus ${product.name} dari wishlist` : `Simpan ${product.name} ke wishlist`}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-[#F8F8F7]/90 text-[#111110] hover:bg-white transition-colors cursor-pointer"
        >
          <Heart className="w-4 h-4" fill={isWished ? '#111110' : 'none'} strokeWidth={1.6} />
        </button>

        {/* Hover quick actions */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className="flex-1 py-2.5 px-3 bg-[#111110] text-white text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#2A2A28] disabled:bg-[#9B9B96] transition-colors whitespace-nowrap cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock > 0 ? 'Add to Cart' : 'Habis'}
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="p-2.5 bg-white text-[#111110] hover:bg-[#ECECEB] transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Clean consistent metadata */}
      <div className="pt-3.5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-medium text-[#5A5A56]">
            {product.category} &middot; {product.colors.length} warna
          </p>
          <button
            type="button"
            onClick={() => navigate('product', { slug: product.slug })}
            className="mt-1 text-left text-[15px] font-semibold text-[#111110] hover:opacity-75 transition-opacity line-clamp-1 cursor-pointer"
          >
            {product.name}
          </button>
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold font-mono tabular-nums text-[#111110]">
              {formatIDR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs font-mono tabular-nums text-[#8A8A84] line-through">
                {formatIDR(product.compareAtPrice)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#6B6B66] tabular-nums">
            Stok {product.stock}
          </span>
        </div>
      </div>
    </article>
  );
};
