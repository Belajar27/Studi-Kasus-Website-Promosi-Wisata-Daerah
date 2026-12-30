import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, QrCode, Building2 } from 'lucide-react';
import {
  createAdminPaymentMethod,
  deleteAdminPaymentMethod,
  fetchAdminPaymentMethods,
  updateAdminPaymentMethod,
} from '../../services/api';
import type { PaymentMethod, PaymentType } from '../../types';
import { useToast } from '../../hooks/useToast';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { QrCodeDisplay } from '../../components/common/QrCodeDisplay';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

interface MethodForm {
  name: string;
  type: PaymentType;
  providerName: string;
  accountNumber: string;
  accountName: string;
  barcodeImageUrl: string;
  qrPayload: string;
  instructions: string;
  isActive: boolean;
  sortOrder: number;
}

const EMPTY_METHOD: MethodForm = {
  name: '',
  type: 'qris',
  providerName: 'QRIS / E-Wallet',
  accountNumber: '',
  accountName: 'BUMDes Wisata Nusantara',
  barcodeImageUrl: '',
  qrPayload: 'DESA-WISATA-NUSANTARA',
  instructions:
    'Pindai kode barcode menggunakan aplikasi mobile banking atau e-wallet, lalu unggah bukti pembayaran.',
  isActive: true,
  sortOrder: 1,
};

export function AdminPaymentMethodsPage() {
  const [items, setItems] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PaymentMethod | null>(null);
  const [form, setForm] = useState<MethodForm>(EMPTY_METHOD);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PaymentMethod | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showSuccess, showError } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminPaymentMethods());
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memuat metode pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = (type: PaymentType) => {
    setEditing(null);
    setForm({
      ...EMPTY_METHOD,
      type,
      providerName: type === 'qris' ? 'QRIS / E-Wallet' : 'Bank BRI',
      qrPayload: type === 'qris' ? 'DESA-WISATA-NUSANTARA|QRIS' : '',
      instructions:
        type === 'qris'
          ? 'Pindai barcode QRIS menggunakan aplikasi mobile banking atau e-wallet pilihan Anda, lalu unggah bukti pembayaran.'
          : 'Transfer sesuai nominal total tagihan ke rekening di atas, lalu unggah bukti transfer.',
      sortOrder: items.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (m: PaymentMethod) => {
    setEditing(m);
    setForm({
      name: m.name,
      type: m.type,
      providerName: m.providerName,
      accountNumber: m.accountNumber,
      accountName: m.accountName,
      barcodeImageUrl: m.barcodeImageUrl,
      qrPayload: m.qrPayload,
      instructions: m.instructions,
      isActive: m.isActive,
      sortOrder: m.sortOrder,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (form.type === 'bank_transfer' && !form.accountNumber.trim()) {
      showError('Nomor rekening wajib diisi untuk transfer bank.');
      return;
    }
    if (form.type === 'qris' && !form.barcodeImageUrl.trim() && !form.qrPayload.trim()) {
      showError('Unggah gambar barcode QRIS atau isi teks kode QR.');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateAdminPaymentMethod(editing.id, form as unknown as Record<string, unknown>);
        showSuccess('Metode pembayaran berhasil diperbarui.');
      } else {
        await createAdminPaymentMethod(form as unknown as Record<string, unknown>);
        showSuccess('Metode pembayaran baru berhasil ditambahkan.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan metode pembayaran.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminPaymentMethod(deleteTarget.id);
      showSuccess('Metode pembayaran dihapus.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus metode pembayaran.');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleActive = async (m: PaymentMethod) => {
    try {
      await updateAdminPaymentMethod(m.id, {
        name: m.name,
        type: m.type,
        providerName: m.providerName,
        accountNumber: m.accountNumber,
        accountName: m.accountName,
        barcodeImageUrl: m.barcodeImageUrl,
        qrPayload: m.qrPayload,
        instructions: m.instructions,
        isActive: !m.isActive,
        sortOrder: m.sortOrder,
      });
      showSuccess(`${m.name} ${!m.isActive ? 'diaktifkan' : 'dinonaktifkan'}.`);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal mengubah status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#525E52]">
          Atur barcode QRIS dan rekening transfer bank yang muncul saat pengunjung membayar tiket.
        </p>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openCreate('qris')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] whitespace-nowrap"
          >
            <QrCode className="w-4 h-4" />
            <span>Tambah Barcode QRIS</span>
          </button>
          <button
            type="button"
            onClick={() => openCreate('bank_transfer')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#244B35] text-[#244B35] bg-white text-sm font-medium hover:bg-[#F7F3EA] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Transfer Bank</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-60 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-[#E2DDD0] p-12 text-center text-sm text-[#525E52]">
          Belum ada metode pembayaran. Tambahkan barcode QRIS atau rekening bank pertama Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((pm) => (
            <article
              key={pm.id}
              className="bg-white rounded-xl border border-[#E2DDD0] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-[#244B35]">
                    {pm.type === 'qris' ? (
                      <QrCode className="w-4 h-4" />
                    ) : (
                      <Building2 className="w-4 h-4" />
                    )}
                    <span>{pm.type === 'qris' ? 'Barcode / QRIS' : 'Transfer Bank'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(pm)}
                    className={`text-xs font-medium underline ${
                      pm.isActive ? 'text-[#244B35]' : 'text-[#8B6A2B]'
                    }`}
                  >
                    {pm.isActive ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>

                <div>
                  <h2 className="text-base font-semibold text-[#202820]">{pm.name}</h2>
                  <p className="text-xs text-[#525E52] mt-0.5">{pm.providerName}</p>
                </div>

                {pm.type === 'qris' ? (
                  <div className="flex justify-center py-2">
                    <QrCodeDisplay
                      barcodeImageUrl={pm.barcodeImageUrl}
                      qrPayload={pm.qrPayload}
                      label={pm.name}
                      size={136}
                    />
                  </div>
                ) : (
                  <div className="p-3.5 rounded-lg bg-[#F7F3EA] border border-[#E2DDD0]">
                    <p className="text-xs text-[#525E52]">Nomor Rekening</p>
                    <p className="font-mono text-base font-semibold text-[#202820] tabular-nums mt-0.5">
                      {pm.accountNumber}
                    </p>
                    <p className="text-xs text-[#525E52] mt-1">a.n. {pm.accountName}</p>
                  </div>
                )}

                {pm.type === 'qris' && (
                  <p className="text-xs text-[#525E52] text-center">
                    {pm.accountName}
                    {pm.accountNumber ? ` · NMID ${pm.accountNumber}` : ''}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#E2DDD0]/70 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(pm)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#244B35] hover:bg-[#F7F3EA]"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(pm)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#9F2B2B] hover:bg-[#FFF5F5]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#E2DDD0] max-w-xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2DDD0] flex items-center justify-between">
              <h2 className="font-sans text-lg font-semibold">
                {editing ? 'Edit Metode Pembayaran' : 'Tambah Metode Pembayaran'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F7F3EA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Jenis Pembayaran</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as PaymentType })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                  >
                    <option value="qris">Barcode / QRIS</option>
                    <option value="bank_transfer">Transfer Bank</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Nama Metode</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={form.type === 'qris' ? 'QRIS Utama Desa' : 'Transfer Bank Mandiri'}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">
                    {form.type === 'qris' ? 'Penyedia / Saluran' : 'Nama Bank'}
                  </label>
                  <input
                    required
                    value={form.providerName}
                    onChange={(e) => setForm({ ...form, providerName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">
                    {form.type === 'qris' ? 'Nama Merchant' : 'Nama Pemilik Rekening'}
                  </label>
                  <input
                    required
                    value={form.accountName}
                    onChange={(e) => setForm({ ...form, accountName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  {form.type === 'qris' ? 'NMID / Kode Merchant (Opsional)' : 'Nomor Rekening'}
                </label>
                <input
                  required={form.type === 'bank_transfer'}
                  value={form.accountNumber}
                  onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
                  placeholder={form.type === 'qris' ? 'ID102500884412' : '034201001829301'}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm font-mono tabular-nums"
                />
              </div>

              {form.type === 'qris' && (
                <>
                  <ImageUploadField
                    label="Upload Gambar Barcode QRIS (Opsional)"
                    value={form.barcodeImageUrl}
                    onChange={(url) => setForm({ ...form, barcodeImageUrl: url })}
                    helperText="Unggah foto QRIS asli Anda, atau kosongkan untuk membuat QR otomatis dari teks kode di bawah."
                  />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium">
                      Teks Payload QR (digunakan jika tidak upload gambar)
                    </label>
                    <input
                      value={form.qrPayload}
                      onChange={(e) => setForm({ ...form, qrPayload: e.target.value })}
                      placeholder="DESA-WISATA-NUSANTARA|NMID:..."
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm font-mono"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Petunjuk Pembayaran</label>
                <textarea
                  rows={3}
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="accent-[#244B35]"
                  />
                  <span>Aktifkan metode pembayaran ini</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number.parseInt(e.target.value || '0', 10) })
                  }
                  aria-label="Urutan tampil"
                  className="w-20 px-3 py-1.5 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                />
              </div>

              <div className="pt-4 border-t border-[#E2DDD0] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E2DDD0] text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Metode'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Metode Pembayaran"
        description={`Hapus "${deleteTarget?.name}" dari pilihan pembayaran pengunjung?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
