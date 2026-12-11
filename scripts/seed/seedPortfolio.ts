/**
 * Idempotent CLI Portfolio Seeder Reference
 *
 * Inside the live app, administrators can click "Seed Missing Resume Data"
 * from the /admin Overview panel (which writes via authenticated Firebase SDK
 * obeying firestore.rules).
 *
 * For external self-hosted Firebase projects with Application Default Credentials:
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json npx tsx scripts/seed/seedPortfolio.ts
 */
import 'dotenv/config';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { INITIAL_PORTFOLIO_BUNDLE } from '../../src/data/seedPortfolio.ts';

async function main() {
  const projectId =
    process.env.VITE_FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    console.error('Set VITE_FIREBASE_PROJECT_ID before running CLI seed.');
    process.exit(1);
  }

  const app = getApps().length ? getApp() : initializeApp({ projectId });
  const db = getFirestore(app);
  const actor = process.env.ADMIN_ALLOWED_UIDS?.split(',')[0]?.trim() || 'cli-seed';
  let created = 0;

  const ensure = async (col: string, id: string, data: Record<string, unknown>, hasCreated = true) => {
    const ref = db.collection(col).doc(id);
    const snap = await ref.get();
    if (snap.exists) return;
    await ref.set({
      ...data,
      ...(hasCreated ? { createdAt: FieldValue.serverTimestamp(), createdBy: actor } : {}),
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: actor,
    });
    created += 1;
  };

  const { id: _p, ...profile } = INITIAL_PORTFOLIO_BUNDLE.profile;
  await ensure('profile', 'main', profile, false);

  const { id: _s, ...settings } = INITIAL_PORTFOLIO_BUNDLE.siteSettings;
  await ensure('siteSettings', 'public', settings, false);

  for (const cat of INITIAL_PORTFOLIO_BUNDLE.skillCategories) {
    const { id, ...rest } = cat;
    await ensure('skillCategories', id, rest);
  }
  for (const sk of INITIAL_PORTFOLIO_BUNDLE.skills) {
    const { id, ...rest } = sk;
    await ensure('skills', id, rest);
  }
  for (const pr of INITIAL_PORTFOLIO_BUNDLE.projects) {
    const { id, ...rest } = pr;
    await ensure('projects', id, rest);
  }
  for (const ex of INITIAL_PORTFOLIO_BUNDLE.experiences) {
    const { id, ...rest } = ex;
    await ensure('experiences', id, rest);
  }
  for (const ed of INITIAL_PORTFOLIO_BUNDLE.education) {
    const { id, ...rest } = ed;
    await ensure('education', id, rest);
  }
  for (const ac of INITIAL_PORTFOLIO_BUNDLE.achievements) {
    const { id, ...rest } = ac;
    await ensure('achievements', id, rest);
  }
  for (const sl of INITIAL_PORTFOLIO_BUNDLE.socialLinks) {
    const { id, ...rest } = sl;
    await ensure('socialLinks', id, rest);
  }

  console.log(`Idempotent CLI seed complete. Created ${created} missing documents.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
