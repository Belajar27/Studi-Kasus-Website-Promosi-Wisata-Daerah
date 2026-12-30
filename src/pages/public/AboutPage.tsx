import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { fetchAbout } from '../../services/api';
import type { AboutPage as AboutPageType } from '../../types';
import { SafeImage } from '../../components/common/SafeImage';

export function AboutPage() {
  const [about, setAbout] = useState<AboutPageType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAbout()
      .then(setAbout)
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat halaman.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 space-y-8">
        <div className="h-12 w-2/3 bg-[#F7F3EA] rounded-xl animate-pulse" />
        <div className="h-80 w-full bg-[#F7F3EA] rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !about) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-20 text-center space-y-3">
        <h1 className="text-2xl font-semibold">Halaman Tidak Tersedia</h1>
        <p className="text-sm text-[#525E52]">{error || 'Konten Tentang Kami belum tersedia.'}</p>
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#F7F3EA] border-b border-[#E2DDD0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
            <p className="text-sm font-medium text-[#244B35]">Tentang Kami</p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#202820] text-balance">
              {about.title}
            </h1>
            <p className="text-base text-[#525E52] leading-relaxed">{about.subtitle}</p>
          </div>
          <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-[#EDE5D3] min-h-[280px]">
            <SafeImage
              src={about.heroImageUrl}
              alt={about.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Stats */}
      {about.stats.length > 0 && (
        <section className="border-b border-[#E2DDD0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {about.stats.map((s, idx) => (
              <div key={idx}>
                <p className="font-display text-3xl font-semibold text-[#244B35] tabular-nums">
                  {s.value}
                </p>
                <p className="mt-1 text-sm text-[#525E52]">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Profile & History */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        <div className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#202820]">
            Profil Desa Wisata
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-[#525E52] leading-relaxed whitespace-pre-line">
            {about.profileText}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#202820]">Sejarah Desa</h2>
          <div className="space-y-4 text-sm sm:text-base text-[#525E52] leading-relaxed whitespace-pre-line">
            {about.historyText}
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="bg-[#244B35] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-sm font-medium text-[#A5B98A]">Visi Kami</p>
            <h2 className="text-2xl sm:text-3xl font-semibold leading-snug text-balance">
              {about.visionText}
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-sm font-medium text-[#A5B98A]">Misi Pembangunan Berkelanjutan</p>
            <ul className="space-y-4">
              {about.missionItems.map((mission, idx) => (
                <li key={idx} className="flex items-start gap-3.5 text-sm sm:text-base text-white/90">
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-[#A5B98A]/20 text-[#A5B98A] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span className="leading-relaxed">{mission}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Uniqueness */}
      {about.uniquenessItems.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="max-w-xl mb-10 space-y-2">
            <h2 className="text-3xl font-semibold text-[#202820]">Keunikan Desa</h2>
            <p className="text-sm sm:text-base text-[#525E52]">
              Nilai kearifan lokal yang membedakan pengalaman berkunjung di Desa Wisata Nusantara.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {about.uniquenessItems.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-[#E2DDD0] bg-[#F7F3EA]/50 space-y-2"
              >
                <p className="text-xs font-medium text-[#244B35] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </p>
                <h3 className="text-xl font-semibold text-[#202820]">{item.title}</h3>
                <p className="text-sm text-[#525E52] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Local Potential */}
      {about.potentialsText && (
        <section className="border-t border-[#E2DDD0] bg-[#EDE5D3]/40">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#202820]">
                Potensi Wisata & Budaya Lokal
              </h2>
              <p className="text-sm sm:text-base text-[#525E52] leading-relaxed">
                {about.potentialsText}
              </p>
            </div>
            <Link
              to="/destinasi"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] whitespace-nowrap shrink-0"
            >
              <span>Jelajahi Destinasi</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
