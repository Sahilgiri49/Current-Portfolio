import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { INITIAL_PORTFOLIO_BUNDLE } from '../../data/seedPortfolio';
import type {
  AchievementItem,
  AuditLogItem,
  CertificateItem,
  ContactMessageItem,
  EducationItem,
  ExperienceItem,
  MediaItem,
  PortfolioBundle,
  ProfileData,
  ProjectItem,
  SiteSettingsItem,
  SkillCategoryItem,
  SkillItem,
  SocialLinkItem,
} from '../../types/portfolio';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseReady,
  OperationType,
  storage,
} from './client';

const CACHE_KEY = 'sg_portfolio_bundle_v1';
const CACHE_TTL_MS = 60 * 1000;

function serializeTimestamps<T extends Record<string, unknown>>(data: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value instanceof Timestamp) {
      result[key] = value.toDate().toISOString();
    } else {
      result[key] = value;
    }
  }
  return result as T;
}

function sortByOrder<T extends { sortOrder?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export function invalidatePortfolioCache(): void {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore storage restriction in private browsing
  }
}

export async function fetchPublicPortfolio(options?: {
  bypassCache?: boolean;
}): Promise<PortfolioBundle> {
  if (!isFirebaseReady || !db) {
    return INITIAL_PORTFOLIO_BUNDLE;
  }

  if (!options?.bypassCache) {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts: number; data: PortfolioBundle };
        if (Date.now() - parsed.ts < CACHE_TTL_MS) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore cache read failures
    }
  }

  try {
    const [
      profileSnap,
      projectsSnap,
      categoriesSnap,
      skillsSnap,
      experiencesSnap,
      educationSnap,
      achievementsSnap,
      certificatesSnap,
      socialLinksSnap,
      settingsSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'profile', 'main')),
      getDocs(query(collection(db, 'projects'), where('published', '==', true), limit(50))),
      getDocs(query(collection(db, 'skillCategories'), where('published', '==', true), limit(30))),
      getDocs(query(collection(db, 'skills'), where('published', '==', true), limit(150))),
      getDocs(query(collection(db, 'experiences'), where('published', '==', true), limit(30))),
      getDocs(query(collection(db, 'education'), where('published', '==', true), limit(20))),
      getDocs(query(collection(db, 'achievements'), where('published', '==', true), limit(40))),
      getDocs(query(collection(db, 'certificates'), where('published', '==', true), limit(40))),
      getDocs(query(collection(db, 'socialLinks'), where('published', '==', true), limit(20))),
      getDoc(doc(db, 'siteSettings', 'public')),
    ]);

    const hasRemoteData =
      profileSnap.exists() ||
      !projectsSnap.empty ||
      !categoriesSnap.empty ||
      !experiencesSnap.empty;

    if (!hasRemoteData) {
      return INITIAL_PORTFOLIO_BUNDLE;
    }

    const bundle: PortfolioBundle = {
      profile: profileSnap.exists()
        ? ({ id: profileSnap.id, ...serializeTimestamps(profileSnap.data()) } as ProfileData)
        : INITIAL_PORTFOLIO_BUNDLE.profile,
      projects: !projectsSnap.empty
        ? sortByOrder(
            projectsSnap.docs.map((d) => ({
              id: d.id,
              ...serializeTimestamps(d.data()),
            })) as ProjectItem[]
          )
        : [],
      skillCategories: !categoriesSnap.empty
        ? sortByOrder(
            categoriesSnap.docs.map((d) => ({
              id: d.id,
              ...serializeTimestamps(d.data()),
            })) as SkillCategoryItem[]
          )
        : [],
      skills: !skillsSnap.empty
        ? sortByOrder(
            skillsSnap.docs.map((d) => ({
              id: d.id,
              ...serializeTimestamps(d.data()),
            })) as SkillItem[]
          )
        : [],
      experiences: !experiencesSnap.empty
        ? sortByOrder(
            experiencesSnap.docs.map((d) => ({
              id: d.id,
              ...serializeTimestamps(d.data()),
            })) as ExperienceItem[]
          )
        : [],
      education: !educationSnap.empty
        ? sortByOrder(
            educationSnap.docs.map((d) => ({
              id: d.id,
              ...serializeTimestamps(d.data()),
            })) as EducationItem[]
          )
        : [],
      achievements: !achievementsSnap.empty
        ? sortByOrder(
            achievementsSnap.docs.map((d) => ({
              id: d.id,
              ...serializeTimestamps(d.data()),
            })) as AchievementItem[]
          )
        : [],
      certificates: !certificatesSnap.empty
        ? sortByOrder(
            certificatesSnap.docs.map((d) => ({
              id: d.id,
              ...serializeTimestamps(d.data()),
            })) as CertificateItem[]
          )
        : [],
      socialLinks: !socialLinksSnap.empty
        ? sortByOrder(
            socialLinksSnap.docs.map((d) => ({
              id: d.id,
              ...serializeTimestamps(d.data()),
            })) as SocialLinkItem[]
          )
        : INITIAL_PORTFOLIO_BUNDLE.socialLinks,
      siteSettings: settingsSnap.exists()
        ? ({ id: settingsSnap.id, ...serializeTimestamps(settingsSnap.data()) } as SiteSettingsItem)
        : INITIAL_PORTFOLIO_BUNDLE.siteSettings,
      source: 'firebase',
    };

    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: bundle }));
    } catch {
      // Ignore cache write errors
    }

    return bundle;
  } catch (error) {
    console.warn('Falling back to initial verified seed portfolio content:', error);
    return INITIAL_PORTFOLIO_BUNDLE;
  }
}

export async function saveContactMessageToFirestore(input: {
  name: string;
  email: string;
  subject?: string;
  message: string;
  deliveryChannel: string;
}): Promise<boolean> {
  if (!isFirebaseReady || !db) return false;
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `contactMessages/${id}`;
  try {
    const trimmedSubject = input.subject?.trim().slice(0, 160);
    await setDoc(doc(db, 'contactMessages', id), {
      name: input.name.trim().slice(0, 100),
      email: input.email.trim().slice(0, 160),
      ...(trimmedSubject ? { subject: trimmedSubject } : {}),
      message: input.message.trim().slice(0, 3000),
      status: 'unread',
      deliveryChannel: input.deliveryChannel.slice(0, 60),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.warn('Could not archive contact message to Firestore:', path, error);
    return false;
  }
}

// ============================================================================
// Admin CMS Operations (Requires verified Admin session)
// ============================================================================

function requireAdminUid(): { uid: string; email: string } {
  const user = auth?.currentUser;
  if (!user || !user.uid) {
    throw new Error('Administrator authentication required.');
  }
  return { uid: user.uid, email: user.email ?? '' };
}

export async function recordAuditLog(
  action: string,
  collectionName: string,
  documentId: string,
  summary: string
): Promise<void> {
  if (!db) return;
  const { uid, email } = requireAdminUid();
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      action: action.slice(0, 80),
      collectionName: collectionName.slice(0, 80),
      documentId: documentId.slice(0, 128),
      summary: summary.slice(0, 300),
      actorUid: uid,
      actorEmail: email.slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${id}`);
  }
}

export interface AdminSnapshotData {
  profile: ProfileData;
  projects: ProjectItem[];
  skillCategories: SkillCategoryItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  certificates: CertificateItem[];
  socialLinks: SocialLinkItem[];
  media: MediaItem[];
  contactMessages: ContactMessageItem[];
  siteSettings: SiteSettingsItem;
  auditLogs: AuditLogItem[];
  isSeededInFirestore: boolean;
}

export async function fetchAdminSnapshot(): Promise<AdminSnapshotData> {
  if (!db) {
    throw new Error('Firebase is not initialized.');
  }
  requireAdminUid();
  try {
    const [
      profileSnap,
      projectsSnap,
      categoriesSnap,
      skillsSnap,
      experiencesSnap,
      educationSnap,
      achievementsSnap,
      certificatesSnap,
      socialLinksSnap,
      mediaSnap,
      messagesSnap,
      settingsSnap,
      logsSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'profile', 'main')),
      getDocs(query(collection(db, 'projects'), limit(100))),
      getDocs(query(collection(db, 'skillCategories'), limit(50))),
      getDocs(query(collection(db, 'skills'), limit(200))),
      getDocs(query(collection(db, 'experiences'), limit(50))),
      getDocs(query(collection(db, 'education'), limit(30))),
      getDocs(query(collection(db, 'achievements'), limit(60))),
      getDocs(query(collection(db, 'certificates'), limit(60))),
      getDocs(query(collection(db, 'socialLinks'), limit(30))),
      getDocs(query(collection(db, 'media'), limit(100))),
      getDocs(query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(100))),
      getDoc(doc(db, 'siteSettings', 'public')),
      getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(50))),
    ]);

    return {
      profile: profileSnap.exists()
        ? ({ id: profileSnap.id, ...serializeTimestamps(profileSnap.data()) } as ProfileData)
        : INITIAL_PORTFOLIO_BUNDLE.profile,
      projects: sortByOrder(
        projectsSnap.docs.map((d) => ({ id: d.id, ...serializeTimestamps(d.data()) })) as ProjectItem[]
      ),
      skillCategories: sortByOrder(
        categoriesSnap.docs.map((d) => ({
          id: d.id,
          ...serializeTimestamps(d.data()),
        })) as SkillCategoryItem[]
      ),
      skills: sortByOrder(
        skillsSnap.docs.map((d) => ({ id: d.id, ...serializeTimestamps(d.data()) })) as SkillItem[]
      ),
      experiences: sortByOrder(
        experiencesSnap.docs.map((d) => ({
          id: d.id,
          ...serializeTimestamps(d.data()),
        })) as ExperienceItem[]
      ),
      education: sortByOrder(
        educationSnap.docs.map((d) => ({ id: d.id, ...serializeTimestamps(d.data()) })) as EducationItem[]
      ),
      achievements: sortByOrder(
        achievementsSnap.docs.map((d) => ({
          id: d.id,
          ...serializeTimestamps(d.data()),
        })) as AchievementItem[]
      ),
      certificates: sortByOrder(
        certificatesSnap.docs.map((d) => ({
          id: d.id,
          ...serializeTimestamps(d.data()),
        })) as CertificateItem[]
      ),
      socialLinks: sortByOrder(
        socialLinksSnap.docs.map((d) => ({
          id: d.id,
          ...serializeTimestamps(d.data()),
        })) as SocialLinkItem[]
      ),
      media: mediaSnap.docs.map((d) => ({ id: d.id, ...serializeTimestamps(d.data()) })) as MediaItem[],
      contactMessages: messagesSnap.docs.map((d) => ({
        id: d.id,
        ...serializeTimestamps(d.data()),
      })) as ContactMessageItem[],
      siteSettings: settingsSnap.exists()
        ? ({ id: settingsSnap.id, ...serializeTimestamps(settingsSnap.data()) } as SiteSettingsItem)
        : INITIAL_PORTFOLIO_BUNDLE.siteSettings,
      auditLogs: logsSnap.docs.map((d) => ({ id: d.id, ...serializeTimestamps(d.data()) })) as AuditLogItem[],
      isSeededInFirestore: profileSnap.exists() || !projectsSnap.empty,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
  }
}

export async function seedInitialPortfolioIdempotently(): Promise<{ createdCount: number }> {
  if (!db) throw new Error('Firebase is not initialized.');
  const firestore = db;
  const { uid } = requireAdminUid();
  let createdCount = 0;

  const ensureDoc = async (
    col: string,
    id: string,
    payload: Record<string, unknown>,
    includeCreatedMeta = true
  ) => {
    const refDoc = doc(firestore, col, id);
    const snap = await getDoc(refDoc);
    if (snap.exists()) return;
    await setDoc(refDoc, {
      ...payload,
      ...(includeCreatedMeta
        ? { createdAt: serverTimestamp(), createdBy: uid }
        : {}),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    createdCount += 1;
  };

  try {
    const { id: _pid, ...profileFields } = INITIAL_PORTFOLIO_BUNDLE.profile;
    await ensureDoc('profile', 'main', profileFields, false);

    const { id: _sid, ...settingsFields } = INITIAL_PORTFOLIO_BUNDLE.siteSettings;
    await ensureDoc('siteSettings', 'public', settingsFields, false);

    for (const cat of INITIAL_PORTFOLIO_BUNDLE.skillCategories) {
      const { id, ...rest } = cat;
      await ensureDoc('skillCategories', id, rest, true);
    }

    for (const skill of INITIAL_PORTFOLIO_BUNDLE.skills) {
      const { id, ...rest } = skill;
      await ensureDoc('skills', id, rest, true);
    }

    for (const proj of INITIAL_PORTFOLIO_BUNDLE.projects) {
      const { id, ...rest } = proj;
      await ensureDoc('projects', id, rest, true);
    }

    for (const exp of INITIAL_PORTFOLIO_BUNDLE.experiences) {
      const { id, ...rest } = exp;
      await ensureDoc('experiences', id, rest, true);
    }

    for (const edu of INITIAL_PORTFOLIO_BUNDLE.education) {
      const { id, ...rest } = edu;
      await ensureDoc('education', id, rest, true);
    }

    for (const ach of INITIAL_PORTFOLIO_BUNDLE.achievements) {
      const { id, ...rest } = ach;
      await ensureDoc('achievements', id, rest, true);
    }

    for (const link of INITIAL_PORTFOLIO_BUNDLE.socialLinks) {
      const { id, ...rest } = link;
      await ensureDoc('socialLinks', id, rest, true);
    }

    if (createdCount > 0) {
      await recordAuditLog(
        'seed',
        'portfolio',
        'initial',
        `Idempotently seeded ${createdCount} missing portfolio documents`
      );
    }

    invalidatePortfolioCache();
    return { createdCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-portfolio');
  }
}

export async function upsertSingletonDoc(
  collectionName: 'profile' | 'siteSettings',
  docId: string,
  payload: Record<string, unknown>,
  summary: string
): Promise<void> {
  if (!db) throw new Error('Firebase is not initialized.');
  const { uid } = requireAdminUid();
  const docRef = doc(db, collectionName, docId);
  try {
    const snap = await getDoc(docRef);
    const cleanPayload = {
      ...payload,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };
    if (snap.exists()) {
      await updateDoc(docRef, cleanPayload);
    } else {
      await setDoc(docRef, cleanPayload);
    }
    await recordAuditLog(snap.exists() ? 'update' : 'create', collectionName, docId, summary);
    invalidatePortfolioCache();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${docId}`);
  }
}

export async function saveCollectionItem(
  collectionName:
    | 'projects'
    | 'skillCategories'
    | 'skills'
    | 'experiences'
    | 'education'
    | 'achievements'
    | 'certificates'
    | 'socialLinks',
  docId: string,
  payload: Record<string, unknown>,
  isNew: boolean,
  summary: string
): Promise<void> {
  if (!db) throw new Error('Firebase is not initialized.');
  const { uid } = requireAdminUid();
  const docRef = doc(db, collectionName, docId);
  try {
    if (isNew) {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        createdBy: uid,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    } else {
      await updateDoc(docRef, {
        ...payload,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
    await recordAuditLog(isNew ? 'create' : 'update', collectionName, docId, summary);
    invalidatePortfolioCache();
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `${collectionName}/${docId}`);
  }
}

export async function deleteCollectionItem(
  collectionName:
    | 'projects'
    | 'skillCategories'
    | 'skills'
    | 'experiences'
    | 'education'
    | 'achievements'
    | 'certificates'
    | 'socialLinks'
    | 'contactMessages'
    | 'media',
  docId: string,
  summary: string
): Promise<void> {
  if (!db) throw new Error('Firebase is not initialized.');
  requireAdminUid();
  try {
    await deleteDoc(doc(db, collectionName, docId));
    await recordAuditLog('delete', collectionName, docId, summary);
    invalidatePortfolioCache();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${docId}`);
  }
}

export async function updateContactMessageStatus(
  docId: string,
  status: 'unread' | 'read' | 'archived'
): Promise<void> {
  if (!db) throw new Error('Firebase is not initialized.');
  requireAdminUid();
  try {
    await updateDoc(doc(db, 'contactMessages', docId), { status });
    await recordAuditLog('update', 'contactMessages', docId, `Marked contact message as ${status}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${docId}`);
  }
}

export async function swapSortOrder(
  collectionName:
    | 'projects'
    | 'skillCategories'
    | 'skills'
    | 'experiences'
    | 'education'
    | 'achievements'
    | 'certificates'
    | 'socialLinks',
  first: { id: string; sortOrder: number },
  second: { id: string; sortOrder: number }
): Promise<void> {
  if (!db) throw new Error('Firebase is not initialized.');
  const { uid } = requireAdminUid();
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, collectionName, first.id), {
      sortOrder: second.sortOrder,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.update(doc(db, collectionName, second.id), {
      sortOrder: first.sortOrder,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    await batch.commit();
    await recordAuditLog('reorder', collectionName, first.id, `Reordered ${collectionName} items`);
    invalidatePortfolioCache();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/${first.id}`);
  }
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'application/pdf',
]);

export async function uploadMediaFile(options: {
  file: File;
  folder: 'profile' | 'projects' | 'achievements' | 'certificates' | 'documents';
  visibility: 'public' | 'private';
  altText: string;
  onProgress?: (percent: number) => void;
}): Promise<MediaItem> {
  if (!db || !storage) throw new Error('Firebase Storage is not initialized.');
  const { uid } = requireAdminUid();
  const { file, folder, visibility, altText, onProgress } = options;

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF, and PDF.');
  }

  const maxBytes = file.type === 'application/pdf' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(
      file.type === 'application/pdf'
        ? 'PDF files must be smaller than 10 MB.'
        : 'Images must be smaller than 5 MB.'
    );
  }

  const safeBaseName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '_')
    .slice(0, 80);
  const uniqueName = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${safeBaseName}`;
  const storagePath = `${visibility}/${folder}/${uniqueName}`;
  const storageRef = ref(storage, storagePath);

  const downloadUrl = await new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, { contentType: file.type });
    task.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress?.(pct);
      },
      (err) => reject(err),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });

  const mediaId = `media_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const record = {
    fileName: file.name.slice(0, 200),
    storagePath,
    url: downloadUrl,
    mimeType: file.type,
    sizeBytes: file.size,
    altText: altText.trim().slice(0, 240),
    visibility,
    createdAt: serverTimestamp(),
    createdBy: uid,
  };

  try {
    await setDoc(doc(db, 'media', mediaId), record);
    await recordAuditLog('upload', 'media', mediaId, `Uploaded ${file.name} (${visibility}/${folder})`);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `media/${mediaId}`);
  }

  return {
    id: mediaId,
    fileName: record.fileName,
    storagePath: record.storagePath,
    url: record.url,
    mimeType: record.mimeType,
    sizeBytes: record.sizeBytes,
    altText: record.altText,
    visibility: record.visibility,
    createdAt: new Date().toISOString(),
    createdBy: uid,
  };
}

export async function deleteMediaAsset(item: MediaItem): Promise<void> {
  if (!db || !storage) throw new Error('Firebase Storage is not initialized.');
  requireAdminUid();
  try {
    if (item.storagePath) {
      await deleteObject(ref(storage, item.storagePath)).catch(() => {
        // Ignore missing object if already removed from bucket
      });
    }
    await deleteCollectionItem('media', item.id, `Deleted media asset ${item.fileName}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${item.id}`);
  }
}
