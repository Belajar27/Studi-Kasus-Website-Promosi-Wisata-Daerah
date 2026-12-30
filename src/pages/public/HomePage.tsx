import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Star, X, MapPin } from 'lucide-react';
import { fetchHome, type HomePayload } from '../../services/api';
import type { GalleryItem, VideoItem } from '../../types';
import { SafeImage } from '../../components/common/SafeImage';
import { DestinationCard } from '../../components/public/DestinationCard';
import { safeExternalHref } from '../../lib/format';

export function HomePage() {
  const [data, setData] = useState<HomePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  useEffect(() => {
    fetchHome()
      .then((payload) => setData(payload))
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat halaman.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="h-[82vh] min-h-[540px] bg-[#EDE5D3]/60 animate-pulse" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-[#F7F3EA] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 pt-20">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-semibold text-[#202820]">Gagal Memuat Konten</h1>
          <p className="text-sm text-[#525E52]">{error || 'Data desa belum tersedia.'}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626]"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  const { settings, about, destinations, galleries, videos, testimonials } = data;
  const featuredDestinations = destinations.filter((d) => d.isFeatured).slice(0, 4);
  const shownDestinations =
    featuredDestinations.length > 0 ? featuredDestinations : destinations.slice(0, 4);
  const featuredGalleries = galleries.slice(0, 6);
  const featuredVideo = videos.find((v) => v.isFeatured) ?? videos[0] ?? null;
  const secondaryVideos = videos.filter((v) => v.id !== featuredVideo?.id).slice(0, 2);

  return (
    <div className="bg-white text-[#202820]">
      {/* Hero Section */}
      <section className="relative min-h-[82vh] sm:min-h-[86vh] flex items-end overflow-hidden bg-[#193626]">
        <div className="absolute inset-0">
          <SafeImage
            src={settings.heroImageUrl}
            alt={settings.heroTitle}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/38 to-black/20" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pb-16 sm:pb-24 pt-32">
          <div className="max-w-2xl space-y-5">
            <h1 className="font-display text-[clamp(2.25rem,4.6vw,4rem)] font-semibold leading-[1.08] tracking-tight text-white text-balance">
              {settings.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              {settings.heroSubtitle}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to="/destinasi"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#EDE5D3] text-[#202820] text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap"
              >
                <span>Jelajahi Wisata</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/tentang"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/40 text-white text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Kenali Desa Kami
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Village Quick Metrics Row */}
      {about?.stats && about.stats.length > 0 && (
        <section className="border-b border-[#E2DDD0] bg-[#F7F3EA]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {about.stats.slice(0, 4).map((stat, idx) => (
              <div key={idx} className="space-y-1">
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#244B35] tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-[#525E52]">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Destinations */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="max-w-xl space-y-2">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#202820] tracking-tight text-balance">
              Destinasi Wisata Unggulan
            </h2>
            <p className="text-sm sm:text-base text-[#525E52] leading-relaxed">
              Pilih pengalaman alam, kuliner khas, perkemahan pinus, hingga panorama lembah terbaik di desa kami.
            </p>
          </div>
          <Link
            to="/destinasi"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#244B35] hover:text-[#193626] whitespace-nowrap shrink-0"
          >
            <span>Lihat Semua Destinasi</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {shownDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* Brief About Section */}
      {about && (
        <section className="bg-[#EDE5D3]/45 border-y border-[#E2DDD0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-[#EDE5D3] min-h-[300px]">
              <SafeImage
                src={about.heroImageUrl || settings.heroImageUrl}
                alt="Kehidupan budaya di Desa Wisata Nusantara"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-sm font-medium text-[#244B35]">Tentang Desa Kami</p>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#202820] tracking-tight text-balance">
                {about.title}
              </h2>
              <p className="text-sm sm:text-base text-[#525E52] leading-relaxed">
                {about.subtitle}
              </p>
              <p className="text-sm text-[#525E52] leading-relaxed line-clamp-4">
                {about.profileText}
              </p>
              <div className="pt-2">
                <Link
                  to="/tentang"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] transition-colors"
                >
                  <span>Baca Sejarah & Visi Desa</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Selected Photo Gallery */}
      {featuredGalleries.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-xl space-y-2">
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#202820] tracking-tight">
                Galeri Foto Pilihan
              </h2>
              <p className="text-sm sm:text-base text-[#525E52]">
                Potret ketenangan alam, kuliner hangat, dan aktivitas budaya masyarakat desa.
              </p>
            </div>
            <Link
              to="/galeri"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#244B35] hover:text-[#193626] whitespace-nowrap shrink-0"
            >
              <span>Buka Galeri Lengkap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredGalleries.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePhoto(item)}
                className="group w-full min-w-0 text-left rounded-2xl overflow-hidden border border-[#E2DDD0] bg-[#F7F3EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244B35]"
              >
                <div className="w-full aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4 bg-white">
                  <p className="text-xs text-[#244B35] font-medium">{item.category}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#202820] truncate">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Promotional Video Section */}
      {featuredVideo && (
        <section className="bg-[#193626] text-white">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="max-w-xl space-y-2">
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                  Video Promosi Desa
                </h2>
                <p className="text-sm sm:text-base text-white/80">
                  Saksikan suasana asli perjalanan wisata, budaya, dan kuliner di Desa Wisata Nusantara.
                </p>
              </div>
              <Link
                to="/video"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A5B98A] hover:text-white whitespace-nowrap shrink-0"
              >
                <span>Semua Video</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <button
                type="button"
                onClick={() => setActiveVideo(featuredVideo)}
                className="lg:col-span-8 group relative w-full min-w-0 rounded-2xl overflow-hidden bg-black text-left min-h-[280px] sm:min-h-[360px] lg:min-h-0 lg:aspect-video flex flex-col justify-end"
              >
                <SafeImage
                  src={featuredVideo.thumbnailUrl}
                  alt={featuredVideo.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />
                <div className="relative z-10 flex flex-col justify-end p-5 sm:p-8">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-[#244B35] flex items-center justify-center mb-3 sm:mb-4 transition-transform group-hover:scale-105 shrink-0">
                    <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5 fill-current" />
                  </div>
                  <p className="text-xs text-[#A5B98A] tabular-nums">
                    {featuredVideo.category}
                    {featuredVideo.duration ? ` · ${featuredVideo.duration}` : ''}
                  </p>
                  <h3 className="mt-1 text-lg sm:text-2xl font-semibold text-white">
                    {featuredVideo.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-white/80 line-clamp-2 max-w-xl">
                    {featuredVideo.description}
                  </p>
                </div>
              </button>

              <div className="lg:col-span-4 min-w-0 flex flex-col gap-5 justify-between">
                {secondaryVideos.map((vid) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setActiveVideo(vid)}
                    className="group w-full min-w-0 flex-1 rounded-2xl overflow-hidden bg-white/5 border border-white/15 text-left hover:bg-white/10 transition-colors flex flex-col"
                  >
                    <div className="relative w-full aspect-[16/9] overflow-hidden bg-black">
                      <SafeImage
                        src={vid.thumbnailUrl}
                        alt={vid.title}
                        className="w-full h-full object-cover opacity-85 group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                        <span className="w-11 h-11 rounded-full bg-white/95 text-[#244B35] flex items-center justify-center">
                          <Play className="w-5 h-5 ml-0.5 fill-current" />
                        </span>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <p className="text-xs text-[#A5B98A] tabular-nums">
                        {vid.category}
                        {vid.duration ? ` · ${vid.duration}` : ''}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-white line-clamp-2">
                        {vid.title}
                      </h3>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="max-w-xl mb-10 sm:mb-12 space-y-2">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#202820] tracking-tight">
              Cerita Pengunjung
            </h2>
            <p className="text-sm sm:text-base text-[#525E52]">
              Kesan wisatawan yang telah merasakan udara sejuk dan keramahan Desa Wisata Nusantara.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((item) => (
              <figure
                key={item.id}
                className="bg-[#F7F3EA]/70 rounded-2xl border border-[#E2DDD0] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-[#244B35] mb-4" aria-label={`Penilaian ${item.rating} dari 5`}>
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-sm leading-relaxed text-[#202820]">
                    “{item.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-6 pt-4 border-t border-[#E2DDD0]">
                  <p className="text-sm font-semibold text-[#202820]">{item.visitorName}</p>
                  <p className="text-xs text-[#525E52]">
                    {item.role} · {item.origin}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Visit & Map Callout */}
      <section className="border-t border-[#E2DDD0] bg-[#EDE5D3]/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#202820]">
              Rencanakan Kunjungan Anda
            </h2>
            <p className="text-sm text-[#525E52] flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#244B35]" />
              <span>{settings.address}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/lokasi"
              className="px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] transition-colors whitespace-nowrap"
            >
              Lihat Peta Lokasi
            </Link>
            <Link
              to="/kontak"
              className="px-5 py-2.5 rounded-lg border border-[#244B35] text-[#244B35] text-sm font-medium hover:bg-white transition-colors whitespace-nowrap"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>
      </section>

      {/* Photo Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[80] bg-black/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#151A15] rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 text-white border-b border-white/10">
              <div>
                <p className="text-sm font-semibold">{activePhoto.title}</p>
                <p className="text-xs text-white/70">
                  {activePhoto.category}
                  {activePhoto.photographer ? ` · Foto oleh ${activePhoto.photographer}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Tutup tampilan foto"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] bg-black flex items-center justify-center">
              <SafeImage
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[70vh] w-full object-contain"
              />
            </div>
            {activePhoto.caption && (
              <p className="px-5 py-3.5 text-sm text-white/85">{activePhoto.caption}</p>
            )}
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-[80] bg-black/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#151A15] rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 text-white border-b border-white/10">
              <div>
                <p className="text-sm font-semibold">{activeVideo.title}</p>
                <p className="text-xs text-white/70">{activeVideo.category}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Tutup video"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                title={activeVideo.title}
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm text-white/80">
              <p className="flex-1 min-w-[200px]">{activeVideo.description}</p>
              <a
                href={safeExternalHref(activeVideo.youtubeUrl)}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-[#A5B98A] hover:text-white whitespace-nowrap"
              >
                Buka di YouTube
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
