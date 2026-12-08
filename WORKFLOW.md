# SwiftParcel — Workflow (ITUE301 SET A)

## Folder Structure

```
itue301-exam-24DIT058-SET-A/
├── WORKFLOW.md
├── README.md
├── .gitignore
├── backend/
│   ├── server.js              # entry point (node server.js)
│   ├── seed.js                # 3 hubs + 1 agent user
│   ├── .env / .env.example    # MONGO_URI, JWT_SECRET, PORT
│   ├── config/                # db connection, cache instance
│   ├── models/                # Customer, Hub, Parcel
│   ├── middleware/            # requestLogger, authGuard, authorize, validateParcel, notFound, errorHandler
│   ├── controllers/           # auth, hub, parcel logic
│   ├── routes/                # /api/v1 routers
│   ├── events/                # parcelEvents.js (EventEmitter singleton)
│   └── listeners/             # notificationListener.js
└── frontend/
    └── ...                    # pages + lazy loading
```

## Phases

| # | Phase | Deliverable | Commit |
|---|-------|-------------|--------|
| 1 | Workflow | WORKFLOW.md, .gitignore | `docs: add workflow plan` |
| 2 | Models | Customer, Hub, Parcel schemas, db config, server skeleton | `feat(backend): add mongoose models` |
| 3 | Middleware | logger, auth, authorize, validation, 404, error handler | `feat(backend): add middleware` |
| 4 | Routes | auth, hubs, parcels endpoints | `feat(backend): add REST routes` |
| 5 | Cache/Events | node-cache on hubs, parcel-booked event + listener, seed | `feat(backend): add caching and events` |
| 6 | Frontend pages | login/register/book/my parcels/agent pages | `feat(frontend): add pages` |
| 7 | Lazy loading | route-level lazy loading | `perf(frontend): lazy load routes` |
| 8 | README | setup + API docs | `docs: add README` |

Har phase ke baad: `git status` check → `.env` aur `node_modules` staged nahi hone chahiye → commit → `git push origin main`.

> Note: PORT 5050 use hota hai — macOS par port 5000 AirPlay Receiver (ControlCenter) le leta hai.

## Checklist

### Backend
- [x] `.env` + `.env.example`, `.gitignore` me `.env` & `node_modules`
- [x] Customer model (email unique lowercase, password select:false, role enum)
- [x] Hub model (pincode 6 digits, isOperational default true)
- [x] Parcel model (enums, min/max, index `{customerId:1, createdAt:-1}`)
- [x] timestamps:true on all models
- [x] Middleware order: requestLogger → express.json → cors → routes → 404 → errorHandler
- [x] requestLogger: `[METHOD] [PATH] [STATUS] [ms]` via `res.on('finish')`
- [x] authGuard (401), authorize (403), validateParcel (400 before DB)
- [x] errorHandler: `{success:false,message}`, no stack; ValidationError 400, 11000 409, CastError 400
- [x] POST /auth/register (role forced customer, bcrypt), POST /auth/login (JWT 1h)
- [x] GET /hubs with cache `hubs:all` TTL 60 + `X-Cache` header
- [x] PATCH /hubs/:id (agent) toggle + cache invalidation
- [x] POST /parcels (customer, hub operational check, server-side charge, trackingId, 201)
- [x] GET /parcels/my (own, sorted, populated)
- [x] PATCH /parcels/:id/cancel (owner, booked only)
- [x] PATCH /parcels/:id/status (agent, next step only)
- [x] parcel-booked event + async notification listener (non-blocking)
- [x] Password hash kabhi response me nahi
- [x] seed.js
- [x] Manual test with `npm start` + curl

### Frontend
- [x] Pages
- [x] Lazy loading

### Docs
- [ ] README
