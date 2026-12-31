import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { buildWhatsAppUrl } from '../utils/format';

export const ContactPage: React.FC = () => {
  const { settings, submitContactMessage } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) {
      setErrorMsg('Mohon isi nama, alamat email yang valid, dan isi pesan Anda.');
      return;
    }
    setErrorMsg('');
    submitContactMessage({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim() || 'Pertanyaan Umum',
      message: message.trim(),
    });
    setSent(true);
    setName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'Contact' }]} />

      <div className="max-w-2xl pb-8 border-b border-[#E0E0DC]">
        <p className="text-xs font-medium text-[#5A5A56]">Hubungi Kami</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111110]">
          Workshop, Showroom &amp; Konsultasi
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#5A5A56] leading-relaxed">
          Kunjungi studio kami untuk melihat langsung katalog bahan, sampel bordir/sablon, atau berdiskusi mengenai kebutuhan produksi pakaian perusahaan Anda.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Info Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-5 divide-y divide-[#E0E0DC]">
            <div>
              <p className="text-xs font-semibold text-[#5A5A56]">Alamat Perusahaan</p>
              <p className="mt-1.5 text-sm text-[#111110] leading-relaxed">
                {settings.address}<br />
                {settings.city}
              </p>
            </div>
            <div className="pt-5">
              <p className="text-xs font-semibold text-[#5A5A56]">WhatsApp</p>
              <a
                href={buildWhatsAppUrl(settings.whatsappNumber, `Halo ${settings.brandName}, saya ingin bertanya.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-sm text-[#111110] hover:underline"
              >
                +{settings.whatsappNumber}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="pt-5">
              <p className="text-xs font-semibold text-[#5A5A56]">Email &amp; Instagram</p>
              <p className="mt-1.5 font-mono text-sm text-[#111110]">{settings.email}</p>
              <p className="mt-1 text-sm text-[#5A5A56]">{settings.instagramHandle}</p>
            </div>
            <div className="pt-5">
              <p className="text-xs font-semibold text-[#5A5A56]">Jam Operasional</p>
              <p className="mt-1.5 text-sm text-[#111110]">{settings.operationalHours}</p>
            </div>
          </div>

          <div className="aspect-[16/10] w-full bg-[#ECECEB] border border-[#E0E0DC] overflow-hidden">
            <iframe
              title="Lokasi Workshop di Google Maps"
              src={settings.mapsEmbedUrl}
              className="w-full h-full border-0 grayscale contrast-[0.95]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Form Column */}
        <div className="lg:col-span-7 bg-white border border-[#E0E0DC] p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-[#111110]">Kirim Pesan</h2>
          <p className="mt-1 text-xs text-[#5A5A56]">
            Kami akan merespons pesan melalui email atau WhatsApp pada jam kerja.
          </p>

          {sent && (
            <div className="mt-5 p-4 bg-[#F2F5F1] border border-[#CBD5C8] text-xs text-[#263623]">
              Terima kasih! Pesan Anda berhasil dikirim dan tersimpan untuk ditindaklanjuti oleh tim kami.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Nama *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Nomor WhatsApp</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Subjek</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Contoh: Jadwal Kunjungan Workshop"
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111110] mb-1.5">Pesan *</label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none resize-none"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="px-7 py-3 bg-[#111110] text-white text-sm font-medium hover:bg-[#2A2A28] transition-colors cursor-pointer"
            >
              Kirim Pesan
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
