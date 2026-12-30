import { z } from 'zod';

export function isSafeMediaOrLinkUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isOptionalSafeUrl(value: string): boolean {
  if (!value.trim()) return true;
  return isSafeMediaOrLinkUrl(value);
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
        const id = parts[1];
        return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export const destinationSchema = z.object({
  name: z.string().trim().min(2, 'Nama destinasi wajib diisi').max(120),
  slug: z.string().trim().max(100).optional(),
  category: z.string().trim().min(2, 'Kategori wajib dipilih').max(60),
  shortDescription: z.string().trim().min(10, 'Deskripsi singkat minimal 10 karakter').max(260),
  description: z.string().trim().min(20, 'Deskripsi lengkap minimal 20 karakter').max(5000),
  location: z.string().trim().min(2, 'Lokasi wajib diisi').max(160),
  ticketPrice: z.coerce.number().int().min(0).max(50000000),
  ticketNote: z.string().trim().max(180).optional().default(''),
  operatingHours: z.string().trim().min(2, 'Jam operasional wajib diisi').max(120),
  imageUrl: z.string().trim().refine(isSafeMediaOrLinkUrl, 'URL gambar tidak valid'),
  facilities: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
  tips: z.string().trim().max(1000).optional().default(''),
  latitude: z.string().trim().max(40).optional().default(''),
  longitude: z.string().trim().max(40).optional().default(''),
  isFeatured: z.boolean().optional().default(false),
  status: z.enum(['published', 'draft']).default('published'),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2, 'Judul foto wajib diisi').max(120),
  caption: z.string().trim().max(400).optional().default(''),
  category: z.string().trim().min(2, 'Kategori wajib dipilih').max(60),
  imageUrl: z.string().trim().refine(isSafeMediaOrLinkUrl, 'URL foto tidak valid'),
  photographer: z.string().trim().max(100).optional().default(''),
  isFeatured: z.boolean().optional().default(false),
  status: z.enum(['published', 'draft']).default('published'),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

export const videoSchema = z.object({
  title: z.string().trim().min(2, 'Judul video wajib diisi').max(140),
  description: z.string().trim().max(1200).optional().default(''),
  youtubeUrl: z
    .string()
    .trim()
    .refine((val) => extractYouTubeId(val) !== null, 'URL YouTube tidak valid'),
  thumbnailUrl: z.string().trim().refine(isOptionalSafeUrl, 'URL thumbnail tidak valid').optional().default(''),
  duration: z.string().trim().max(20).optional().default(''),
  category: z.string().trim().min(2).max(60).optional().default('Promosi'),
  isFeatured: z.boolean().optional().default(false),
  status: z.enum(['published', 'draft']).default('published'),
});

export const aboutPageSchema = z.object({
  title: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(300).optional().default(''),
  profileText: z.string().trim().min(10).max(6000),
  historyText: z.string().trim().min(10).max(6000),
  visionText: z.string().trim().min(5).max(1500),
  missionItems: z.array(z.string().trim().min(2).max(400)).max(15).default([]),
  uniquenessItems: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().min(5).max(500),
      }),
    )
    .max(12)
    .default([]),
  potentialsText: z.string().trim().max(5000).optional().default(''),
  heroImageUrl: z.string().trim().refine(isOptionalSafeUrl, 'URL gambar tidak valid').optional().default(''),
  stats: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(40),
      }),
    )
    .max(8)
    .default([]),
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(200),
  heroTitle: z.string().trim().min(5).max(160),
  heroSubtitle: z.string().trim().min(10).max(400),
  heroImageUrl: z.string().trim().refine(isSafeMediaOrLinkUrl, 'URL foto hero tidak valid'),
  address: z.string().trim().min(5).max(400),
  latitude: z.string().trim().min(1).max(40),
  longitude: z.string().trim().min(1).max(40),
  googleMapsEmbedUrl: z.string().trim().refine(isSafeMediaOrLinkUrl, 'URL embed Google Maps tidak valid'),
  googleMapsDirectionsUrl: z.string().trim().refine(isSafeMediaOrLinkUrl, 'URL petunjuk arah tidak valid'),
  whatsappNumber: z.string().trim().min(6).max(30),
  email: z.string().trim().email('Format email tidak valid').max(140),
  phone: z.string().trim().min(5).max(40),
  operatingHours: z.string().trim().min(2).max(140),
  instagramUrl: z.string().trim().refine(isOptionalSafeUrl, 'URL Instagram tidak valid').optional().default(''),
  facebookUrl: z.string().trim().refine(isOptionalSafeUrl, 'URL Facebook tidak valid').optional().default(''),
  tiktokUrl: z.string().trim().refine(isOptionalSafeUrl, 'URL TikTok tidak valid').optional().default(''),
  youtubeUrl: z.string().trim().refine(isOptionalSafeUrl, 'URL YouTube tidak valid').optional().default(''),
});

export const contactMessageSchema = z.object({
  senderName: z.string().trim().min(2, 'Nama lengkap wajib diisi').max(100),
  senderEmail: z.string().trim().email('Alamat email tidak valid').max(140),
  senderPhone: z.string().trim().max(30).optional().default(''),
  subject: z.string().trim().min(3, 'Subjek pesan minimal 3 karakter').max(160),
  message: z.string().trim().min(10, 'Pesan minimal 10 karakter').max(3000),
});

export const messageUpdateSchema = z.object({
  status: z.enum(['unread', 'read', 'replied', 'archived']),
  adminNote: z.string().trim().max(1000).optional().default(''),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap wajib diisi').max(120),
  phone: z.string().trim().max(30).optional().default(''),
  avatarUrl: z.string().trim().refine(isOptionalSafeUrl, 'URL foto tidak valid').optional().default(''),
});

export const adminAccountCreateSchema = z.object({
  email: z.string().trim().email('Email tidak valid').max(140),
  fullName: z.string().trim().min(2, 'Nama lengkap wajib diisi').max(120),
  role: z.enum(['super_admin', 'admin', 'editor']).default('editor'),
  phone: z.string().trim().max(30).optional().default(''),
});

export const adminAccountUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  role: z.enum(['super_admin', 'admin', 'editor']).optional(),
  isActive: z.boolean().optional(),
  phone: z.string().trim().max(30).optional(),
});

export const testimonialSchema = z.object({
  visitorName: z.string().trim().min(2).max(100),
  origin: z.string().trim().min(2).max(100),
  role: z.string().trim().max(80).optional().default('Wisatawan'),
  quote: z.string().trim().min(10).max(600),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  status: z.enum(['published', 'draft']).default('published'),
});

export const mediaUploadSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  dataBase64: z.string().min(20),
});

export const paymentMethodSchema = z.object({
  name: z.string().trim().min(2, 'Nama metode pembayaran wajib diisi').max(100),
  type: z.enum(['qris', 'bank_transfer']),
  providerName: z.string().trim().min(2, 'Nama bank / penyedia wajib diisi').max(100),
  accountNumber: z.string().trim().max(80).optional().default(''),
  accountName: z.string().trim().min(2, 'Nama pemilik rekening / merchant wajib diisi').max(120),
  barcodeImageUrl: z
    .string()
    .trim()
    .refine(isOptionalSafeUrl, 'URL gambar barcode tidak valid')
    .optional()
    .default(''),
  qrPayload: z.string().trim().max(500).optional().default(''),
  instructions: z.string().trim().max(1500).optional().default(''),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const createTransactionSchema = z.object({
  destinationId: z.coerce.number().int().positive('Destinasi wajib dipilih'),
  paymentMethodId: z.coerce.number().int().positive('Metode pembayaran wajib dipilih'),
  buyerName: z.string().trim().min(2, 'Nama pemesan wajib diisi').max(100),
  buyerPhone: z.string().trim().min(8, 'Nomor WhatsApp/HP wajib diisi').max(30),
  visitDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal kunjungan harus berformat YYYY-MM-DD'),
  quantity: z.coerce.number().int().min(1, 'Minimal 1 tiket').max(200),
  customerNote: z.string().trim().max(500).optional().default(''),
});

export const adminCreateTransactionSchema = z.object({
  destinationId: z.coerce.number().int().positive().nullable().optional(),
  destinationName: z.string().trim().min(2, 'Nama destinasi / paket wajib diisi').max(140),
  paymentMethodId: z.coerce.number().int().positive('Metode pembayaran wajib dipilih'),
  buyerName: z.string().trim().min(2, 'Nama pemesan wajib diisi').max(100),
  buyerEmail: z.string().trim().email('Email tidak valid').max(140).or(z.literal('')).default(''),
  buyerPhone: z.string().trim().min(6, 'Nomor HP/WhatsApp wajib diisi').max(30),
  visitDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal kunjungan harus berformat YYYY-MM-DD'),
  quantity: z.coerce.number().int().min(1).max(500),
  unitPrice: z.coerce.number().int().min(0).max(50000000),
  status: z.enum(['pending', 'waiting_verification', 'paid', 'cancelled']).default('pending'),
  adminNote: z.string().trim().max(500).optional().default(''),
});

export const adminUpdateTransactionSchema = z.object({
  status: z.enum(['pending', 'waiting_verification', 'paid', 'cancelled']),
  adminNote: z.string().trim().max(1000).optional().default(''),
});

export const proofUploadSchema = z.object({
  proofImageUrl: z.string().trim().refine(isSafeMediaOrLinkUrl, 'URL bukti pembayaran tidak valid'),
  customerNote: z.string().trim().max(500).optional().default(''),
});

export const visitorProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap wajib diisi').max(120),
  phone: z.string().trim().max(30).optional().default(''),
});
