# ShopEasy Firestore Security Spec

## 1. Data Invariants
1. **Catalog Integrity**: Only verified admins can create, update, or delete `/products/{productId}`. Everyone can read products to browse the storefront.
2. **PII Isolation**: `/users/{userId}` holds user `email` and `displayName`. Only the owning user or an admin can `get` or `update` a profile; only admins can `list` users.
3. **No Self-Assigned Roles**: On `/users/{userId}` creation, `role` must strictly equal `"customer"`. Users cannot alter `role`, `uid`, `email`, or `createdAt`.
4. **Admin Grants Immutable to Clients**: `/admins/{adminId}` denies all client writes.
5. **Order Ownership & Immutability**: Customers can create `/orders/{orderId}` only with their own `userId == request.auth.uid`, verified email matching `request.auth.token.email`, `status == "Pending"`, bounded `items` (1..25), and server timestamps (`request.time`).
6. **Order Listing Enforced in Rules**: Non-admins can only `list` orders where `resource.data.userId == request.auth.uid`.
7. **Status Transitions Locked**: Only admins can update order `status` (strictly scoped via `affectedKeys().hasOnly(['status', 'updatedAt'])`). Terminal states (`Delivered`, `Cancelled`) cannot be modified by non-admins.
8. **One-Time Seed Sentinel**: `/meta/{metaId}` can only be created once by an admin and never updated or deleted by clients.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Shadow Field on User Create**: `{ uid, displayName, email, role: "customer", isAdmin: true, createdAt, updatedAt }` -> DENIED (`hasOnly`).
2. **Role Escalation on User Create**: `{ uid, displayName, email, role: "admin", createdAt, updatedAt }` -> DENIED (`role == 'customer'`).
3. **Identity Spoofing on Order Create**: `{ userId: "other-uid", ... }` -> DENIED (`userId == request.auth.uid`).
4. **Unverified Admin Email Spoof**: token `{ email: "rukshanarev@gmail.com", email_verified: false }` writing `/products/p1` -> DENIED (`email_verified == true`).
5. **Pre-Confirmed Order State Shortcut**: customer creating order with `{ status: "Delivered" }` -> DENIED (`status == 'Pending'`).
6. **Non-Owner Order Read**: customer A calling `get` on customer B's `/orders/o2` -> DENIED.
7. **Blanket Order List Query**: customer calling `list` on `/orders` without `where('userId', '==', uid)` -> DENIED.
8. **PII Leak via User List**: customer calling `list` on `/users` -> DENIED (`isAdmin()`).
9. **ID Poisoning on Product**: writing `/products/${'a'.repeat(150)}` -> DENIED (`isValidId`).
10. **Negative Price / Value Poisoning**: admin creating product with `{ price: -50 }` or `description: 'x'.repeat(600)` -> DENIED.
11. **Client-Spoofed Timestamp**: creating order with `createdAt` != `request.time` -> DENIED.
12. **Unbounded Cart Array**: creating order with 30 items -> DENIED (`items.size() <= 25`).
