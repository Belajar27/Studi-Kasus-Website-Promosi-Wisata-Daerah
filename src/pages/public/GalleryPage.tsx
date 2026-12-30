import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { fetchGalleries } from '../../services/api';
import type { GalleryItem } from '../../types';
import { SafeImage } from '../../components/common/SafeImage';

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('Semua');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    fetchGalleries()
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat galeri.'))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    return ['Semua', ...Array.from(new Set(items.map((i) => i.category)))];
  }, [items]);

  const filtered = useMemo(() => {
    return category === 'Semua' ? items : items.filter((i) => i.category === category);
  }, [items, category]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F7F3EA] border-b border-[#E2DDD0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#202820]">
            Galeri Foto
          </h1>
          <p className="text-sm sm:text-base text-[#525E52] max-w-2xl">
            Dokumentasi lanskap pegunungan, destinasi unggulan, sajian kuliner tradisional, serta kehidupan budaya Desa Wisata Nusantara.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setLightboxIdx(null);
              }}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#244B35] text-white'
                  : 'bg-[#F7F3EA] text-[#525E52] hover:text-[#202820]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-[4/3] rounded-2xl bg-[#F7F3EA] animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="p-6 rounded-2xl border border-[#F0CACA] bg-[#FFF5F5] text-sm text-[#8B1E1E]">
            {error}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group text-left rounded-2xl overflow-hidden border border-[#E2DDD0] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244B35]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F7F3EA]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-[#244B35]">{item.category}</p>
                  <h2 className="mt-0.5 text-sm font-semibold text-[#202820]">{item.title}</h2>
                  {item.caption && (
                    <p className="mt-1 text-xs text-[#525E52] line-clamp-2">{item.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="py-16 text-center text-sm text-[#525E52] border border-dashed border-[#E2DDD0] rounded-2xl">
            Belum ada foto pada kategori ini.
          </div>
        )}
      </section>

      {activePhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length);
            }}
            aria-label="Foto sebelumnya"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 mr-4 shrink-0"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div
            className="max-w-4xl w-full bg-[#151A15] rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 text-white border-b border-white/10">
              <div>
                <p className="text-sm font-semibold">{activePhoto.title}</p>
                <p className="text-xs text-white/70 tabular-nums">
                  {activePhoto.category} · {lightboxIdx + 1} / {filtered.length}
                  {activePhoto.photographer ? ` · ${activePhoto.photographer}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Tutup lightbox"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[70vh]">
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

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % filtered.length);
            }}
            aria-label="Foto berikutnya"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 ml-4 shrink-0"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}
