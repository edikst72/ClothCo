import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SmartImage } from '../components/common/SmartImage';
import { PAYMENT_OPTIONS, SHIPPING_OPTIONS } from '../config/integrations';
import { buildWhatsAppUrl, formatIDR } from '../utils/format';
import type { OrderRecord } from '../types';

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotal, settings, currentUser, placeOrder, navigate } = useStore();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [postalCode, setPostalCode] = useState(currentUser?.postalCode || '');
  const [notes, setNotes] = useState('');
  const [shippingId, setShippingId] = useState(SHIPPING_OPTIONS[0].id);
  const [paymentId, setPaymentId] = useState(PAYMENT_OPTIONS[0].id);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const selectedShipping = SHIPPING_OPTIONS.find((s) => s.id === shippingId) ?? SHIPPING_OPTIONS[0];
  const selectedPayment = PAYMENT_OPTIONS.find((p) => p.id === paymentId) ?? PAYMENT_OPTIONS[0];
  const qualifiesFreeShip =
    selectedShipping.id === 'jne-reg' && cartSubtotal >= settings.freeShippingThreshold;
  const shippingCost = qualifiesFreeShip ? 0 : selectedShipping.estimatedRate;
  const total = cartSubtotal + shippingCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setErrorMsg('Mohon lengkapi nama, nomor WhatsApp/telepon, alamat lengkap, dan kota pengiriman.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMsg('Format email tidak valid.');
      return;
    }
    setErrorMsg('');

    const order = placeOrder({
      customerId: currentUser?.id,
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      shippingAddress: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      shippingCourier: selectedShipping.courier,
      shippingService: selectedShipping.service,
      shippingCost,
      paymentProvider: selectedPayment.provider,
      paymentMethod: selectedPayment.label,
      notes: notes.trim(),
      items: cart.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        colorName: item.colorName,
        size: item.size,
        quantity: item.quantity,
        unitPrice: item.price,
        subtotal: item.price * item.quantity,
      })),
      subtotal: cartSubtotal,
      total,
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    const waText = [
      `Halo ${settings.brandName}, saya baru saja membuat draft pesanan:`,
      `No. Pesanan: ${confirmedOrder.orderNumber}`,
      `Nama: ${confirmedOrder.customerName}`,
      `Kurir: ${confirmedOrder.shippingCourier} (${confirmedOrder.shippingService})`,
      `Metode: ${confirmedOrder.paymentMethod}`,
      `Total Estimasi: ${formatIDR(confirmedOrder.total)}`,
      '',
      'Mohon bantu konfirmasi ongkir aktual dan instruksi pembayaran resmi.',
    ].join('\n');

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
        <div className="bg-white border border-[#E0E0DC] p-6 sm:p-10 space-y-6">
          <div className="pb-6 border-b border-[#E0E0DC]">
            <p className="text-xs font-medium text-[#3F4A3C]">
              Draft Pesanan Dicatat &middot; Belum Dibayar
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111110]">
              Pesanan {confirmedOrder.orderNumber}
            </h1>
            <p className="mt-2 text-sm text-[#5A5A56] leading-relaxed">
              Transaksi pembayaran online <strong>belum diproses otomatis</strong> karena backend payment gateway ({confirmedOrder.paymentProvider === 'manual_transfer' ? 'Invoice Manual' : confirmedOrder.paymentProvider.toUpperCase()}) belum diaktifkan pada mode preview ini. Silakan lanjutkan konfirmasi melalui WhatsApp atau lihat riwayat di halaman Akun.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <h2 className="font-semibold text-[#111110] mb-1.5">Penerima &amp; Alamat</h2>
              <p className="text-[#5A5A56] leading-relaxed">
                {confirmedOrder.customerName} ({confirmedOrder.customerPhone})<br />
                {confirmedOrder.shippingAddress}<br />
                {confirmedOrder.city} {confirmedOrder.postalCode}
              </p>
            </div>
            <div>
              <h2 className="font-semibold text-[#111110] mb-1.5">Pengiriman &amp; Pembayaran</h2>
              <p className="text-[#5A5A56] leading-relaxed">
                {confirmedOrder.shippingCourier} &mdash; {confirmedOrder.shippingService}<br />
                {confirmedOrder.paymentMethod}<br />
                Status: <strong className="text-[#111110]">{confirmedOrder.paymentStatus}</strong>
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E0E0DC] space-y-2">
            {confirmedOrder.items.map((it) => (
              <div key={`${it.productId}-${it.size}-${it.colorName}`} className="flex justify-between text-sm">
                <span className="text-[#2A2A28]">
                  {it.productName} ({it.colorName}, {it.size}) &times; {it.quantity}
                </span>
                <span className="font-mono tabular-nums text-[#111110]">{formatIDR(it.subtotal)}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm pt-2 border-t border-[#E0E0DC]">
              <span className="text-[#5A5A56]">Estimasi Ongkir</span>
              <span className="font-mono tabular-nums">{shippingCost === 0 ? 'Gratis' : formatIDR(confirmedOrder.shippingCost)}</span>
            </div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-[#111110]">
              <span>Total Estimasi</span>
              <span className="font-mono tabular-nums">{formatIDR(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <a
              href={buildWhatsAppUrl(settings.whatsappNumber, waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3.5 bg-[#111110] text-white text-sm font-medium text-center hover:bg-[#2A2A28] inline-flex items-center justify-center gap-2"
            >
              Konfirmasi via WhatsApp
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => navigate('account')}
              className="flex-1 py-3.5 border border-[#111110] text-[#111110] text-sm font-medium hover:bg-[#ECECEB] cursor-pointer"
            >
              Lihat Riwayat Pesanan
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#111110]">Keranjang Anda Kosong</h1>
        <p className="mt-2 text-sm text-[#5A5A56]">Tambahkan produk ke keranjang terlebih dahulu sebelum checkout.</p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="mt-6 px-6 py-3 bg-[#111110] text-white text-sm font-medium cursor-pointer"
        >
          Kembali ke Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <Breadcrumb items={[{ label: 'Shop', page: 'shop' }, { label: 'Checkout' }]} />

      <div className="flex items-center justify-between pb-6 border-b border-[#E0E0DC]">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#111110]">Checkout</h1>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="text-xs font-medium text-[#5A5A56] hover:text-[#111110] inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Lanjut Belanja
        </button>
      </div>

      {/* Honest integration disclosure */}
      <div className="mt-6 bg-[#ECECEB] border border-[#D4D4CE] px-4 py-3.5 flex items-start gap-3 text-xs text-[#2A2A28]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#111110]" />
        <p className="leading-relaxed">
          <strong>Catatan Integrasi Backend:</strong> Tarif pengiriman (RajaOngkir / Biteship) dan metode pembayaran online (Midtrans / Xendit) telah disiapkan arsitekturnya, namun pada mode preview frontend ini pesanan akan dicatat sebagai <em>Draft / Menunggu Konfirmasi Pembayaran</em> tanpa memproses tagihan palsu.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Customer Data */}
          <section className="bg-white border border-[#E0E0DC] p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#111110]">1. Data Pelanggan &amp; Alamat Pengiriman</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Nama Lengkap *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                  placeholder="Nama penerima"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                  placeholder="nama@email.com"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Nomor WhatsApp / Telepon *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                  placeholder="0812xxxxxxxx"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Alamat Lengkap *</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none resize-none"
                  placeholder="Nama jalan, nomor rumah/gedung, kecamatan"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Kota / Kabupaten *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                  placeholder="Jakarta Selatan"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Kode Pos</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                  placeholder="12240"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#111110] mb-1.5">Catatan Pesanan (Opsional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D4CE] text-sm focus:border-[#111110] outline-none"
                  placeholder="Contoh: Packing kado atau catatan pengiriman"
                />
              </div>
            </div>
          </section>

          {/* Shipping */}
          <section className="bg-white border border-[#E0E0DC] p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#111110]">2. Metode Pengiriman</h2>
            <div className="space-y-2.5">
              {SHIPPING_OPTIONS.map((opt) => {
                const free = opt.id === 'jne-reg' && cartSubtotal >= settings.freeShippingThreshold;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start justify-between gap-4 p-4 border cursor-pointer transition-colors ${
                      shippingId === opt.id ? 'border-[#111110] bg-[#F8F8F7]' : 'border-[#E0E0DC] hover:border-[#9B9B96]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingId === opt.id}
                        onChange={() => setShippingId(opt.id)}
                        className="mt-1 accent-[#111110]"
                      />
                      <div>
                        <p className="text-sm font-medium text-[#111110]">
                          {opt.courier} &mdash; {opt.service}
                        </p>
                        <p className="text-xs text-[#5A5A56] mt-0.5">
                          Estimasi {opt.eta} &middot; Provider backend: {opt.provider.toUpperCase()}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-medium tabular-nums text-[#111110] whitespace-nowrap">
                      {free ? 'Gratis' : formatIDR(opt.estimatedRate)}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Payment */}
          <section className="bg-white border border-[#E0E0DC] p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#111110]">3. Metode Pembayaran</h2>
            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`block p-4 border cursor-pointer transition-colors ${
                    paymentId === opt.id ? 'border-[#111110] bg-[#F8F8F7]' : 'border-[#E0E0DC] hover:border-[#9B9B96]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentId === opt.id}
                      onChange={() => setPaymentId(opt.id)}
                      className="mt-1 accent-[#111110]"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111110]">{opt.label}</p>
                      <p className="text-xs text-[#5A5A56] mt-1 leading-relaxed">{opt.description}</p>
                      <p className="text-[11px] font-mono text-[#6B6B66] mt-1.5">
                        {opt.channels.join(' · ')}
                      </p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E0E0DC] p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-[#111110]">Ringkasan Pesanan</h2>
          <div className="divide-y divide-[#E0E0DC] max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.key} className="py-3 flex gap-3">
                <SmartImage
                  src={item.imageUrl}
                  alt={item.productName}
                  cssFilter={item.imageFilter}
                  className="w-14 h-16 bg-[#ECECEB] object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#111110] line-clamp-1">{item.productName}</p>
                  <p className="text-xs text-[#5A5A56]">
                    {item.colorName} &middot; {item.size} &middot; &times;{item.quantity}
                  </p>
                  <p className="mt-1 text-xs font-mono tabular-nums font-medium text-[#111110]">
                    {formatIDR(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E0E0DC] space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#5A5A56]">Subtotal</span>
              <span className="font-mono tabular-nums">{formatIDR(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A5A56]">Estimasi Ongkir</span>
              <span className="font-mono tabular-nums">
                {shippingCost === 0 ? 'Gratis' : formatIDR(shippingCost)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#111110] text-base font-bold">
              <span>Total Estimasi</span>
              <span className="font-mono tabular-nums">{formatIDR(total)}</span>
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-[#111110] text-white text-sm font-semibold hover:bg-[#2A2A28] transition-colors cursor-pointer"
          >
            Buat Draft Pesanan &amp; Lanjut Konfirmasi
          </button>
          <p className="text-[11px] text-[#6B6B66] leading-relaxed text-center">
            Tidak ada penagihan otomatis. Pembayaran aktual diproses setelah backend gateway aktif atau verifikasi invoice resmi.
          </p>
        </aside>
      </form>
    </div>
  );
};
