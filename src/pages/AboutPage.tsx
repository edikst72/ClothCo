import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MEDIA } from '../config/media';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SmartImage } from '../components/common/SmartImage';

export const AboutPage: React.FC = () => {
  const { settings, navigate } = useStore();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'About Us' }]} />

      {/* Header Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end pb-12 border-b border-[#E0E0DC]">
        <div className="lg:col-span-7">
          <p className="text-xs font-medium text-[#5A5A56]">Tentang {settings.brandName}</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111110] [text-wrap:balance]">
            Menggabungkan presisi manufaktur garmen dengan estetika streetwear modern.
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="text-sm sm:text-base text-[#5A5A56] leading-relaxed">
            Didirikan pada 2016 sebagai workshop konveksi berskala kecil di Jakarta, {settings.brandName} kini berkembang menjadi rumah produksi pakaian terpadu yang melayani kebutuhan custom apparel korporat sekaligus merilis lini fashion ready stock.
          </p>
        </div>
      </div>

      {/* Workshop Editorial Banner */}
      <div className="mt-10 aspect-[16/9] max-h-[560px] w-full bg-[#ECECEB] overflow-hidden">
        <SmartImage
          src={MEDIA.workshop}
          alt="Fasilitas workshop produksi dan ruang inspeksi kain"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Vision, Mission, Story */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">
        <div>
          <p className="font-mono text-xs text-[#7A7A75] mb-2">01.</p>
          <h2 className="font-display text-xl font-semibold text-[#111110]">Latar Belakang</h2>
          <p className="mt-3 text-sm text-[#5A5A56] leading-relaxed">
            Banyak perusahaan dan komunitas kesulitan menemukan seragam yang tidak hanya kuat tetapi juga nyaman dan layak dipakai sehari-hari. Kami lahir untuk menjembatani celah antara konveksi massal tradisional dan kualitas brand ritel independen.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-[#7A7A75] mb-2">02.</p>
          <h2 className="font-display text-xl font-semibold text-[#111110]">Visi</h2>
          <p className="mt-3 text-sm text-[#5A5A56] leading-relaxed">
            Menjadi mitra produksi apparel dan brand fashion modern paling tepercaya di Indonesia yang dikenal karena presisi pola, ketepatan waktu, dan material berumur panjang.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-[#7A7A75] mb-2">03.</p>
          <h2 className="font-display text-xl font-semibold text-[#111110]">Misi</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#5A5A56] leading-relaxed">
            <li>&middot; Menyajikan standar jahitan ritel pada setiap pesanan custom maupun ready stock.</li>
            <li>&middot; Menyederhanakan proses pemesanan dari konsultasi bahan hingga pengiriman.</li>
            <li>&middot; Menjaga konsistensi kualitas lewat pengawasan 3 tahap di setiap batch.</li>
          </ul>
        </div>
      </div>

      {/* Production Scale Metrics */}
      <section className="mt-16 py-10 border-y border-[#E0E0DC] grid grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <p className="font-display text-3xl font-bold tabular-nums text-[#111110]">8.000+</p>
          <p className="text-xs text-[#5A5A56] mt-1">Kapasitas produksi pcs / bulan</p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold tabular-nums text-[#111110]">420+</p>
          <p className="text-xs text-[#5A5A56] mt-1">Klien perusahaan, instansi &amp; komunitas</p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold tabular-nums text-[#111110]">98,4%</p>
          <p className="text-xs text-[#5A5A56] mt-1">Tingkat ketepatan jadwal kirim</p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold tabular-nums text-[#111110]">35+</p>
          <p className="text-xs text-[#5A5A56] mt-1">Penjahit, pattern maker &amp; QC internal</p>
        </div>
      </section>

      {/* Quality Commitment Split */}
      <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="aspect-[4/3] bg-[#ECECEB] overflow-hidden">
          <SmartImage
            src={MEDIA.heroEditorial}
            alt="Tim fashion editorial dan showroom brand"
            objectPosition="70% 30%"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-5">
          <p className="text-xs font-medium text-[#5A5A56]">Komitmen Kualitas</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111110]">
            Setiap helai kain dan titik jahitan melalui verifikasi sebelum dikirim.
          </h2>
          <p className="text-sm text-[#5A5A56] leading-relaxed">
            Dari pemilihan gramasi bahan di awal, uji susut dan ketahanan warna, perakitan pola presisi, hingga pembersihan benang dan steam pressing akhir. Kami percaya pakaian yang baik adalah investasi citra jangka panjang bagi perusahaan maupun pemakainya.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('services')}
              className="px-6 py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              Eksplor Layanan Produksi
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-6 py-3 border border-[#111110] text-[#111110] text-sm font-medium hover:bg-[#ECECEB] transition-colors cursor-pointer"
            >
              Jadwalkan Kunjungan Workshop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
