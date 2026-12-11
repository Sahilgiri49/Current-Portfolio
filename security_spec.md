# Firestore Security Specification (Phase 0 — Payload-First TDD)

## 1. Data Invariants
1. **Deny-by-Default**: Any collection or path not explicitly declared is completely inaccessible (`allow read, write: if false`).
2. **Strict Administrator Authorization**: Only an authenticated user with `request.auth.token.email_verified == true` AND either matching the bootstrapped administrator email (`sahilgiri59902@gmail.com`) or existing in `/admins/{request.auth.uid}` can modify portfolio collections, view drafts, read contact messages, or view audit logs.
3. **No Self-Privilege Escalation**: `/admins/{uid}` is strictly non-writable from client SDKs (`allow write: if false`).
4. **Draft Protection**: Public users can only `get` or `list` documents in portfolio collections where `resource.data.published == true`. Any client query attempting to list drafts without admin authority fails at the rule layer.
5. **PII Isolation**: `/contactMessages/{messageId}` allows strictly validated creation (status locked to `'unread'`, strict field allowlist, bounded string lengths, server timestamp) and denies all `read`, `update`, and `delete` operations to non-administrators.
6. **Immutable Audit Trail**: `/auditLogs/{logId}` is append-only for admins (`allow update, delete: if false`) and requires `actorUid == request.auth.uid` and `createdAt == request.time`.
7. **Temporal & ID Integrity**: All document IDs on single-document operations match `^[a-zA-Z0-9_\-]+$` (<= 128 chars). `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: Auth token `{ email: "sahilgiri59902@gmail.com", email_verified: false }` attempts to create `/projects/hack`. -> `PERMISSION_DENIED`.
2. **Authenticated Non-Admin Write**: Auth token `{ uid: "attacker", email: "random@gmail.com", email_verified: true }` attempts to update `/profile/main`. -> `PERMISSION_DENIED`.
3. **Self-Privilege Escalation**: Attacker attempts `setDoc(/admins/attacker, { active: true })`. -> `PERMISSION_DENIED`.
4. **Draft Leak via Unfiltered List**: Unauthenticated visitor queries `/projects` without `where("published", "==", true)`. -> `PERMISSION_DENIED` on draft docs.
5. **PII Scraping on Contact Messages**: Authenticated non-admin attempts `getDoc` or `getDocs` on `/contactMessages`. -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Contact Form**: Public visitor submits `/contactMessages/msg1` with extra ghost field `isAdmin: true`. -> `PERMISSION_DENIED`.
7. **Status Forgery on Contact Form**: Public visitor submits `/contactMessages/msg2` with `status: "archived"`. -> `PERMISSION_DENIED`.
8. **Denial-of-Wallet Oversized String**: Public visitor submits a 50KB `message` field to `/contactMessages/msg3`. -> `PERMISSION_DENIED`.
9. **Path ID Poisoning**: Request uses a 200-char or special-char document ID `../../admins/evil`. -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Admin or visitor supplies a past date instead of `serverTimestamp()` (`request.time`). -> `PERMISSION_DENIED`.
11. **Immutable Field Tampering**: Admin attempts to mutate `createdAt` or `createdBy` on an existing project document. -> `PERMISSION_DENIED`.
12. **Audit Log Deletion/Tampering**: Even an authenticated admin attempts `deleteDoc(/auditLogs/log1)` or `updateDoc(/auditLogs/log1)`. -> `PERMISSION_DENIED`.
