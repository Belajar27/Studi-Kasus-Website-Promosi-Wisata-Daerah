import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import {
  createGallery,
  deleteGallery,
  fetchAdminGalleries,
  updateGallery,
} from '../../services/api';
import type { GalleryItem, PublishStatus } from '../../types';
import { useToast } from '../../hooks/useToast';
import { SafeImage } from '../../components/common/SafeImage';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

const GALLERY_CATEGORIES = ['Alam', 'Destinasi', 'Kuliner', 'Budaya', 'Kegiatan'];

interface GalForm {
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  photographer: string;
  status: PublishStatus;
  isFeatured: boolean;
  sortOrder: number;
}

const EMPTY_GAL: GalForm = {
  title: '',
  caption: '',
  category: 'Alam',
  imageUrl: '',
  photographer: '',
  status: 'published',
  isFeatured: false,
  sortOrder: 0,
};

export function AdminGalleriesPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [form, setForm] = useState<GalForm>(EMPTY_GAL);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showSuccess, showError } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminGalleries());
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memuat galeri.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_GAL, sortOrder: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (g: GalleryItem) => {
    setEditing(g);
    setForm({
      title: g.title,
      caption: g.caption,
      category: g.category,
      imageUrl: g.imageUrl,
      photographer: g.photographer,
      status: g.status,
      isFeatured: g.isFeatured,
      sortOrder: g.sortOrder,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl.trim()) {
      showError('Silakan unggah foto terlebih dahulu.');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateGallery(editing.id, form as unknown as Record<string, unknown>);
        showSuccess('Foto galeri berhasil diperbarui.');
      } else {
        await createGallery(form as unknown as Record<string, unknown>);
        showSuccess('Foto baru berhasil ditambahkan ke galeri.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan foto.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteGallery(deleteTarget.id);
      showSuccess('Foto berhasil dihapus.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus foto.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-[#525E52] tabular-nums">
          {items.length} foto tersimpan
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Foto</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-[#E2DDD0] p-12 text-center text-sm text-[#525E52]">
          Belum ada foto dalam galeri. Klik “Upload Foto” untuk menambahkan foto pertama.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-xl border border-[#E2DDD0] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F7F3EA]">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-[#244B35] font-medium">
                    {item.category} · {item.status === 'published' ? 'Publik' : 'Draf'}
                  </p>
                  <h2 className="mt-0.5 text-sm font-semibold text-[#202820]">{item.title}</h2>
                  {item.caption && (
                    <p className="mt-1 text-xs text-[#525E52] line-clamp-2">{item.caption}</p>
                  )}
                </div>
                <div className="pt-3 border-t border-[#E2DDD0]/70 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#244B35] hover:bg-[#F7F3EA]"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#9F2B2B] hover:bg-[#FFF5F5]"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#E2DDD0] max-w-xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2DDD0] flex items-center justify-between">
              <h2 className="font-sans text-lg font-semibold">
                {editing ? 'Edit Foto Galeri' : 'Upload Foto Baru'}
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
              <ImageUploadField
                label="File Foto"
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Judul Foto</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Keterangan Foto</label>
                <textarea
                  rows={3}
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Fotografer (Opsional)</label>
                  <input
                    value={form.photographer}
                    onChange={(e) => setForm({ ...form, photographer: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as PublishStatus })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                  >
                    <option value="published">Publik</option>
                    <option value="draft">Draf</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                      className="accent-[#244B35]"
                    />
                    <span>Foto Unggulan</span>
                  </label>
                </div>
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
                  {saving ? 'Menyimpan...' : 'Simpan Foto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Foto Galeri"
        description={`Hapus foto "${deleteTarget?.title}" dari galeri website?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
