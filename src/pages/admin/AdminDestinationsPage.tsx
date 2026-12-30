import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import {
  createDestination,
  deleteDestination,
  fetchAdminDestinations,
  updateDestination,
} from '../../services/api';
import type { Destination, PublishStatus } from '../../types';
import { formatRupiah } from '../../lib/format';
import { useToast } from '../../hooks/useToast';
import { SafeImage } from '../../components/common/SafeImage';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

const CATEGORY_OPTIONS = [
  'Air Terjun',
  'Camping Ground',
  'Wisata Kuliner',
  'Spot Foto Alam',
  'Budaya',
  'Ekowisata',
];

interface DestForm {
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  location: string;
  ticketPrice: number;
  ticketNote: string;
  operatingHours: string;
  imageUrl: string;
  facilitiesText: string;
  tips: string;
  latitude: string;
  longitude: string;
  isFeatured: boolean;
  status: PublishStatus;
  sortOrder: number;
}

const EMPTY_FORM: DestForm = {
  name: '',
  category: 'Air Terjun',
  shortDescription: '',
  description: '',
  location: '',
  ticketPrice: 20000,
  ticketNote: '',
  operatingHours: '07.00 – 17.00 WIB',
  imageUrl: '',
  facilitiesText: 'Area Parkir, Toilet Bersih, Gazebo Istirahat',
  tips: '',
  latitude: '',
  longitude: '',
  isFeatured: false,
  status: 'published',
  sortOrder: 0,
};

export function AdminDestinationsPage() {
  const [items, setItems] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Destination | null>(null);
  const [form, setForm] = useState<DestForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Destination | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showSuccess, showError } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminDestinations());
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memuat destinasi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sortOrder: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (d: Destination) => {
    setEditing(d);
    setForm({
      name: d.name,
      category: d.category,
      shortDescription: d.shortDescription,
      description: d.description,
      location: d.location,
      ticketPrice: d.ticketPrice,
      ticketNote: d.ticketNote,
      operatingHours: d.operatingHours,
      imageUrl: d.imageUrl,
      facilitiesText: (d.facilities || []).join(', '),
      tips: d.tips,
      latitude: d.latitude,
      longitude: d.longitude,
      isFeatured: d.isFeatured,
      status: d.status,
      sortOrder: d.sortOrder,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl.trim()) {
      showError('Silakan unggah gambar atau masukkan URL foto destinasi.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        shortDescription: form.shortDescription,
        description: form.description,
        location: form.location,
        ticketPrice: Number(form.ticketPrice) || 0,
        ticketNote: form.ticketNote,
        operatingHours: form.operatingHours,
        imageUrl: form.imageUrl,
        facilities: form.facilitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        tips: form.tips,
        latitude: form.latitude,
        longitude: form.longitude,
        isFeatured: form.isFeatured,
        status: form.status,
        sortOrder: Number(form.sortOrder) || 0,
      };
      if (editing) {
        await updateDestination(editing.id, payload);
        showSuccess('Destinasi berhasil diperbarui.');
      } else {
        await createDestination(payload);
        showSuccess('Destinasi baru berhasil ditambahkan.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan destinasi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDestination(deleteTarget.id);
      showSuccess('Destinasi berhasil dihapus.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus destinasi.');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = items.filter((d) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#525E52] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari destinasi..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#E2DDD0] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#244B35]/20 focus:border-[#244B35]"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Destinasi</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#E2DDD0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="border-b border-[#E2DDD0] bg-[#F7F3EA]/60 text-left text-xs text-[#525E52]">
                <th className="px-5 py-3.5 font-medium">Destinasi</th>
                <th className="px-5 py-3.5 font-medium">Kategori</th>
                <th className="px-5 py-3.5 font-medium text-right">Harga Tiket</th>
                <th className="px-5 py-3.5 font-medium">Jam Operasional</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#525E52]">
                    Memuat data destinasi...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#525E52]">
                    Belum ada destinasi yang sesuai.
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((dest) => (
                  <tr key={dest.id} className="border-b border-[#E2DDD0]/60 last:border-0 hover:bg-[#F7F3EA]/30">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#F7F3EA] shrink-0">
                          <SafeImage
                            src={dest.imageUrl}
                            alt={dest.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#202820] truncate">
                            {dest.name}
                            {dest.isFeatured ? ' · Unggulan' : ''}
                          </p>
                          <p className="text-xs text-[#525E52] truncate max-w-[220px]">
                            {dest.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#525E52]">{dest.category}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums font-medium text-[#202820]">
                      {formatRupiah(dest.ticketPrice)}
                    </td>
                    <td className="px-5 py-3.5 text-[#525E52] tabular-nums">
                      {dest.operatingHours}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium">
                      <span
                        className={
                          dest.status === 'published' ? 'text-[#244B35]' : 'text-[#8B6A2B]'
                        }
                      >
                        {dest.status === 'published' ? 'Publik' : 'Draf'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(dest)}
                          aria-label={`Edit ${dest.name}`}
                          className="p-2 rounded-lg text-[#244B35] hover:bg-[#F7F3EA]"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(dest)}
                          aria-label={`Hapus ${dest.name}`}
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

      {/* Form Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#E2DDD0] max-w-2xl w-full max-h-[90vh] flex flex-col my-auto">
            <div className="px-6 py-4 border-b border-[#E2DDD0] flex items-center justify-between shrink-0">
              <h2 className="font-sans text-lg font-semibold text-[#202820]">
                {editing ? 'Edit Destinasi' : 'Tambah Destinasi Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#525E52] hover:bg-[#F7F3EA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5">
              <ImageUploadField
                label="Foto Utama Destinasi"
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Nama Destinasi</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Deskripsi Singkat</label>
                <textarea
                  required
                  minLength={10}
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Deskripsi Lengkap</label>
                <textarea
                  required
                  minLength={20}
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-sm font-medium">Lokasi di Area Desa</label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Harga Tiket (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.ticketPrice}
                    onChange={(e) =>
                      setForm({ ...form, ticketPrice: Number.parseInt(e.target.value || '0', 10) })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Jam Operasional</label>
                  <input
                    required
                    value={form.operatingHours}
                    onChange={(e) => setForm({ ...form, operatingHours: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Catatan Tiket (Opsional)</label>
                  <input
                    value={form.ticketNote}
                    onChange={(e) => setForm({ ...form, ticketNote: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  Fasilitas (pisahkan dengan koma)
                </label>
                <input
                  value={form.facilitiesText}
                  onChange={(e) => setForm({ ...form, facilitiesText: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Tips Kunjungan (Opsional)</label>
                <textarea
                  rows={2}
                  value={form.tips}
                  onChange={(e) => setForm({ ...form, tips: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Status Publikasi</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as PublishStatus })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                  >
                    <option value="published">Publik (Tampil)</option>
                    <option value="draft">Draf (Tersembunyi)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Urutan</label>
                  <input
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({ ...form, sortOrder: Number.parseInt(e.target.value || '0', 10) })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm text-[#202820] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                      className="rounded border-[#E2DDD0] accent-[#244B35]"
                    />
                    <span>Tampilkan di Beranda</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2DDD0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E2DDD0] text-sm font-medium text-[#202820] hover:bg-[#F7F3EA]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Destinasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Destinasi"
        description={`Apakah Anda yakin ingin menghapus "${deleteTarget?.name}"? Data yang dihapus tidak dapat dikembalikan.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
