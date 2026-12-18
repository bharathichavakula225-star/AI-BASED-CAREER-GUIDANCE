# Security Specification & Payload-First Security TDD

## 1. Data Invariants
1. **User Role Integrity**: A user creating `/users/{userId}` may only set `role` to `'student'` or `'parent'` (never self-escalating to `'admin'` or `'counselor'`). Only verified Admins (`admins/{uid}` or verified bootstrap emails `bharathichavakula6@gmail.com` / `bharathichavakula225@gmail.com`) may update another user's `role`.
2. **PII Isolation**: User emails and optional school/contact metadata live in `/users/{userId}/private/info` and are readable only by the owner (`request.auth.uid == userId`) or Admin.
3. **Minor Record Privacy**: A student's `student_profiles`, `student_answers`, `assessment_results`, `recommendations`, `saved_careers`, `roadmaps`, and `reports` are accessible ONLY to:
   - the student (`studentUid == request.auth.uid`),
   - a linked Guardian (`linkedGuardianUid == request.auth.uid`),
   - an authorized Counselor (`linkedCounselorUid == request.auth.uid` and caller holds counselor role), or
   - a verified Admin.
   A student can never read, list, or write another student's records.
4. **Terminal / Tamper-Resistant Audit Trail**: `audit_logs` are append-only (`allow update, delete: if false`) and `actorUid` must equal `request.auth.uid`.
5. **Admin-Only Reference Catalog Mutations**: `assessments`, `questions`, `answer_options`, `scoring_config`, `careers`, `career_skills`, and `education_paths` may only be created, updated, or deleted by verified Admins.
6. **Temporal & Structural Integrity**: Document IDs satisfy `^[a-zA-Z0-9_-]+$` (`<= 128` chars), all timestamps use `request.time`, all strings/arrays enforce bounded sizes, and all `create`/`update` blocks enforce strict key allowlists (`hasAll`/`hasOnly` and `affectedKeys().hasOnly()`).

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Privilege Escalation on Signup**: Creating `/users/attackerUid` with `{ role: "admin" }`. Expected: `PERMISSION_DENIED`.
2. **Role Tampering on Profile Update**: Updating `/users/studentUid` with `{ role: "counselor" }`. Expected: `PERMISSION_DENIED`.
3. **Cross-Student Profile Read**: Student A calling `get(/student_profiles/studentB)`. Expected: `PERMISSION_DENIED`.
4. **Unscoped Student List Scraping**: Student A listing `/student_profiles` without `where('userId', '==', studentA)`. Expected: `PERMISSION_DENIED`.
5. **PII Leak Attempt**: Counselor or Student B reading `/users/studentA/private/info`. Expected: `PERMISSION_DENIED`.
6. **Shadow Field Injection on Student Profile**: Updating `/student_profiles/studentA` with `{ isVerifiedAdmin: true }`. Expected: `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/saved_careers/` with a 500-char ID or invalid characters `../../admin`. Expected: `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: Creating `/student_answers/attempt1` with a backdated client timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
9. **Unauthorized Counselor Feedback**: A student attempting to create `/counselor_feedback/fb1` claiming `counselorUid` of a counselor. Expected: `PERMISSION_DENIED`.
10. **Non-Admin Career Catalog Tampering**: Student or Parent updating `/careers/software-engineer`. Expected: `PERMISSION_DENIED`.
11. **Audit Log Deletion / Tampering**: Any user attempting to update or delete `/audit_logs/log1`. Expected: `PERMISSION_DENIED`.
12. **Email Spoof Bypass**: Token with admin email string where `email_verified == false`. Expected: `PERMISSION_DENIED`.
