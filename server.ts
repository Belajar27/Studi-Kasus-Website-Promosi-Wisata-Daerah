import fs from 'fs';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { and, asc, desc, eq } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  contactMessages,
  destinations,
  galleries,
  pages,
  paymentMethods,
  profiles,
  settings,
  testimonials,
  transactions,
  videos,
  visitorUsers,
} from './src/db/schema.ts';
import {
  ensureSeeded,
  generateInvoiceCode,
  getActivePaymentMethods,
  getDashboardSummary,
  getMediaById,
  getPublicAboutPage,
  getPublicSettings,
  getPublishedDestinationBySlug,
  getPublishedDestinations,
  getPublishedGalleries,
  getPublishedTestimonials,
  getPublishedVideos,
  recordPageVisit,
  saveUploadedMedia,
  syncAdminProfile,
  syncVisitorUser,
} from './src/db/repository.ts';
import {
  requireAdmin,
  requireAuth,
  requireSuperAdmin,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  aboutPageSchema,
  adminAccountCreateSchema,
  adminAccountUpdateSchema,
  adminCreateTransactionSchema,
  adminUpdateTransactionSchema,
  contactMessageSchema,
  createTransactionSchema,
  destinationSchema,
  extractYouTubeId,
  gallerySchema,
  mediaUploadSchema,
  messageUpdateSchema,
  paymentMethodSchema,
  profileUpdateSchema,
  proofUploadSchema,
  settingsSchema,
  slugify,
  testimonialSchema,
  videoSchema,
  visitorProfileSchema,
} from './src/lib/validators.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env['PORT'] || 3000);

app.use(express.json({ limit: '7mb' }));

function parseId(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function handleError(res: Response, error: unknown, fallbackMessage: string) {
  console.error(fallbackMessage, error);
  const message = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ error: message });
}

// ---------- PUBLIC MEDIA SERVING ----------
app.get('/api/media/:id', async (req: Request, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID media tidak valid.' });
    return;
  }
  try {
    const media = await getMediaById(id);
    if (!media) {
      res.status(404).json({ error: 'Gambar tidak ditemukan.' });
      return;
    }
    const allowedMime = ['image/jpeg', 'image/png', 'image/webp'];
    const contentType = allowedMime.includes(media.mimeType)
      ? media.mimeType
      : 'application/octet-stream';
    const buf = Buffer.from(media.dataBase64, 'base64');
    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(buf);
  } catch (error) {
    handleError(res, error, 'Gagal memuat gambar.');
  }
});

// ---------- PUBLIC READ ENDPOINTS ----------
app.get('/api/public/home', async (_req: Request, res: Response) => {
  try {
    const [siteSettings, aboutPage, destList, galleryList, videoList, testimonialList] =
      await Promise.all([
        getPublicSettings(),
        getPublicAboutPage(),
        getPublishedDestinations(),
        getPublishedGalleries(),
        getPublishedVideos(),
        getPublishedTestimonials(),
      ]);

    res.json({
      settings: siteSettings,
      about: aboutPage,
      destinations: destList,
      galleries: galleryList,
      videos: videoList,
      testimonials: testimonialList,
    });
  } catch (error) {
    handleError(res, error, 'Gagal memuat data beranda.');
  }
});

app.get('/api/public/settings', async (_req: Request, res: Response) => {
  try {
    const data = await getPublicSettings();
    res.json({ settings: data });
  } catch (error) {
    handleError(res, error, 'Gagal memuat pengaturan situs.');
  }
});

app.get('/api/public/about', async (_req: Request, res: Response) => {
  try {
    const data = await getPublicAboutPage();
    res.json({ about: data });
  } catch (error) {
    handleError(res, error, 'Gagal memuat halaman Tentang Kami.');
  }
});

app.get('/api/public/destinations', async (req: Request, res: Response) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const rows = await getPublishedDestinations(category);
    res.json({ destinations: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat daftar destinasi.');
  }
});

app.get('/api/public/destinations/:slug', async (req: Request, res: Response) => {
  const slug = (req.params.slug ?? '').trim();
  if (!slug || slug.length > 120) {
    res.status(400).json({ error: 'Slug destinasi tidak valid.' });
    return;
  }
  try {
    const dest = await getPublishedDestinationBySlug(slug);
    if (!dest) {
      res.status(404).json({ error: 'Destinasi tidak ditemukan.' });
      return;
    }
    res.json({ destination: dest });
  } catch (error) {
    handleError(res, error, 'Gagal memuat detail destinasi.');
  }
});

app.get('/api/public/galleries', async (req: Request, res: Response) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const rows = await getPublishedGalleries(category);
    res.json({ galleries: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat galeri foto.');
  }
});

app.get('/api/public/videos', async (_req: Request, res: Response) => {
  try {
    const rows = await getPublishedVideos();
    res.json({ videos: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat galeri video.');
  }
});

app.post('/api/public/visit', async (req: Request, res: Response) => {
  try {
    const isUnique = Boolean(req.body?.isUnique);
    await recordPageVisit(isUnique);
    res.json({ ok: true });
  } catch {
    res.json({ ok: false });
  }
});

app.post('/api/public/contact', async (req: Request, res: Response) => {
  const parsed = contactMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? 'Data formulir tidak valid.',
    });
    return;
  }
  try {
    const inserted = await db
      .insert(contactMessages)
      .values({
        senderName: parsed.data.senderName,
        senderEmail: parsed.data.senderEmail,
        senderPhone: parsed.data.senderPhone,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: 'unread',
      })
      .returning();
    res.status(201).json({ message: inserted[0], ok: true });
  } catch (error) {
    handleError(res, error, 'Gagal mengirim pesan. Silakan coba kembali.');
  }
});

// ---------- PUBLIC PAYMENT METHODS ----------
app.get('/api/public/payment-methods', async (_req: Request, res: Response) => {
  try {
    const methods = await getActivePaymentMethods();
    res.json({ paymentMethods: methods });
  } catch (error) {
    handleError(res, error, 'Gagal memuat metode pembayaran.');
  }
});

// ---------- VISITOR AUTH & TRANSACTIONS ----------
app.post('/api/user/auth/sync', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    if (!email) {
      res.status(400).json({ error: 'Akun Google tidak memiliki alamat email.' });
      return;
    }
    const visitor = await syncVisitorUser(uid, email, req.user!.name, req.user!.picture);
    res.json({ user: visitor });
  } catch (error) {
    handleError(res, error, 'Gagal menyinkronkan akun pengunjung.');
  }
});

app.put('/api/user/profile', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = visitorProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Profil tidak valid.' });
    return;
  }
  try {
    const email = req.user!.email ?? '';
    await syncVisitorUser(req.user!.uid, email, req.user!.name, req.user!.picture);
    const updated = await db
      .update(visitorUsers)
      .set({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        updatedAt: new Date(),
      })
      .where(eq(visitorUsers.uid, req.user!.uid))
      .returning();
    res.json({ user: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memperbarui profil pengunjung.');
  }
});

app.post('/api/user/media', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = mediaUploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? 'Format bukti pembayaran harus JPG, PNG, atau WebP.',
    });
    return;
  }
  try {
    const saved = await saveUploadedMedia(
      parsed.data.filename,
      parsed.data.mimeType,
      parsed.data.dataBase64,
      null,
    );
    res.status(201).json({
      media: saved,
      url: `/api/media/${saved.id}`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal mengunggah bukti pembayaran.';
    const status = message.includes('4 MB') ? 400 : 500;
    res.status(status).json({ error: message });
  }
});

app.get('/api/user/transactions', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(transactions)
      .where(eq(transactions.visitorUid, req.user!.uid))
      .orderBy(desc(transactions.createdAt));
    res.json({ transactions: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat riwayat pesanan.');
  }
});

app.get('/api/user/transactions/:invoiceCode', requireAuth, async (req: AuthRequest, res: Response) => {
  const invoiceCode = (req.params.invoiceCode ?? '').trim().toUpperCase();
  if (!invoiceCode || invoiceCode.length > 40) {
    res.status(400).json({ error: 'Kode pesanan tidak valid.' });
    return;
  }
  try {
    const rows = await db
      .select()
      .from(transactions)
      .where(
        and(eq(transactions.invoiceCode, invoiceCode), eq(transactions.visitorUid, req.user!.uid)),
      )
      .limit(1);
    if (!rows[0]) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan atau bukan milik akun Anda.' });
      return;
    }
    res.json({ transaction: rows[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memuat detail pesanan.');
  }
});

app.post('/api/user/transactions', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = createTransactionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data pemesanan tidak valid.' });
    return;
  }
  try {
    await ensureSeeded();
    const email = req.user!.email ?? '';
    const visitor = await syncVisitorUser(req.user!.uid, email, req.user!.name, req.user!.picture);

    const [destRows, methodRows] = await Promise.all([
      db
        .select()
        .from(destinations)
        .where(
          and(eq(destinations.id, parsed.data.destinationId), eq(destinations.status, 'published')),
        )
        .limit(1),
      db
        .select()
        .from(paymentMethods)
        .where(
          and(
            eq(paymentMethods.id, parsed.data.paymentMethodId),
            eq(paymentMethods.isActive, true),
          ),
        )
        .limit(1),
    ]);

    const dest = destRows[0];
    const method = methodRows[0];
    if (!dest) {
      res.status(404).json({ error: 'Destinasi tidak ditemukan atau belum tersedia.' });
      return;
    }
    if (!method) {
      res.status(404).json({ error: 'Metode pembayaran tidak tersedia.' });
      return;
    }

    const unitPrice = dest.ticketPrice;
    const totalAmount = unitPrice * parsed.data.quantity;
    const invoiceCode = generateInvoiceCode();
    const accountSnapshot =
      method.type === 'bank_transfer'
        ? `${method.providerName} · ${method.accountNumber} a.n. ${method.accountName}`
        : `${method.providerName} · ${method.accountName}${method.accountNumber ? ` (NMID: ${method.accountNumber})` : ''}`;

    const inserted = await db
      .insert(transactions)
      .values({
        invoiceCode,
        visitorUserId: visitor.id,
        visitorUid: req.user!.uid,
        destinationId: dest.id,
        destinationName: dest.name,
        paymentMethodId: method.id,
        paymentMethodName: method.name,
        paymentType: method.type,
        paymentAccountSnapshot: accountSnapshot,
        paymentBarcodeSnapshot: method.barcodeImageUrl,
        paymentQrPayloadSnapshot: method.qrPayload,
        paymentInstructionsSnapshot: method.instructions,
        buyerName: parsed.data.buyerName,
        buyerEmail: email,
        buyerPhone: parsed.data.buyerPhone,
        visitDate: parsed.data.visitDate,
        quantity: parsed.data.quantity,
        unitPrice,
        totalAmount,
        status: totalAmount === 0 ? 'paid' : 'pending',
        customerNote: parsed.data.customerNote,
        paidAt: totalAmount === 0 ? new Date() : null,
      })
      .returning();

    res.status(201).json({ transaction: inserted[0] });
  } catch (error) {
    handleError(res, error, 'Gagal membuat pesanan tiket.');
  }
});

app.post(
  '/api/user/transactions/:invoiceCode/proof',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    const invoiceCode = (req.params.invoiceCode ?? '').trim().toUpperCase();
    const parsed = proofUploadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Bukti pembayaran tidak valid.' });
      return;
    }
    try {
      const existing = await db
        .select()
        .from(transactions)
        .where(
          and(eq(transactions.invoiceCode, invoiceCode), eq(transactions.visitorUid, req.user!.uid)),
        )
        .limit(1);
      if (!existing[0]) {
        res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
        return;
      }
      if (existing[0].status === 'paid' || existing[0].status === 'cancelled') {
        res.status(400).json({ error: 'Status pesanan ini tidak dapat diubah lagi.' });
        return;
      }

      const updated = await db
        .update(transactions)
        .set({
          proofImageUrl: parsed.data.proofImageUrl,
          customerNote: parsed.data.customerNote || existing[0].customerNote,
          status: 'waiting_verification',
          updatedAt: new Date(),
        })
        .where(eq(transactions.id, existing[0].id))
        .returning();

      res.json({ transaction: updated[0] });
    } catch (error) {
      handleError(res, error, 'Gagal mengirim bukti pembayaran.');
    }
  },
);

app.post(
  '/api/user/transactions/:invoiceCode/cancel',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    const invoiceCode = (req.params.invoiceCode ?? '').trim().toUpperCase();
    try {
      const existing = await db
        .select()
        .from(transactions)
        .where(
          and(eq(transactions.invoiceCode, invoiceCode), eq(transactions.visitorUid, req.user!.uid)),
        )
        .limit(1);
      if (!existing[0]) {
        res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
        return;
      }
      if (existing[0].status !== 'pending') {
        res.status(400).json({ error: 'Hanya pesanan yang belum dibayar yang dapat dibatalkan.' });
        return;
      }
      const updated = await db
        .update(transactions)
        .set({ status: 'cancelled', updatedAt: new Date() })
        .where(eq(transactions.id, existing[0].id))
        .returning();
      res.json({ transaction: updated[0] });
    } catch (error) {
      handleError(res, error, 'Gagal membatalkan pesanan.');
    }
  },
);

// ---------- AUTH SYNC (ADMIN) ----------
app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    if (!email) {
      res.status(400).json({ error: 'Akun Google tidak memiliki alamat email.' });
      return;
    }

    const profile = await syncAdminProfile(uid, email, req.user!.name, req.user!.picture);
    if (!profile) {
      res.status(403).json({
        error:
          'Akun ini belum terdaftar sebagai admin Desa Wisata Nusantara. Minta Super Admin untuk menambahkan email Anda.',
      });
      return;
    }
    if (!profile.isActive) {
      res.status(403).json({
        error: 'Akun admin Anda sedang dinonaktifkan.',
      });
      return;
    }
    res.json({ profile });
  } catch (error) {
    handleError(res, error, 'Gagal menyinkronkan profil admin.');
  }
});

// ---------- ADMIN DASHBOARD & CRUD ----------
app.get('/api/admin/dashboard', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const summary = await getDashboardSummary();
    res.json(summary);
  } catch (error) {
    handleError(res, error, 'Gagal memuat ringkasan dashboard.');
  }
});

// Media Upload (Persisted in PostgreSQL)
app.post('/api/admin/media', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = mediaUploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? 'Format gambar harus JPG, PNG, atau WebP.',
    });
    return;
  }
  try {
    const saved = await saveUploadedMedia(
      parsed.data.filename,
      parsed.data.mimeType,
      parsed.data.dataBase64,
      req.adminProfile!.id,
    );
    res.status(201).json({
      media: saved,
      url: `/api/media/${saved.id}`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal mengunggah gambar.';
    const status = message.includes('4 MB') ? 400 : 500;
    res.status(status).json({ error: message });
  }
});

// Destinations CRUD
app.get('/api/admin/destinations', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(destinations)
      .orderBy(asc(destinations.sortOrder), desc(destinations.createdAt));
    res.json({ destinations: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat data destinasi.');
  }
});

app.post('/api/admin/destinations', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = destinationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input destinasi tidak valid.' });
    return;
  }
  try {
    const baseSlug = slugify(parsed.data.slug || parsed.data.name) || `destinasi-${Date.now()}`;
    const existing = await db
      .select({ id: destinations.id })
      .from(destinations)
      .where(eq(destinations.slug, baseSlug))
      .limit(1);
    const finalSlug = existing.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const inserted = await db
      .insert(destinations)
      .values({
        ...parsed.data,
        slug: finalSlug,
        createdBy: req.adminProfile!.id,
      })
      .returning();
    res.status(201).json({ destination: inserted[0] });
  } catch (error) {
    handleError(res, error, 'Gagal menambahkan destinasi.');
  }
});

app.put('/api/admin/destinations/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID destinasi tidak valid.' });
    return;
  }
  const parsed = destinationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input destinasi tidak valid.' });
    return;
  }
  try {
    const existing = await db.select().from(destinations).where(eq(destinations.id, id)).limit(1);
    if (!existing[0]) {
      res.status(404).json({ error: 'Destinasi tidak ditemukan.' });
      return;
    }

    const updated = await db
      .update(destinations)
      .set({
        name: parsed.data.name,
        category: parsed.data.category,
        shortDescription: parsed.data.shortDescription,
        description: parsed.data.description,
        location: parsed.data.location,
        ticketPrice: parsed.data.ticketPrice,
        ticketNote: parsed.data.ticketNote,
        operatingHours: parsed.data.operatingHours,
        imageUrl: parsed.data.imageUrl,
        facilities: parsed.data.facilities,
        tips: parsed.data.tips,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        isFeatured: parsed.data.isFeatured,
        status: parsed.data.status,
        sortOrder: parsed.data.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(destinations.id, id))
      .returning();
    res.json({ destination: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memperbarui destinasi.');
  }
});

app.delete('/api/admin/destinations/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID destinasi tidak valid.' });
    return;
  }
  try {
    const deleted = await db
      .delete(destinations)
      .where(eq(destinations.id, id))
      .returning({ id: destinations.id });
    if (!deleted[0]) {
      res.status(404).json({ error: 'Destinasi tidak ditemukan.' });
      return;
    }
    res.json({ ok: true, id: deleted[0].id });
  } catch (error) {
    handleError(res, error, 'Gagal menghapus destinasi.');
  }
});

// Galleries CRUD
app.get('/api/admin/galleries', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(galleries)
      .orderBy(asc(galleries.sortOrder), desc(galleries.createdAt));
    res.json({ galleries: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat data galeri.');
  }
});

app.post('/api/admin/galleries', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = gallerySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input galeri tidak valid.' });
    return;
  }
  try {
    const inserted = await db
      .insert(galleries)
      .values({
        ...parsed.data,
        createdBy: req.adminProfile!.id,
      })
      .returning();
    res.status(201).json({ gallery: inserted[0] });
  } catch (error) {
    handleError(res, error, 'Gagal menambahkan foto galeri.');
  }
});

app.put('/api/admin/galleries/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID foto tidak valid.' });
    return;
  }
  const parsed = gallerySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input foto tidak valid.' });
    return;
  }
  try {
    const updated = await db
      .update(galleries)
      .set(parsed.data)
      .where(eq(galleries.id, id))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Foto tidak ditemukan.' });
      return;
    }
    res.json({ gallery: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memperbarui foto.');
  }
});

app.delete('/api/admin/galleries/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID foto tidak valid.' });
    return;
  }
  try {
    const deleted = await db
      .delete(galleries)
      .where(eq(galleries.id, id))
      .returning({ id: galleries.id });
    if (!deleted[0]) {
      res.status(404).json({ error: 'Foto tidak ditemukan.' });
      return;
    }
    res.json({ ok: true, id: deleted[0].id });
  } catch (error) {
    handleError(res, error, 'Gagal menghapus foto.');
  }
});

// Videos CRUD
app.get('/api/admin/videos', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(videos).orderBy(desc(videos.createdAt));
    res.json({ videos: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat data video.');
  }
});

app.post('/api/admin/videos', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = videoSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input video tidak valid.' });
    return;
  }
  const youtubeId = extractYouTubeId(parsed.data.youtubeUrl);
  if (!youtubeId) {
    res.status(400).json({ error: 'URL YouTube tidak dapat diproses.' });
    return;
  }
  try {
    const thumbnailUrl =
      parsed.data.thumbnailUrl?.trim() || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
    const inserted = await db
      .insert(videos)
      .values({
        title: parsed.data.title,
        description: parsed.data.description,
        youtubeUrl: parsed.data.youtubeUrl,
        youtubeId,
        thumbnailUrl,
        duration: parsed.data.duration,
        category: parsed.data.category,
        isFeatured: parsed.data.isFeatured,
        status: parsed.data.status,
        createdBy: req.adminProfile!.id,
      })
      .returning();
    res.status(201).json({ video: inserted[0] });
  } catch (error) {
    handleError(res, error, 'Gagal menambahkan video.');
  }
});

app.put('/api/admin/videos/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID video tidak valid.' });
    return;
  }
  const parsed = videoSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input video tidak valid.' });
    return;
  }
  const youtubeId = extractYouTubeId(parsed.data.youtubeUrl);
  if (!youtubeId) {
    res.status(400).json({ error: 'URL YouTube tidak valid.' });
    return;
  }
  try {
    const thumbnailUrl =
      parsed.data.thumbnailUrl?.trim() || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
    const updated = await db
      .update(videos)
      .set({
        title: parsed.data.title,
        description: parsed.data.description,
        youtubeUrl: parsed.data.youtubeUrl,
        youtubeId,
        thumbnailUrl,
        duration: parsed.data.duration,
        category: parsed.data.category,
        isFeatured: parsed.data.isFeatured,
        status: parsed.data.status,
      })
      .where(eq(videos.id, id))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    res.json({ video: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memperbarui video.');
  }
});

app.delete('/api/admin/videos/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID video tidak valid.' });
    return;
  }
  try {
    const deleted = await db
      .delete(videos)
      .where(eq(videos.id, id))
      .returning({ id: videos.id });
    if (!deleted[0]) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    res.json({ ok: true, id: deleted[0].id });
  } catch (error) {
    handleError(res, error, 'Gagal menghapus video.');
  }
});

// About Page (Tentang Kami)
app.get('/api/admin/about', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const data = await getPublicAboutPage();
    res.json({ about: data });
  } catch (error) {
    handleError(res, error, 'Gagal memuat konten Tentang Kami.');
  }
});

app.put('/api/admin/about', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = aboutPageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input Tentang Kami tidak valid.' });
    return;
  }
  try {
    const updated = await db
      .insert(pages)
      .values({
        slug: 'tentang-kami',
        ...parsed.data,
        updatedBy: req.adminProfile!.id,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: pages.slug,
        set: {
          ...parsed.data,
          updatedBy: req.adminProfile!.id,
          updatedAt: new Date(),
        },
      })
      .returning();
    res.json({ about: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal menyimpan halaman Tentang Kami.');
  }
});

// Settings (Location, Maps, Contact, Social)
app.get('/api/admin/settings', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const data = await getPublicSettings();
    res.json({ settings: data });
  } catch (error) {
    handleError(res, error, 'Gagal memuat pengaturan.');
  }
});

app.put('/api/admin/settings', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input pengaturan tidak valid.' });
    return;
  }
  try {
    const updated = await db
      .insert(settings)
      .values({
        key: 'main',
        ...parsed.data,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: settings.key,
        set: {
          ...parsed.data,
          updatedAt: new Date(),
        },
      })
      .returning();
    res.json({ settings: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal menyimpan pengaturan.');
  }
});

// Contact Messages
app.get('/api/admin/messages', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
    res.json({ messages: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat pesan pengunjung.');
  }
});

app.patch('/api/admin/messages/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID pesan tidak valid.' });
    return;
  }
  const parsed = messageUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Status pesan tidak valid.' });
    return;
  }
  try {
    const updated = await db
      .update(contactMessages)
      .set({
        status: parsed.data.status,
        adminNote: parsed.data.adminNote,
      })
      .where(eq(contactMessages.id, id))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Pesan tidak ditemukan.' });
      return;
    }
    res.json({ message: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memperbarui status pesan.');
  }
});

app.delete('/api/admin/messages/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID pesan tidak valid.' });
    return;
  }
  try {
    const deleted = await db
      .delete(contactMessages)
      .where(eq(contactMessages.id, id))
      .returning({ id: contactMessages.id });
    if (!deleted[0]) {
      res.status(404).json({ error: 'Pesan tidak ditemukan.' });
      return;
    }
    res.json({ ok: true, id: deleted[0].id });
  } catch (error) {
    handleError(res, error, 'Gagal menghapus pesan.');
  }
});

// Testimonials CRUD
app.get('/api/admin/testimonials', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
    res.json({ testimonials: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat testimoni.');
  }
});

app.post('/api/admin/testimonials', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = testimonialSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input testimoni tidak valid.' });
    return;
  }
  try {
    const inserted = await db.insert(testimonials).values(parsed.data).returning();
    res.status(201).json({ testimonial: inserted[0] });
  } catch (error) {
    handleError(res, error, 'Gagal menambahkan testimoni.');
  }
});

app.delete('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID testimoni tidak valid.' });
    return;
  }
  try {
    const deleted = await db
      .delete(testimonials)
      .where(eq(testimonials.id, id))
      .returning({ id: testimonials.id });
    if (!deleted[0]) {
      res.status(404).json({ error: 'Testimoni tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    handleError(res, error, 'Gagal menghapus testimoni.');
  }
});

// Admin Profile Self-Update
app.get('/api/admin/profile', requireAuth, requireAdmin, (req: AuthRequest, res: Response) => {
  res.json({ profile: req.adminProfile });
});

app.put('/api/admin/profile', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data profil tidak valid.' });
    return;
  }
  try {
    const updated = await db
      .update(profiles)
      .set({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        avatarUrl: parsed.data.avatarUrl,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, req.adminProfile!.id))
      .returning();
    res.json({ profile: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memperbarui profil.');
  }
});

// Admin Account Management (Super Admin)
app.get('/api/admin/accounts', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(profiles).orderBy(asc(profiles.createdAt));
    res.json({ accounts: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat daftar akun admin.');
  }
});

app.post(
  '/api/admin/accounts',
  requireAuth,
  requireAdmin,
  requireSuperAdmin,
  async (req: AuthRequest, res: Response) => {
    const parsed = adminAccountCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input akun admin tidak valid.' });
      return;
    }
    const email = parsed.data.email.toLowerCase().trim();
    try {
      const existing = await db.select().from(profiles).where(eq(profiles.email, email)).limit(1);
      if (existing[0]) {
        res.status(409).json({ error: 'Email tersebut sudah terdaftar sebagai pengelola.' });
        return;
      }
      const inserted = await db
        .insert(profiles)
        .values({
          uid: `pending:${email}`,
          email,
          fullName: parsed.data.fullName,
          role: parsed.data.role,
          phone: parsed.data.phone,
          isActive: true,
        })
        .returning();
      res.status(201).json({ account: inserted[0] });
    } catch (error) {
      handleError(res, error, 'Gagal menambahkan akun admin.');
    }
  },
);

app.patch(
  '/api/admin/accounts/:id',
  requireAuth,
  requireAdmin,
  requireSuperAdmin,
  async (req: AuthRequest, res: Response) => {
    const id = parseId(req.params.id ?? '');
    if (!id) {
      res.status(400).json({ error: 'ID akun tidak valid.' });
      return;
    }
    const parsed = adminAccountUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Perubahan akun tidak valid.' });
      return;
    }
    if (id === req.adminProfile!.id && parsed.data.isActive === false) {
      res.status(400).json({ error: 'Anda tidak dapat menonaktifkan akun sendiri.' });
      return;
    }
    try {
      const updated = await db
        .update(profiles)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(profiles.id, id))
        .returning();
      if (!updated[0]) {
        res.status(404).json({ error: 'Akun tidak ditemukan.' });
        return;
      }
      res.json({ account: updated[0] });
    } catch (error) {
      handleError(res, error, 'Gagal memperbarui akun admin.');
    }
  },
);

app.delete(
  '/api/admin/accounts/:id',
  requireAuth,
  requireAdmin,
  requireSuperAdmin,
  async (req: AuthRequest, res: Response) => {
    const id = parseId(req.params.id ?? '');
    if (!id) {
      res.status(400).json({ error: 'ID akun tidak valid.' });
      return;
    }
    if (id === req.adminProfile!.id) {
      res.status(400).json({ error: 'Anda tidak dapat menghapus akun sendiri.' });
      return;
    }
    try {
      const deleted = await db
        .delete(profiles)
        .where(eq(profiles.id, id))
        .returning({ id: profiles.id });
      if (!deleted[0]) {
        res.status(404).json({ error: 'Akun tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    } catch (error) {
      handleError(res, error, 'Gagal menghapus akun admin.');
    }
  },
);

// ---------- ADMIN PAYMENT METHODS (BARCODE / QRIS & TRANSFER) ----------
app.get('/api/admin/payment-methods', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(paymentMethods)
      .orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.id));
    res.json({ paymentMethods: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat metode pembayaran.');
  }
});

app.post('/api/admin/payment-methods', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = paymentMethodSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input metode pembayaran tidak valid.' });
    return;
  }
  try {
    const inserted = await db
      .insert(paymentMethods)
      .values({
        ...parsed.data,
        createdBy: req.adminProfile!.id,
      })
      .returning();
    res.status(201).json({ paymentMethod: inserted[0] });
  } catch (error) {
    handleError(res, error, 'Gagal menambahkan metode pembayaran.');
  }
});

app.put('/api/admin/payment-methods/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID metode pembayaran tidak valid.' });
    return;
  }
  const parsed = paymentMethodSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input metode pembayaran tidak valid.' });
    return;
  }
  try {
    const updated = await db
      .update(paymentMethods)
      .set({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .where(eq(paymentMethods.id, id))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Metode pembayaran tidak ditemukan.' });
      return;
    }
    res.json({ paymentMethod: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memperbarui metode pembayaran.');
  }
});

app.delete('/api/admin/payment-methods/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID metode pembayaran tidak valid.' });
    return;
  }
  try {
    const deleted = await db
      .delete(paymentMethods)
      .where(eq(paymentMethods.id, id))
      .returning({ id: paymentMethods.id });
    if (!deleted[0]) {
      res.status(404).json({ error: 'Metode pembayaran tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    handleError(res, error, 'Gagal menghapus metode pembayaran.');
  }
});

// ---------- ADMIN TRANSACTIONS ----------
app.get('/api/admin/transactions', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(transactions).orderBy(desc(transactions.createdAt));
    res.json({ transactions: rows });
  } catch (error) {
    handleError(res, error, 'Gagal memuat daftar transaksi.');
  }
});

app.post('/api/admin/transactions', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const parsed = adminCreateTransactionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Input transaksi tidak valid.' });
    return;
  }
  try {
    const methodRows = await db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.id, parsed.data.paymentMethodId))
      .limit(1);
    const method = methodRows[0];
    if (!method) {
      res.status(404).json({ error: 'Metode pembayaran tidak ditemukan.' });
      return;
    }

    const totalAmount = parsed.data.unitPrice * parsed.data.quantity;
    const invoiceCode = generateInvoiceCode();
    const accountSnapshot =
      method.type === 'bank_transfer'
        ? `${method.providerName} · ${method.accountNumber} a.n. ${method.accountName}`
        : `${method.providerName} · ${method.accountName}${method.accountNumber ? ` (NMID: ${method.accountNumber})` : ''}`;

    const inserted = await db
      .insert(transactions)
      .values({
        invoiceCode,
        destinationId: parsed.data.destinationId ?? null,
        destinationName: parsed.data.destinationName,
        paymentMethodId: method.id,
        paymentMethodName: method.name,
        paymentType: method.type,
        paymentAccountSnapshot: accountSnapshot,
        paymentBarcodeSnapshot: method.barcodeImageUrl,
        paymentQrPayloadSnapshot: method.qrPayload,
        paymentInstructionsSnapshot: method.instructions,
        buyerName: parsed.data.buyerName,
        buyerEmail: parsed.data.buyerEmail,
        buyerPhone: parsed.data.buyerPhone,
        visitDate: parsed.data.visitDate,
        quantity: parsed.data.quantity,
        unitPrice: parsed.data.unitPrice,
        totalAmount,
        status: parsed.data.status,
        adminNote: parsed.data.adminNote,
        createdByAdmin: true,
        paidAt: parsed.data.status === 'paid' ? new Date() : null,
      })
      .returning();

    res.status(201).json({ transaction: inserted[0] });
  } catch (error) {
    handleError(res, error, 'Gagal membuat transaksi baru.');
  }
});

app.patch('/api/admin/transactions/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID transaksi tidak valid.' });
    return;
  }
  const parsed = adminUpdateTransactionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Status transaksi tidak valid.' });
    return;
  }
  try {
    const existing = await db.select().from(transactions).where(eq(transactions.id, id)).limit(1);
    if (!existing[0]) {
      res.status(404).json({ error: 'Transaksi tidak ditemukan.' });
      return;
    }
    const updated = await db
      .update(transactions)
      .set({
        status: parsed.data.status,
        adminNote: parsed.data.adminNote,
        paidAt:
          parsed.data.status === 'paid'
            ? existing[0].paidAt ?? new Date()
            : parsed.data.status === 'cancelled'
              ? null
              : existing[0].paidAt,
        updatedAt: new Date(),
      })
      .where(eq(transactions.id, id))
      .returning();
    res.json({ transaction: updated[0] });
  } catch (error) {
    handleError(res, error, 'Gagal memperbarui status transaksi.');
  }
});

app.delete('/api/admin/transactions/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = parseId(req.params.id ?? '');
  if (!id) {
    res.status(400).json({ error: 'ID transaksi tidak valid.' });
    return;
  }
  try {
    const deleted = await db
      .delete(transactions)
      .where(eq(transactions.id, id))
      .returning({ id: transactions.id });
    if (!deleted[0]) {
      res.status(404).json({ error: 'Transaksi tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    handleError(res, error, 'Gagal menghapus transaksi.');
  }
});

// ---------- VITE / MULTI-PAGE STATIC ----------
async function startServer() {
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api/')) return next();
      try {
        const isAdminRoute = url === '/admin' || url.startsWith('/admin/') || url.startsWith('/admin?');
        const templatePath = path.resolve(__dirname, isAdminRoute ? 'admin.html' : 'index.html');
        const template = fs.readFileSync(templatePath, 'utf-8');
        const html = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(['/admin', '/admin/*'], (_req, res) => {
      res.sendFile(path.join(distDir, 'admin.html'));
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Desa Wisata Nusantara server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
