/**
 * Firestore Security Rules Test Suite (Dirty Dozen Adversarial Verification)
 * Run with Firebase Emulator Suite (`@firebase/rules-unit-testing`) when emulator is available.
 */
export const DIRTY_DOZEN_TEST_CASES = [
  { id: 1, name: 'Self-Admin Escalation on /administrators', collection: 'administrators', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified Email Spoofing Admin Bypass', collection: 'products', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow Field Injection on Guest Order (status=Confirmed, paymentStatus=Paid)', collection: 'orders', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Auto-Approved Testimonial Injection (approved=true)', collection: 'testimonials', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Cross-User Order List/Get Scraping', collection: 'orders', op: 'list', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Non-Admin Customer/Enquiry PII Scraping', collection: 'customers', op: 'list', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Path ID & Field Size Poisoning (>128 char ID / >2000 char message)', collection: 'enquiries', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Client-Side Timestamp Forgery (createdAt != request.time)', collection: 'orders', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Orphaned OrderItem Injection (non-existent orderId)', collection: 'orderItems', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Unverified User Private Profile Write', collection: 'users/uid/private', op: 'write', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Audit Log Mutation or Deletion Attempt', collection: 'auditLogs', op: 'delete', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Non-Admin Product Price Manipulation', collection: 'products', op: 'update', expected: 'PERMISSION_DENIED' },
] as const;
