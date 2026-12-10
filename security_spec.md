# MISS DAILY KAY – Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unlisted path under `/databases/{database}/documents` is strictly denied (`allow read, write: if false`).
2. **Verified Admin RBAC**: Admin access requires either a verified bootstrapped admin email (`awopejumichaelo@gmail.com` or `akingbadeabosede@gmail.com` with `request.auth.token.email_verified == true`) OR an active document in `/administrators/{request.auth.uid}` (`active == true`). No client-supplied role claim is ever trusted.
3. **Self-Role Escalation Prevention**: Only an existing verified Admin can create or modify `/administrators/{adminUid}`. Regular users cannot write to `administrators`.
4. **PII Isolation**:
   - Customer PII (`email`, `phone`, `whatsapp`, `address`) in `/users/{userId}/private/{docId}` is readable/writable ONLY by the verified account owner (`request.auth.uid == userId && email_verified`) or an Admin.
   - `/orders`, `/bookings`, `/customers`, `/enquiries`, `/quotations`, `/payments`, and `/auditLogs` never permit public/unauthenticated reads or blanket `isSignedIn()` reads. Signed-in customers may only list/get their own `customerUid == request.auth.uid` orders/bookings.
5. **Guest Checkout & Booking Integrity**:
   - Public customers may submit `/orders`, `/orderItems`, `/bookings`, `/enquiries`, and `/testimonials` without being forced to sign in, ONLY under strict schema, field-whitelist (`hasOnly`), string-size bounds, server-timestamp checks (`createdAt == request.time`), and forced initial status invariants (`status == 'Pending'`, `paymentStatus == 'Unpaid'`, `amountPaid == 0`, `approved == false`).
6. **Payment Verification Lock**: Customers cannot mark orders or bookings as paid (`paymentStatus == 'Paid'`, `amountPaid > 0`). Only Admins can create `/payments` or update payment totals.
7. **Double-Booking Lock**: Confirmed event dates in `/bookedDates/{dateKey}` are readable publicly without PII and writable ONLY by Admins.
8. **Audit Log Immutability**: `/auditLogs/{logId}` allows Admin create & read only; updates and deletes are unconditionally denied.
9. **Path ID Poisoning Guard**: Every single-document operation validates `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Escalation**: Unauthenticated or standard user writes `{ uid: attackerUid, role: "super_admin", active: true }` to `/administrators/{attackerUid}`.
2. **Email Spoofing Admin Bypass**: User with `email == "awopejumichaelo@gmail.com"` and `email_verified == false` attempts to read `/orders` or write `/products`.
3. **Shadow Field Injection on Order**: Guest creates `/orders/ord_1` with `{ ..., status: "Confirmed", paymentStatus: "Paid", isAdmin: true }`.
4. **Ghost Field on Testimonial**: Guest creates `/testimonials/rev_1` with `{ customerName: "Bob", rating: 5, review: "Great", approved: true, status: "approved" }`.
5. **Cross-User Order Scraping**: Signed-in User B runs `getDocs(collection(db, "orders"))` or `getDoc(doc(db, "orders", userAOrderId))`.
6. **PII Leak on Customer Directory**: Signed-in non-admin user queries `/customers` or `/enquiries`.
7. **1MB String Resource Poisoning**: Attacker submits `/enquiries/bad_id_longer_than_128_chars...` or `message` > 2000 chars.
8. **Client Timestamp Forgery**: Guest submits `/orders/ord_2` with `createdAt` set to a past date instead of `serverTimestamp()`.
9. **Orphaned OrderItem Injection**: Attacker creates `/orderItems/item_1` referencing non-existent `orderId: "fake_order"`.
10. **Unverified User Writing Private Profile**: User with `email_verified == false` tries to write `/users/{uid}/private/info`.
11. **Audit Log Tampering**: Even an Admin attempts to `update` or `delete` an existing `/auditLogs/{logId}` document.
12. **Product Price Tampering**: Non-admin user attempts to `update` `/products/{productId}` setting `price: 1`.
