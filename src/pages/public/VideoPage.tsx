import { useEffect, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { fetchVideos } from '../../services/api';
import type { VideoItem } from '../../types';
import { SafeImage } from '../../components/common/SafeImage';
import { safeExternalHref } from '../../lib/format';

export function VideoPage() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchVideos()
      .then((rows) => {
        setVideos(rows);
        if (rows[0]) setActiveId(rows[0].id);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat video.'))
      .finally(() => setLoading(false));
  }, []);

  const currentVideo = videos.find((v) => v.id === activeId) ?? videos[0] ?? null;

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F7F3EA] border-b border-[#E2DDD0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#202820]">
            Video Galeri
          </h1>
          <p className="text-sm sm:text-base text-[#525E52] max-w-2xl">
            Kumpulan video promosi, panduan perjalanan, dan cerita budaya langsung dari Desa Wisata Nusantara.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
        {loading && <div className="aspect-video rounded-2xl bg-[#F7F3EA] animate-pulse" />}
        {error && (
          <div className="p-6 rounded-2xl border border-[#F0CACA] bg-[#FFF5F5] text-sm text-[#8B1E1E]">
            {error}
          </div>
        )}

        {!loading && !error && currentVideo && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-4">
                <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-[#E2DDD0]">
                  <iframe
                    key={currentVideo.youtubeId}
                    title={currentVideo.title}
                    src={`https://www.youtube.com/embed/${currentVideo.youtubeId}?rel=0`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <p className="text-xs font-medium text-[#244B35] tabular-nums">
                      {currentVideo.category}
                      {currentVideo.duration ? ` · ${currentVideo.duration}` : ''}
                    </p>
                    <h2 className="text-2xl font-semibold text-[#202820]">
                      {currentVideo.title}
                    </h2>
                    <p className="text-sm text-[#525E52] leading-relaxed">
                      {currentVideo.description}
                    </p>
                  </div>
                  <a
                    href={safeExternalHref(currentVideo.youtubeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E2DDD0] text-sm font-medium text-[#202820] hover:bg-[#F7F3EA] whitespace-nowrap shrink-0"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-3">
                <h3 className="text-sm font-semibold text-[#202820] mb-2">Daftar Putar Video</h3>
                {videos.map((video) => {
                  const active = video.id === currentVideo.id;
                  return (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => setActiveId(video.id)}
                      className={`w-full text-left flex gap-3.5 p-2.5 rounded-xl border transition-colors ${
                        active
                          ? 'border-[#244B35] bg-[#F7F3EA]'
                          : 'border-[#E2DDD0] hover:bg-[#F7F3EA]/60'
                      }`}
                    >
                      <div className="relative w-28 aspect-video rounded-lg overflow-hidden shrink-0 bg-black">
                        <SafeImage
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                          <Play className="w-4 h-4 text-white fill-current" />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1 py-0.5">
                        <p className="text-sm font-semibold text-[#202820] line-clamp-2">
                          {video.title}
                        </p>
                        <p className="mt-1 text-xs text-[#525E52] tabular-nums">
                          {video.category}
                          {video.duration ? ` · ${video.duration}` : ''}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {!loading && !error && videos.length === 0 && (
          <div className="py-16 text-center text-sm text-[#525E52] border border-dashed border-[#E2DDD0] rounded-2xl">
            Belum ada video promosi yang dipublikasikan.
          </div>
        )}
      </section>
    </div>
  );
}
