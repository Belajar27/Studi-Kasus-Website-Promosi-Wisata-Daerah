import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Ticket } from 'lucide-react';
import { useVisitorAuth } from '../../hooks/useVisitorAuth';
import { BrandMark } from '../../components/common/BrandMark';
import { SafeImage } from '../../components/common/SafeImage';

export function UserLoginPage() {
  const { visitor, loading, error, signIn } = useVisitorAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextRaw = searchParams.get('next') || '/akun';
  const nextPath = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/akun';

  useEffect(() => {
    if (!loading && visitor) {
      navigate(nextPath, { replace: true });
    }
  }, [loading, visitor, navigate, nextPath]);

  const handleLogin = async () => {
    const user = await signIn();
    if (user) {
      navigate(nextPath, { replace: true });
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      <div className="hidden lg:block lg:col-span-6 relative bg-[#193626]">
        <SafeImage
          src="/src/assets/images/dest_air_terjun_1798193513884.jpg"
          alt="Air Terjun Desa Wisata Nusantara"
          loading="eager"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20 flex flex-col justify-between p-12 text-white">
          <Link to="/" className="inline-flex items-center gap-2.5 font-display text-xl font-semibold">
            <BrandMark className="w-6 h-6 text-[#A5B98A]" />
            <span>Desa Wisata Nusantara</span>
          </Link>
          <div className="max-w-md space-y-3">
            <h2 className="font-display text-3xl font-semibold leading-snug">
              Pesan tiket lebih mudah dengan pembayaran QRIS dan transfer bank.
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Masuk untuk menyimpan riwayat pemesanan, mengunggah bukti pembayaran, dan memantau status tiket kunjungan Anda.
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-12 py-12">
        <div className="max-w-md w-full mx-auto space-y-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#525E52] hover:text-[#244B35]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="space-y-2">
            <div className="lg:hidden inline-flex items-center gap-2 font-display text-lg font-semibold text-[#244B35] mb-2">
              <BrandMark className="w-5 h-5" />
              <span>Desa Wisata Nusantara</span>
            </div>
            <h1 className="text-3xl font-semibold text-[#202820] tracking-tight">
              Masuk Akun Pengunjung
            </h1>
            <p className="text-sm text-[#525E52] leading-relaxed">
              Gunakan akun Google Anda untuk memesan tiket wisata dan mengakses riwayat pembayaran.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-xl border border-[#F0CACA] bg-[#FFF5F5] text-sm text-[#8B1E1E]">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <button
              type="button"
              onClick={handleLogin}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-[#244B35] text-white text-sm font-semibold hover:bg-[#193626] disabled:opacity-60 transition-colors"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#FFFFFF"
                    d="M21.35 11.1H12v2.9h5.35c-.25 1.35-1.5 3.95-5.35 3.95-3.2 0-5.85-2.65-5.85-5.95s2.65-5.95 5.85-5.95c1.85 0 3.05.8 3.75 1.45l2.55-2.45C16.7 3.55 14.55 2.7 12 2.7 6.85 2.7 2.7 6.85 2.7 12s4.15 9.3 9.3 9.3c5.35 0 8.9-3.75 8.9-9.05 0-.6-.05-1.05-.15-1.15Z"
                  />
                </svg>
              )}
              <span>{loading ? 'Memproses...' : 'Lanjutkan dengan Google'}</span>
            </button>

            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-[#F7F3EA] border border-[#E2DDD0] text-xs text-[#525E52] leading-relaxed">
              <Ticket className="w-4 h-4 text-[#244B35] shrink-0 mt-0.5" />
              <p>
                Halaman ini khusus untuk pengunjung dan pemesanan tiket. Untuk pengelola desa, silakan buka{' '}
                <a href="/admin" className="text-[#244B35] font-medium underline">
                  Web Admin Terpisah
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
