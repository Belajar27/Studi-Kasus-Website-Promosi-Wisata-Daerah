import { useEffect, useState } from 'react';
import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { fetchSettings } from '../../services/api';
import type { SiteSettings } from '../../types';
import { buildWhatsAppUrl, safeExternalHref } from '../../lib/format';

export function LocationPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings()
      .then(setSettings)
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat lokasi.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F7F3EA] border-b border-[#E2DDD0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#202820]">
            Lokasi & Peta Desa
          </h1>
          <p className="text-sm sm:text-base text-[#525E52] max-w-2xl">
            Temukan rute perjalanan terbaik menuju gerbang utama Desa Wisata Nusantara lengkap dengan titik koordinat resmi.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        {loading && <div className="h-[460px] rounded-2xl bg-[#F7F3EA] animate-pulse" />}
        {error && (
          <div className="p-6 rounded-2xl border border-[#F0CACA] bg-[#FFF5F5] text-sm text-[#8B1E1E]">
            {error}
          </div>
        )}

        {!loading && !error && settings && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-[#E2DDD0] bg-[#F7F3EA] min-h-[420px]">
              <iframe
                title="Peta Lokasi Desa Wisata Nusantara"
                src={safeExternalHref(settings.googleMapsEmbedUrl)}
                loading="lazy"
                className="w-full h-full min-h-[420px] border-0"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="lg:col-span-4 bg-[#F7F3EA] rounded-2xl border border-[#E2DDD0] p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#244B35] mt-0.5 shrink-0" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#202820]">Alamat Resmi</h2>
                    <p className="mt-1 text-sm text-[#525E52] leading-relaxed">
                      {settings.address}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2DDD0]">
                  <p className="text-xs text-[#525E52]">Koordinat GPS</p>
                  <p className="mt-1 font-mono text-sm font-medium text-[#202820] tabular-nums">
                    {settings.latitude}, {settings.longitude}
                  </p>
                </div>

                <div className="flex items-start gap-3 pt-4 border-t border-[#E2DDD0]">
                  <Clock className="w-5 h-5 text-[#244B35] mt-0.5 shrink-0" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#202820]">Jam Layanan</h2>
                    <p className="mt-1 text-sm text-[#525E52]">{settings.operatingHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-4 border-t border-[#E2DDD0]">
                  <Phone className="w-5 h-5 text-[#244B35] mt-0.5 shrink-0" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#202820]">Pusat Informasi</h2>
                    <p className="mt-1 text-sm text-[#525E52] tabular-nums">{settings.phone}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href={safeExternalHref(settings.googleMapsDirectionsUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Petunjuk Arah Google Maps</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    'Halo admin Desa Wisata Nusantara, boleh minta share location menuju pintu masuk utama?',
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-[#244B35] text-[#244B35] text-sm font-medium hover:bg-white transition-colors"
                >
                  Minta Rute via WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
