# Security Specification — Kindred Firestore Rules

## Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied read and write.
2. **PII Isolation**: User email addresses exist exclusively in `/users/{userId}` and are readable and writable only by `request.auth.uid == userId`.
3. **Master Gate Room Isolation**: Every couple subcollection (`/rooms/{roomId}/{subcollection}/{docId}`) fetches its parent `/rooms/{roomId}` document and allows access only if `request.auth.uid` equals `partnerAId` or `partnerBId`.
4. **Verified Auth & Immutable Ownership**: All writes require `request.auth != null && request.auth.token.email_verified == true`. Immutable fields (`ownerId`, `partnerAId`, `authorId`, `createdAt`) cannot be overwritten on update.
5. **Server Timestamps & Strict Keys**: Every `create` enforces `createdAt == request.time && updatedAt == request.time`, `keys().hasAll(...)`, and `keys().hasOnly(...)`. Every `update` wraps logic inside `isValid[Entity](incoming())` and uses `diff(existing()).affectedKeys().hasOnly(...)`.
6. **ID Poisoning & Payload Bounds**: Every single-doc operation validates `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Every string and array enforces explicit `.size()` bounds.

## Dirty Dozen Adversarial Payloads
1. **Unauthenticated read of `/users/u1`**: Missing `request.auth` -> DENIED.
2. **Cross-user PII read `/users/otherUid`**: `request.auth.uid != userId` -> DENIED.
3. **Email spoof without verification**: `email_verified: false` on write -> DENIED.
4. **Shadow field injection on room create**: Extra key `isAdmin: true` -> DENIED by `hasOnly`.
5. **Identity spoofing on milestone create**: `authorId: 'someone-else'` -> DENIED by `authorId == request.auth.uid`.
6. **Client-forged timestamp**: `createdAt: '2020-01-01T00:00:00Z'` -> DENIED by `== request.time`.
7. **ID poisoning attack**: Doc ID of 200 `'a'` chars or containing spaces -> DENIED by `isValidId`.
8. **Unauthorized room list scraping**: `list` query on `/rooms` by non-member -> DENIED by `partnerAId == uid || partnerBId == uid`.
9. **Partner C hijacking occupied room**: Updating `partnerBId` when already non-empty -> DENIED by `existing().partnerBId == ''`.
10. **Goal progress overflow**: `progress: 500` or `progress: 'done'` -> DENIED by `is int && >= 0 && <= 100`.
11. **Oversized memory image payload**: `imageUrl` string > 160000 chars -> DENIED by `.size() <= 160000`.
12. **Unbounded activity log array**: `partnerADates` list with 120 items -> DENIED by `.size() <= 60`.
