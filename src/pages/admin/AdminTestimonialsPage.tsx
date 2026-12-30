import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, Star, X } from 'lucide-react';
import {
  createTestimonial,
  deleteTestimonial,
  fetchAdminTestimonials,
} from '../../services/api';
import type { Testimonial } from '../../types';
import { useToast } from '../../hooks/useToast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export function AdminTestimonialsPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    visitorName: '',
    origin: '',
    role: 'Wisatawan',
    quote: '',
    rating: 5,
    status: 'published',
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showSuccess, showError } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminTestimonials());
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memuat testimoni.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createTestimonial(form);
      showSuccess('Testimoni baru berhasil ditambahkan.');
      setModalOpen(false);
      setForm({
        visitorName: '',
        origin: '',
        role: 'Wisatawan',
        quote: '',
        rating: 5,
        status: 'published',
      });
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan testimoni.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTestimonial(deleteTarget.id);
      showSuccess('Testimoni dihapus.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus testimoni.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-[#525E52] tabular-nums">{items.length} testimoni</p>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Testimoni</span>
        </button>
      </div>

      {loading ? (
        <div className="h-48 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-[#E2DDD0] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-0.5 text-[#244B35] mb-3">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#202820] leading-relaxed">“{item.quote}”</p>
              </div>
              <div className="pt-3 border-t border-[#E2DDD0]/70 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#202820]">{item.visitorName}</p>
                  <p className="text-xs text-[#525E52]">
                    {item.role} · {item.origin}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label="Hapus testimoni"
                  className="p-2 rounded-lg text-[#9F2B2B] hover:bg-[#FFF5F5]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E2DDD0] max-w-lg w-full">
            <div className="px-6 py-4 border-b border-[#E2DDD0] flex items-center justify-between">
              <h2 className="font-sans text-lg font-semibold">Tambah Testimoni</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Nama Pengunjung</label>
                  <input
                    required
                    value={form.visitorName}
                    onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Kota Asal</label>
                  <input
                    required
                    value={form.origin}
                    onChange={(e) => setForm({ ...form, origin: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Peran / Keterangan</label>
                  <input
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Penilaian</label>
                  <select
                    value={form.rating}
                    onChange={(e) =>
                      setForm({ ...form, rating: Number.parseInt(e.target.value, 10) })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm bg-white"
                  >
                    <option value={5}>5 Bintang</option>
                    <option value={4}>4 Bintang</option>
                    <option value={3}>3 Bintang</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Ulasan</label>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>
              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#244B35] text-white text-sm font-medium"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Testimoni"
        description={`Hapus testimoni dari "${deleteTarget?.visitorName}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
