import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Play } from 'lucide-react';
import {
  createVideo,
  deleteVideo,
  fetchAdminVideos,
  updateVideo,
} from '../../services/api';
import type { PublishStatus, VideoItem } from '../../types';
import { useToast } from '../../hooks/useToast';
import { SafeImage } from '../../components/common/SafeImage';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

interface VideoForm {
  title: string;
  description: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  duration: string;
  category: string;
  isFeatured: boolean;
  status: PublishStatus;
}

const EMPTY_VIDEO: VideoForm = {
  title: '',
  description: '',
  youtubeUrl: '',
  thumbnailUrl: '',
  duration: '',
  category: 'Promosi',
  isFeatured: false,
  status: 'published',
};

export function AdminVideosPage() {
  const [items, setItems] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VideoItem | null>(null);
  const [form, setForm] = useState<VideoForm>(EMPTY_VIDEO);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<VideoItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showSuccess, showError } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminVideos());
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memuat video.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_VIDEO);
    setModalOpen(true);
  };

  const openEdit = (v: VideoItem) => {
    setEditing(v);
    setForm({
      title: v.title,
      description: v.description,
      youtubeUrl: v.youtubeUrl,
      thumbnailUrl: v.thumbnailUrl,
      duration: v.duration,
      category: v.category,
      isFeatured: v.isFeatured,
      status: v.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateVideo(editing.id, form as unknown as Record<string, unknown>);
        showSuccess('Video berhasil diperbarui.');
      } else {
        await createVideo(form as unknown as Record<string, unknown>);
        showSuccess('Video YouTube berhasil ditambahkan.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan video.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteVideo(deleteTarget.id);
      showSuccess('Video berhasil dihapus.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus video.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-[#525E52] tabular-nums">{items.length} video YouTube</p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Video YouTube</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-[#E2DDD0] p-12 text-center text-sm text-[#525E52]">
          Belum ada video promosi. Tambahkan URL YouTube untuk menampilkan video di website.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((vid) => (
            <article
              key={vid.id}
              className="bg-white rounded-xl border border-[#E2DDD0] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-video bg-black">
                <SafeImage
                  src={vid.thumbnailUrl}
                  alt={vid.title}
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                  <span className="w-10 h-10 rounded-full bg-white/95 text-[#244B35] flex items-center justify-center">
                    <Play className="w-4 h-4 ml-0.5 fill-current" />
                  </span>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-[#244B35] font-medium tabular-nums">
                    {vid.category}
                    {vid.duration ? ` · ${vid.duration}` : ''} ·{' '}
                    {vid.status === 'published' ? 'Publik' : 'Draf'}
                  </p>
                  <h2 className="mt-1 text-sm font-semibold text-[#202820] line-clamp-2">
                    {vid.title}
                  </h2>
                </div>
                <div className="pt-3 border-t border-[#E2DDD0]/70 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(vid)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#244B35] hover:bg-[#F7F3EA]"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(vid)}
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
                {editing ? 'Edit Video YouTube' : 'Tambah Video YouTube'}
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
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">URL YouTube</label>
                <input
                  required
                  value={form.youtubeUrl}
                  onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Judul Video</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Deskripsi</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>

              <ImageUploadField
                label="Thumbnail Kustom (Opsional)"
                value={form.thumbnailUrl}
                onChange={(url) => setForm({ ...form, thumbnailUrl: url })}
                helperText="Kosongkan untuk menggunakan thumbnail otomatis dari YouTube."
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Kategori</label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Durasi</label>
                  <input
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="04:15"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                  />
                </div>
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
              </div>

              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="accent-[#244B35]"
                />
                <span>Jadikan Video Utama di Beranda</span>
              </label>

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
                  {saving ? 'Menyimpan...' : 'Simpan Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Video"
        description={`Hapus video "${deleteTarget?.title}" dari daftar video promosi?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
