import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

function resolveProjectId(): string {
  const fromEnv = (process.env['FIREBASE_PROJECT_ID'] ?? '').trim();
  if (fromEnv) return fromEnv;

  const candidates = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    fileURLToPath(new URL('../../firebase-applet-config.json', import.meta.url)),
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as { projectId?: string };
      if (parsed.projectId) return parsed.projectId;
    }
  }
  throw new Error('FIREBASE_PROJECT_ID belum dikonfigurasi.');
}

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: resolveProjectId(),
    });

export const adminAuth = getAuth(adminApp);
