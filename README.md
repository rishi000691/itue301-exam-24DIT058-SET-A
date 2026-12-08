# SwiftParcel

Courier booking application (ITUE301, SET A): an Express + MongoDB REST API and a React (Vite) frontend.

```
backend/    Express API, http://localhost:5050/api/v1
frontend/   Vite React app, http://localhost:5173
```

## Prerequisites

- Node.js 22
- MongoDB, local or Atlas

## MongoDB setup

**Local (macOS, Homebrew):**

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

The default connection string is `mongodb://127.0.0.1:27017/swiftparcel`. The database is created on first write.

**Atlas:** create a cluster, allow your IP address, and put the connection string in `MONGO_URI`.

## Run the backend

```bash
cd backend
npm install
cp .env.example .env     # then set JWT_SECRET
npm run seed             # 3 hubs + 1 agent user
npm start                # http://localhost:5050
```

`backend/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_long_random_string
PORT=5050
```

Port 5050 is used because macOS AirPlay Receiver occupies port 5000.

> `npm run seed` deletes all existing hubs before inserting the three sample hubs, and recreates the agent user.

## Run the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5050/api/v1
npm run dev              # http://localhost:5173
```

## Logins

| Role | Email | Password |
|------|-------|----------|
| Agent (created by seed) | `agent@swiftparcel.com` | `agent123` |
| Customer | register from the login page | minimum 6 characters |

## API endpoints

Base URL: `http://localhost:5050/api/v1`. Protected routes need `Authorization: Bearer <token>`. Tokens expire after 1 hour.

| Method | Endpoint | Access | Description | Status codes |
|--------|----------|--------|-------------|--------------|
| POST | `/auth/register` | Public | Register a customer | 201, 400, 409 |
| POST | `/auth/login` | Public | Log in and receive a JWT | 200, 400, 401 |
| GET | `/hubs` | Public | List hubs (cached 60 s, `X-Cache` header) | 200 |
| PATCH | `/hubs/:id` | Agent | Toggle a hub open or closed; clears the cache | 200, 400, 401, 403, 404 |
| POST | `/parcels` | Customer | Book a parcel; the server calculates the charge | 201, 400, 401, 403 |
| GET | `/parcels/my` | Logged in | List own parcels, newest first | 200, 401 |
| PATCH | `/parcels/:id/cancel` | Owner | Cancel a parcel that is still `booked` | 200, 400, 401, 403, 404 |
| PATCH | `/parcels/:id/status` | Agent | Move status one step forward | 200, 400, 401, 403, 404 |

Status flow: `booked → in-transit → out-for-delivery → delivered`. Charge: `(50 + 20 × weightKg)`, multiplied by 1.5 for express, then rounded.

## Richardson Maturity Model: Level 2

The API exposes separate resource URIs (`/hubs`, `/parcels`) and uses HTTP verbs (GET, POST, PATCH) with meaningful status codes (200, 201, 400, 401, 403, 404, 409).
It is not Level 3 because responses carry no hypermedia links (HATEOAS), so the client must already know which URL to call next.

## Bundle size (lazy loading)

`AgentPanel` is loaded with `React.lazy` and `Suspense`. Sizes are from `npm run build`.

| Build | Main JS | AgentPanel chunk |
|-------|---------|------------------|
| Before (static import) | 268.18 kB | none |
| After (`React.lazy`) | 268.37 kB | 1.84 kB |

**Analysis:** the agent code moved into its own chunk, which customers never download. The main bundle did not shrink (+0.19 kB): `AgentPanel` is very small, and the code needed to support lazy loading outweighs what was removed. Lazy loading would reduce the initial load noticeably only for a large page or one with heavy dependencies.

## Cache timing (`GET /hubs`)

| Run | X-Cache | Response time (ms) |
|-----|---------|--------------------|
| 1 | MISS | 58 |
| 2 | MISS | 135 |
| 3 | MISS | 62 |
| **MISS average** | | **85** |
| 1 | HIT | 10 |
| 2 | HIT | 6 |
| 3 | HIT | 8 |
| **HIT average** | | **8** |

**Interpretation:** cache HITs (8 ms average, served from memory) were about 10 times faster than MISSes (85 ms average, queried from MongoDB).

## Scaling analysis

- `node-cache` lives inside each instance, and a hub update clears only the cache of the instance that handled it, so others can serve stale hubs for up to 60 s. A shared Redis cache fixes this.
- `EventEmitter` events stay inside one process and are lost if it crashes. A durable queue (BullMQ or RabbitMQ) with retries and separate workers fixes this.
- The service should be stateless: JWT authentication already needs no server-side session, so once cache and events are external, any instance behind a load balancer can serve any request.
