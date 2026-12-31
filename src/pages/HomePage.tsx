import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Instagram } from 'lucide-react';
import { MEDIA } from '../config/media';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/shop/ProductCard';
import { QuickViewModal } from '../components/shop/QuickViewModal';
import { SmartImage } from '../components/common/SmartImage';
import { buildWhatsAppUrl } from '../utils/format';
import type { Product } from '../types';

export const HomePage: React.FC = () => {
  const { settings, products, categories, services, portfolio, testimonials, navigate } = useStore();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival && !p.isFeatured).slice(0, 4);
  const displayNewArrivals = newArrivals.length >= 4 ? newArrivals : products.filter((p) => p.isNewArrival).slice(0, 4);
  const showcaseCategories = categories.slice(0, 5);
  const showcaseServices = services.slice(0, 6);
  const showcasePortfolio = portfolio.slice(0, 4);
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo ${settings.brandName}, saya tertarik untuk memesan custom apparel / seragam perusahaan.`
  );

  const socialTiles = [
    { img: MEDIA.heroEditorial, pos: '72% 32%', label: 'Lookbook Studio 2026' },
    { img: MEDIA.jacket, pos: '50% 50%', label: 'Kodiak Twill Chore Jacket' },
    { img: MEDIA.workshop, pos: '46% 42%', label: 'Behind The Sewing Floor' },
    { img: MEDIA.hoodie, pos: '50% 50%', label: 'Stone 420gsm Fleece' },
    { img: MEDIA.cargo, pos: '50% 50%', label: 'Ripstop Cargo Architecture' },
    { img: MEDIA.tee, pos: '50% 50%', label: 'Boxy Heavyweight Essential' },
  ];

  return (
    <div>
      {/* 1. Editorial Hero Section */}
      <section className="relative w-full min-h-[540px] lg:min-h-[680px] bg-[#E5E5E2] overflow-hidden flex items-center">
        <SmartImage
          src={MEDIA.heroEditorial}
          alt="Koleksi fashion editorial modern industrial streetwear"
          loading="eager"
          objectPosition="65% 28%"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Measured scrim protecting left-aligned editorial typography */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#111110]/85 via-[#111110]/55 to-transparent lg:from-[#111110]/72 lg:via-[#111110]/32 lg:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#E5E5E0] mb-4">
              Jakarta Garment Atelier &middot; Ready Stock &amp; Custom Production
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-bold tracking-tight leading-[1.04] text-white [text-wrap:balance]">
              {settings.heroHeadline}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#EDEDEA] leading-relaxed max-w-md">
              {settings.heroSubheadline}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('shop', { category: 'Semua' })}
                className="px-7 py-3.5 bg-white text-[#111110] text-sm font-semibold hover:bg-[#ECECEB] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                Explore Collection
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('custom-order')}
                className="px-7 py-3.5 border border-white/75 text-white text-sm font-medium hover:bg-white/15 transition-colors inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
              >
                Custom Apparel Inquiry
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet proof strip */}
      <section className="bg-white border-b border-[#E0E0DC]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-display text-2xl font-bold tabular-nums text-[#111110]">10+ Tahun</p>
            <p className="text-xs text-[#5A5A56] mt-1">Pengalaman produksi garmen &amp; konveksi</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold tabular-nums text-[#111110]">420+</p>
            <p className="text-xs text-[#5A5A56] mt-1">Perusahaan &amp; komunitas yang dilayani</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold tabular-nums text-[#111110]">MOQ {settings.defaultMoq} pcs</p>
            <p className="text-xs text-[#5A5A56] mt-1">Fleksibel untuk custom apparel &amp; brand</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold tabular-nums text-[#111110]">3-Tahap QC</p>
            <p className="text-xs text-[#5A5A56] mt-1">Inspeksi kain, jahitan, dan steam akhir</p>
          </div>
        </div>
      </section>

      {/* 2. Product Categories */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#5A5A56]">Online Store</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110]">
              Kategori Pilihan
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'Semua' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111110] hover:opacity-70 transition-opacity cursor-pointer"
          >
            Lihat semua kategori
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {showcaseCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('shop', { category: cat.name })}
              className="group text-left cursor-pointer"
            >
              <div className="aspect-[4/5] bg-[#ECECEB] overflow-hidden">
                <SmartImage
                  src={cat.imageUrl || MEDIA.tee}
                  alt={cat.name}
                  cssFilter={cat.imageFilter}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#111110]">{cat.name}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#5A5A56] group-hover:text-[#111110] transition-colors" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16 border-t border-[#E0E0DC]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#5A5A56]">Ready Stock Essentials</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110]">
              Featured Products
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'Best Sellers' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111110] hover:opacity-70 cursor-pointer"
          >
            Semua produk unggulan
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      </section>

      {/* 4. Custom Apparel & Garment Production Split Showcase */}
      <section className="bg-white border-y border-[#E0E0DC]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 items-stretch">
          <div className="relative min-h-[340px] lg:min-h-[540px] bg-[#ECECEB] overflow-hidden">
            <SmartImage
              src={MEDIA.workshop}
              alt="Workshop produksi pakaian dan konveksi modern"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
          <div className="px-6 sm:px-10 lg:px-14 py-14 lg:py-16 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#5A5A56]">Custom Apparel &amp; Garment Production</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#111110] [text-wrap:balance]">
              Produksi pakaian custom berstandar ritel untuk tim dan brand Anda.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#5A5A56] leading-relaxed max-w-lg">
              Dari seragam perusahaan, jaket kerja lapangan, kaos polo komunitas, hingga produksi OEM clothing line lengkap dengan bordir komputer dan sablon tahan cuci.
            </p>

            <div className="mt-7 divide-y divide-[#E0E0DC] border-y border-[#E0E0DC]">
              {showcaseServices.map((srv, idx) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => navigate('services', { serviceSlug: srv.slug })}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-left group cursor-pointer"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-xs text-[#7A7A75] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="text-sm font-medium text-[#111110] group-hover:translate-x-0.5 transition-transform truncate">
                      {srv.title}
                    </span>
                  </div>
                  <span className="text-xs text-[#5A5A56] tabular-nums whitespace-nowrap shrink-0">
                    MOQ {srv.moq} pcs
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('services')}
                className="px-6 py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] transition-colors cursor-pointer"
              >
                Lihat Semua Layanan
              </button>
              <button
                type="button"
                onClick={() => navigate('custom-order')}
                className="text-sm font-medium text-[#111110] border-b border-[#111110] pb-0.5 hover:opacity-70 cursor-pointer"
              >
                Ajukan Form Custom Order
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#5A5A56]">Rilis Terbaru</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110]">
              New Arrivals
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'New Arrivals' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111110] hover:opacity-70 cursor-pointer"
          >
            Lihat semua produk baru
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {displayNewArrivals.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      </section>

      {/* 6. Why Choose Us */}
      <section className="bg-[#111110] text-[#F8F8F7]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-medium text-[#A8A8A2]">Mengapa Memilih Kami</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Standar produksi konsisten untuk pesanan satuan maupun skala korporat.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-white/15 pt-10">
            {[
              {
                num: '01',
                title: 'Material Terkurasi',
                desc: 'Menggunakan Cotton Combed 20s/24s, Fleece 420gsm, Twill 12oz, dan Ripstop grade ekspor yang tahan cuci.',
              },
              {
                num: '02',
                title: 'Pola Modern & Presisi',
                desc: 'Potongan dirancang sesuai proporsi tubuh usia 25–45 tahun dengan grading ukuran konsisten di setiap batch.',
              },
              {
                num: '03',
                title: 'Jadwal Produksi Transparan',
                desc: 'Tahapan sampel fisik, potong, jahit, finishing, hingga pengiriman dikomunikasikan dengan timeline jelas.',
              },
              {
                num: '04',
                title: 'Quality Control 3 Tahap',
                desc: 'Setiap unit diperiksa sebelum dikemas individu per ukuran agar siap langsung dipakai atau didistribusikan.',
              },
            ].map((item) => (
              <div key={item.num} className="space-y-3">
                <p className="font-mono text-xs text-[#A8A8A2] tabular-nums">{item.num}.</p>
                <h3 className="font-display text-lg font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-[#C7C7C0] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Portfolio Highlights */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#5A5A56]">Hasil Produksi</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110]">
              Portofolio Pilihan
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('portfolio')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111110] hover:opacity-70 cursor-pointer"
          >
            Lihat galeri lengkap
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {showcasePortfolio.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate('portfolio')}
              className="group text-left cursor-pointer"
            >
              <div className="aspect-[4/3] bg-[#ECECEB] overflow-hidden">
                <SmartImage
                  src={item.imageUrl}
                  alt={item.title}
                  cssFilter={item.imageFilter}
                  objectPosition={item.imagePosition}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-3 text-xs text-[#5A5A56]">
                {item.category} &middot; {item.quantity}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-[#111110] group-hover:opacity-75">
                {item.title}
              </h3>
              <p className="text-xs text-[#6B6B66] mt-0.5">{item.client}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 8. Testimonials */}
      <section className="bg-white border-y border-[#E0E0DC]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
          <div className="max-w-lg mb-10">
            <p className="text-xs font-medium text-[#5A5A56]">Testimoni Klien</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110]">
              Dipercaya oleh tim operasional, kreatif, dan brand lokal.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {testimonials.slice(0, 2).map((t) => (
              <figure key={t.id} className="pt-6 border-t border-[#E0E0DC]">
                <p className="text-xs text-[#5A5A56] mb-3">{t.projectType}</p>
                <blockquote className="text-base sm:text-lg text-[#111110] leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <p className="mt-3 text-xs text-[#3F4A3C] font-medium">{t.outcome}</p>
                <figcaption className="mt-4 text-sm">
                  <span className="font-semibold text-[#111110]">{t.name}</span>
                  <span className="text-[#5A5A56]"> &middot; {t.role}, {t.organization}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Custom Apparel CTA */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="bg-[#ECECEB] px-6 sm:px-12 py-12 lg:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#5A5A56]">Mulai Produksi Custom</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110] [text-wrap:balance]">
              Punya desain seragam, jaket tim, atau koleksi apparel sendiri?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5A5A56] leading-relaxed">
              Kirim detail kebutuhan dan referensi desain Anda. Tim produksi kami siap membantu estimasi bahan, harga, dan jadwal pengerjaan dalam 1 hari kerja.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('custom-order')}
              className="px-7 py-3.5 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] transition-colors whitespace-nowrap cursor-pointer"
            >
              Isi Form Custom Order
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-3.5 border border-[#111110] text-[#111110] text-sm font-medium hover:bg-white transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              Konsultasi WhatsApp
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 10. Instagram / Social Gallery */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pb-20">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Instagram className="w-4 h-4 text-[#111110]" />
            <h2 className="text-sm font-semibold text-[#111110]">{settings.instagramHandle}</h2>
          </div>
          <p className="text-xs text-[#5A5A56]">Dokumentasi lookbook &amp; lantai produksi</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {socialTiles.map((tile) => (
            <button
              key={tile.label}
              type="button"
              onClick={() => navigate('portfolio')}
              className="group relative aspect-square bg-[#ECECEB] overflow-hidden cursor-pointer"
            >
              <SmartImage
                src={tile.img}
                alt={tile.label}
                objectPosition={tile.pos}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[#111110]/0 group-hover:bg-[#111110]/45 transition-colors flex items-end p-3">
                <span className="text-[11px] font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity text-left">
                  {tile.label}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
