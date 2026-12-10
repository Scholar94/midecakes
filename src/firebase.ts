import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore client is offline. Please verify Firebase configuration.');
    }
    return false;
  }
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

export function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const time = Date.now().toString(36).toUpperCase();
  return `${prefix}_${time}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Free Client-Side Image Optimizer + Firestore MediaAsset Storage
 * Validates MIME type & size, downscales via HTMLCanvasElement (max 960px, WebP/JPEG <= 320KB),
 * and stores compactly in `mediaAssets` (Spark-tier safe, no Blaze billing required).
 */
export async function uploadOptimizedMediaAsset(file: File): Promise<{ assetRef: string; dataUrl: string }> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are permitted.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Source file exceeds 10 MB limit.');
  }
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Administrator sign-in is required to upload media assets.');
  }

  const bitmap = await createImageBitmap(file);
  const maxDim = 900;
  let targetWidth = bitmap.width;
  let targetHeight = bitmap.height;
  if (targetWidth > maxDim || targetHeight > maxDim) {
    const ratio = Math.min(maxDim / targetWidth, maxDim / targetHeight);
    targetWidth = Math.round(targetWidth * ratio);
    targetHeight = Math.round(targetHeight * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas image optimization is unavailable in this browser.');
  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
  bitmap.close();

  const outputMime: 'image/webp' | 'image/jpeg' = 'image/webp';
  let quality = 0.8;
  let dataUrl = canvas.toDataURL(outputMime, quality);
  while (dataUrl.length > 420000 && quality > 0.35) {
    quality -= 0.12;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  if (dataUrl.length > 440000) {
    throw new Error('Compressed image still exceeds Firestore Spark safety threshold (~320 KB). Please use a smaller image.');
  }

  const finalMime: 'image/jpeg' | 'image/webp' = dataUrl.startsWith('data:image/webp')
    ? 'image/webp'
    : 'image/jpeg';

  const assetId = generateSafeId('asset');
  try {
    await setDoc(doc(db, 'mediaAssets', assetId), {
      fileName: file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'image.webp',
      mimeType: finalMime,
      dataUrl,
      width: targetWidth,
      height: targetHeight,
      uploadedByUid: uid,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `mediaAssets/${assetId}`);
  }

  return { assetRef: `mdk-media:${assetId}`, dataUrl };
}

const mediaCache = new Map<string, string>();

export async function resolveMediaUrl(url: string): Promise<string> {
  if (!url) return '';
  if (!url.startsWith('mdk-media:')) return url;
  const cached = mediaCache.get(url);
  if (cached) return cached;
  const assetId = url.replace('mdk-media:', '');
  try {
    const snap = await getDoc(doc(db, 'mediaAssets', assetId));
    if (snap.exists()) {
      const dataUrl = String(snap.data().dataUrl || '');
      if (dataUrl) mediaCache.set(url, dataUrl);
      return dataUrl;
    }
  } catch {
    return '';
  }
  return '';
}
