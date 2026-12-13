# MISC Students Book — Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Verified Google Identity**: Every read/write operation requires an authenticated Firebase user with `request.auth.token.email_verified == true`.
2. **PII Isolation**: Student email addresses live exclusively in `/studentPrivate/{uid}`, readable and writable only by `request.auth.uid == uid`. Public profiles in `/students/{uid}` never contain email, phone, or home address.
3. **Authorship & Immutability**: Posts, comments, shares, icons, and media assets enforce `authorUid == request.auth.uid` (or `creatorUid` / `ownerUid` / `sharedByUid`) on creation, and immutable fields (`uid`, `authorUid`, `createdAt`) cannot be altered on update.
4. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
5. **Strict Schema Enforcement**: Every `create` validates exact `keys().hasAll(...)` and `keys().hasOnly(...)` sets; every `update` validates `affectedKeys().hasOnly(...)` per named action and calls `isValid[Entity](incoming())`.
6. **Atomic Likes**: Liking or unliking a post requires an atomic batch modifying both `/posts/{postId}/likes/{uid}` and `/posts/{postId}.likesCount` (`+1` with `existsAfter`, `-1` with `!existsAfter`).
7. **Media Payload Bounding**: All strings and IDs have explicit `.size()` bounds; `mediaAssets` and `chunks` cap inline payloads below 550 KB to prevent 1 MB overflow or Denial-of-Wallet exhaustion.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Profile**: Creating `/students/victimUid` while signed in as `attackerUid` -> `PERMISSION_DENIED`.
2. **PII Snooping**: Reading `/studentPrivate/otherUid` while signed in as `attackerUid` -> `PERMISSION_DENIED`.
3. **Ghost Field Injection**: Creating `/posts/p1` with an extra shadow field `{ isPinnedAdmin: true }` -> `PERMISSION_DENIED`.
4. **Author Hijack on Post**: Creating `/posts/p2` with `authorUid: "someoneElse"` -> `PERMISSION_DENIED`.
5. **Timestamp Backdating**: Creating `/posts/p3` with client-forged `createdAt: 2020-01-01` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
6. **Counter Inflation Attack**: Updating `/posts/p1` with `likesCount: 99999` -> `PERMISSION_DENIED` (only `+1` / `-1` allowed).
7. **Orphaned Like**: Incrementing `likesCount` on `/posts/p1` without atomically writing `/posts/p1/likes/{uid}` -> `PERMISSION_DENIED`.
8. **Negative Likes**: Decrementing `likesCount` below `0` -> `PERMISSION_DENIED`.
9. **Path ID Poisoning**: Creating `/posts/../../admin` or a 500-char document ID -> `PERMISSION_DENIED` (`isValidId` rejects).
10. **Payload Bombing**: Submitting a 20,000-character caption or 2 MB `inlineDataUrl` -> `PERMISSION_DENIED`.
11. **Non-Owner Deletion**: Deleting another student's post, comment, or icon -> `PERMISSION_DENIED`.
12. **Blanket List Scraping on PII**: Listing `/studentPrivate` -> `PERMISSION_DENIED` (`allow list: if false`).
