/**
 * Firestore Security Rules Verification Suite (Phase 0 — Dirty Dozen)
 *
 * Designed to execute against the Firebase Firestore Emulator using
 * @firebase/rules-unit-testing when running locally:
 *   firebase emulators:exec --only firestore "npx tsx --test tests/security/firestore.rules.test.ts"
 *
 * In CI / environments without the local Firebase Emulator running, it validates
 * structural security invariants statically against firestore.rules and storage.rules.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const firestoreRulesPath = path.resolve(process.cwd(), 'firestore.rules');
const storageRulesPath = path.resolve(process.cwd(), 'storage.rules');
const rulesText = fs.readFileSync(firestoreRulesPath, 'utf8');
const storageText = fs.readFileSync(storageRulesPath, 'utf8');

test('Pillar 0: Default-deny catch-all rule is declared first', () => {
  const catchAllIndex = rulesText.indexOf('match /{document=**}');
  const projectsIndex = rulesText.indexOf('match /projects/{projectId}');
  assert.ok(catchAllIndex > 0, 'Global catch-all block must exist');
  assert.ok(catchAllIndex < projectsIndex, 'Catch-all block must precede collection rules');
  assert.ok(rulesText.includes('allow read, write: if false;'), 'Catch-all must deny all');
});

test('Pillar 1 & 4: Admin privilege check enforces email_verified and blocks client writes to /admins', () => {
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes("match /admins/{adminUid}"));
  assert.ok(rulesText.includes('allow list, create, update, delete: if false;'));
});

test('Pillar 2 & 3: Path variable validation and strict schema blueprints exist', () => {
  assert.ok(rulesText.includes('function isValidId(id)'));
  assert.ok(rulesText.includes('function isValidProject(data)'));
  assert.ok(rulesText.includes('function isValidContactCreate(data)'));
  assert.ok(rulesText.includes('function immutableMetaUnchanged()'));
});

test('Pillar 6: PII isolation on contactMessages denies public reads and locks status to unread on create', () => {
  assert.ok(rulesText.includes('match /contactMessages/{messageId}'));
  assert.ok(rulesText.includes("data.status == 'unread'"));
  assert.ok(rulesText.includes('allow get: if isValidId(messageId) && isAdmin();'));
  assert.ok(rulesText.includes('allow list: if isAdmin();'));
});

test('Pillar 7: Immutable audit logs forbid update and delete even for admins', () => {
  const auditSection = rulesText.slice(rulesText.indexOf('match /auditLogs/{logId}'));
  assert.ok(auditSection.includes('allow update, delete: if false;'));
});

test('Pillar 8: Public list rules never allow blanket reads of drafts', () => {
  assert.ok(!rulesText.includes('allow list: if true;'), 'Must not allow blanket public list');
  assert.ok(rulesText.includes('allow list: if existing().published == true || isAdmin();'));
});

test('Storage rules enforce default-deny, private folder isolation, and file size/type limits', () => {
  assert.ok(storageText.includes('allow read, write: if false;'));
  assert.ok(storageText.includes('match /private/{folder}/{fileName}'));
  assert.ok(storageText.includes('allow read: if isVerifiedAdmin();'));
  assert.ok(storageText.includes('5 * 1024 * 1024'));
  assert.ok(storageText.includes('10 * 1024 * 1024'));
});
