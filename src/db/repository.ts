import { asc, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  contactMessages,
  destinations,
  galleries,
  mediaUploads,
  pages,
  paymentMethods,
  profiles,
  settings,
  testimonials,
  transactions,
  videos,
  visitLogs,
  visitorUsers,
} from './schema.ts';
import {
  DEFAULT_ABOUT_PAGE,
  DEFAULT_DESTINATIONS,
  DEFAULT_GALLERIES,
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VIDEOS,
} from './seedData.ts';

let seedPromise: Promise<void> | null = null;
let hasSeeded = false;

function wrapDbError(context: string, error: unknown): Error {
  console.error(`Database error [${context}]:`, error);
  return new Error('Terjadi gangguan pada layanan data. Silakan coba beberapa saat lagi.', {
    cause: error,
  });
}

function getDateOffsetISO(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export async function ensureSeeded(): Promise<void> {
  if (hasSeeded) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existingSettings = await db
        .select({ id: settings.id })
        .from(settings)
        .where(eq(settings.key, 'main'))
        .limit(1);

      if (existingSettings.length === 0) {
        await db.insert(settings).values(DEFAULT_SETTINGS).onConflictDoNothing();
      }

      const existingAbout = await db
        .select({ id: pages.id })
        .from(pages)
        .where(eq(pages.slug, 'tentang-kami'))
        .limit(1);

      if (existingAbout.length === 0) {
        await db.insert(pages).values(DEFAULT_ABOUT_PAGE).onConflictDoNothing();
      }

      const destCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(destinations);
      if ((destCount[0]?.count ?? 0) === 0) {
        await db.insert(destinations).values(DEFAULT_DESTINATIONS).onConflictDoNothing();
      }

      const galCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(galleries);
      if ((galCount[0]?.count ?? 0) === 0) {
        await db.insert(galleries).values(DEFAULT_GALLERIES).onConflictDoNothing();
      }

      const vidCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(videos);
      if ((vidCount[0]?.count ?? 0) === 0) {
        await db.insert(videos).values(DEFAULT_VIDEOS).onConflictDoNothing();
      }

      const testCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(testimonials);
      if ((testCount[0]?.count ?? 0) === 0) {
        await db.insert(testimonials).values(DEFAULT_TESTIMONIALS).onConflictDoNothing();
      }

      const visitCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(visitLogs);
      if ((visitCount[0]?.count ?? 0) === 0) {
        const baselineVisits = [
          62, 74, 68, 91, 118, 134, 96, 85, 102, 115, 142, 168, 154, 121,
        ];
        const visitRows = baselineVisits.map((views, idx) => ({
          visitDate: getDateOffsetISO(13 - idx),
          pageViews: views,
          uniqueVisitors: Math.round(views * 0.72),
        }));
        await db.insert(visitLogs).values(visitRows).onConflictDoNothing();
      }

      const msgCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(contactMessages);
      if ((msgCount[0]?.count ?? 0) === 0) {
        await db.insert(contactMessages).values([
          {
            senderName: 'Dewi Anggraini',
            senderEmail: 'dewi.anggraini@example.id',
            senderPhone: '081344556677',
            subject: 'Pertanyaan Paket Camping Keluarga',
            message:
              'Halo admin, apakah area glamping Pinus tersedia untuk akhir pekan depan untuk 2 keluarga (4 dewasa dan 3 anak)? Terima kasih.',
            status: 'unread',
          },
          {
            senderName: 'Hendra Wijaya',
            senderEmail: 'hendra.w@example.id',
            senderPhone: '081288990011',
            subject: 'Kunjungan Edukasi Komunitas',
            message:
              'Kami dari komunitas pecinta alam berencana mengadakan kunjungan edukasi sekaligus makan siang di Saung Sawah untuk 25 peserta.',
            status: 'read',
          },
        ]);
      }

      const pmCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(paymentMethods);
      if ((pmCount[0]?.count ?? 0) === 0) {
        await db.insert(paymentMethods).values(DEFAULT_PAYMENT_METHODS).onConflictDoNothing();
      }

      hasSeeded = true;
    } catch (error) {
      seedPromise = null;
      throw wrapDbError('ensureSeeded', error);
    }
  })();

  return seedPromise;
}

export async function syncAdminProfile(uid: string, rawEmail: string, rawName?: string, rawAvatar?: string) {
  try {
    const email = rawEmail.toLowerCase().trim();
    const displayName = rawName?.trim() || email.split('@')[0] || 'Pengelola Desa';
    const avatarUrl = rawAvatar?.trim() || '';

    const byUid = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);
    if (byUid[0]) {
      const updated = await db
        .update(profiles)
        .set({
          email,
          lastLoginAt: new Date(),
          updatedAt: new Date(),
          avatarUrl: byUid[0].avatarUrl || avatarUrl,
        })
        .where(eq(profiles.id, byUid[0].id))
        .returning();
      return updated[0];
    }

    const byEmail = await db.select().from(profiles).where(eq(profiles.email, email)).limit(1);
    if (byEmail[0]) {
      const updated = await db
        .update(profiles)
        .set({
          uid,
          lastLoginAt: new Date(),
          updatedAt: new Date(),
          avatarUrl: byEmail[0].avatarUrl || avatarUrl,
        })
        .where(eq(profiles.id, byEmail[0].id))
        .returning();
      return updated[0];
    }

    const allProfiles = await db.select({ count: sql<number>`count(*)::int` }).from(profiles);
    const configuredInitialEmail = (process.env['INITIAL_ADMIN_EMAIL'] ?? '').toLowerCase().trim();
    const isFirstAdmin = (allProfiles[0]?.count ?? 0) === 0;
    const isInitialEmail = configuredInitialEmail !== '' && email === configuredInitialEmail;

    if (isFirstAdmin || isInitialEmail) {
      const inserted = await db
        .insert(profiles)
        .values({
          uid,
          email,
          fullName: displayName,
          role: 'super_admin',
          avatarUrl,
          isActive: true,
          lastLoginAt: new Date(),
        })
        .onConflictDoUpdate({
          target: profiles.email,
          set: { uid, lastLoginAt: new Date(), updatedAt: new Date() },
        })
        .returning();
      return inserted[0];
    }

    return null;
  } catch (error) {
    throw wrapDbError('syncAdminProfile', error);
  }
}

export async function recordPageVisit(isUnique: boolean) {
  try {
    const today = getDateOffsetISO(0);
    await db
      .insert(visitLogs)
      .values({
        visitDate: today,
        pageViews: 1,
        uniqueVisitors: isUnique ? 1 : 0,
      })
      .onConflictDoUpdate({
        target: visitLogs.visitDate,
        set: {
          pageViews: sql`${visitLogs.pageViews} + 1`,
          uniqueVisitors: isUnique
            ? sql`${visitLogs.uniqueVisitors} + 1`
            : visitLogs.uniqueVisitors,
        },
      });
  } catch (error) {
    console.error('Failed to record visit:', error);
  }
}

export async function getPublicSettings() {
  try {
    await ensureSeeded();
    const rows = await db.select().from(settings).where(eq(settings.key, 'main')).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    throw wrapDbError('getPublicSettings', error);
  }
}

export async function getPublicAboutPage() {
  try {
    await ensureSeeded();
    const rows = await db.select().from(pages).where(eq(pages.slug, 'tentang-kami')).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    throw wrapDbError('getPublicAboutPage', error);
  }
}

export async function getPublishedDestinations(category?: string) {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(destinations)
      .where(eq(destinations.status, 'published'))
      .orderBy(asc(destinations.sortOrder), desc(destinations.createdAt));
    if (category && category !== 'Semua') {
      return rows.filter((d) => d.category === category);
    }
    return rows;
  } catch (error) {
    throw wrapDbError('getPublishedDestinations', error);
  }
}

export async function getPublishedDestinationBySlug(slug: string) {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(destinations)
      .where(eq(destinations.slug, slug))
      .limit(1);
    const dest = rows[0];
    if (!dest || dest.status !== 'published') return null;

    await db
      .update(destinations)
      .set({ viewCount: sql`${destinations.viewCount} + 1` })
      .where(eq(destinations.id, dest.id));

    return { ...dest, viewCount: dest.viewCount + 1 };
  } catch (error) {
    throw wrapDbError('getPublishedDestinationBySlug', error);
  }
}

export async function getPublishedGalleries(category?: string) {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(galleries)
      .where(eq(galleries.status, 'published'))
      .orderBy(asc(galleries.sortOrder), desc(galleries.createdAt));
    if (category && category !== 'Semua') {
      return rows.filter((g) => g.category === category);
    }
    return rows;
  } catch (error) {
    throw wrapDbError('getPublishedGalleries', error);
  }
}

export async function getPublishedVideos() {
  try {
    await ensureSeeded();
    return await db
      .select()
      .from(videos)
      .where(eq(videos.status, 'published'))
      .orderBy(desc(videos.isFeatured), desc(videos.createdAt));
  } catch (error) {
    throw wrapDbError('getPublishedVideos', error);
  }
}

export async function getPublishedTestimonials() {
  try {
    await ensureSeeded();
    return await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.status, 'published'))
      .orderBy(desc(testimonials.createdAt));
  } catch (error) {
    throw wrapDbError('getPublishedTestimonials', error);
  }
}

export async function getDashboardSummary() {
  try {
    await ensureSeeded();
    const [destRows, galRows, vidRows, msgRows, recentVisitRows, trxRows] = await Promise.all([
      db.select().from(destinations).orderBy(desc(destinations.viewCount)),
      db.select({ id: galleries.id }).from(galleries),
      db.select({ id: videos.id }).from(videos),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
      db
        .select()
        .from(visitLogs)
        .where(gte(visitLogs.visitDate, getDateOffsetISO(13)))
        .orderBy(asc(visitLogs.visitDate)),
      db.select().from(transactions).orderBy(desc(transactions.createdAt)),
    ]);

    const totalViewsLast14Days = recentVisitRows.reduce((acc, r) => acc + r.pageViews, 0);
    const paidRevenue = trxRows
      .filter((t) => t.status === 'paid')
      .reduce((acc, t) => acc + t.totalAmount, 0);

    return {
      stats: {
        destinationsTotal: destRows.length,
        destinationsPublished: destRows.filter((d) => d.status === 'published').length,
        galleriesTotal: galRows.length,
        videosTotal: vidRows.length,
        messagesTotal: msgRows.length,
        messagesUnread: msgRows.filter((m) => m.status === 'unread').length,
        totalViewsLast14Days,
        transactionsTotal: trxRows.length,
        transactionsWaiting: trxRows.filter((t) => t.status === 'waiting_verification').length,
        paidRevenue,
      },
      visitSeries: recentVisitRows,
      recentMessages: msgRows.slice(0, 5),
      recentTransactions: trxRows.slice(0, 5),
      topDestinations: destRows.slice(0, 5).map((d) => ({
        id: d.id,
        name: d.name,
        category: d.category,
        viewCount: d.viewCount,
        status: d.status,
      })),
    };
  } catch (error) {
    throw wrapDbError('getDashboardSummary', error);
  }
}

export async function syncVisitorUser(
  uid: string,
  rawEmail: string,
  rawName?: string,
  rawAvatar?: string,
) {
  try {
    await ensureSeeded();
    const email = rawEmail.toLowerCase().trim();
    const displayName = rawName?.trim() || email.split('@')[0] || 'Pengunjung';
    const avatarUrl = rawAvatar?.trim() || '';

    const byUid = await db.select().from(visitorUsers).where(eq(visitorUsers.uid, uid)).limit(1);
    if (byUid[0]) {
      const updated = await db
        .update(visitorUsers)
        .set({
          email,
          avatarUrl: byUid[0].avatarUrl || avatarUrl,
          updatedAt: new Date(),
        })
        .where(eq(visitorUsers.id, byUid[0].id))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(visitorUsers)
      .values({
        uid,
        email,
        fullName: displayName,
        avatarUrl,
      })
      .onConflictDoUpdate({
        target: visitorUsers.email,
        set: { uid, avatarUrl, updatedAt: new Date() },
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw wrapDbError('syncVisitorUser', error);
  }
}

export async function getActivePaymentMethods() {
  try {
    await ensureSeeded();
    return await db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.isActive, true))
      .orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.id));
  } catch (error) {
    throw wrapDbError('getActivePaymentMethods', error);
  }
}

export function generateInvoiceCode(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DWN-${datePart}-${randomPart}`;
}

export async function saveUploadedMedia(
  filename: string,
  mimeType: string,
  dataBase64: string,
  uploadedBy: number | null,
) {
  try {
    const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] ?? '' : dataBase64;
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      throw new Error('Ukuran file gambar maksimal 4 MB.');
    }

    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
    const inserted = await db
      .insert(mediaUploads)
      .values({
        filename: safeFilename,
        mimeType,
        sizeBytes: buffer.length,
        dataBase64: cleanBase64,
        uploadedBy,
      })
      .returning({
        id: mediaUploads.id,
        filename: mediaUploads.filename,
        mimeType: mediaUploads.mimeType,
        sizeBytes: mediaUploads.sizeBytes,
      });

    return inserted[0];
  } catch (error) {
    if (error instanceof Error && error.message.includes('4 MB')) {
      throw error;
    }
    throw wrapDbError('saveUploadedMedia', error);
  }
}

export async function getMediaById(id: number) {
  try {
    const rows = await db
      .select()
      .from(mediaUploads)
      .where(eq(mediaUploads.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    throw wrapDbError('getMediaById', error);
  }
}
