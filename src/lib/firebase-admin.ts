import fs from 'node:fs';
import path from 'node:path';
import type { Auth } from 'firebase-admin/auth';

function resolveFirebaseProjectId(): string | undefined {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      if (parsed && typeof parsed.projectId === 'string' && parsed.projectId.trim()) {
        return parsed.projectId.trim();
      }
    }
  } catch {
    // Fallback to environment variables
  }
  return process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT || undefined;
}

let cachedAdminAuthPromise: Promise<Auth> | null = null;

export function getAdminAuth(): Promise<Auth> {
  if (!cachedAdminAuthPromise) {
    cachedAdminAuthPromise = Promise.all([
      import('firebase-admin/app'),
      import('firebase-admin/auth'),
    ]).then(([{ initializeApp, getApps }, { getAuth }]) => {
      if (!getApps().length) {
        const projectId = resolveFirebaseProjectId();
        initializeApp(projectId ? { projectId } : {});
      }
      return getAuth();
    });
  }
  return cachedAdminAuthPromise;
}
