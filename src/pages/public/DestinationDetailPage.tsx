import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Navigation, Ticket, Check, MessageCircle } from 'lucide-react';
import { fetchDestinationBySlug, fetchDestinations } from '../../services/api';
import type { Destination, SiteSettings } from '../../types';
import { buildWhatsAppUrl, formatRupiah } from '../../lib/format';
import { SafeImage } from '../../components/common/SafeImage';
import { DestinationCard } from '../../components/public/DestinationCard';

export function DestinationDetailPage() {
  const { slug } = useParams();
  const { settings } = useOutletContext<{ settings: SiteSettings | null }>();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [related, setRelated] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    Promise.all([fetchDestinationBySlug(slug), fetchDestinations()])
      .then(([dest, all]) => {
        setDestination(dest);
        setRelated(all.filter((d) => d.slug !== dest.slug).slice(0, 2));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Destinasi tidak ditemukan.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 space-y-6">
        <div className="h-6 w-40 bg-[#F7F3EA] rounded animate-pulse" />
        <div className="h-[420px] rounded-2xl bg-[#F7F3EA] animate-pulse" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-[#202820]">Destinasi Tidak Ditemukan</h1>
        <p className="text-sm text-[#525E52]">{error}</p>
        <Link
          to="/destinasi"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Destinasi</span>
        </Link>
      </div>
    );
  }

  const directionsUrl =
    destination.latitude && destination.longitude
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination.latitude)},${encodeURIComponent(destination.longitude)}`
      : settings?.googleMapsDirectionsUrl || '/lokasi';

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber || '6281234567890',
    `Halo admin Desa Wisata Nusantara, saya ingin bertanya tentang destinasi ${destination.name}.`,
  );

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <Link
          to="/destinasi"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#525E52] hover:text-[#244B35] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Destinasi</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-3">
              <p className="text-sm font-medium text-[#244B35]">{destination.category}</p>
              <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#202820] text-balance">
                {destination.name}
              </h1>
              <p className="text-base text-[#525E52] leading-relaxed">
                {destination.shortDescription}
              </p>
            </div>

            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#E2DDD0] bg-[#F7F3EA]">
              <SafeImage
                src={destination.imageUrl}
                alt={destination.name}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-[#202820]">Tentang Destinasi Ini</h2>
              <p className="text-sm sm:text-base text-[#525E52] leading-relaxed whitespace-pre-line">
                {destination.description}
              </p>
            </div>

            {destination.facilities && destination.facilities.length > 0 && (
              <div className="pt-6 border-t border-[#E2DDD0] space-y-4">
                <h2 className="text-xl font-semibold text-[#202820]">Fasilitas Tersedia</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {destination.facilities.map((facility, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2.5 text-sm text-[#202820]"
                    >
                      <Check className="w-4 h-4 text-[#244B35] shrink-0" />
                      <span>{facility}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {destination.tips && (
              <div className="p-6 rounded-2xl bg-[#F7F3EA] border border-[#E2DDD0] space-y-2">
                <h2 className="text-base font-semibold text-[#202820]">Tips Kunjungan</h2>
                <p className="text-sm text-[#525E52] leading-relaxed">{destination.tips}</p>
              </div>
            )}
          </div>

          {/* Right Info Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-[#F7F3EA] rounded-2xl border border-[#E2DDD0] p-6 space-y-6">
            <div>
              <p className="text-xs text-[#525E52]">Harga Tiket Masuk</p>
              <p className="mt-1 font-display text-3xl font-semibold text-[#244B35] tabular-nums">
                {formatRupiah(destination.ticketPrice)}
              </p>
              {destination.ticketNote && (
                <p className="mt-1 text-xs text-[#525E52]">{destination.ticketNote}</p>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-[#E2DDD0] text-sm">
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 mt-0.5 text-[#244B35] shrink-0" />
                <div>
                  <p className="font-medium text-[#202820]">Jam Operasional</p>
                  <p className="text-[#525E52] tabular-nums">{destination.operatingHours}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-[#244B35] shrink-0" />
                <div>
                  <p className="font-medium text-[#202820]">Lokasi</p>
                  <p className="text-[#525E52]">{destination.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Ticket className="w-4 h-4 mt-0.5 text-[#244B35] shrink-0" />
                <div>
                  <p className="font-medium text-[#202820]">Total Dilihat</p>
                  <p className="text-[#525E52] tabular-nums">
                    {destination.viewCount.toLocaleString('id-ID')} kunjungan halaman
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <Link
                to={`/pesan?destinasi=${destination.id}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#244B35] text-white text-sm font-semibold hover:bg-[#193626] transition-colors"
              >
                <Ticket className="w-4 h-4" />
                <span>Pesan Tiket (QRIS / Transfer)</span>
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#244B35] text-[#244B35] text-sm font-medium hover:bg-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tanya via WhatsApp</span>
              </a>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2DDD0] bg-white text-[#202820] text-sm font-medium hover:bg-[#EDE5D3]/40 transition-colors"
              >
                <Navigation className="w-4 h-4" />
                <span>Petunjuk Arah</span>
              </a>
            </div>
          </aside>
        </div>

        {/* Related Destinations */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#E2DDD0]">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#202820] mb-8">
              Destinasi Lainnya
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map((item) => (
                <DestinationCard key={item.id} destination={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
