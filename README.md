# MediSlot Clinic Appointment Booking System

MediSlot is a React and Express clinic appointment application. Patients can register, sign in, book in-person or video visits, filter their appointments, and cancel a booked slot. Doctor access is role-protected and appointment status updates are available through the API.

## Requirements

- Node.js 20 or newer
- MongoDB Community Server or a MongoDB connection string
- Git

   ## Technology stack

   - Frontend: React, Vite, React Router
   - Backend: Node.js, Express
   - Database: MongoDB, Mongoose
   - Authentication: bcrypt, JSON Web Tokens
   - Caching: node-cache
   - Background processing: Node.js EventEmitter

   ## Install and run

   ### Backend

   1. Navigate to `backend` and install dependencies:

   ```powershell
      Set-Location backend
   npm install
   ```

   2. The local `backend/.env` is generated for this workspace and is git-ignored. For another checkout, copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`. `MONGO_URI` defaults to `mongodb://127.0.0.1:27017/medislot`.
   3. Start the backend with either required command:

   ```powershell
      node server.js
      ```

      Or:

      ```powershell
      npm start
      ```

   4. Seeding is optional and separate from starting the server:

      ```powershell
      npm run seed
      ```

   ### Frontend

   In a second terminal:

   ```powershell
   Set-Location frontend
   npm install
   npm run dev
   ```

   The frontend reads `VITE_API_URL` from the root `.env` when present; its default is `http://localhost:5000/api/v1`.

   Patients can create their own accounts from the sign-in page. To seed a doctor login, set `SEED_DOCTOR_EMAIL` and `SEED_DOCTOR_PASSWORD` in `backend/.env`.

   The seed command creates three doctors, including one unavailable doctor, and upserts the optional doctor login. Run `npm run seed` from `backend` after configuring MongoDB.

   ## Task 1: React Component Architecture, Routing and State

   - `AuthContext` exposes `user`, `token`, and `role`, with `login()` and `logout()`.
   - `ProtectedRoute` sends unauthenticated users to `/`; the doctor-only `/doctor` route redirects other roles to `/my-appointments`.
   - `NavBar` and the four React Router routes link the login, booking, appointment-list, and lazy-loaded doctor pages.
   - `AppointmentCard` displays appointment details, formats dates as `DD/MM/YYYY`, maps each status to a badge colour, and calls `onCancel(appointmentNo)` only for booked appointments.
   - The booking form controls doctor, date, time slot, and visit type with React state; its payable fee is derived during render, with video visits charged at 80% of the consultation fee.

## Useful checks

```powershell
cd backend
npm test
npm run check
```

```powershell
cd frontend
npm run build
```

## Verification performed

- `npm test`: 14 tests passed, covering business rules, authentication claims, Mongoose schemas, request validation, database errors, and reminder error handling.
- `node --check`: all 25 backend JavaScript files passed syntax validation.
- `npm run build`: succeeded and emitted a separate `DoctorPanel` chunk.
- A live API smoke run against a new local `medislot` database verified patient registration/login and role ignoring, unauthorized access, backend fee calculation, duplicate (`409`) and unavailable (`400`) bookings, patient-only appointment lists, owner-only cancellation, cancelled-slot reuse, status transitions, doctor login/authorization, and cache miss/hit/invalidation.
- Task 4 API checks against local MongoDB verified seed count, unavailable and missing doctor responses, server-calculated fees, `201`/`409` booking outcomes, cancellation and slot reuse, forward-only status changes, populated/sorted patient appointments, and safe validation, duplicate-key, and cast-error responses.
- Task 5 API checks verified cache `MISS`/`HIT`, PATCH invalidation and updated availability, and a `201` booking response in 6.81 ms. The request logger recorded `5.48 ms` before `[REMINDER] done`; a simulated listener failure was caught and logged.
- Browser checks verified the combined status/visit filters make no extra API requests, patients are redirected away from `/doctor`, and the doctor panel loads for a doctor account.
- The backend log showed each appointment POST returning `201` before its corresponding `[REMINDER] done` log.

## API

All routes are prefixed with `/api/v1`. Protected routes require `Authorization: Bearer <JWT>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register a patient |
| POST | `/auth/login` | Public | Login and receive a one-hour JWT |
| GET | `/doctors` | Public | List doctors; response includes `X-Cache: MISS` or `HIT` |
| PATCH | `/doctors/:id` | Doctor | Update doctor details; invalidates the doctor-list cache |
| POST | `/appointments` | Patient | Book an appointment |
| GET | `/appointments/my` | Patient | List the signed-in patient's appointments |
| PATCH | `/appointments/:id/cancel` | Owner patient | Cancel a booked appointment |
| PATCH | `/appointments/:id/status` | Doctor | Move appointment one state forward |

Booking request fields are `doctorId`, `date` (`YYYY-MM-DD`), `timeSlot`, and `visitType` (`in-person` or `video`). The API calculates fees itself. Video visits cost 80% of the doctor's consultation fee, rounded to the nearest whole unit.

The authentication middleware verifies Bearer JWTs and exposes only `{ id, role }` on `req.user`; JWT metadata and other claims are not forwarded. Invalid, expired, or incomplete tokens receive `401 Unauthorized`.

## API maturity

MediSlot follows Richardson Maturity Model **Level 2**: resources have separate URLs and use HTTP verbs and status codes to express operations and outcomes. It does not expose hypermedia controls or links, so it is not Level 3.

## Task 2: API Consumption, Lazy Loading and Measured Performance

- `VITE_API_URL` configures the API client. `MyAppointmentsPage` loads appointments in `useEffect()` with a Bearer token and maintains appointment, loading, and error state.
- Status and visit-type filters combine on the fetched array without another request. A 401 logs the patient out and redirects to `/`; cancellation updates the current array from the PATCH response.
- `BookAppointmentPage` posts to the appointments endpoint and displays the returned appointment number or server error.
- `DoctorPanel` uses `React.lazy` and `Suspense`; its fallback is `Loading doctor tools...`. The production build emits a separate DoctorPanel chunk.

The eager baseline was measured by temporarily replacing the lazy import with a static import and building with the same Vite version. Then the lazy implementation was restored and built again. Sizes below are the actual Vite JavaScript raw and gzip outputs:

| Build mode | Main JavaScript bundle (raw / gzip) | Separate DoctorPanel chunk (raw / gzip) |
| --- | --- | --- |
| Before lazy loading (eager import) | 277.07 kB / 87.63 kB | Included in main bundle |
| After lazy loading | 277.71 kB / 88.02 kB | 0.75 kB / 0.39 kB |

The panel is deferred to its own chunk, but its small placeholder size means the lazy loader makes the entry bundle about 0.64 kB larger in this measurement. The purpose verified here is deferred loading, not a reduction in total transferred code.

Use the browser Network panel to confirm the DoctorPanel chunk is requested when opening `/doctor`, not on the initial route. To capture Slow 3G evidence, open DevTools → Network, choose **Slow 3G** in the throttling menu, clear the Network log, navigate to `/doctor`, and capture the Network panel showing the chunk request and throttle setting.

## Task 4: MongoDB + Mongoose Schema Design, Validation and Business Rules

- `User`, `Doctor`, and `Appointment` use timestamped Mongoose schemas with the required fields, enums, defaults, and validation rules. `Appointment` defines the doctor/date/time-slot and patient/date compound indexes.
- The seed script upserts three doctors, including an unavailable doctor. MongoDB connects using `MONGO_URI`.
- Appointment booking validates doctor availability and occupied slots, calculates the fee on the server, generates an appointment number, and returns `201` after saving. Cancelled slots can be booked again.
- Cancellation is restricted to booked appointments. Doctor status updates allow only the next transition from `booked` through `completed`; skipped and backward transitions return `400`.
- The patient's appointment list uses `req.user.id`, sorts newest first, and populates the doctor's name and specialization.
- Database validation, duplicate-key, and cast errors return safe JSON responses with `400`, `409`, and `400` respectively, without exposing raw database details.

## Cache response-time measurements

The doctors endpoint caches its MongoDB result for 60 seconds under `doctors:all`. These local measurements were collected from six HTTP requests to the MongoDB-backed API using Node.js `fetch`; each HIT immediately followed its MISS, and doctor updates invalidated the cache between subsequent MISS requests. Timings are environment-specific; repeat in Postman or Thunder Client for submission evidence.

| Request | Cache header | Actual response time (ms) |
| --- | --- | --- |
| MISS 1 | `MISS` | 7.02 |
| MISS 2 | `MISS` | 3.93 |
| MISS 3 | `MISS` | 3.63 |
| HIT 1 | `HIT` | 1.85 |
| HIT 2 | `HIT` | 1.72 |
| HIT 3 | `HIT` | 1.59 |
| Average MISS / HIT | — | 4.86 / 1.72 |

Average formula: sum the three response times for each header value and divide by three. In this run, the average HIT was about 65% faster than the average MISS because it avoided the MongoDB read.

## Event-driven reminder

After an appointment is saved, the API emits `appointment-booked` with the appointment number, doctor name, date, and time slot. `server.js` registers the shared listener once; it logs reminder start and completion about two seconds apart. The asynchronous listener catches and logs its own errors. The response is not held open for this simulated reminder; confirm the POST completion log occurs before `[REMINDER] done`.

## Scaling analysis

With three MediSlot instances behind a load balancer:

- Each in-process `node-cache` can disagree or serve stale doctor data after another instance updates it; replace it with shared Redis and invalidate `doctors:all` there.
- An in-process `EventEmitter` sends reminders only within the instance that received the booking, so use a shared durable queue (such as RabbitMQ) and separate workers for reminder delivery.
- Two instances can pass the slot-clash check simultaneously; use an atomic unique active-slot reservation or transaction, and release the reservation on cancellation.
- Keep API instances stateless: share persistence, cache, and queued work externally so any instance can serve a request without relying on process-local state.

## Screenshot evidence checklist

Capture genuine evidence from a running app and real API/database interactions:

- [ ] My Appointments page with appointment cards and both filters
- [ ] POST appointment response with HTTP 201
- [ ] Duplicate appointment response with HTTP 409
- [ ] Separate DoctorPanel build chunk
- [ ] Browser DevTools Network panel with Slow 3G and lazy DoctorPanel chunk load
- [ ] Doctors endpoint responses showing `X-Cache: MISS` and `HIT`
- [ ] POST response/logger ordering before `[REMINDER] done`
- [ ] Saved Appointment document in MongoDB
