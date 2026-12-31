import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SmartImage } from '../components/common/SmartImage';
import { buildWhatsAppUrl } from '../utils/format';
import type { ServiceItem } from '../types';

const GROUPS = ['Semua', 'Seragam & Korporat', 'Kaos & Kasual', 'Outerwear & Workwear', 'Bawahan & Finishing'] as const;

export const ServicesPage: React.FC = () => {
  const { services, settings, navigate, activeServiceSlug, setActiveServiceSlug } = useStore();
  const [activeGroup, setActiveGroup] = useState<string>('Semua');

  const filtered = useMemo(() => {
    if (activeGroup === 'Semua') return services;
    return services.filter((s) => s.group === activeGroup);
  }, [services, activeGroup]);

  const selectedService: ServiceItem | null = useMemo(() => {
    if (!activeServiceSlug) return null;
    return services.find((s) => s.slug === activeServiceSlug) ?? null;
  }, [services, activeServiceSlug]);

  const processSteps = [
    { step: '01', title: 'Konsultasi & Brief', desc: 'Tentukan model, jumlah, bahan, target anggaran, dan jadwal pemakaian.' },
    { step: '02', title: 'Mockup & Penawaran', desc: 'Kami kirim desain digital final, rekomendasi kain, dan estimasi harga resmi.' },
    { step: '03', title: 'Approval Sample', desc: 'Pembuatan sample fisik opsional untuk memastikan potongan, warna, dan bordir/sablon.' },
    { step: '04', title: 'Produksi, QC & Kirim', desc: 'Pemotongan, jahit, inspeksi kualitas 3 tahap, lalu pengemasan rapi per ukuran.' },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'Services' }]} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E0E0DC]">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#5A5A56]">Custom Apparel &amp; Garment Production</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111110]">
            12 Layanan Produksi Pakaian Custom
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#5A5A56] leading-relaxed">
            Pilih kategori produksi sesuai kebutuhan perusahaan, komunitas, atau label fashion Anda. Minimum Order Quantity (MOQ) standar mulai dari <span className="font-semibold text-[#111110] tabular-nums">{settings.defaultMoq} pcs</span> dan dapat dikonfigurasi untuk pesanan korporat.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('custom-order')}
          className="px-6 py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Form Custom Apparel
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Group Filter Tabs */}
      <div className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setActiveGroup(g)}
            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeGroup === g
                ? 'bg-[#111110] text-white border-[#111110]'
                : 'bg-white text-[#5A5A56] border-[#E0E0DC] hover:border-[#111110] hover:text-[#111110]'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {filtered.map((srv) => {
          const waUrl = buildWhatsAppUrl(
            settings.whatsappNumber,
            `Halo ${settings.brandName}, saya ingin konsultasi layanan "${srv.title}" (MOQ ${srv.moq} pcs).`
          );
          return (
            <article key={srv.id} className="bg-white border border-[#E0E0DC] flex flex-col">
              <button
                type="button"
                onClick={() => setActiveServiceSlug(srv.slug)}
                className="aspect-[16/10] bg-[#ECECEB] overflow-hidden block cursor-pointer group"
              >
                <SmartImage
                  src={srv.imageUrl}
                  alt={srv.title}
                  cssFilter={srv.imageFilter}
                  objectPosition={srv.imagePosition}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-medium text-[#5A5A56]">
                    {srv.group} &middot; MOQ {srv.moq} pcs
                  </p>
                  <h2 className="mt-1.5 font-display text-lg font-semibold text-[#111110]">
                    {srv.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#5A5A56] leading-relaxed">
                    {srv.summary}
                  </p>
                  <p className="mt-3 text-xs text-[#6B6B66]">
                    Bahan: {srv.materials.slice(0, 3).join(', ')}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E0E0DC] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveServiceSlug(srv.slug)}
                    className="text-xs font-semibold text-[#111110] hover:opacity-70 inline-flex items-center gap-1 cursor-pointer"
                  >
                    Detail Spesifikasi
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#3F4A3C] hover:text-[#111110] inline-flex items-center gap-1"
                  >
                    WhatsApp
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Ordering Process */}
      <section className="mt-16 pt-12 border-t border-[#E0E0DC]">
        <div className="max-w-lg mb-8">
          <p className="text-xs font-medium text-[#5A5A56]">Alur Produksi</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#111110]">
            Proses Pemesanan Custom
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {processSteps.map((ps) => (
            <div key={ps.step} className="pt-4 border-t border-[#111110]/20">
              <p className="font-mono text-xs text-[#7A7A75] tabular-nums">{ps.step}.</p>
              <h3 className="mt-2 font-display text-base font-semibold text-[#111110]">{ps.title}</h3>
              <p className="mt-1.5 text-sm text-[#5A5A56] leading-relaxed">{ps.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Service Detail Slide-Over Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail layanan ${selectedService.title}`}
        >
          <div
            className="fixed inset-0 bg-black/50 animate-fade-in"
            onClick={() => setActiveServiceSlug(null)}
          />
          <div className="relative z-10 w-full max-w-2xl bg-[#F8F8F7] h-full overflow-y-auto shadow-2xl animate-slide-in-right flex flex-col">
            <div className="sticky top-0 z-10 bg-white border-b border-[#E0E0DC] px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-[#5A5A56]">{selectedService.group}</p>
                <h2 className="font-display text-lg font-bold text-[#111110]">{selectedService.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveServiceSlug(null)}
                aria-label="Tutup detail layanan"
                className="p-2 text-[#5A5A56] hover:text-[#111110] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-[16/9] bg-[#ECECEB] shrink-0 overflow-hidden">
              <SmartImage
                src={selectedService.imageUrl}
                alt={selectedService.title}
                cssFilter={selectedService.imageFilter}
                objectPosition={selectedService.imagePosition}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 space-y-6 flex-1">
              <p className="text-sm sm:text-base text-[#2A2A28] leading-relaxed">
                {selectedService.description}
              </p>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#E0E0DC]">
                <div>
                  <p className="text-xs text-[#5A5A56]">Minimum Order (MOQ)</p>
                  <p className="mt-1 font-mono text-base font-semibold tabular-nums text-[#111110]">
                    {selectedService.moq} pcs
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A5A56]">Estimasi Pengerjaan</p>
                  <p className="mt-1 font-mono text-base font-semibold text-[#111110]">
                    {selectedService.leadTime}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#111110] mb-2">Pilihan Bahan</h3>
                <p className="text-sm text-[#5A5A56]">{selectedService.materials.join(' · ')}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#111110] mb-2">Pilihan Warna Standar</h3>
                <div className="flex flex-wrap gap-3">
                  {selectedService.colorOptions.map((c) => (
                    <div key={c.name} className="flex items-center gap-2 text-xs text-[#5A5A56]">
                      <span
                        className="w-4 h-4 border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#111110] mb-2">Ukuran Tersedia</h3>
                <p className="text-sm font-mono text-[#5A5A56]">
                  {selectedService.sizeOptions.join(' / ')}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs font-semibold text-[#111110] mb-2">Metode Produksi</h3>
                  <ul className="space-y-1.5 text-sm text-[#5A5A56]">
                    {selectedService.productionMethods.map((m) => (
                      <li key={m}>&middot; {m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#111110] mb-2">Opsi Custom</h3>
                  <ul className="space-y-1.5 text-sm text-[#5A5A56]">
                    {selectedService.customOptions.map((o) => (
                      <li key={o}>&middot; {o}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-[#E0E0DC] p-6 flex flex-col sm:flex-row gap-3">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Halo ${settings.brandName}, saya ingin konsultasi pesanan custom "${selectedService.title}" dengan estimasi jumlah minimal ${selectedService.moq} pcs.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 bg-[#111110] text-white text-sm font-medium text-center hover:bg-[#2A2A28] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                Konsultasi WhatsApp
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setActiveServiceSlug(null);
                  navigate('custom-order');
                }}
                className="flex-1 py-3 border border-[#111110] text-[#111110] text-sm font-medium hover:bg-[#ECECEB] transition-colors cursor-pointer"
              >
                Isi Form Custom Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
