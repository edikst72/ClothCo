import React, { useState } from 'react';
import { ArrowUpRight, Upload, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { buildWhatsAppUrl } from '../utils/format';
import type { CustomOrderInquiry } from '../types';

const GARMENT_TYPES = [
  'Seragam Perusahaan (Kemeja / Chore Jacket)',
  'Seragam Kerja Lapangan (PDL / Workwear)',
  'Seragam Komunitas & Organisasi',
  'Kemeja Kerja & Casual',
  'Kaos Polo Custom',
  'Kaos Komunitas / Heavyweight Tee',
  'Jaket Custom (Coach / Bomber / Varsity)',
  'Hoodie & Sweater / Crewneck',
  'Celana Kerja Custom',
  'Celana Casual / Cargo Pants',
  'Pakaian Promosi & Merchandise',
  'Bordir & Sablon Custom',
];

const FABRICS = [
  'Cotton Combed 20s (240gsm Heavyweight)',
  'Cotton Combed 24s / 30s',
  'Cotton Piqué / Lacoste CVC',
  'Cotton Fleece 330gsm / 420gsm',
  'American Drill / Japan Drill',
  'Heavy Cotton Twill 12oz',
  'Canvas Duck / Ripstop',
  'Oxford Cotton',
  'Butuh Rekomendasi Tim Produksi',
];

export const CustomOrderPage: React.FC = () => {
  const { settings, submitCustomOrder, navigate } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [organization, setOrganization] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [garmentType, setGarmentType] = useState(GARMENT_TYPES[0]);
  const [quantity, setQuantity] = useState(String(settings.defaultMoq));
  const [fabric, setFabric] = useState(FABRICS[0]);
  const [color, setColor] = useState('');
  const [sizeDetails, setSizeDetails] = useState('');
  const [description, setDescription] = useState('');
  const [designFileName, setDesignFileName] = useState('');
  const [designPreviewUrl, setDesignPreviewUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState<CustomOrderInquiry | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran file maksimal 5 MB.');
      return;
    }
    setErrorMsg('');
    setDesignFileName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setDesignPreviewUrl(typeof reader.result === 'string' ? reader.result : '');
      };
      reader.readAsDataURL(file);
    } else {
      setDesignPreviewUrl('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = parseInt(quantity, 10);
    if (!customerName.trim() || !whatsapp.trim() || !color.trim() || !description.trim()) {
      setErrorMsg('Mohon lengkapi nama, nomor WhatsApp, pilihan warna, dan deskripsi kebutuhan.');
      return;
    }
    if (Number.isNaN(qtyNum) || qtyNum < 1) {
      setErrorMsg('Jumlah pesanan harus berupa angka minimal 1.');
      return;
    }
    setErrorMsg('');

    const entry = submitCustomOrder({
      customerName: customerName.trim(),
      organization: organization.trim() || 'Personal / Brand',
      whatsapp: whatsapp.trim(),
      garmentType,
      quantity: qtyNum,
      fabric,
      color: color.trim(),
      sizeDetails: sizeDetails.trim() || 'Menyusul saat konsultasi',
      description: description.trim(),
      designFileName: designFileName || undefined,
      designPreviewUrl: designPreviewUrl || undefined,
    });
    setSubmitted(entry);
  };

  if (submitted) {
    const waMessage = [
      `Halo ${settings.brandName}, saya ingin melanjutkan konsultasi Custom Order:`,
      `Kode Referensi: ${submitted.referenceCode}`,
      `Nama: ${submitted.customerName} (${submitted.organization})`,
      `Jenis Pakaian: ${submitted.garmentType}`,
      `Jumlah: ${submitted.quantity} pcs`,
      `Bahan: ${submitted.fabric}`,
      `Warna: ${submitted.color}`,
      `Detail Ukuran: ${submitted.sizeDetails}`,
      `Catatan: ${submitted.description}`,
      submitted.designFileName ? `Lampiran Referensi: ${submitted.designFileName}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
        <div className="bg-white border border-[#E0E0DC] p-6 sm:p-10 space-y-6">
          <div className="pb-6 border-b border-[#E0E0DC]">
            <p className="text-xs font-medium text-[#3F4A3C]">Inquiry Berhasil Disimpan</p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111110]">
              Ringkasan Custom Order {submitted.referenceCode}
            </h1>
            <p className="mt-2 text-sm text-[#5A5A56] leading-relaxed">
              Permintaan Anda telah tercatat di sistem kami. Lanjutkan konsultasi melalui WhatsApp untuk mendapatkan estimasi harga, katalog warna kain, dan jadwal produksi.
            </p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#5A5A56]">Nama Pelanggan</dt>
              <dd className="font-medium text-[#111110]">{submitted.customerName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A5A56]">Perusahaan / Komunitas</dt>
              <dd className="font-medium text-[#111110]">{submitted.organization}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A5A56]">Nomor WhatsApp</dt>
              <dd className="font-mono text-[#111110]">{submitted.whatsapp}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A5A56]">Jenis Pakaian</dt>
              <dd className="font-medium text-[#111110]">{submitted.garmentType}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A5A56]">Jumlah Pesanan</dt>
              <dd className="font-mono font-semibold text-[#111110] tabular-nums">{submitted.quantity} pcs</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A5A56]">Pilihan Bahan</dt>
              <dd className="font-medium text-[#111110]">{submitted.fabric}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A5A56]">Pilihan Warna</dt>
              <dd className="font-medium text-[#111110]">{submitted.color}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5A5A56]">Detail Ukuran</dt>
              <dd className="font-medium text-[#111110]">{submitted.sizeDetails}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#5A5A56]">Deskripsi Kebutuhan</dt>
              <dd className="text-[#2A2A28] mt-1 leading-relaxed">{submitted.description}</dd>
            </div>
            {submitted.designFileName && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#5A5A56] mb-1.5">Referensi Desain ({submitted.designFileName})</dt>
                {submitted.designPreviewUrl && (
                  <img
                    src={submitted.designPreviewUrl}
                    alt="Referensi desain pelanggan"
                    className="max-h-48 border border-[#E0E0DC] object-contain bg-[#F8F8F7] p-2"
                  />
                )}
              </div>
            )}
          </dl>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <a
              href={buildWhatsAppUrl(settings.whatsappNumber, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3.5 bg-[#111110] text-white text-sm font-medium text-center hover:bg-[#2A2A28] inline-flex items-center justify-center gap-2"
            >
              Lanjut Konsultasi via WhatsApp
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmitted(null);
                setDescription('');
                setColor('');
                setDesignFileName('');
                setDesignPreviewUrl('');
              }}
              className="flex-1 py-3.5 border border-[#111110] text-[#111110] text-sm font-medium hover:bg-[#ECECEB] cursor-pointer"
            >
              Buat Inquiry Baru
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate('services')}
            className="text-xs text-[#5A5A56] hover:text-[#111110] block mx-auto cursor-pointer"
          >
            Kembali ke Layanan Produksi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'Services', page: 'services' }, { label: 'Custom Order' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-4 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#5A5A56]">Form Pemesanan Produksi</p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111110]">
              Custom Apparel Inquiry
            </h1>
            <p className="mt-3 text-sm text-[#5A5A56] leading-relaxed">
              Isi spesifikasi kebutuhan produksi Anda. Setelah terkirim, Anda akan mendapatkan ringkasan rapi beserta tombol langsung ke WhatsApp tim produksi kami.
            </p>
          </div>

          <div className="pt-6 border-t border-[#E0E0DC] space-y-3 text-xs text-[#5A5A56]">
            <p className="font-semibold text-[#111110]">Panduan Singkat</p>
            <p>&middot; MOQ standar mulai dari {settings.defaultMoq} pcs per model.</p>
            <p>&middot; Lampirkan sketsa, mockup, atau foto referensi (PNG, JPG, PDF, maks 5 MB).</p>
            <p>&middot; Respon estimasi harga dalam 1 hari kerja.</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-[#E0E0DC] p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">1. Nama Pelanggan *</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">2. Nama Perusahaan / Komunitas</label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Opsional"
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">3. Nomor WhatsApp *</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">4. Jenis Pakaian *</label>
              <select
                value={garmentType}
                onChange={(e) => setGarmentType(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] bg-white text-sm focus:border-[#111110] outline-none"
              >
                {GARMENT_TYPES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">5. Jumlah Pesanan (pcs) *</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm font-mono tabular-nums focus:border-[#111110] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">6. Pilihan Bahan *</label>
              <select
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] bg-white text-sm focus:border-[#111110] outline-none"
              >
                {FABRICS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">7. Pilihan Warna *</label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="Contoh: Slate Grey & Hitam"
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">8. Detail Ukuran</label>
              <input
                type="text"
                value={sizeDetails}
                onChange={(e) => setSizeDetails(e.target.value)}
                placeholder="Contoh: S:5, M:10, L:10, XL:5"
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#111110] mb-1.5">9. Deskripsi Kebutuhan *</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan posisi bordir/sablon, detail model saku/kerah, target tanggal pengiriman, atau catatan khusus lainnya."
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none resize-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#111110] mb-1.5">10. Upload Referensi Desain (Opsional)</label>
              <label className="flex flex-col items-center justify-center border border-dashed border-[#B6B6AF] bg-[#F8F8F7] px-4 py-6 text-center cursor-pointer hover:border-[#111110] transition-colors">
                <Upload className="w-5 h-5 text-[#5A5A56] mb-2" />
                <span className="text-xs font-medium text-[#111110]">
                  {designFileName ? `File dipilih: ${designFileName}` : 'Klik untuk unggah gambar atau PDF referensi (maks 5 MB)'}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              {designPreviewUrl && (
                <div className="mt-3 relative inline-block">
                  <img
                    src={designPreviewUrl}
                    alt="Preview referensi desain"
                    className="h-28 border border-[#E0E0DC] object-contain bg-white p-1"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setDesignFileName('');
                      setDesignPreviewUrl('');
                    }}
                    aria-label="Hapus file"
                    className="absolute -top-2 -right-2 w-6 h-6 bg-[#111110] text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-3.5 bg-[#111110] text-white text-sm font-semibold hover:bg-[#2A2A28] transition-colors cursor-pointer"
            >
              Kirim Custom Order &amp; Lihat Ringkasan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
