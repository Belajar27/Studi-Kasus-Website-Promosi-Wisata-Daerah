import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { fetchAdminAbout, updateAdminAbout } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { ImageUploadField } from '../../components/common/ImageUploadField';

export function AdminAboutPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [profileText, setProfileText] = useState('');
  const [historyText, setHistoryText] = useState('');
  const [visionText, setVisionText] = useState('');
  const [missionItems, setMissionItems] = useState<string[]>([]);
  const [uniquenessItems, setUniquenessItems] = useState<
    { title: string; description: string }[]
  >([]);
  const [potentialsText, setPotentialsText] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [stats, setStats] = useState<{ label: string; value: string }[]>([]);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    fetchAdminAbout()
      .then((a) => {
        if (!a) return;
        setTitle(a.title);
        setSubtitle(a.subtitle);
        setProfileText(a.profileText);
        setHistoryText(a.historyText);
        setVisionText(a.visionText);
        setMissionItems(a.missionItems || []);
        setUniquenessItems(a.uniquenessItems || []);
        setPotentialsText(a.potentialsText || '');
        setHeroImageUrl(a.heroImageUrl || '');
        setStats(a.stats || []);
      })
      .catch((err) => showError(err instanceof Error ? err.message : 'Gagal memuat konten.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminAbout({
        title,
        subtitle,
        profileText,
        historyText,
        visionText,
        missionItems: missionItems.map((m) => m.trim()).filter(Boolean),
        uniquenessItems: uniquenessItems.filter((u) => u.title.trim() && u.description.trim()),
        potentialsText,
        heroImageUrl,
        stats: stats.filter((s) => s.label.trim() && s.value.trim()),
      });
      showSuccess('Halaman Tentang Kami berhasil diperbarui.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-96 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-5">
        <h2 className="font-sans text-base font-semibold text-[#202820]">
          Profil Utama & Gambar
        </h2>
        <ImageUploadField
          label="Foto Halaman Tentang Kami"
          value={heroImageUrl}
          onChange={setHeroImageUrl}
        />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Judul Halaman</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Subjudul Ringkas</label>
          <textarea
            rows={2}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Profil Desa Wisata</label>
          <textarea
            required
            rows={5}
            value={profileText}
            onChange={(e) => setProfileText(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Sejarah Desa</label>
          <textarea
            required
            rows={5}
            value={historyText}
            onChange={(e) => setHistoryText(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-5">
        <h2 className="font-sans text-base font-semibold text-[#202820]">Visi & Misi</h2>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Visi Desa</label>
          <textarea
            required
            rows={3}
            value={visionText}
            onChange={(e) => setVisionText(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium">Daftar Misi</label>
            <button
              type="button"
              onClick={() => setMissionItems([...missionItems, ''])}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#244B35] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Misi
            </button>
          </div>
          {missionItems.map((m, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                value={m}
                onChange={(e) => {
                  const next = [...missionItems];
                  next[idx] = e.target.value;
                  setMissionItems(next);
                }}
                className="flex-1 px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
              />
              <button
                type="button"
                onClick={() => setMissionItems(missionItems.filter((_, i) => i !== idx))}
                className="p-2 rounded-lg text-[#9F2B2B] hover:bg-[#FFF5F5]"
                aria-label="Hapus misi"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-base font-semibold text-[#202820]">Keunikan Desa</h2>
          <button
            type="button"
            onClick={() => setUniquenessItems([...uniquenessItems, { title: '', description: '' }])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#244B35] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Poin
          </button>
        </div>
        {uniquenessItems.map((u, idx) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start pb-3 border-b border-[#E2DDD0]/60 last:border-0">
            <input
              placeholder="Judul keunikan"
              value={u.title}
              onChange={(e) => {
                const next = [...uniquenessItems];
                next[idx] = { ...u, title: e.target.value };
                setUniquenessItems(next);
              }}
              className="sm:col-span-4 px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
            />
            <input
              placeholder="Deskripsi singkat"
              value={u.description}
              onChange={(e) => {
                const next = [...uniquenessItems];
                next[idx] = { ...u, description: e.target.value };
                setUniquenessItems(next);
              }}
              className="sm:col-span-7 px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
            />
            <button
              type="button"
              onClick={() => setUniquenessItems(uniquenessItems.filter((_, i) => i !== idx))}
              className="sm:col-span-1 p-2 rounded-lg text-[#9F2B2B] hover:bg-[#FFF5F5] justify-self-end"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        <div className="space-y-1.5 pt-2">
          <label className="block text-sm font-medium">Potensi Wisata & Budaya Lokal</label>
          <textarea
            rows={4}
            value={potentialsText}
            onChange={(e) => setPotentialsText(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Halaman Tentang Kami'}</span>
        </button>
      </div>
    </form>
  );
}
