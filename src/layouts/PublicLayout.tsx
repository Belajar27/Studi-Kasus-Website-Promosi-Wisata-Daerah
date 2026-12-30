import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { fetchSettings, trackVisit } from '../services/api';
import { buildWhatsAppUrl, safeExternalHref } from '../lib/format';
import { useVisitorAuth } from '../hooks/useVisitorAuth';
import type { SiteSettings } from '../types';
import { BrandMark } from '../components/common/BrandMark';

const NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/tentang', label: 'Tentang Kami', end: false },
  { to: '/destinasi', label: 'Destinasi', end: false },
  { to: '/galeri', label: 'Galeri', end: false },
  { to: '/kontak', label: 'Kontak', end: false },
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const { visitor } = useVisitorAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    fetchSettings()
      .then((s) => setSettings(s))
      .catch(() => undefined);
  }, [location.pathname]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    const sessionKey = 'dwn_visited_today';
    const today = new Date().toISOString().slice(0, 10);
    const alreadyCounted = sessionStorage.getItem(sessionKey) === today;
    if (!alreadyCounted) {
      sessionStorage.setItem(sessionKey, today);
    }
    trackVisit(!alreadyCounted);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const siteName = settings?.siteName || 'Desa Wisata Nusantara';
  const useSolidBar = !isHome || scrolled || menuOpen;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202820] overflow-x-clip">
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
          useSolidBar
            ? 'bg-white/95 backdrop-blur-md border-b border-[#E2DDD0] text-[#202820]'
            : 'bg-gradient-to-b from-black/55 to-transparent text-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight whitespace-nowrap min-w-0"
          >
            <BrandMark className="w-6 h-6 shrink-0" />
            <span className="truncate">{siteName}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 border-b transition-colors ${
                    isActive
                      ? useSolidBar
                        ? 'border-[#244B35] text-[#244B35]'
                        : 'border-white text-white'
                      : useSolidBar
                        ? 'border-transparent text-[#525E52] hover:text-[#244B35]'
                        : 'border-transparent text-white/85 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={visitor ? '/akun' : '/masuk'}
              className={`hidden md:inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                useSolidBar
                  ? 'bg-[#244B35] text-white hover:bg-[#193626]'
                  : 'bg-white text-[#202820] hover:bg-[#EDE5D3]'
              }`}
            >
              {visitor ? 'Akun Saya' : 'Masuk'}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244B35]"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-white border-t border-[#E2DDD0] px-5 py-4 text-[#202820] animate-fade-in">
            <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#EDE5D3]/60 text-[#244B35]'
                        : 'text-[#202820] hover:bg-[#F7F3EA]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/video"
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#202820] hover:bg-[#F7F3EA]"
              >
                Video Promosi
              </Link>
              <Link
                to="/lokasi"
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#202820] hover:bg-[#F7F3EA]"
              >
                Peta Lokasi
              </Link>
              <div className="pt-3 mt-2 border-t border-[#E2DDD0] space-y-2">
                <Link
                  to="/pesan"
                  className="block w-full text-center px-4 py-2.5 rounded-lg border border-[#244B35] text-[#244B35] text-sm font-medium hover:bg-[#F7F3EA]"
                >
                  Pesan Tiket
                </Link>
                <Link
                  to={visitor ? '/akun' : '/masuk'}
                  className="block w-full text-center px-4 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626]"
                >
                  {visitor ? 'Akun Saya' : 'Masuk Akun'}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className={`flex-1 ${isHome ? '' : 'pt-16'}`}>
        <Outlet context={{ settings }} />
      </main>

      <footer className="bg-[#244B35] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2.5 font-display text-xl font-semibold">
                <BrandMark className="w-6 h-6 text-[#A5B98A]" />
                <span>{siteName}</span>
              </div>
              <p className="text-sm text-white/80 leading-relaxed max-w-xs">
                {settings?.tagline ||
                  'Harmoni alam, budaya, dan keramahan lokal di pegunungan Nusantara.'}
              </p>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-[#A5B98A] mb-4">Navigasi</h3>
              <ul className="space-y-2.5 text-sm text-white/85">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link to="/tentang" className="hover:text-white transition-colors">
                    Tentang Kami
                  </Link>
                </li>
                <li>
                  <Link to="/destinasi" className="hover:text-white transition-colors">
                    Destinasi Wisata
                  </Link>
                </li>
                <li>
                  <Link to="/galeri" className="hover:text-white transition-colors">
                    Foto Galeri
                  </Link>
                </li>
                <li>
                  <Link to="/video" className="hover:text-white transition-colors">
                    Video Promosi
                  </Link>
                </li>
                <li>
                  <Link to="/lokasi" className="hover:text-white transition-colors">
                    Lokasi & Peta
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-[#A5B98A] mb-4">
                Informasi Kunjungan
              </h3>
              <ul className="space-y-3 text-sm text-white/85">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#A5B98A]" />
                  <span>
                    {settings?.address ||
                      'Jl. Raya Lembah Hijau No. 18, Desa Nusantara, Bogor'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 shrink-0 text-[#A5B98A]" />
                  <span>{settings?.operatingHours || 'Setiap Hari · 07.00 – 17.30 WIB'}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 shrink-0 text-[#A5B98A]" />
                  <a
                    href={buildWhatsAppUrl(
                      settings?.whatsappNumber || '6281234567890',
                      'Halo Desa Wisata Nusantara, saya ingin informasi kunjungan.',
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors tabular-nums"
                  >
                    {settings?.phone || '+62 812-3456-7890'}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 shrink-0 text-[#A5B98A]" />
                  <a
                    href={`mailto:${settings?.email || 'halo@desawisatanusantara.id'}`}
                    className="hover:text-white transition-colors"
                  >
                    {settings?.email || 'halo@desawisatanusantara.id'}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-[#A5B98A] mb-4">Media Sosial</h3>
              <ul className="space-y-2.5 text-sm text-white/85">
                {settings?.instagramUrl && (
                  <li>
                    <a
                      href={safeExternalHref(settings.instagramUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      Instagram
                    </a>
                  </li>
                )}
                {settings?.facebookUrl && (
                  <li>
                    <a
                      href={safeExternalHref(settings.facebookUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      Facebook
                    </a>
                  </li>
                )}
                {settings?.tiktokUrl && (
                  <li>
                    <a
                      href={safeExternalHref(settings.tiktokUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      TikTok
                    </a>
                  </li>
                )}
                {settings?.youtubeUrl && (
                  <li>
                    <a
                      href={safeExternalHref(settings.youtubeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      YouTube
                    </a>
                  </li>
                )}
              </ul>
              <div className="mt-6">
                <Link
                  to="/kontak"
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-[#EDE5D3] text-[#202820] text-sm font-medium hover:bg-white transition-colors"
                >
                  Kirim Pesan
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
            <p>© {new Date().getFullYear()} {siteName}. Hak cipta dilindungi.</p>
            <a href="/admin" className="hover:text-white transition-colors">
              Buka Web Admin Terpisah
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
