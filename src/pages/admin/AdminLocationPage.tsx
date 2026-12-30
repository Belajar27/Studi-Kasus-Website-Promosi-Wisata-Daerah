import { useEffect, useState, type FormEvent } from 'react';
import { Save, MapPin } from 'lucide-react';
import { fetchAdminSettings, updateAdminSettings } from '../../services/api';
import type { SiteSettings } from '../../types';
import { useToast } from '../../hooks/useToast';
import { safeExternalHref } from '../../lib/format';

export function AdminLocationPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    fetchAdminSettings()
      .then(setSettings)
      .catch((err) => showError(err instanceof Error ? err.message : 'Gagal memuat lokasi.'))
      .finally(() => setLoading(false));
  }, []);

  const handleAutoBuildLinks = () => {
    if (!settings) return;
    const lat = Number.parseFloat(settings.latitude);
    const lng = Number.parseFloat(settings.longitude);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      showError('Latitude dan Longitude harus berupa angka koordinat valid.');
      return;
    }
    const bbox = `${(lng - 0.03).toFixed(4)}%2C${(lat - 0.03).toFixed(4)}%2C${(lng + 0.03).toFixed(4)}%2C${(lat + 0.03).toFixed(4)}`;
    setSettings({
      ...settings,
      googleMapsEmbedUrl: `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`,
      googleMapsDirectionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    });
    showSuccess('Tautan peta & petunjuk arah diperbarui dari koordinat.');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await updateAdminSettings(settings as unknown as Record<string, unknown>);
      setSettings(updated);
      showSuccess('Lokasi & Google Maps berhasil disimpan.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan lokasi.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="h-96 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-5">
        <h2 className="font-sans text-base font-semibold text-[#202820]">
          Alamat & Koordinat Desa Wisata
        </h2>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Alamat Lengkap</label>
          <textarea
            required
            rows={2}
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Latitude</label>
            <input
              required
              value={settings.latitude}
              onChange={(e) => setSettings({ ...settings, latitude: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm font-mono tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Longitude</label>
            <input
              required
              value={settings.longitude}
              onChange={(e) => setSettings({ ...settings, longitude: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm font-mono tabular-nums"
            />
          </div>
          <button
            type="button"
            onClick={handleAutoBuildLinks}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#244B35] text-[#244B35] text-sm font-medium hover:bg-[#F7F3EA]"
          >
            <MapPin className="w-4 h-4" />
            <span>Buat Link dari Koordinat</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium">URL Embed Peta (Google Maps / OpenStreetMap)</label>
          <input
            required
            value={settings.googleMapsEmbedUrl}
            onChange={(e) => setSettings({ ...settings, googleMapsEmbedUrl: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium">URL Petunjuk Arah Google Maps</label>
          <input
            required
            value={settings.googleMapsDirectionsUrl}
            onChange={(e) =>
              setSettings({ ...settings, googleMapsDirectionsUrl: e.target.value })
            }
            className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
          />
        </div>

        <div className="pt-2">
          <p className="text-xs font-medium text-[#525E52] mb-2">Pratinjau Peta</p>
          <div className="h-72 rounded-xl overflow-hidden border border-[#E2DDD0] bg-[#F7F3EA]">
            <iframe
              title="Pratinjau Peta"
              src={safeExternalHref(settings.googleMapsEmbedUrl)}
              className="w-full h-full border-0"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan Lokasi'}</span>
        </button>
      </div>
    </form>
  );
}
