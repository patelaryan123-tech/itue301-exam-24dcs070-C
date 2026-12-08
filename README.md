# MediSlot — Clinic Appointment Booking System (SET B)

Full-stack clinic appointment booking platform built with **React (Vite)**, **Express.js**, **MongoDB + Mongoose**, **JWT**, **node-cache**, and **Node.js EventEmitter**.

---

## Project Structure

```text
├── backend/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── .env
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── AppointmentCard.jsx
    │   │   ├── NavBar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   │   ├── BookAppointmentPage.jsx
    │   │   ├── DoctorPanel.jsx
    │   │   ├── LoginPage.jsx
    │   │   └── MyAppointmentsPage.jsx
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env
    └── package.json
```

---

## Setup & Running Locally

### 1. Backend
```bash
cd backend
npm install
node seed.js
node server.js
```
Seeded test accounts:
- **Patient:** `patient@medislot.in` / `Patient@123`
- **Doctor:** `doctor@medislot.in` / `Doctor@123`

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Task 2: Lazy Loading & Bundle Evidence

`DoctorPanel` is loaded dynamically via `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback={...}>`.

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
| --- | --- | --- |
| Without lazy loading (eager import) | `276.24 kB` (est. combined) | None (bundled in main) |
| With `React.lazy` + `Suspense` (measured `vite build`) | `275.92 kB` (gzip `87.39 kB`) | `0.42 kB` (gzip `0.31 kB`) |

---

## Task 3: Richardson Maturity Model

This API reaches **Level 2 (HTTP Verbs + Resource URIs)** of the Richardson Maturity Model. It models distinct domain resources (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/auth`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## Task 5(b): `GET /api/v1/doctors` Cache Response-Time Evidence

Measured across 3 `MISS` requests (after `PATCH /api/v1/doctors/:id` invalidation) and 3 `HIT` requests (`X-Cache: HIT`, 60s TTL):

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | 11.32 | 4.08 |
| 2 | 5.06 | 1.94 |
| 3 | 3.85 | 2.69 |
| **Average** | **6.74 ms** | **2.90 ms** |

**Interpretation:** Cache hits are more than twice as fast (2.90 ms vs 6.74 ms) because serving the serialized doctor list from in-memory `node-cache` avoids MongoDB query round-trips and disk/index lookups.

---

## Task 5(c): Event-Driven Asynchronous Reminder Evidence

Server console log showing `requestLogger` returning `201` in `9.95 ms` **before** `[REMINDER] done` completes 2 seconds later:

```text
[REMINDER] start | 2026-12-08T08:46:00.441Z | MS1796719560438942 | Dr. Aarav Mehta | 2026-12-09 10:00
[POST] [/api/v1/appointments] [201] [9.95 ms]
...
[REMINDER] done  | 2026-12-08T08:46:02.452Z | SMS reminder sent for MS1796719560438942
```

---

## Task 5(d): Scaling Analysis (3 Instances Behind a Load Balancer)

With 3 stateless backend instances behind a load balancer, per-process `node-cache` leads to stale/inconsistent doctor lists because invalidating cache on one instance does not clear the other two; replace it with a shared **Redis** cache. An in-process `EventEmitter` only notifies listeners in the same Node process and loses pending jobs on crash; replace it with a durable external **message broker / queue** (e.g., **BullMQ + Redis** or **RabbitMQ**). Finally, the check-then-insert slot-clash query has a race condition across concurrent instances; enforce atomicity at the database layer using a **MongoDB unique partial index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`partialFilterExpression: { status: { $ne: 'cancelled' } }`) so all instances remain truly stateless.
