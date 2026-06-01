# Security

## Authentication

- Passwords hashed with **bcrypt** (12 rounds) via `bcryptjs`
- **JWT** bearer tokens; set a strong `JWT_SECRET` (32+ characters in production)
- Tokens stored in `localStorage` on the frontend (acceptable for this assignment; httpOnly cookies are preferred in production)

## Authorization

- **RBAC**: `user` and `admin` roles enforced in middleware and controllers
- Public registration **cannot** assign `admin` — prevents privilege escalation
- Admin promotion via `PATCH /api/v1/admin/users/:id/role` (admin-only) or `npm run seed:admin`

## API Hardening

| Control | Implementation |
|---------|----------------|
| HTTP headers | `helmet` |
| CORS | Restricted to `CLIENT_URL` |
| Rate limiting | Auth: 20/15min; API: 200/15min |
| NoSQL injection | `express-mongo-sanitize` |
| Input validation | `express-validator` on all mutating routes |
| Body size | JSON limited to 10kb |

## Error handling

- Production 500 responses do not leak stack traces or internal messages
- Operational errors return safe, user-facing messages

## Recommendations for production

1. Use HTTPS everywhere
2. Rotate `JWT_SECRET` and use short-lived access tokens + refresh tokens
3. Add account lockout after repeated failed logins
4. Store tokens in httpOnly, Secure, SameSite cookies
5. Run MongoDB with authentication and network isolation
6. Set `USE_MEMORY_DB=false` and never use in-memory DB in production
