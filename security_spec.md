# Firestore Security Specification (Phase 0)

## Data Invariants
1. **Admin Authority**: Only verified Google-authenticated users (`email_verified == true`) matching the configured owner emails (`hadijouri5@gmail.com`, `waildico58@gmail.com`) or holding an explicit `/admins/{uid}` document can read customer PII (`orders`), read/reset analytics, modify `site_config/public`, or publish/delete portfolio items and videos.
2. **PII Isolation (`orders`)**: Unauthenticated site visitors can only `create` an order with `status == 'new'`, `adminNote == ''`, and `createdAt == updatedAt == request.time`. They cannot `get`, `list`, `update`, or `delete` any order.
3. **Immutable Timestamps & Keys**: `createdAt` is locked on creation (`== request.time`) and immutable on updates. All collections enforce `keys().hasAll(...)` and `keys().hasOnly(...)` against shadow fields.
4. **Monotonic Public Counters (`analytics_daily`)**: Unauthenticated visitors may increment valid daily counters by at most `+1` per write without reading, decrementing, or modifying other days.

## Adversarial Payloads ("Dirty Dozen")
1. **Unverified Admin Email Spoof**: Auth token with `email: 'waildico58@gmail.com'` and `email_verified: false` attempting `get /orders/{id}` -> `PERMISSION_DENIED`.
2. **Self-Admin Escalation**: Authenticated non-admin attempting `set /admins/{myUid}` -> `PERMISSION_DENIED`.
3. **Order PII Enumeration**: Non-admin attempting `list /orders` -> `PERMISSION_DENIED`.
4. **Order Status Spoofing on Create**: Visitor creating order with `{ ..., status: 'completed', adminNote: 'free' }` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Create**: Creating portfolio item with extra `{ isFeatured: true }` -> `PERMISSION_DENIED`.
6. **Timestamp Forgery**: Creating order with `createdAt` set to past client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
7. **Immutable `createdAt` Tampering**: Admin/caller attempting to update `orders/{id}` while changing `createdAt` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Attempting `set /orders/${'a'.repeat(500)}` or path with invalid characters -> `PERMISSION_DENIED`.
9. **Hidden Portfolio Leakage**: Visitor listing `/portfolio_items` without filtering `hidden == false` -> `PERMISSION_DENIED`.
10. **Analytics Counter Inflation**: Visitor attempting `totalVisits: 999999` on `/analytics_daily/{dayId}` -> `PERMISSION_DENIED`.
11. **Oversized String / Resource Exhaustion**: Submitting `brandName` > 100 chars or `summaryAr` > 400 chars -> `PERMISSION_DENIED`.
12. **Site Config Overwrite by Non-Admin**: Non-admin attempting `update /site_config/public` -> `PERMISSION_DENIED`.
