import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../utils/format';

export const Footer: React.FC = () => {
  const { settings, navigate } = useStore();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo ${settings.brandName}, saya ingin berkonsultasi mengenai produk & layanan custom apparel.`
  );

  return (
    <footer className="bg-[#111110] text-[#F8F8F7] border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div>
            <p className="font-display text-xl font-bold tracking-tight text-white">
              {settings.brandName}
            </p>
            <p className="mt-3 text-sm text-[#B8B8B2] leading-relaxed max-w-xs">
              {settings.heroSubheadline} Produksi konveksi modern, seragam perusahaan, dan koleksi streetwear ready stock.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-white border-b border-white/40 pb-1 hover:border-white transition-colors"
            >
              Konsultasi via WhatsApp
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-[#B8B8B2] mb-4">Navigasi</h3>
            <ul className="space-y-2.5 text-sm text-[#E6E6E2]">
              <li><button onClick={() => navigate('home')} className="hover:text-white transition-colors cursor-pointer">Home</button></li>
              <li><button onClick={() => navigate('about')} className="hover:text-white transition-colors cursor-pointer">About Us</button></li>
              <li><button onClick={() => navigate('services')} className="hover:text-white transition-colors cursor-pointer">Services</button></li>
              <li><button onClick={() => navigate('shop')} className="hover:text-white transition-colors cursor-pointer">Shop Online</button></li>
              <li><button onClick={() => navigate('portfolio')} className="hover:text-white transition-colors cursor-pointer">Portfolio</button></li>
              <li><button onClick={() => navigate('contact')} className="hover:text-white transition-colors cursor-pointer">Contact</button></li>
            </ul>
          </div>

          {/* Layanan & Portal */}
          <div>
            <h3 className="text-xs font-semibold text-[#B8B8B2] mb-4">Layanan &amp; Akses</h3>
            <ul className="space-y-2.5 text-sm text-[#E6E6E2]">
              <li><button onClick={() => navigate('custom-order')} className="hover:text-white transition-colors cursor-pointer">Form Custom Apparel</button></li>
              <li><button onClick={() => navigate('shop', { category: 'Workwear' })} className="hover:text-white transition-colors cursor-pointer">Workwear Collection</button></li>
              <li><button onClick={() => navigate('shop', { category: 'Jacket' })} className="hover:text-white transition-colors cursor-pointer">Jackets &amp; Outerwear</button></li>
              <li><button onClick={() => navigate('account')} className="hover:text-white transition-colors cursor-pointer">Riwayat Pesanan</button></li>
              <li><button onClick={() => navigate('admin')} className="hover:text-white transition-colors cursor-pointer">Admin Dashboard</button></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold text-[#B8B8B2] mb-4">Workshop &amp; Kontak</h3>
            <div className="space-y-2.5 text-sm text-[#E6E6E2] leading-relaxed">
              <p>{settings.address}<br />{settings.city}</p>
              <p className="font-mono text-xs text-[#C7C7C0]">{settings.email}</p>
              <p className="text-xs text-[#B8B8B2] pt-1">{settings.operationalHours}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#9C9C95]">
          <p>&copy; {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>Modern Industrial Fashion &middot; Ready Stock &amp; Custom Garment Production</p>
        </div>
      </div>
    </footer>
  );
};
