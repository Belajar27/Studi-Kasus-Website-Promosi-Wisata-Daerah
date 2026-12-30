import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import { AdminLayout } from './layouts/AdminLayout';
import { ProtectedRoute } from './components/admin/ProtectedRoute';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage';
import { AdminPaymentMethodsPage } from './pages/admin/AdminPaymentMethodsPage';
import { AdminDestinationsPage } from './pages/admin/AdminDestinationsPage';
import { AdminGalleriesPage } from './pages/admin/AdminGalleriesPage';
import { AdminVideosPage } from './pages/admin/AdminVideosPage';
import { AdminAboutPage } from './pages/admin/AdminAboutPage';
import { AdminLocationPage } from './pages/admin/AdminLocationPage';
import { AdminContactPage } from './pages/admin/AdminContactPage';
import { AdminTestimonialsPage } from './pages/admin/AdminTestimonialsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function AdminApp() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="transaksi" element={<AdminTransactionsPage />} />
              <Route path="metode-pembayaran" element={<AdminPaymentMethodsPage />} />
              <Route path="destinasi" element={<AdminDestinationsPage />} />
              <Route path="galeri" element={<AdminGalleriesPage />} />
              <Route path="video" element={<AdminVideosPage />} />
              <Route path="tentang" element={<AdminAboutPage />} />
              <Route path="lokasi" element={<AdminLocationPage />} />
              <Route path="kontak" element={<AdminContactPage />} />
              <Route path="testimoni" element={<AdminTestimonialsPage />} />
              <Route path="pengaturan" element={<AdminSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
