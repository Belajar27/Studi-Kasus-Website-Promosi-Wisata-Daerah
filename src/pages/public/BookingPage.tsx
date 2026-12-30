import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { QrCode, Building2, Loader2, ArrowLeft } from 'lucide-react';
import {
  createUserTransaction,
  fetchActivePaymentMethods,
  fetchDestinations,
} from '../../services/api';
import { useVisitorAuth } from '../../hooks/useVisitorAuth';
import { useToast } from '../../hooks/useToast';
import { formatRupiah } from '../../lib/format';
import type { Destination, PaymentMethod } from '../../types';

export function BookingPage() {
  const { visitor, loading: authLoading } = useVisitorAuth();
  const { showError, showSuccess } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const todayISO = new Date().toISOString().slice(0, 10);
  const preselectedDest = Number.parseInt(searchParams.get('destinasi') || '0', 10);

  const [destinationId, setDestinationId] = useState<number>(preselectedDest || 0);
  const [paymentMethodId, setPaymentMethodId] = useState<number>(0);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [visitDate, setVisitDate] = useState(todayISO);
  const [quantity, setQuantity] = useState(1);
  const [customerNote, setCustomerNote] = useState('');

  useEffect(() => {
    Promise.all([fetchDestinations(), fetchActivePaymentMethods()])
      .then(([dests, pms]) => {
        setDestinations(dests);
        setMethods(pms);
        if (preselectedDest && dests.some((d) => d.id === preselectedDest)) {
          setDestinationId(preselectedDest);
        } else if (dests[0]) {
          setDestinationId(dests[0].id);
        }
        if (pms[0]) setPaymentMethodId(pms[0].id);
      })
      .catch((err) => showError(err instanceof Error ? err.message : 'Gagal memuat data pemesanan.'))
      .finally(() => setLoading(false));
  }, [preselectedDest]);

  useEffect(() => {
    if (visitor) {
      setBuyerName((prev) => prev || visitor.fullName);
      setBuyerPhone((prev) => prev || visitor.phone);
    }
  }, [visitor]);

  const selectedDest = destinations.find((d) => d.id === destinationId) ?? null;
  const selectedMethod = methods.find((m) => m.id === paymentMethodId) ?? null;
  const totalEstimate = selectedDest ? selectedDest.ticketPrice * quantity : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!visitor) {
      navigate(`/masuk?next=${encodeURIComponent(`/pesan${destinationId ? `?destinasi=${destinationId}` : ''}`)}`);
      return;
    }
    if (!selectedDest || !selectedMethod) {
      showError('Pilih destinasi dan metode pembayaran terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    try {
      const trx = await createUserTransaction({
        destinationId: selectedDest.id,
        paymentMethodId: selectedMethod.id,
        buyerName,
        buyerPhone,
        visitDate,
        quantity,
        customerNote,
      });
      showSuccess('Pesanan berhasil dibuat. Silakan selesaikan pembayaran.');
      navigate(`/pesanan/${trx.invoiceCode}`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal membuat pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16">
        <div className="h-96 rounded-2xl bg-[#F7F3EA] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F7F3EA] border-b border-[#E2DDD0]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 space-y-3">
          <Link
            to="/destinasi"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525E52] hover:text-[#244B35]"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Destinasi
          </Link>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#202820]">
            Pesan Tiket Kunjungan
          </h1>
          <p className="text-sm text-[#525E52] max-w-2xl">
            Pilih destinasi, tentukan tanggal kunjungan, dan bayar dengan Barcode QRIS atau Transfer Bank resmi Desa Wisata Nusantara.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {!visitor && (
          <div className="mb-8 p-5 rounded-2xl border border-[#244B35]/30 bg-[#F7F3EA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#202820]">
                Masuk terlebih dahulu untuk memesan tiket
              </p>
              <p className="text-xs text-[#525E52] mt-0.5">
                Akun digunakan untuk menyimpan kode pesanan dan mengunggah bukti pembayaran Anda.
              </p>
            </div>
            <Link
              to={`/masuk?next=${encodeURIComponent(`/pesan${destinationId ? `?destinasi=${destinationId}` : ''}`)}`}
              className="px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] whitespace-nowrap shrink-0 text-center"
            >
              Masuk Akun
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl border border-[#E2DDD0] space-y-4">
              <h2 className="font-sans text-base font-semibold text-[#202820]">
                1. Data Kunjungan
              </h2>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Pilih Destinasi</label>
                <select
                  required
                  value={destinationId}
                  onChange={(e) => setDestinationId(Number.parseInt(e.target.value, 10))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {formatRupiah(d.ticketPrice)} / orang
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Tanggal Kunjungan</label>
                  <input
                    type="date"
                    required
                    min={todayISO}
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Jumlah Tiket</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={200}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, Number.parseInt(e.target.value || '1', 10)))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Nama Pemesan</label>
                  <input
                    required
                    minLength={2}
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Nama lengkap"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Nomor WhatsApp / HP</label>
                  <input
                    required
                    minLength={8}
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Catatan (Opsional)</label>
                <textarea
                  rows={2}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Contoh: Perkiraan tiba pukul 09.00 WIB"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-[#E2DDD0] space-y-4">
              <h2 className="font-sans text-base font-semibold text-[#202820]">
                2. Pilih Metode Pembayaran
              </h2>
              {methods.length === 0 ? (
                <p className="text-sm text-[#525E52]">
                  Metode pembayaran belum tersedia. Hubungi admin desa.
                </p>
              ) : (
                <div className="space-y-3">
                  {methods.map((pm) => {
                    const selected = pm.id === paymentMethodId;
                    return (
                      <label
                        key={pm.id}
                        className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#244B35] bg-[#F7F3EA]'
                            : 'border-[#E2DDD0] hover:bg-[#F7F3EA]/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={selected}
                          onChange={() => setPaymentMethodId(pm.id)}
                          className="mt-1 accent-[#244B35]"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            {pm.type === 'qris' ? (
                              <QrCode className="w-4 h-4 text-[#244B35] shrink-0" />
                            ) : (
                              <Building2 className="w-4 h-4 text-[#244B35] shrink-0" />
                            )}
                            <span className="text-sm font-semibold text-[#202820]">{pm.name}</span>
                          </div>
                          <p className="text-xs text-[#525E52] mt-1">
                            {pm.type === 'qris' ? 'Pembayaran Barcode / QRIS' : 'Transfer Bank'} ·{' '}
                            {pm.providerName}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#F7F3EA] rounded-2xl border border-[#E2DDD0] p-6 space-y-5">
            <h2 className="font-sans text-base font-semibold text-[#202820]">
              Ringkasan Pemesanan
            </h2>
            <div className="space-y-3 text-sm border-b border-[#E2DDD0] pb-4">
              <div className="flex justify-between gap-4">
                <span className="text-[#525E52]">Destinasi</span>
                <span className="font-medium text-right text-[#202820]">
                  {selectedDest?.name || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#525E52]">Harga Satuan</span>
                <span className="tabular-nums text-[#202820]">
                  {selectedDest ? formatRupiah(selectedDest.ticketPrice) : '-'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#525E52]">Jumlah Tiket</span>
                <span className="tabular-nums text-[#202820]">{quantity} orang</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#525E52]">Metode Bayar</span>
                <span className="text-right font-medium text-[#202820]">
                  {selectedMethod?.name || '-'}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#202820]">Total Pembayaran</span>
              <span className="font-display text-2xl font-semibold text-[#244B35] tabular-nums">
                {formatRupiah(totalEstimate)}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || methods.length === 0 || !selectedDest}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#244B35] text-white text-sm font-semibold hover:bg-[#193626] disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{visitor ? 'Lanjut ke Pembayaran' : 'Masuk & Pesan Tiket'}</span>
            </button>
          </aside>
        </form>
      </section>
    </div>
  );
}
