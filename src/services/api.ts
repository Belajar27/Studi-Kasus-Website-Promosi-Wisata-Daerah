import { authFetch } from '../lib/firebase';
import type {
  AboutPage,
  ContactMessage,
  DashboardSummary,
  Destination,
  GalleryItem,
  MessageStatus,
  PaymentMethod,
  Profile,
  SiteSettings,
  Testimonial,
  Transaction,
  TransactionStatus,
  VideoItem,
  VisitorUser,
} from '../types';

async function parseJson<T>(res: Response): Promise<T> {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof payload?.error === 'string' && payload.error
        ? payload.error
        : `Permintaan gagal (${res.status}).`;
    throw new Error(message);
  }
  return payload as T;
}

export interface HomePayload {
  settings: SiteSettings;
  about: AboutPage;
  destinations: Destination[];
  galleries: GalleryItem[];
  videos: VideoItem[];
  testimonials: Testimonial[];
}

// ---------- PUBLIC API ----------
export async function fetchHome(): Promise<HomePayload> {
  return parseJson<HomePayload>(await fetch('/api/public/home'));
}

export async function fetchSettings(): Promise<SiteSettings> {
  const data = await parseJson<{ settings: SiteSettings }>(await fetch('/api/public/settings'));
  return data.settings;
}

export async function fetchAbout(): Promise<AboutPage> {
  const data = await parseJson<{ about: AboutPage }>(await fetch('/api/public/about'));
  return data.about;
}

export async function fetchDestinations(category?: string): Promise<Destination[]> {
  const qs = category && category !== 'Semua' ? `?category=${encodeURIComponent(category)}` : '';
  const data = await parseJson<{ destinations: Destination[] }>(
    await fetch(`/api/public/destinations${qs}`),
  );
  return data.destinations;
}

export async function fetchDestinationBySlug(slug: string): Promise<Destination> {
  const data = await parseJson<{ destination: Destination }>(
    await fetch(`/api/public/destinations/${encodeURIComponent(slug)}`),
  );
  return data.destination;
}

export async function fetchGalleries(category?: string): Promise<GalleryItem[]> {
  const qs = category && category !== 'Semua' ? `?category=${encodeURIComponent(category)}` : '';
  const data = await parseJson<{ galleries: GalleryItem[] }>(
    await fetch(`/api/public/galleries${qs}`),
  );
  return data.galleries;
}

export async function fetchVideos(): Promise<VideoItem[]> {
  const data = await parseJson<{ videos: VideoItem[] }>(await fetch('/api/public/videos'));
  return data.videos;
}

export async function submitContactMessage(input: {
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  subject: string;
  message: string;
}) {
  return parseJson<{ ok: boolean; message: ContactMessage }>(
    await fetch('/api/public/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
  );
}

export async function trackVisit(isUnique: boolean) {
  await fetch('/api/public/visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isUnique }),
  }).catch(() => undefined);
}

// ---------- AUTH & ADMIN API ----------
export async function syncAuthProfile(): Promise<Profile> {
  const data = await parseJson<{ profile: Profile }>(
    await authFetch('/api/auth/sync', { method: 'POST' }),
  );
  return data.profile;
}

export async function fetchAdminDashboard(): Promise<DashboardSummary> {
  return parseJson<DashboardSummary>(await authFetch('/api/admin/dashboard'));
}

export async function uploadAdminImage(file: File): Promise<string> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Format file harus JPG, PNG, atau WebP.');
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error('Ukuran gambar maksimal 4 MB.');
  }

  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const data = await parseJson<{ url: string }>(
    await authFetch('/api/admin/media', {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type,
        dataBase64,
      }),
    }),
  );
  return data.url;
}

// Destinations
export async function fetchAdminDestinations(): Promise<Destination[]> {
  const data = await parseJson<{ destinations: Destination[] }>(
    await authFetch('/api/admin/destinations'),
  );
  return data.destinations;
}

export async function createDestination(payload: Record<string, unknown>): Promise<Destination> {
  const data = await parseJson<{ destination: Destination }>(
    await authFetch('/api/admin/destinations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.destination;
}

export async function updateDestination(
  id: number,
  payload: Record<string, unknown>,
): Promise<Destination> {
  const data = await parseJson<{ destination: Destination }>(
    await authFetch(`/api/admin/destinations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  );
  return data.destination;
}

export async function deleteDestination(id: number): Promise<void> {
  await parseJson(await authFetch(`/api/admin/destinations/${id}`, { method: 'DELETE' }));
}

// Galleries
export async function fetchAdminGalleries(): Promise<GalleryItem[]> {
  const data = await parseJson<{ galleries: GalleryItem[] }>(
    await authFetch('/api/admin/galleries'),
  );
  return data.galleries;
}

export async function createGallery(payload: Record<string, unknown>): Promise<GalleryItem> {
  const data = await parseJson<{ gallery: GalleryItem }>(
    await authFetch('/api/admin/galleries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.gallery;
}

export async function updateGallery(
  id: number,
  payload: Record<string, unknown>,
): Promise<GalleryItem> {
  const data = await parseJson<{ gallery: GalleryItem }>(
    await authFetch(`/api/admin/galleries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  );
  return data.gallery;
}

export async function deleteGallery(id: number): Promise<void> {
  await parseJson(await authFetch(`/api/admin/galleries/${id}`, { method: 'DELETE' }));
}

// Videos
export async function fetchAdminVideos(): Promise<VideoItem[]> {
  const data = await parseJson<{ videos: VideoItem[] }>(await authFetch('/api/admin/videos'));
  return data.videos;
}

export async function createVideo(payload: Record<string, unknown>): Promise<VideoItem> {
  const data = await parseJson<{ video: VideoItem }>(
    await authFetch('/api/admin/videos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.video;
}

export async function updateVideo(
  id: number,
  payload: Record<string, unknown>,
): Promise<VideoItem> {
  const data = await parseJson<{ video: VideoItem }>(
    await authFetch(`/api/admin/videos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  );
  return data.video;
}

export async function deleteVideo(id: number): Promise<void> {
  await parseJson(await authFetch(`/api/admin/videos/${id}`, { method: 'DELETE' }));
}

// About Page
export async function fetchAdminAbout(): Promise<AboutPage> {
  const data = await parseJson<{ about: AboutPage }>(await authFetch('/api/admin/about'));
  return data.about;
}

export async function updateAdminAbout(payload: Record<string, unknown>): Promise<AboutPage> {
  const data = await parseJson<{ about: AboutPage }>(
    await authFetch('/api/admin/about', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  );
  return data.about;
}

// Settings
export async function fetchAdminSettings(): Promise<SiteSettings> {
  const data = await parseJson<{ settings: SiteSettings }>(
    await authFetch('/api/admin/settings'),
  );
  return data.settings;
}

export async function updateAdminSettings(
  payload: Record<string, unknown>,
): Promise<SiteSettings> {
  const data = await parseJson<{ settings: SiteSettings }>(
    await authFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  );
  return data.settings;
}

// Messages
export async function fetchAdminMessages(): Promise<ContactMessage[]> {
  const data = await parseJson<{ messages: ContactMessage[] }>(
    await authFetch('/api/admin/messages'),
  );
  return data.messages;
}

export async function updateAdminMessage(
  id: number,
  payload: { status: MessageStatus; adminNote: string },
): Promise<ContactMessage> {
  const data = await parseJson<{ message: ContactMessage }>(
    await authFetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  );
  return data.message;
}

export async function deleteAdminMessage(id: number): Promise<void> {
  await parseJson(await authFetch(`/api/admin/messages/${id}`, { method: 'DELETE' }));
}

// Testimonials
export async function fetchAdminTestimonials(): Promise<Testimonial[]> {
  const data = await parseJson<{ testimonials: Testimonial[] }>(
    await authFetch('/api/admin/testimonials'),
  );
  return data.testimonials;
}

export async function createTestimonial(payload: Record<string, unknown>): Promise<Testimonial> {
  const data = await parseJson<{ testimonial: Testimonial }>(
    await authFetch('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.testimonial;
}

export async function deleteTestimonial(id: number): Promise<void> {
  await parseJson(await authFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' }));
}

// Profile & Admin Accounts
export async function updateAdminProfile(payload: {
  fullName: string;
  phone: string;
  avatarUrl: string;
}): Promise<Profile> {
  const data = await parseJson<{ profile: Profile }>(
    await authFetch('/api/admin/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  );
  return data.profile;
}

export async function fetchAdminAccounts(): Promise<Profile[]> {
  const data = await parseJson<{ accounts: Profile[] }>(await authFetch('/api/admin/accounts'));
  return data.accounts;
}

export async function createAdminAccount(payload: {
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin' | 'editor';
  phone: string;
}): Promise<Profile> {
  const data = await parseJson<{ account: Profile }>(
    await authFetch('/api/admin/accounts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.account;
}

export async function updateAdminAccount(
  id: number,
  payload: Partial<Pick<Profile, 'fullName' | 'role' | 'isActive' | 'phone'>>,
): Promise<Profile> {
  const data = await parseJson<{ account: Profile }>(
    await authFetch(`/api/admin/accounts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  );
  return data.account;
}

export async function deleteAdminAccount(id: number): Promise<void> {
  await parseJson(await authFetch(`/api/admin/accounts/${id}`, { method: 'DELETE' }));
}

// ---------- PUBLIC & VISITOR PAYMENTS ----------
export async function fetchActivePaymentMethods(): Promise<PaymentMethod[]> {
  const data = await parseJson<{ paymentMethods: PaymentMethod[] }>(
    await fetch('/api/public/payment-methods'),
  );
  return data.paymentMethods;
}

export async function syncVisitorProfile(): Promise<VisitorUser> {
  const data = await parseJson<{ user: VisitorUser }>(
    await authFetch('/api/user/auth/sync', { method: 'POST' }),
  );
  return data.user;
}

export async function updateVisitorProfile(payload: {
  fullName: string;
  phone: string;
}): Promise<VisitorUser> {
  const data = await parseJson<{ user: VisitorUser }>(
    await authFetch('/api/user/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  );
  return data.user;
}

export async function uploadVisitorProofImage(file: File): Promise<string> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Format file harus JPG, PNG, atau WebP.');
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error('Ukuran gambar maksimal 4 MB.');
  }
  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
  const data = await parseJson<{ url: string }>(
    await authFetch('/api/user/media', {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type,
        dataBase64,
      }),
    }),
  );
  return data.url;
}

export async function fetchUserTransactions(): Promise<Transaction[]> {
  const data = await parseJson<{ transactions: Transaction[] }>(
    await authFetch('/api/user/transactions'),
  );
  return data.transactions;
}

export async function fetchUserTransaction(invoiceCode: string): Promise<Transaction> {
  const data = await parseJson<{ transaction: Transaction }>(
    await authFetch(`/api/user/transactions/${encodeURIComponent(invoiceCode)}`),
  );
  return data.transaction;
}

export async function createUserTransaction(payload: {
  destinationId: number;
  paymentMethodId: number;
  buyerName: string;
  buyerPhone: string;
  visitDate: string;
  quantity: number;
  customerNote?: string;
}): Promise<Transaction> {
  const data = await parseJson<{ transaction: Transaction }>(
    await authFetch('/api/user/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.transaction;
}

export async function submitPaymentProof(
  invoiceCode: string,
  payload: { proofImageUrl: string; customerNote?: string },
): Promise<Transaction> {
  const data = await parseJson<{ transaction: Transaction }>(
    await authFetch(`/api/user/transactions/${encodeURIComponent(invoiceCode)}/proof`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.transaction;
}

export async function cancelUserTransaction(invoiceCode: string): Promise<Transaction> {
  const data = await parseJson<{ transaction: Transaction }>(
    await authFetch(`/api/user/transactions/${encodeURIComponent(invoiceCode)}/cancel`, {
      method: 'POST',
    }),
  );
  return data.transaction;
}

// ---------- ADMIN PAYMENT METHODS & TRANSACTIONS ----------
export async function fetchAdminPaymentMethods(): Promise<PaymentMethod[]> {
  const data = await parseJson<{ paymentMethods: PaymentMethod[] }>(
    await authFetch('/api/admin/payment-methods'),
  );
  return data.paymentMethods;
}

export async function createAdminPaymentMethod(
  payload: Record<string, unknown>,
): Promise<PaymentMethod> {
  const data = await parseJson<{ paymentMethod: PaymentMethod }>(
    await authFetch('/api/admin/payment-methods', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.paymentMethod;
}

export async function updateAdminPaymentMethod(
  id: number,
  payload: Record<string, unknown>,
): Promise<PaymentMethod> {
  const data = await parseJson<{ paymentMethod: PaymentMethod }>(
    await authFetch(`/api/admin/payment-methods/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  );
  return data.paymentMethod;
}

export async function deleteAdminPaymentMethod(id: number): Promise<void> {
  await parseJson(await authFetch(`/api/admin/payment-methods/${id}`, { method: 'DELETE' }));
}

export async function fetchAdminTransactions(): Promise<Transaction[]> {
  const data = await parseJson<{ transactions: Transaction[] }>(
    await authFetch('/api/admin/transactions'),
  );
  return data.transactions;
}

export async function createAdminTransaction(
  payload: Record<string, unknown>,
): Promise<Transaction> {
  const data = await parseJson<{ transaction: Transaction }>(
    await authFetch('/api/admin/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  );
  return data.transaction;
}

export async function updateAdminTransaction(
  id: number,
  payload: { status: TransactionStatus; adminNote: string },
): Promise<Transaction> {
  const data = await parseJson<{ transaction: Transaction }>(
    await authFetch(`/api/admin/transactions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  );
  return data.transaction;
}

export async function deleteAdminTransaction(id: number): Promise<void> {
  await parseJson(await authFetch(`/api/admin/transactions/${id}`, { method: 'DELETE' }));
}
