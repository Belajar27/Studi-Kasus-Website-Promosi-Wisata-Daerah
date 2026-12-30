import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Images,
  Video,
  FileText,
  MapPin,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Quote,
  Receipt,
  QrCode,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { BrandMark } from '../components/common/BrandMark';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/transaksi', label: 'Transaksi Pembayaran', icon: Receipt, end: false },
  { to: '/admin/metode-pembayaran', label: 'Barcode & Rekening', icon: QrCode, end: false },
  { to: '/admin/destinasi', label: 'Kelola Destinasi', icon: Compass, end: false },
  { to: '/admin/galeri', label: 'Foto Galeri', icon: Images, end: false },
  { to: '/admin/video', label: 'Video Promosi', icon: Video, end: false },
  { to: '/admin/tentang', label: 'Tentang Kami', icon: FileText, end: false },
  { to: '/admin/lokasi', label: 'Lokasi & Maps', icon: MapPin, end: false },
  { to: '/admin/kontak', label: 'Kontak & Pesan', icon: MessageSquare, end: false },
  { to: '/admin/testimoni', label: 'Testimoni', icon: Quote, end: false },
  { to: '/admin/pengaturan', label: 'Pengaturan Admin', icon: Settings, end: false },
];

const ROUTE_TITLES: Record<string, string> = {
  '/admin': 'Ringkasan Dashboard',
  '/admin/transaksi': 'Transaksi Pembayaran',
  '/admin/metode-pembayaran': 'Barcode QRIS & Transfer Bank',
  '/admin/destinasi': 'Kelola Destinasi',
  '/admin/galeri': 'Kelola Foto Galeri',
  '/admin/video': 'Kelola Video Promosi',
  '/admin/tentang': 'Kelola Tentang Kami',
  '/admin/lokasi': 'Kelola Lokasi & Maps',
  '/admin/kontak': 'Kontak & Pesan Pengunjung',
  '/admin/testimoni': 'Kelola Testimoni',
  '/admin/pengaturan': 'Pengaturan Admin',
};

export function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle = ROUTE_TITLES[location.pathname] ?? 'Panel Admin';

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#244B35] text-white">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/15">
        <Link
          to="/admin"
          onClick={() => setDrawerOpen(false)}
          className="inline-flex items-center gap-2.5 font-display text-base font-semibold whitespace-nowrap shrink-0"
        >
          <BrandMark className="w-5 h-5 text-[#A5B98A]" />
          <span>Nusantara Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Tutup menu"
          className="lg:hidden p-1.5 text-white/80 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1" aria-label="Menu admin">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#244B35]'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/15 space-y-3">
        <div className="px-2">
          <p className="text-sm font-medium text-white truncate">
            {profile?.fullName || 'Pengelola Desa'}
          </p>
          <p className="text-xs text-[#A5B98A] truncate">
            {profile?.role === 'super_admin'
              ? 'Super Admin'
              : profile?.role === 'admin'
                ? 'Admin'
                : 'Editor'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-white/25 text-sm font-medium text-white hover:bg-white/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F6F2] text-[#202820]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full animate-fade-in">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2DDD0] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi admin"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#202820] hover:bg-[#F7F3EA]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#525E52] truncate hidden sm:block">
                Desa Wisata Nusantara · Admin
              </p>
              <h1 className="font-sans text-base sm:text-lg font-semibold text-[#202820] truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm font-medium text-[#202820] hover:bg-[#F7F3EA] transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-4 h-4 text-[#244B35]" />
            <span className="hidden sm:inline">Lihat Website</span>
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
