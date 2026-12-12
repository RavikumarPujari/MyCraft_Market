# Backend (Node.js + Express): Craft Marketplace, project.md 2 of 3

API, AI pipeline, pricing engine, bulk logic and provenance service.

## 1. Stack

| Concern | Choice | Why |
|---|---|---|
| Runtime / API | Node.js 20 + Express (TypeScript) | MERN standard |
| DB access | Mongoose | Schemas in `database.md` |
| Validation | Zod | Request and AI-output validation |
| Auth | JWT + phone OTP (MSG91 or Twilio) | Artisans prefer OTP |
| Jobs | BullMQ + Redis | AI pipeline steps, retries |
| Realtime | Server-Sent Events | Studio job progress |
| Storage | S3-compatible bucket + CDN, presigned uploads | Raw and processed media |
| LLM | `@anthropic-ai/sdk` (Claude, tool use + vision) | Extraction, copy, translation, agents |
| Speech | Bhashini / AI4Bharat ASR or Whisper API | Dialect voice to text |
| Image cleanup | Hosted API (remove.bg, Cloudinary AI, or Replicate) **or** a small Python microservice (rembg, CLIP) | Node has no strong native option for this |
| Image hashing | `sharp` + `imghash` (perceptual hash) | Duplicate checks |
| Payments | Razorpay, Stripe | |
| Observability | Pino logs, Sentry | |

## 2. Folder structure
```
/server/src
  app.ts  server.ts
  /config        env.ts
  /models        (Mongoose, see database.md)
  /routes        products artisans verify bulk studio orders search auth
  /controllers
  /middleware    auth.ts rateLimit.ts validate.ts upload.ts
  /services      pricing.ts provenance.ts leadTime.ts moq.ts translate.ts payments.ts
  /agents        orchestrator.ts vision.ts extract.ts copy.ts pricingAgent.ts provenanceAgent.ts
  /queues        studio.queue.ts  studio.worker.ts
  /utils         hash.ts currency.ts
/tests
```

## 3. Step-by-step plan

### Phase 0: Foundation
- [x] `npm init`, TypeScript, Express, Mongoose, Zod, Pino; `docker-compose` with MongoDB (replica set), Redis, MinIO
- [x] Env config, health route, CORS, helmet, rate limiting, error handler

### Phase 1: Catalog API
- [x] `GET /api/products` (filters: craft, region, category, GI, price, crafting time, eco, customizable), `GET /api/products/:slug`
- [x] `GET /api/artisans`, `/api/artisans/:slug`, `/api/crafts`, `/api/regions`
- [x] Locale-aware responses (`?lang=hi`) reading the `translations` map on each document
- [x] Currency conversion service with daily cached rates

### Phase 2: Auth and onboarding
- [x] OTP send/verify, JWT, roles `buyer`, `artisan`, `admin`
- [x] Artisan profile create/update; admin approval queue for new artisans and first listings

### Phase 3: Artisan AI Studio pipeline (core)
`POST /api/studio/submissions` (presigned upload keys + optional voice note) enqueues a BullMQ flow. Each step writes to `aiJobs`:

1. **Vision**: check photo quality, remove background, fix lighting, upscale. Raw original is never modified.
2. **Speech**: transcribe the voice note, then translate to English.
3. **Extract**: Claude vision + transcript returns JSON (craft form, materials, motifs, colors, technique, suggested category). Validate with Zod; retry on failure.
4. **Copy**: write the story and description in the artisan's language, English and export languages, keeping the artisan's own words at the core.
5. **Pricing**: call `services/pricing.ts` (below) to produce a suggested range.
6. **Provenance**: create the passport (below).
7. **Review gate**: status `awaiting_artisan`; nothing is public until the artisan approves (and admin, for first listings).

Progress streams to the client via `GET /api/studio/submissions/:id/events` (SSE).

### Phase 4: Pricing engine
```
base = materials + labourHours * artisanRate + overhead
price = base * complexityMultiplier
price = clamp(price, marketLow, marketHigh)   // from comparable products via vector search
total = price + packaging + platformFee + shipping
```
- Store the breakdown (artisan payout, materials, packaging, platform fee, market reference) for the price split bar.
- AI suggests within a band; the artisan has the final say and cannot go below their own floor.
- Log every suggestion and the artisan's choice in `priceSuggestions`.

### Phase 5: Provenance and anti-duplication
- Compute SHA-256 and a perceptual hash of the raw photo, plus an image embedding (CLIP via the Python microservice or a hosted embedding API).
- Search Atlas Vector Search for near neighbours; above a threshold, mark the passport `flagged` for admin review.
- Passport: `publicCode`, edition number, `contentHash = sha256(rawHash + artisanId + timestamp + metadata)`.
- `provenanceEvents` are append-only and hash-chained (`eventHash = sha256(prevHash + payload)`). The app role gets insert-only permission.
- `GET /api/verify/:code` returns the public passport; `GET /api/verify/:code/qr` returns a QR image.
- Optional later: anchor a periodic Merkle root to a public timestamping service.
- This proves "first registered by this maker at this time", not legal ownership.

### Phase 6: Orders and payments
- [ ] Cart, order creation, Razorpay and Stripe webhooks with idempotency keys
- [ ] Artisan payout ledger; payout after delivery
- [ ] Shipping rates (Shiprocket or similar) and status updates

### Phase 7: Bulk and B2B
- [ ] `POST /api/bulk/inquiries`, `POST /api/bulk/estimate`, `POST /api/bulk/samples`
- [ ] MOQ per product and artisan capacity
- [ ] Lead time: `days = ceil(quantity / sum(dailyCapacity of matched artisans)) + packing + shipping`, split across cluster artisans
- [ ] Claude drafts the quote and production plan; admin approves before it is sent; PDF quote generation

### Phase 8: Search
- [ ] Embed product text and attributes into Atlas Vector Search
- [ ] `GET /api/search/semantic?q=...`: Claude converts the query to filters, then vector plus filter ranking

### Phase 9: Hardening and deploy
- [ ] Upload validation (type, size, virus scan), Zod on every route, audit log for AI outputs and price changes
- [ ] Tests: unit for pricing and lead time; mocked-LLM tests for agents; load test on search
- [ ] Deploy: Docker on AWS/GCP (Mumbai), MongoDB Atlas, Redis, CDN, CI/CD

## 4. Endpoint summary

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/otp`, `/api/auth/verify` |
| Catalog | `GET /api/products`, `/products/:slug`, `/crafts`, `/regions`, `/artisans/:slug` |
| Studio | `POST /api/studio/submissions`, `GET /submissions/:id`, `/events`, `POST /submissions/:id/approve` |
| Verify | `GET /api/verify/:code`, `/verify/:code/qr` |
| Bulk | `POST /api/bulk/inquiries`, `/estimate`, `/samples` |
| Orders | `POST /api/orders`, `POST /api/webhooks/razorpay`, `/webhooks/stripe` |
| Search | `GET /api/search/semantic` |

## 5. How to apply AI

| Goal | Approach | Human check |
|---|---|---|
| Clean photos | Background removal, light fix, upscale; raw kept | Artisan approves |
| Extract info | Claude vision + transcript to validated JSON | Artisan edits |
| Descriptions, translation | Claude writes in dialect, English, export languages | Native-speaker spot checks |
| Pricing | Cost model + comparable-product embeddings, range only | Artisan sets final price |
| Bulk orders | MOQ and lead-time calculators + drafted quote | Admin approves |
| Originality | Perceptual hash + embedding similarity + hash-chained passports | Admin reviews flags |
| Search | Embeddings + LLM query parsing | None |

Guardrails: AI never publishes, sets the final price, or accuses anyone of copying. Every AI output is logged with model, prompt version and inputs.

## 6. Definition of done (MVP)
Artisan submits photo and voice note and gets a reviewed listing with passport; buyer verifies by QR and purchases; a bulk inquiry returns a lead time and draft quote.
