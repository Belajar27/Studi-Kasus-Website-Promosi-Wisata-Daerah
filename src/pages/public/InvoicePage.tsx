import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Clock,
  Upload,
  Loader2,
  XCircle,
} from 'lucide-react';
import {
  cancelUserTransaction,
  fetchUserTransaction,
  submitPaymentProof,
  uploadVisitorProofImage,
} from '../../services/api';
import { useVisitorAuth } from '../../hooks/useVisitorAuth';
import { useToast } from '../../hooks/useToast';
import { formatRupiah, formatShortDate } from '../../lib/format';
import type { Transaction, TransactionStatus } from '../../types';
import { QrCodeDisplay } from '../../components/common/QrCodeDisplay';
import { SafeImage } from '../../components/common/SafeImage';

const STATUS_INFO: Record<TransactionStatus, { label: string; desc: string; tone: string }> = {
  pending: {
    label: 'Menunggu Pembayaran',
    desc: 'Silakan selesaikan pembayaran lalu unggah bukti transaksi Anda.',
    tone: 'text-[#8B6A2B]',
  },
  waiting_verification: {
    label: 'Menunggu Verifikasi Admin',
    desc: 'Bukti pembayaran telah kami terima dan sedang diperiksa oleh pengelola desa.',
    tone: 'text-[#244B35]',
  },
  paid: {
    label: 'Pembayaran Lunas',
    desc: 'Tiket Anda sudah terverifikasi. Tunjukkan kode pesanan ini saat tiba di gerbang desa.',
    tone: 'text-[#244B35]',
  },
  cancelled: {
    label: 'Dibatalkan',
    desc: 'Pesanan ini telah dibatalkan.',
    tone: 'text-[#9F2B2B]',
  },
};

export function InvoicePage() {
  const { invoiceCode } = useParams();
  const { visitor, loading: authLoading } = useVisitorAuth();
  const { showSuccess, showError } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [trx, setTrx] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!visitor || !invoiceCode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchUserTransaction(invoiceCode)
      .then(setTrx)
      .catch((err) => setError(err instanceof Error ? err.message : 'Pesanan tidak ditemukan.'))
      .finally(() => setLoading(false));
  }, [invoiceCode, visitor, authLoading]);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showSuccess(`${label} disalin ke clipboard.`);
    } catch {
      showError('Gagal menyalin teks.');
    }
  };

  const handleUploadProof = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !trx) return;
    setUploading(true);
    try {
      const url = await uploadVisitorProofImage(file);
      const updated = await submitPaymentProof(trx.invoiceCode, { proofImageUrl: url });
      setTrx(updated);
      showSuccess('Bukti pembayaran terkirim. Admin akan segera memverifikasi.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal mengunggah bukti pembayaran.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleCancel = async () => {
    if (!trx) return;
    setCancelling(true);
    try {
      const updated = await cancelUserTransaction(trx.invoiceCode);
      setTrx(updated);
      showSuccess('Pesanan berhasil dibatalkan.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal membatalkan pesanan.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-16">
        <div className="h-96 rounded-2xl bg-[#F7F3EA] animate-pulse" />
      </div>
    );
  }

  if (!visitor) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center space-y-4">
        <h1 className="text-2xl font-semibold">Masuk untuk Melihat Pesanan</h1>
        <p className="text-sm text-[#525E52]">
          Silakan masuk dengan akun Google yang digunakan saat memesan tiket.
        </p>
        <Link
          to={`/masuk?next=${encodeURIComponent(`/pesanan/${invoiceCode}`)}`}
          className="inline-flex px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium"
        >
          Masuk Akun
        </Link>
      </div>
    );
  }

  if (error || !trx) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center space-y-4">
        <h1 className="text-2xl font-semibold">Pesanan Tidak Ditemukan</h1>
        <p className="text-sm text-[#525E52]">{error}</p>
        <Link
          to="/akun"
          className="inline-flex px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium"
        >
          Kembali ke Akun Saya
        </Link>
      </div>
    );
  }

  const info = STATUS_INFO[trx.status];

  return (
    <div className="bg-[#F7F3EA]/45 min-h-[80vh] py-10 sm:py-14 px-5 sm:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to="/akun"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525E52] hover:text-[#244B35]"
        >
          <ArrowLeft className="w-4 h-4" /> Riwayat Pesanan
        </Link>

        {/* Header Card */}
        <div className="bg-white rounded-2xl border border-[#E2DDD0] p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E2DDD0]">
            <div>
              <p className="text-xs text-[#525E52]">Kode Invoice</p>
              <div className="mt-1 flex items-center gap-2">
                <h1 className="font-mono text-xl sm:text-2xl font-semibold text-[#202820] tabular-nums">
                  {trx.invoiceCode}
                </h1>
                <button
                  type="button"
                  onClick={() => handleCopy(trx.invoiceCode, 'Kode invoice')}
                  className="p-1.5 rounded-lg hover:bg-[#F7F3EA] text-[#525E52]"
                  aria-label="Salin kode invoice"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#525E52] mt-1 tabular-nums">
                Dibuat {formatShortDate(trx.createdAt)}
              </p>
            </div>

            <div className="sm:text-right">
              <div className={`inline-flex items-center gap-1.5 text-sm font-semibold ${info.tone}`}>
                {trx.status === 'paid' && <CheckCircle2 className="w-4 h-4" />}
                {trx.status === 'cancelled' && <XCircle className="w-4 h-4" />}
                {(trx.status === 'pending' || trx.status === 'waiting_verification') && (
                  <Clock className="w-4 h-4" />
                )}
                <span>{info.label}</span>
              </div>
              <p className="text-xs text-[#525E52] mt-1 max-w-[240px]">{info.desc}</p>
            </div>
          </div>

          {/* Booking Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#525E52]">Destinasi</p>
              <p className="font-medium text-[#202820] mt-0.5">{trx.destinationName}</p>
            </div>
            <div>
              <p className="text-xs text-[#525E52]">Tanggal Kunjungan</p>
              <p className="font-medium text-[#202820] mt-0.5 tabular-nums">{trx.visitDate}</p>
            </div>
            <div>
              <p className="text-xs text-[#525E52]">Pemesan</p>
              <p className="font-medium text-[#202820] mt-0.5">
                {trx.buyerName} · {trx.buyerPhone}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525E52]">Jumlah & Total</p>
              <p className="font-display text-xl font-semibold text-[#244B35] tabular-nums">
                {formatRupiah(trx.totalAmount)}{' '}
                <span className="font-sans text-xs font-normal text-[#525E52]">
                  ({trx.quantity} tiket)
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Payment Method Instructions (QRIS Barcode / Transfer) */}
        {trx.status !== 'cancelled' && (
          <div className="bg-white rounded-2xl border border-[#E2DDD0] p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#244B35]">
                {trx.paymentType === 'qris' ? 'Pembayaran Barcode / QRIS' : 'Transfer Bank'}
              </p>
              <h2 className="text-xl font-semibold text-[#202820] mt-0.5">
                {trx.paymentMethodName}
              </h2>
            </div>

            {trx.paymentType === 'qris' ? (
              <div className="flex flex-col items-center text-center gap-4 py-4">
                <QrCodeDisplay
                  barcodeImageUrl={trx.paymentBarcodeSnapshot}
                  qrPayload={
                    trx.paymentQrPayloadSnapshot ||
                    `${trx.invoiceCode}|${trx.totalAmount}|${trx.paymentMethodName}`
                  }
                  label={trx.paymentMethodName}
                />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#202820]">
                    {trx.paymentAccountSnapshot}
                  </p>
                  <p className="text-xs text-[#525E52]">
                    Total tagihan:{' '}
                    <strong className="text-[#202820] tabular-nums">
                      {formatRupiah(trx.totalAmount)}
                    </strong>
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-[#F7F3EA] border border-[#E2DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#525E52]">Tujuan Transfer</p>
                  <p className="text-base font-semibold text-[#202820] mt-1 tabular-nums">
                    {trx.paymentAccountSnapshot}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(trx.paymentAccountSnapshot, 'Informasi rekening')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#244B35] text-xs font-medium text-[#244B35] hover:bg-[#244B35] hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin Rekening
                </button>
              </div>
            )}

            {trx.paymentInstructionsSnapshot && (
              <p className="text-sm text-[#525E52] leading-relaxed">
                {trx.paymentInstructionsSnapshot}
              </p>
            )}

            {/* Proof Upload */}
            <div className="pt-5 border-t border-[#E2DDD0] space-y-4">
              <h3 className="text-sm font-semibold text-[#202820]">Bukti Pembayaran</h3>
              {trx.proofImageUrl && (
                <div className="max-w-xs rounded-xl overflow-hidden border border-[#E2DDD0] bg-[#F7F3EA]">
                  <SafeImage
                    src={trx.proofImageUrl}
                    alt="Bukti pembayaran"
                    className="w-full h-auto max-h-64 object-contain"
                  />
                </div>
              )}

              {(trx.status === 'pending' || trx.status === 'waiting_verification') && (
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadProof}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
                  >
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>
                      {uploading
                        ? 'Mengunggah...'
                        : trx.proofImageUrl
                          ? 'Ganti Bukti Pembayaran'
                          : 'Upload Bukti Pembayaran'}
                    </span>
                  </button>

                  {trx.status === 'pending' && (
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={cancelling}
                      className="px-4 py-2.5 rounded-lg border border-[#E2DDD0] text-sm font-medium text-[#9F2B2B] hover:bg-[#FFF5F5]"
                    >
                      {cancelling ? 'Membatalkan...' : 'Batalkan Pesanan'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
