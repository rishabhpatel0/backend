# Scalability Notes

This document outlines how the Notes application can scale as traffic and data grow.

## Current Architecture

- Monolithic Express API
- Single MongoDB instance
- Stateless JWT authentication (horizontally scalable API layer)
- Modular folder structure ready for service extraction

## Horizontal Scaling (API Layer)

1. **Stateless servers**: JWT auth requires no server-side session store. Run multiple Node.js instances behind a load balancer (nginx, AWS ALB, Kubernetes Ingress).
2. **Health checks**: Use `GET /health` for load balancer probes.
3. **Process management**: Use PM2 cluster mode or container orchestration (Docker + Kubernetes) to utilize multiple CPU cores per host.

## Database Scaling

1. **Indexing**: `user` field on notes is indexed. Add compound indexes for common queries (e.g. `{ user: 1, updatedAt: -1 }`).
2. **Read replicas**: Route read-heavy workloads (list notes) to MongoDB secondary replicas.
3. **Sharding**: Shard the `notes` collection by `user` when document count exceeds single-node capacity.
4. **Connection pooling**: Mongoose pools connections by default; tune `maxPoolSize` under high concurrency.

## Caching

1. **Redis**: Cache frequently accessed note lists per user with TTL invalidation on create/update/delete.
2. **CDN**: Serve frontend static assets from a CDN after `npm run build`.
3. **HTTP caching**: Add `ETag` / `Cache-Control` for public read endpoints if introduced later.

## Authentication at Scale

1. **Short-lived access tokens** + refresh tokens stored in httpOnly cookies for better security at scale.
2. **Token revocation**: Maintain a Redis denylist for logged-out or compromised tokens if moving beyond pure stateless JWT.
3. **Rate limiting**: Apply `express-rate-limit` or API gateway throttling on `/auth/login` and `/auth/register`.

## Async & Background Work

1. **Message queues** (RabbitMQ, SQS): Offload email notifications, exports, or audit logging.
2. **Event-driven updates**: Publish note change events for search indexing (Elasticsearch) or analytics.

## Microservices Path

The codebase separates concerns by layer. A future split could be:

| Service      | Responsibility        |
|-------------|------------------------|
| Auth service | Register, login, JWT  |
| Notes service| CRUD, ownership rules   |
| API Gateway  | Routing, rate limits    |

Shared MongoDB can remain initially; migrate to database-per-service as teams and load justify it.

## Observability

1. Structured logging (Winston/Pino) with request IDs.
2. Metrics: Prometheus + Grafana for latency, error rates, DB pool usage.
3. Distributed tracing: OpenTelemetry across services when split.

## Frontend Scaling

1. Static hosting (S3 + CloudFront, Vercel, Netlify).
2. Code splitting and lazy-loaded routes if the app grows.
3. Environment-specific API base URLs via build-time env vars.

## Summary

The application is designed for **stateless API scaling** today. The highest-impact next steps for production scale are: load-balanced API replicas, MongoDB indexing/replicas, Redis caching for note lists, and rate limiting on auth endpoints.
