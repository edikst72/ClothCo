import React, { useMemo, useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SmartImage } from '../components/common/SmartImage';
import type { PortfolioItem } from '../types';

const PORTFOLIO_CATS = [
  'Semua',
  'Seragam Perusahaan',
  'Seragam Komunitas',
  'Jaket Custom',
  'Kaos Custom',
  'Workwear',
  'Fashion Apparel',
] as const;

export const PortfolioPage: React.FC = () => {
  const { portfolio, navigate } = useStore();
  const [filter, setFilter] = useState<string>('Semua');
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);

  const items = useMemo(() => {
    if (filter === 'Semua') return portfolio;
    return portfolio.filter((p) => p.category === filter);
  }, [portfolio, filter]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'Portfolio' }]} />

      <div className="pb-8 border-b border-[#E0E0DC] max-w-2xl">
        <p className="text-xs font-medium text-[#5A5A56]">Galeri Hasil Produksi</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111110]">
          Portofolio Produksi Pilihan
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#5A5A56] leading-relaxed">
          Dokumentasi proyek seragam perusahaan, jaket custom, komunitas, workwear lapangan, serta kolaborasi brand fashion yang telah kami selesaikan.
        </p>
      </div>

      {/* Category Filter */}
      <div className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        {PORTFOLIO_CATS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === cat
                ? 'bg-[#111110] text-white border-[#111110]'
                : 'bg-white text-[#5A5A56] border-[#E0E0DC] hover:border-[#111110] hover:text-[#111110]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Visual Gallery */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveItem(item)}
            className="group text-left flex flex-col cursor-pointer"
          >
            <div className="aspect-[4/3] w-full bg-[#ECECEB] overflow-hidden">
              <SmartImage
                src={item.imageUrl}
                alt={item.title}
                cssFilter={item.imageFilter}
                objectPosition={item.imagePosition}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="pt-3.5">
              <p className="text-xs text-[#5A5A56]">
                {item.category} &middot; {item.quantity} &middot; {item.year}
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#111110] group-hover:opacity-75">
                {item.title}
              </h2>
              <p className="text-xs text-[#6B6B66] mt-0.5">{item.client}</p>
            </div>
          </button>
        ))}
      </div>

      {items.length === 0 && (
        <div className="py-16 text-center border border-[#E0E0DC] bg-white mt-8">
          <p className="text-sm text-[#5A5A56]">Belum ada portofolio pada kategori ini.</p>
        </div>
      )}

      {/* Lightbox Detail Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/60 animate-fade-in" onClick={() => setActiveItem(null)} />
          <div className="relative z-10 w-full max-w-3xl bg-white grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl animate-slide-up">
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Tutup detail portofolio"
              className="absolute top-3 right-3 z-20 p-2 bg-white/90 text-[#111110] hover:bg-[#ECECEB] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="aspect-[4/3] md:aspect-auto bg-[#ECECEB]">
              <SmartImage
                src={activeItem.imageUrl}
                alt={activeItem.title}
                cssFilter={activeItem.imageFilter}
                objectPosition={activeItem.imagePosition}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#5A5A56]">{activeItem.category} &middot; {activeItem.year}</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#111110]">{activeItem.title}</h2>
                <p className="mt-1 text-sm font-medium text-[#3F4A3C]">{activeItem.client}</p>
                <p className="mt-4 text-sm text-[#5A5A56] leading-relaxed">{activeItem.summary}</p>
                <dl className="mt-6 pt-4 border-t border-[#E0E0DC] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#5A5A56]">Jumlah Produksi</dt>
                    <dd className="font-mono font-medium text-[#111110] tabular-nums">{activeItem.quantity}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#5A5A56]">Material</dt>
                    <dd className="font-medium text-[#111110] text-right">{activeItem.fabric}</dd>
                  </div>
                </dl>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveItem(null);
                  navigate('custom-order');
                }}
                className="mt-6 w-full py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Pesan Model Serupa
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
