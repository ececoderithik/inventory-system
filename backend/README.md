# Inventory System API (NestJS)

Production-oriented inventory and ordering API built with NestJS, Fastify, MongoDB, and Redis.

## Features

- Fastify runtime with `helmet` and `compression`
- MongoDB transactions for atomic order + stock updates
- Payment simulation modes (`SUCCESS`, `FAILURE`, `RANDOM`) with rollback safety
- Redis-backed caching for product listing responses
- Swagger docs at `/docs` with grouped tags:
  - `Public Products`
  - `Authenticated Orders`
- Global validation (`whitelist`, `transform`)
- URI versioning (`/v1/...`)
- Rate limiting with stricter limits for orders
- Health checks for MongoDB and Redis using Terminus
- Structured logging with `nestjs-pino`

## Tech Stack

- NestJS 11
- Fastify
- MongoDB + Mongoose
- Redis
- Swagger (`@nestjs/swagger`)
- Jest + Supertest

## Prerequisites

- Node.js 20+
- npm
- MongoDB connection string
- Redis URL

## Setup

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env` and fill real values:

```bash
cp .env.example .env
```

Then use this structure:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://<user>:<pass>@<host1>:27017,<host2>:27017,<host3>:27017/?ssl=true&replicaSet=<rs>&authSource=admin
MONGODB_DB=inventory_db

# Security
JWT_SECRET=change_me
JWT_EXPIRES_IN=3600s

# Cache
REDIS_URL=redis://default:<password>@<host>:<port>
```

Run in development:

```bash
npm run start:dev
```

## URLs

- API base: `http://localhost:3000/v1`
- Swagger UI: `http://localhost:3000/docs`
- Health: `http://localhost:3000/health` (version neutral)

## Scripts

- `npm run start:dev` - watch mode
- `npm run build` - compile project
- `npm run start:prod` - run compiled app
- `npm run lint` - lint with auto-fix
- `npm run test` - unit tests
- `npm run test:e2e` - end-to-end tests

## API Overview

### Products (`Public Products`)

#### `GET /v1/products`

Supports pagination, search, and sorting.

Query parameters:

- `page` (default: `1`)
- `limit` (default: `10`, max: `100`)
- `name` (case-insensitive search by product name)
- `sort` (`price`, `-price`, `createdAt`, `-createdAt`)

Example:

```bash
curl "http://localhost:3000/v1/products?page=1&limit=10&name=keyboard&sort=-createdAt"
```

#### `POST /v1/products`

Create a product.

```json
{
  "name": "Mechanical Keyboard",
  "price": 129.99,
  "stock": 25
}
```

### Orders (`Authenticated Orders`)

> Swagger marks this tag as bearer-auth enabled. Add guards if you want runtime auth enforcement.

#### `POST /v1/orders`

Creates an order in a MongoDB transaction:

1. Validates stock
2. Deducts stock in the same session
3. Simulates payment (1 second delay)
4. Commits on success, aborts on failure

Request body:

```json
{
  "productId": "65f0c13e8f9a4b2d7e3a1c90",
  "quantity": 1,
  "simulationMode": "RANDOM"
}
```

`simulationMode` options:

- `SUCCESS` - always succeeds
- `FAILURE` - always fails with `500 Payment Failed`
- `RANDOM` - 20% failure rate

If payment fails, transaction is aborted and stock is restored atomically.

## Health Checks

`GET /health` verifies both dependencies:

- MongoDB: `MongooseHealthIndicator`
- Redis: direct `ioredis` `PING` using `REDIS_URL` (see `HealthController`)

Endpoint returns overall `ok` only when both checks pass.

## Caching

- `GET /v1/products` uses **cache-aside** in `ProductsService`: keys `products:<normalized query JSON>`, TTL **60 seconds** (`SET ... EX 60`), implemented with **`ioredis`** via `RedisModule`.
- **POST /v1/products** and **POST /v1/orders** call `invalidateProductCaches()` which **`SCAN` + `UNLINK`** all keys matching `products:*` (Redis has no `DEL` by glob).

## Validation and Throttling

- Global `ValidationPipe`:
  - `whitelist: true`
  - `transform: true`
- Global throttle: `100` requests per `15` minutes
- Orders throttle: `5` requests per minute per IP

## Testing

Run e2e tests:

```bash
npm run test:e2e
```

Includes rollback verification when payment simulation fails.

## Project Structure

```text
src/
  app.module.ts
  main.ts
  redis/
    redis.module.ts
    redis.constants.ts
  products/
    dto/
    schemas/
    products.controller.ts
    products.service.ts
    products.repository.ts
  orders/
    dto/
    schemas/
    orders.controller.ts
    orders.service.ts
    orders.repository.ts
  health/
    health.controller.ts
```

## Security Notes

- Do not commit real secrets.
- If secrets were exposed at any point, rotate them immediately:
  - MongoDB credentials
  - Redis password
  - JWT secret
