import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VisitorAuthProvider } from './hooks/useVisitorAuth';
import { ToastProvider } from './hooks/useToast';
import { PublicLayout } from './layouts/PublicLayout';

import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { DestinationsPage } from './pages/public/DestinationsPage';
import { DestinationDetailPage } from './pages/public/DestinationDetailPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { VideoPage } from './pages/public/VideoPage';
import { LocationPage } from './pages/public/LocationPage';
import { ContactPage } from './pages/public/ContactPage';
import { UserLoginPage } from './pages/public/UserLoginPage';
import { BookingPage } from './pages/public/BookingPage';
import { UserAccountPage } from './pages/public/UserAccountPage';
import { InvoicePage } from './pages/public/InvoicePage';

export default function App() {
  return (
    <ToastProvider>
      <VisitorAuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Standalone Visitor Login */}
            <Route path="/masuk" element={<UserLoginPage />} />

            {/* Public Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/tentang" element={<AboutPage />} />
              <Route path="/destinasi" element={<DestinationsPage />} />
              <Route path="/destinasi/:slug" element={<DestinationDetailPage />} />
              <Route path="/galeri" element={<GalleryPage />} />
              <Route path="/video" element={<VideoPage />} />
              <Route path="/lokasi" element={<LocationPage />} />
              <Route path="/kontak" element={<ContactPage />} />
              <Route path="/pesan" element={<BookingPage />} />
              <Route path="/akun" element={<UserAccountPage />} />
              <Route path="/pesanan/:invoiceCode" element={<InvoicePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </VisitorAuthProvider>
    </ToastProvider>
  );
}
