# Security Specification & Payload-First Security TDD
## MTSS Muhammadiyah 2 Banjarmasin (MASAMUDA BAJA)

### 1. Data Invariants
1. **Default-Deny Safety Net**: All unmatched Firestore paths are strictly denied (`allow read, write: if false;`).
2. **RBAC Authority**: Staff privileges are determined strictly by server-verified email (`amangimoel@gmail.com` with `email_verified == true`) or an active `/staffUsers/{uid}` record. Self-assigned roles on registration are forbidden.
3. **PII Isolation**:
   - `/pmbmRegistrations`, `/students`, and `/contactMessages` are strictly unreadable by unauthenticated visitors or non-staff accounts.
   - Public PMBM status verification uses `/pmbmStatus/{regCode}` (single-document `get` only, `list: if false`) containing zero PII (initials + status only) and is atomically linked to `/pmbmRegistrations/{regCode}` via `existsAfter()`.
   - `/teachers` never stores NIK, private phone numbers, or home addresses.
4. **Strict Schema & Boundary Enforcement**: Every write validates required/allowed keys (`hasAll` + `hasOnly`), data types, `.size()` bounds on all strings/arrays, ID regex `^[a-zA-Z0-9_\-]+$`, and server timestamps (`request.time`) for `createdAt`/`updatedAt`.
5. **Immutable & Terminal Guards**: `createdAt` and `registrationCode` are immutable on updates; PMBM public submission can only create with `status == 'pending'`; contact submission can only create with `status == 'unread'`.

### 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on PMBM Create**: `{ ...validPmbm, isVerified: true }` -> Blocked by `hasOnly(...)`.
2. **PMBM Self-Acceptance Spoof**: `{ ...validPmbm, status: "accepted" }` -> Blocked by `incoming().status == 'pending'`.
3. **Orphaned Public PMBM Status Write**: Creating `/pmbmStatus/PMBM-FAKE` without an atomic matching `/pmbmRegistrations/PMBM-FAKE` -> Blocked by `existsAfter(...)`.
4. **PII Scrape Attempt on PMBM Registrations**: Unauthenticated or non-staff `list` on `/pmbmRegistrations` -> Blocked by `canManagePmbm()`.
5. **PII Scrape Attempt on Students**: Unauthenticated `get` or `list` on `/students` -> Blocked by `canManageStudents()`.
6. **Public Listing of PMBM Statuses**: Unauthenticated `list` on `/pmbmStatus` -> Blocked by `allow list: if false`.
7. **Self-Assigned Super Admin Role**: Signed-in non-admin creating `/staffUsers/{uid}` with `role: "super_admin"` -> Blocked by `isSuperAdmin()`.
8. **Unverified Admin Email Spoofing**: Token with `email: "amangimoel@gmail.com"` and `email_verified: false` -> Blocked by `request.auth.token.email_verified == true`.
9. **Resource Poisoning / Denial of Wallet**: Oversized 50KB `message` in `/contactMessages` or 500-char document ID -> Blocked by `isValidId()` and `message.size() <= 3000`.
10. **Client-Forged Timestamp**: Creating `/contactMessages` with backdated `createdAt` instead of `request.time` -> Blocked by `incoming().createdAt == request.time`.
11. **Role Boundary Violation**: `editor_berita` attempting to delete `/students/{id}` or update `/staffUsers/{uid}` -> Blocked by granular role helpers.
12. **Draft News Leak**: Unauthenticated user reading unpublished `/news/{id}` where `published == false` -> Blocked by `resource.data.published == true || isStaff()`.
