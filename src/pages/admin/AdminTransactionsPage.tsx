import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Eye, Trash2, X, QrCode, Building2, CheckCircle2 } from 'lucide-react';
import {
  createAdminTransaction,
  deleteAdminTransaction,
  fetchAdminDestinations,
  fetchAdminPaymentMethods,
  fetchAdminTransactions,
  updateAdminTransaction,
} from '../../services/api';
import type { Destination, PaymentMethod, Transaction, TransactionStatus } from '../../types';
import { formatRupiah, formatShortDate } from '../../lib/format';
import { useToast } from '../../hooks/useToast';
import { QrCodeDisplay } from '../../components/common/QrCodeDisplay';
import { SafeImage } from '../../components/common/SafeImage';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

const STATUS_LABELS: Record<TransactionStatus, string> = {
  pending: 'Menunggu Bayar',
  waiting_verification: 'Verifikasi Admin',
  paid: 'Lunas',
  cancelled: 'Dibatalkan',
};

export function AdminTransactionsPage() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [filter, setFilter] = useState<'all' | TransactionStatus>('all');
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const todayISO = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    destinationId: '',
    destinationName: '',
    paymentMethodId: 0,
    buyerName: '',
    buyerEmail: '',
    buyerPhone: '',
    visitDate: todayISO,
    quantity: 1,
    unitPrice: 25000,
    status: 'pending' as TransactionStatus,
    adminNote: '',
  });

  const [detail, setDetail] = useState<Transaction | null>(null);
  const [detailStatus, setDetailStatus] = useState<TransactionStatus>('pending');
  const [detailNote, setDetailNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { showSuccess, showError } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [trxs, dests, pms] = await Promise.all([
        fetchAdminTransactions(),
        fetchAdminDestinations(),
        fetchAdminPaymentMethods(),
      ]);
      setItems(trxs);
      setDestinations(dests);
      setMethods(pms);
      if (pms[0] && !form.paymentMethodId) {
        setForm((prev) => ({
          ...prev,
          paymentMethodId: pms[0].id,
          destinationId: dests[0] ? String(dests[0].id) : '',
          destinationName: dests[0]?.name || '',
          unitPrice: dests[0]?.ticketPrice ?? 25000,
        }));
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memuat transaksi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = filter === 'all' ? items : items.filter((t) => t.status === filter);
  const totalPaid = items
    .filter((t) => t.status === 'paid')
    .reduce((acc, t) => acc + t.totalAmount, 0);

  const handleOpenDetail = (t: Transaction) => {
    setDetail(t);
    setDetailStatus(t.status);
    setDetailNote(t.adminNote);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.paymentMethodId) {
      showError('Tambahkan metode pembayaran terlebih dahulu.');
      return;
    }
    setCreating(true);
    try {
      const created = await createAdminTransaction({
        destinationId: form.destinationId ? Number.parseInt(form.destinationId, 10) : null,
        destinationName: form.destinationName,
        paymentMethodId: form.paymentMethodId,
        buyerName: form.buyerName,
        buyerEmail: form.buyerEmail,
        buyerPhone: form.buyerPhone,
        visitDate: form.visitDate,
        quantity: form.quantity,
        unitPrice: form.unitPrice,
        status: form.status,
        adminNote: form.adminNote,
      });
      setCreateOpen(false);
      showSuccess(`Tagihan ${created.invoiceCode} berhasil dibuat.`);
      await load();
      handleOpenDetail(created);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal membuat transaksi.');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setUpdating(true);
    try {
      const updated = await updateAdminTransaction(detail.id, {
        status: detailStatus,
        adminNote: detailNote,
      });
      setDetail(updated);
      setItems((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      showSuccess('Status transaksi berhasil diperbarui.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memperbarui transaksi.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminTransaction(deleteTarget.id);
      setItems((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      if (detail?.id === deleteTarget.id) setDetail(null);
      setDeleteTarget(null);
      showSuccess('Transaksi dihapus.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus transaksi.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#525E52]">Pendapatan Terverifikasi (Lunas)</p>
          <p className="font-display text-2xl font-semibold text-[#244B35] tabular-nums">
            {formatRupiah(totalPaid)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Transaksi / Tagihan</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ['all', 'Semua'],
            ['waiting_verification', 'Perlu Verifikasi'],
            ['pending', 'Menunggu Bayar'],
            ['paid', 'Lunas'],
            ['cancelled', 'Dibatalkan'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              filter === val
                ? 'bg-[#244B35] text-white'
                : 'bg-white border border-[#E2DDD0] text-[#525E52] hover:text-[#202820]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#E2DDD0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[820px]">
            <thead>
              <tr className="border-b border-[#E2DDD0] bg-[#F7F3EA]/60 text-left text-xs text-[#525E52]">
                <th className="px-5 py-3.5 font-medium">Kode Invoice</th>
                <th className="px-5 py-3.5 font-medium">Pemesan & Destinasi</th>
                <th className="px-5 py-3.5 font-medium">Metode Bayar</th>
                <th className="px-5 py-3.5 font-medium text-right">Total</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#525E52]">
                    Memuat transaksi...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#525E52]">
                    Belum ada transaksi pada filter ini.
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((t) => (
                  <tr key={t.id} className="border-b border-[#E2DDD0]/60 last:border-0 hover:bg-[#F7F3EA]/30">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-semibold text-[#202820] tabular-nums">
                        {t.invoiceCode}
                      </p>
                      <p className="text-xs text-[#525E52] tabular-nums mt-0.5">
                        {formatShortDate(t.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#202820]">{t.buyerName}</p>
                      <p className="text-xs text-[#525E52]">
                        {t.destinationName} · {t.quantity} tiket · {t.visitDate}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="inline-flex items-center gap-1.5 text-xs text-[#202820]">
                        {t.paymentType === 'qris' ? (
                          <QrCode className="w-3.5 h-3.5 text-[#244B35]" />
                        ) : (
                          <Building2 className="w-3.5 h-3.5 text-[#244B35]" />
                        )}
                        <span>{t.paymentMethodName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-[#202820]">
                      {formatRupiah(t.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium">
                      <span
                        className={
                          t.status === 'paid'
                            ? 'text-[#244B35]'
                            : t.status === 'cancelled'
                              ? 'text-[#9F2B2B]'
                              : 'text-[#8B6A2B]'
                        }
                      >
                        {STATUS_LABELS[t.status]}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(t)}
                          aria-label={`Lihat ${t.invoiceCode}`}
                          className="p-2 rounded-lg text-[#244B35] hover:bg-[#F7F3EA]"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          aria-label={`Hapus ${t.invoiceCode}`}
                          className="p-2 rounded-lg text-[#9F2B2B] hover:bg-[#FFF5F5]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Manual Transaction Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#E2DDD0] max-w-xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2DDD0] flex items-center justify-between">
              <h2 className="font-sans text-lg font-semibold">
                Buat Transaksi / Tagihan Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F7F3EA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 overflow-y-auto space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Pilih Destinasi (atau isi manual)</label>
                <select
                  value={form.destinationId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const found = destinations.find((d) => String(d.id) === id);
                    setForm({
                      ...form,
                      destinationId: id,
                      destinationName: found ? found.name : form.destinationName,
                      unitPrice: found ? found.ticketPrice : form.unitPrice,
                    });
                  }}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                >
                  <option value="">-- Paket / Item Kustom --</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={String(d.id)}>
                      {d.name} ({formatRupiah(d.ticketPrice)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Nama Destinasi / Paket</label>
                <input
                  required
                  value={form.destinationName}
                  onChange={(e) => setForm({ ...form, destinationName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Nama Pemesan</label>
                  <input
                    required
                    value={form.buyerName}
                    onChange={(e) => setForm({ ...form, buyerName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">No. WhatsApp / HP</label>
                  <input
                    required
                    value={form.buyerPhone}
                    onChange={(e) => setForm({ ...form, buyerPhone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={form.visitDate}
                    onChange={(e) => setForm({ ...form, visitDate: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Jumlah</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: Number.parseInt(e.target.value || '1', 10) })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Harga Satuan</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.unitPrice}
                    onChange={(e) =>
                      setForm({ ...form, unitPrice: Number.parseInt(e.target.value || '0', 10) })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Metode Pembayaran</label>
                  <select
                    required
                    value={form.paymentMethodId}
                    onChange={(e) =>
                      setForm({ ...form, paymentMethodId: Number.parseInt(e.target.value, 10) })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                  >
                    {methods.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.type === 'qris' ? 'QRIS' : 'Transfer'})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Status Awal</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as TransactionStatus })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                  >
                    <option value="pending">Menunggu Bayar</option>
                    <option value="paid">Lunas</option>
                  </select>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#F7F3EA] flex items-center justify-between">
                <span className="text-sm text-[#525E52]">Total Tagihan</span>
                <span className="font-display text-xl font-semibold text-[#244B35] tabular-nums">
                  {formatRupiah(form.unitPrice * form.quantity)}
                </span>
              </div>

              <div className="pt-3 border-t border-[#E2DDD0] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-lg bg-[#244B35] text-white text-sm font-medium disabled:opacity-60"
                >
                  {creating ? 'Membuat...' : 'Buat Tagihan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail & Verify Modal */}
      {detail && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#E2DDD0] max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2DDD0] flex items-center justify-between">
              <div>
                <p className="text-xs text-[#525E52]">Detail & Verifikasi Transaksi</p>
                <h2 className="font-mono text-lg font-semibold text-[#202820]">
                  {detail.invoiceCode}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="p-1.5 rounded-lg hover:bg-[#F7F3EA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#525E52]">Pemesan</p>
                  <p className="font-medium text-[#202820]">
                    {detail.buyerName} · {detail.buyerPhone}
                  </p>
                  {detail.buyerEmail && (
                    <p className="text-xs text-[#525E52]">{detail.buyerEmail}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-[#525E52]">Destinasi & Total</p>
                  <p className="font-medium text-[#202820]">
                    {detail.destinationName} ({detail.quantity} tiket)
                  </p>
                  <p className="font-display text-lg font-semibold text-[#244B35] tabular-nums">
                    {formatRupiah(detail.totalAmount)}
                  </p>
                </div>
              </div>

              {detail.paymentType === 'qris' ? (
                <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2DDD0] flex flex-col items-center text-center gap-2">
                  <QrCodeDisplay
                    barcodeImageUrl={detail.paymentBarcodeSnapshot}
                    qrPayload={
                      detail.paymentQrPayloadSnapshot ||
                      `${detail.invoiceCode}|${detail.totalAmount}`
                    }
                    label={detail.paymentMethodName}
                    size={160}
                  />
                  <p className="text-xs text-[#525E52]">{detail.paymentAccountSnapshot}</p>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2DDD0] text-sm">
                  <p className="text-xs text-[#525E52]">Tujuan Transfer Bank</p>
                  <p className="font-semibold text-[#202820] mt-0.5 tabular-nums">
                    {detail.paymentAccountSnapshot}
                  </p>
                </div>
              )}

              {detail.proofImageUrl && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#525E52]">
                    Bukti Pembayaran dari Pengunjung
                  </p>
                  <div className="max-w-sm rounded-xl overflow-hidden border border-[#E2DDD0]">
                    <SafeImage
                      src={detail.proofImageUrl}
                      alt="Bukti transfer"
                      className="w-full max-h-72 object-contain bg-[#F7F3EA]"
                    />
                  </div>
                </div>
              )}

              <form onSubmit={handleUpdate} className="pt-4 border-t border-[#E2DDD0] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium">Ubah Status</label>
                    <select
                      value={detailStatus}
                      onChange={(e) => setDetailStatus(e.target.value as TransactionStatus)}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                    >
                      <option value="pending">Menunggu Bayar</option>
                      <option value="waiting_verification">Perlu Verifikasi</option>
                      <option value="paid">Lunas (Terverifikasi)</option>
                      <option value="cancelled">Dibatalkan</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium">Catatan Admin</label>
                    <input
                      value={detailNote}
                      onChange={(e) => setDetailNote(e.target.value)}
                      placeholder="Contoh: Dana masuk rekening BRI"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setDetail(null)}
                    className="px-4 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{updating ? 'Menyimpan...' : 'Simpan Verifikasi'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Transaksi"
        description={`Hapus data transaksi "${deleteTarget?.invoiceCode}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
