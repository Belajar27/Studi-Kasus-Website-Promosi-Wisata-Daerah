import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { profiles } from '../db/schema.ts';

export type ProfileRow = typeof profiles.$inferSelect;

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  adminProfile?: ProfileRow;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi otorisasi tidak ditemukan. Silakan masuk terlebih dahulu.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Token otorisasi kosong.' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Sesi tidak valid atau telah kedaluwarsa.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.user?.uid) {
    res.status(401).json({ error: 'Autentikasi diperlukan.' });
    return;
  }

  try {
    const email = (req.user.email ?? '').toLowerCase().trim();
    const byUid = await db.select().from(profiles).where(eq(profiles.uid, req.user.uid)).limit(1);
    let profile = byUid[0];

    if (!profile && email) {
      const byEmail = await db.select().from(profiles).where(eq(profiles.email, email)).limit(1);
      if (byEmail[0] && byEmail[0].uid.startsWith('pending:')) {
        const updated = await db
          .update(profiles)
          .set({
            uid: req.user.uid,
            lastLoginAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(profiles.id, byEmail[0].id))
          .returning();
        profile = updated[0];
      }
    }

    if (!profile) {
      res.status(403).json({
        error: 'Akun Anda belum terdaftar sebagai pengelola Desa Wisata Nusantara.',
      });
      return;
    }

    if (!profile.isActive) {
      res.status(403).json({
        error: 'Akun admin Anda sedang dinonaktifkan. Hubungi Super Admin.',
      });
      return;
    }

    req.adminProfile = profile;
    next();
  } catch (error) {
    console.error('Admin verification failed:', error);
    res.status(500).json({ error: 'Gagal memverifikasi hak akses admin.' });
  }
};

export const requireSuperAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void => {
  if (req.adminProfile?.role !== 'super_admin') {
    res.status(403).json({ error: 'Aksi ini hanya tersedia untuk Super Admin.' });
    return;
  }
  next();
};
