import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { fetchDestinations } from '../../services/api';
import type { Destination } from '../../types';
import { DestinationCard } from '../../components/public/DestinationCard';

export function DestinationsPage() {
  const [items, setItems] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDestinations()
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat destinasi.'))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((d) => d.category)));
    return ['Semua', ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((d) => {
      const matchCategory = selectedCategory === 'Semua' || d.category === selectedCategory;
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.shortDescription.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [items, selectedCategory, searchQuery]);

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F7F3EA] border-b border-[#E2DDD0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#202820]">
            Destinasi Wisata
          </h1>
          <p className="text-sm sm:text-base text-[#525E52] max-w-2xl">
            Temukan informasi lengkap lokasi, harga tiket masuk, jam operasional, serta fasilitas setiap destinasi di Desa Wisata Nusantara.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[#244B35] text-white'
                    : 'bg-[#F7F3EA] text-[#525E52] hover:text-[#202820]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#525E52] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari destinasi..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#E2DDD0] text-sm focus:outline-none focus:ring-2 focus:ring-[#244B35]/20 focus:border-[#244B35]"
            />
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-[#F7F3EA] animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="p-6 rounded-2xl border border-[#F0CACA] bg-[#FFF5F5] text-sm text-[#8B1E1E]">
            {error}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="py-16 text-center space-y-2 border border-dashed border-[#E2DDD0] rounded-2xl">
            <p className="text-base font-medium text-[#202820]">Destinasi tidak ditemukan</p>
            <p className="text-sm text-[#525E52]">
              Coba pilih kategori lain atau hapus kata kunci pencarian.
            </p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {filtered.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
