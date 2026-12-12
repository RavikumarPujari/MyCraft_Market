# Craft Marketplace — API Contract

> **Base URL (dev):** `http://localhost:5000`
> **Money format:** Integer minor units (`totalMinor` in paise for `INR`, cents for `USD`/`EUR`/`GBP`/`AED`, yen for `JPY`), plus `currency`.
> **Supported locales:** `en` (default), `hi`, `kn`, `ta`. Missing translations fall back to `en`.
> **Supported currencies:** `INR` (default), `USD`, `EUR`, `GBP`, `AED`, `JPY`.
> **Public safety:** Only `status: "live"` products are returned. `embedding`, `media.sha256`, `media.phash`, `artisan.payoutRef`, `artisan.minHourlyRateMinor`, and `artisan.userId` are never exposed.

---

## Step 1 — Health

### `GET /api/health`
Check API server and MongoDB Atlas connection status.

- **Auth:** None
- **Query / Body params:** None
- **Response (`200 OK` when DB connected, `503 Service Unavailable` when degraded):**

```json
{
  "status": "ok",
  "service": "craft-marketplace-api",
  "db": "connected",
  "uptime": 42,
  "timestamp": "2026-12-12T12:45:00.000Z"
}
```

### Error Response Shape (All Endpoints)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": [
      { "path": "lang", "message": "Invalid option: expected one of \"en\"|\"hi\"|\"kn\"|\"ta\"" }
    ]
  }
}
```

---

## Step 2 — Catalog API

### `GET /api/products`
List live products with filtering, sorting, pagination, localization, and currency conversion.

- **Auth:** None
- **Query params:**
  - `craft` (string, optional) — craft slug (e.g. `jaipur-blue-pottery`) or `ObjectId`
  - `region` (string, optional) — region `ObjectId` or case-insensitive match on `state` / `cluster` (e.g. `Rajasthan`, `Jaipur`)
  - `category` (string, optional) — category slug (e.g. `tableware`) or `ObjectId`
  - `artisan` (string, optional) — artisan slug (e.g. `ramesh-kumawat`) or `ObjectId`
  - `gi` (`"true"` | `"false"`, optional) — GI-tagged filter
  - `eco` (`"true"` | `"false"`, optional) — eco-friendly filter
  - `customizable` (`"true"` | `"false"`, optional) — customizable filter
  - `minPriceMinor` (integer >= 0, optional) — minimum `price.totalMinor` (in base `INR` paise)
  - `maxPriceMinor` (integer >= 0, optional) — maximum `price.totalMinor` (in base `INR` paise)
  - `maxCraftingDays` (integer >= 1, optional) — maximum crafting days
  - `q` (string, optional) — text search on title/description
  - `sort` (`newest` | `price_asc` | `price_desc` | `crafting_days_asc`, default `newest`)
  - `page` (integer >= 1, default `1`)
  - `limit` (integer `1..50`, default `12`)
  - `lang` (`en` | `hi` | `kn` | `ta`, default `en`)
  - `currency` (`INR` | `USD` | `EUR` | `GBP` | `AED` | `JPY`, default `INR`)

- **Example Response (`200 OK`):**

```json
{
  "data": [
    {
      "id": "675a10000000000000000101",
      "slug": "jaipur-cobalt-floral-serving-bowl",
      "status": "live",
      "isGi": true,
      "materials": ["Quartz powder", "Glass frit", "Multani mitti", "Cobalt oxide"],
      "ecoFriendly": true,
      "craftingDays": 5,
      "customizable": true,
      "stock": 18,
      "editionSize": 50,
      "lang": "en",
      "title": "Cobalt Floral Blue Pottery Serving Bowl",
      "story": "Hand-painted over three days in Sanganer using lead-free turquoise and cobalt mineral glazes.",
      "description": "8-inch glazed quartzware serving bowl fired once at 850C. Ideal for dry snacks or as a dining centerpiece.",
      "media": [
        {
          "id": "675a10000000000000000201",
          "kind": "raw_photo",
          "storageKey": "products/jaipur-cobalt-floral-serving-bowl/raw-1.jpg"
        },
        {
          "id": "675a10000000000000000202",
          "kind": "ai_photo",
          "storageKey": "products/jaipur-cobalt-floral-serving-bowl/clean-1.jpg"
        }
      ],
      "price": {
        "currency": "INR",
        "totalMinor": 145000,
        "artisanPayoutMinor": 101500,
        "materialsMinor": 18000,
        "packagingMinor": 8500,
        "platformFeeMinor": 17000,
        "marketReferenceMinor": 165000
      },
      "artisanId": "675a...",
      "artisan": {
        "id": "675a...",
        "slug": "ramesh-kumawat",
        "displayName": "Ramesh Kumawat",
        "regionId": "675a...",
        "region": {
          "id": "675a...",
          "state": "Rajasthan",
          "cluster": "Jaipur Blue Pottery Cluster",
          "location": { "type": "Point", "coordinates": [75.7873, 26.9124] }
        },
        "primaryCraftId": "675a...",
        "generationsPracticed": 4,
        "tools": ["Potter wheel", "Cobalt oxide brush", "Wood-fired kiln"],
        "dailyCapacityUnits": 6,
        "verified": true,
        "portraitKey": "artisans/ramesh-kumawat/portrait.jpg",
        "lang": "en",
        "bio": "Fourth-generation Jaipur blue pottery master specializing in lead-free cobalt floral glazes.",
        "stats": { "verifiedOutput": 142, "bulkOrdersFulfilled": 9 }
      },
      "craftId": "675a...",
      "craft": {
        "id": "675a...",
        "slug": "jaipur-blue-pottery",
        "isGiTagged": true,
        "giRegistryRef": "GI-144",
        "regionId": "675a...",
        "lang": "en",
        "name": "Jaipur Blue Pottery",
        "story": "Turko-Persian glazed quartzware crafted without clay using powdered quartz, glass, and multani mitti."
      },
      "categories": [
        { "id": "675a...", "slug": "tableware", "kind": "utility", "parentId": null, "lang": "en", "name": "Tableware" }
      ],
      "passportId": "675a...",
      "createdAt": "2026-12-12T12:45:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 10,
    "totalPages": 1
  },
  "meta": {
    "lang": "en",
    "currency": "INR"
  }
}
```

---

### `GET /api/products/:slug`
Fetch a single live product by slug.

- **Auth:** None
- **Path params:** `slug` (string)
- **Query params:** `lang`, `currency`
- **Response (`200 OK`):** `{ "data": <Product>, "meta": { "lang": "en", "currency": "INR" } }`
- **Error (`404 Not Found`):** `code: "PRODUCT_NOT_FOUND"`

---

### `GET /api/artisans`
List artisan profiles.

- **Auth:** None
- **Query params:**
  - `craft` (string, optional) — craft slug or `ObjectId`
  - `region` (string, optional) — region `ObjectId` or state/cluster name
  - `verified` (`"true"` | `"false"`, optional)
  - `page` (integer >= 1, default `1`)
  - `limit` (integer `1..50`, default `12`)
  - `lang` (`en` | `hi` | `kn` | `ta`, default `en`)
- **Example Response (`200 OK`):**

```json
{
  "data": [
    {
      "id": "675a...",
      "slug": "lakshmi-narayana",
      "displayName": "Lakshmi Narayana",
      "regionId": "675a...",
      "region": {
        "id": "675a...",
        "state": "Karnataka",
        "cluster": "Channapatna Toy Cluster",
        "location": { "type": "Point", "coordinates": [77.2067, 12.6518] }
      },
      "primaryCraftId": "675a...",
      "primaryCraft": {
        "id": "675a...",
        "slug": "channapatna-wooden-craft",
        "isGiTagged": true,
        "giRegistryRef": "GI-50",
        "regionId": "675a...",
        "lang": "en",
        "name": "Channapatna Lacquerware",
        "story": "Turned ivory-wood toys and home accents finished with non-toxic vegetable dyes and natural lac."
      },
      "generationsPracticed": 3,
      "tools": ["Wood turning lathe", "Screw pine leaf polisher", "Natural lac"],
      "dailyCapacityUnits": 12,
      "verified": true,
      "portraitKey": "artisans/lakshmi-narayana/portrait.jpg",
      "lang": "en",
      "bio": "Channapatna woodturner creating child-safe lacquered toys and desk organizers from ivory wood.",
      "stats": { "verifiedOutput": 210, "bulkOrdersFulfilled": 14 }
    }
  ],
  "pagination": { "page": 1, "limit": 12, "total": 4, "totalPages": 1 },
  "meta": { "lang": "en" }
}
```

---

### `GET /api/artisans/:slug`
Fetch an artisan profile along with their `live` products.

- **Auth:** None
- **Path params:** `slug` (string)
- **Query params:** `lang`, `currency`
- **Response (`200 OK`):** `{ "data": { ...Artisan, "products": [<Product>, ...] }, "meta": { "lang": "en", "currency": "INR" } }`
- **Error (`404 Not Found`):** `code: "ARTISAN_NOT_FOUND"`

---

### `GET /api/crafts`
List craft forms.

- **Auth:** None
- **Query params:** `region` (optional), `gi` (`"true"` | `"false"`, optional), `lang` (default `en`)
- **Example Response (`200 OK`):**

```json
{
  "data": [
    {
      "id": "675a...",
      "slug": "jaipur-blue-pottery",
      "isGiTagged": true,
      "giRegistryRef": "GI-144",
      "region": {
        "id": "675a...",
        "state": "Rajasthan",
        "cluster": "Jaipur Blue Pottery Cluster",
        "location": { "type": "Point", "coordinates": [75.7873, 26.9124] }
      },
      "lang": "en",
      "name": "Jaipur Blue Pottery",
      "story": "Turko-Persian glazed quartzware crafted without clay using powdered quartz, glass, and multani mitti."
    }
  ],
  "meta": { "lang": "en" }
}
```

---

### `GET /api/regions`
List craft regions/clusters.

- **Auth:** None
- **Query params:** `state` (string, optional, case-insensitive match)
- **Example Response (`200 OK`):**

```json
{
  "data": [
    {
      "id": "675a...",
      "state": "Bihar",
      "cluster": "Madhubani Mithila Cluster",
      "location": {
        "type": "Point",
        "coordinates": [86.0717, 26.3484]
      }
    }
  ]
}
```

---

## Sample Seed Data (`npm run seed`)
The database is seeded with:
- **4 Regions:** `Rajasthan` (Jaipur Blue Pottery Cluster), `Bihar` (Madhubani Mithila Cluster), `Uttar Pradesh` (Varanasi Handloom Cluster), `Karnataka` (Channapatna Toy Cluster).
- **4 GI Crafts:** `jaipur-blue-pottery` (`GI-144`), `madhubani-painting` (`GI-119`), `banarasi-handloom` (`GI-99`), `channapatna-wooden-craft` (`GI-50`) with `en` + `hi` translations.
- **6 Categories:** `tableware`, `wall-art`, `apparel-textiles`, `living-room`, `festive-gifting`, `corporate-gifting`.
- **4 Artisans:** `ramesh-kumawat`, `sita-devi-mithila`, `iqbal-ansari`, `lakshmi-narayana`.
- **10 Live Products** (with `en` + `hi` translations, `INR` price breakdowns, `Passports`, `ProvenanceEvents`, `MediaEmbeddings`, and `PriceSuggestions`).

---

## Step 3 — Auth, Artisan Onboarding & Admin Queue

> **Security:** Responses never expose `phone`, `phoneHash`, `codeHash`, or `refreshTokenHash`. All protected routes require `Authorization: Bearer <accessToken>`.

### `POST /api/auth/otp`
Send a 6-digit OTP to a phone number (E.164, 10-digit Indian mobile numbers default to `+91`). Rate-limited per phone (3 / 10 min) and per IP (15 / 10 min).

- **Auth:** None
- **Body:**
```json
{ "phone": "+919876543210" }
```
- **Response (`200 OK`):** (`devCode` is included only when `NODE_ENV !== "production"`)
```json
{
  "message": "OTP sent",
  "expiresInSeconds": 300,
  "devCode": "482910"
}
```

### `POST /api/auth/verify`
Verify OTP, create user (default role `buyer`) if new, and issue access JWT (15 min) + rotated refresh token (7 days).

- **Auth:** None
- **Body:**
```json
{ "phone": "+919876543210", "code": "482910" }
```
- **Response (`200 OK`):**
```json
{
  "accessToken": "eyJhbGciOi...",
  "refreshToken": "c7f1a2...",
  "expiresInSeconds": 900,
  "user": {
    "id": "675a...",
    "role": "buyer",
    "preferredLanguage": "en",
    "preferredCurrency": "INR",
    "createdAt": "2026-12-12T13:05:00.000Z"
  }
}
```

### `POST /api/auth/refresh`
Rotate a refresh token and issue a new access JWT + refresh token pair. Reusing an already-rotated token revokes the entire token family (`401 REFRESH_TOKEN_REUSED`).

- **Auth:** None
- **Body:** `{ "refreshToken": "..." }`
- **Response (`200 OK`):** Same shape as `/api/auth/verify`.

### `POST /api/auth/logout`
Revoke the refresh token family.

- **Auth:** None
- **Body:** `{ "refreshToken": "..." }`
- **Response (`200 OK`):** `{ "message": "Logged out" }`

### `POST /api/auth/become-artisan`
Upgrade the authenticated buyer (must have verified OTP in the current session) to role `artisan` and create their artisan profile (`verified: false`).

- **Auth:** Bearer JWT (`buyer` or `artisan`, with `otpVerifiedAt` in session)
- **Body:**
```json
{
  "displayName": "Asha Devi",
  "regionId": "675a...",
  "primaryCraftId": "675a...",
  "generationsPracticed": 3,
  "tools": ["Bamboo nib", "Natural dyes"],
  "dailyCapacityUnits": 2,
  "bio": {
    "en": "Third-generation Mithila painter working with natural mineral pigments.",
    "hi": "प्राकृतिक खनिज रंगों के साथ काम करने वाली तीसरी पीढ़ी की मिथिला चित्रकार।"
  }
}
```
- **Response (`201 Created`):**
```json
{
  "accessToken": "eyJhbGciOi...",
  "user": { "id": "675a...", "role": "artisan", "preferredLanguage": "en", "preferredCurrency": "INR", "createdAt": "..." },
  "artisan": { "id": "675a...", "slug": "asha-devi", "displayName": "Asha Devi", "verified": false, "..." : "..." }
}
```

### `GET /api/artisans/me`
Fetch the authenticated artisan's own profile.
- **Auth:** Bearer JWT (role `artisan`)
- **Response (`200 OK`):** `{ "data": <Artisan> }`

### `POST /api/artisans/me`
Create an artisan profile for an already-`artisan` user (`verified: false`).
- **Auth:** Bearer JWT (role `artisan`)
- **Body:** Same as `POST /api/auth/become-artisan`
- **Response (`201 Created`):** `{ "data": <Artisan> }`

### `PATCH /api/artisans/me`
Update own artisan profile. `verified`, `stats`, and `payoutRef` cannot be edited here.
- **Auth:** Bearer JWT (role `artisan`)
- **Body:** Partial of `displayName`, `regionId`, `primaryCraftId`, `generationsPracticed`, `tools`, `dailyCapacityUnits`, `bio`
- **Response (`200 OK`):** `{ "data": <Artisan> }`

### `GET /api/artisans/me/products`
List all products (including `draft`, `awaiting_artisan`, `awaiting_admin`, `live`) owned by the authenticated artisan.
- **Auth:** Bearer JWT (role `artisan`)
- **Response (`200 OK`):** `{ "data": [<Product>, ...] }`

### `GET /api/admin/artisans/pending`
List artisan profiles awaiting verification (`verified: false`).
- **Auth:** Bearer JWT (role `admin`)
- **Response (`200 OK`):** `{ "data": [<Artisan>, ...] }`

### `POST /api/admin/artisans/:id/approve`
Approve an artisan (`verified: true`) and write an append-only `AuditLog` entry.
- **Auth:** Bearer JWT (role `admin`)
- **Response (`200 OK`):** `{ "data": <Artisan> }`

### `POST /api/admin/artisans/:id/reject`
Reject an artisan (`verified: false`) with a reason and write an `AuditLog` entry.
- **Auth:** Bearer JWT (role `admin`)
- **Body:** `{ "reason": "Incomplete workshop details" }`
- **Response (`200 OK`):** `{ "data": <Artisan>, "reason": "..." }`

### `POST /api/admin/products/:id/approve` *(CHANGED in Step 4)*
Approve a product in status `awaiting_admin` to `live`. Inside a single MongoDB transaction, creates a `Passport` (if none exists) with duplicate check + initial `registered` and `duplicate_*` `ProvenanceEvent`s, sets product `status: "live"`, and writes an `AuditLog` entry.
- **Auth:** Bearer JWT (role `admin`)
- **Response (`200 OK`):**
```json
{
  "data": {
    "id": "675a...",
    "slug": "...",
    "status": "live",
    "passportId": "675a...",
    "publicCode": "SYEWHE3HW8",
    "duplicateFlag": "clear"
  }
}
```

---

## Step 4 — Provenance & Anti-Duplication

### `GET /api/verify/:code`
Public passport verification endpoint. Never reveals duplicate scores, matched products, or other artisans' data. If flagged, returns `verificationStatus: "under_review"`.

- **Auth:** None
- **Path params:** `code` (string, e.g. `SYEWHE3HW8` or `CM-20260001`)
- **Query params:** `lang` (`en` | `hi` | `kn` | `ta`, default `en`)
- **Response (`200 OK`):**
```json
{
  "data": {
    "publicCode": "SYEWHE3HW8",
    "editionNo": 1,
    "verificationStatus": "verified",
    "contentHash": "9e8c...",
    "registeredAt": "2026-12-12T13:17:40.000Z",
    "chain": {
      "valid": true,
      "totalEvents": 2
    },
    "product": {
      "slug": "jaipur-cobalt-floral-serving-bowl",
      "title": "Cobalt Floral Blue Pottery Serving Bowl"
    },
    "artisan": {
      "slug": "ramesh-kumawat",
      "displayName": "Ramesh Kumawat"
    },
    "craft": {
      "slug": "jaipur-blue-pottery",
      "name": "Jaipur Blue Pottery",
      "isGiTagged": true,
      "giRegistryRef": "GI-144"
    },
    "region": {
      "state": "Rajasthan",
      "cluster": "Jaipur Blue Pottery Cluster"
    }
  },
  "meta": { "lang": "en" }
}
```
- **Error (`404 Not Found`):** `code: "PASSPORT_NOT_FOUND"`

### `GET /api/verify/:code/qr`
Returns a PNG QR code pointing to `${PUBLIC_WEB_URL}/verify/${code}`.

- **Auth:** None
- **Path params:** `code` (string)
- **Response (`200 OK`):** `Content-Type: image/png` binary PNG image.
- **Error (`404 Not Found`):** `code: "PASSPORT_NOT_FOUND"`

### `GET /api/admin/passports/:id/chain`
Inspect a passport's full hash-chained provenance events and `verifyChain` integrity check.

- **Auth:** Bearer JWT (role `admin`)
- **Path params:** `id` (`Passport` `ObjectId`)
- **Response (`200 OK`):**
```json
{
  "data": {
    "passport": {
      "id": "675a...",
      "publicCode": "SYEWHE3HW8",
      "productId": "675a...",
      "artisanId": "675a...",
      "editionNo": 1,
      "contentHash": "9e8c...",
      "duplicateFlag": "clear",
      "createdAt": "2026-12-12T13:17:40.000Z"
    },
    "verification": {
      "valid": true,
      "totalEvents": 2
    },
    "events": [
      {
        "id": "675a...",
        "eventType": "registered",
        "payload": { "productSlug": "...", "editionNo": 1, "contentHash": "..." },
        "prevHash": "GENESIS",
        "eventHash": "a1b2...",
        "occurredAt": "2026-12-12T13:17:40.000Z"
      }
    ]
  }
}
```

### `POST /api/admin/passports/:id/review`
Admin review decision for a flagged passport. Updates `duplicateFlag`, appends an `admin_reviewed` provenance event, and writes an `AuditLog` entry.

- **Auth:** Bearer JWT (role `admin`)
- **Path params:** `id` (`Passport` `ObjectId`)
- **Body:** `{ "decision": "clear" | "confirmed_copy", "reason": "Verified same artisan batch" }`
- **Response (`200 OK`):**
```json
{
  "data": {
    "passport": {
      "id": "675a...",
      "publicCode": "SYEWHE3HW8",
      "duplicateFlag": "clear"
    },
    "event": {
      "id": "675a...",
      "eventType": "admin_reviewed",
      "eventHash": "c3d4...",
      "occurredAt": "2026-12-12T13:17:44.000Z"
    }
  }
}
```

---

## Step 5 — AI Studio Pipeline

> **Auth:** All `/api/studio/*` routes require `Authorization: Bearer <accessToken>` with role `artisan`. Ownership is enforced per artisan (`404 SUBMISSION_NOT_FOUND` on another artisan's submission).

### `POST /api/studio/uploads/presign`
Request a presigned upload URL and storage key for a raw photo or voice note.

- **Body:**
  - `kind`: `"photo"` | `"voice"`
  - `mimeType`: Photo (`image/jpeg`, `image/png`, `image/webp`); Voice (`audio/mpeg`, `audio/mp4`, `audio/x-m4a`, `audio/wav`, `audio/webm`)
  - `sizeBytes`: integer (Photo max `10485760` = 10 MB; Voice max `15728640` = 15 MB)
- **Response (`200 OK`):**
```json
{
  "data": {
    "uploadUrl": "local://raw/675a.../photo-1797085161-abcd1234.jpg",
    "storageKey": "raw/675a.../photo-1797085161-abcd1234.jpg",
    "expiresInSeconds": 900
  }
}
```

### `POST /api/studio/submissions`
Create a studio submission and enqueue the AI pipeline (`vision` → `speech` → `extract` → `copy` → `pricing` → `provenance_check` → `awaiting_artisan`).

- **Body:**
```json
{
  "photoKeys": ["raw/675a.../photo-1.jpg"],
  "voiceKey": "raw/675a.../voice-1.mp3",
  "craftId": "675a...",
  "productHints": {
    "materialsText": "Quartz powder, Cobalt oxide",
    "craftingDays": 4,
    "customizable": true
  }
}
```
- **Response (`202 Accepted`):**
```json
{
  "data": {
    "id": "675a...",
    "status": "queued",
    "createdAt": "2026-12-12T14:19:22.000Z"
  }
}
```

### `GET /api/studio/submissions/:id`
Get submission status, step results, draft product (when `awaiting_artisan`), and `priceSuggestion`. Never returns raw embeddings or internal prompt text.

- **Response (`200 OK`):**
```json
{
  "data": {
    "id": "675a...",
    "status": "awaiting_artisan",
    "currentStep": "review_gate",
    "photoKeys": ["raw/..."],
    "cleanedPhotoKeys": ["cleaned/..."],
    "voiceKey": "raw/...",
    "stepResults": {
      "vision": { "qualityScore": 0.94, "cleanedKeys": ["cleaned/..."] },
      "speech": { "transcript": "...", "englishTranscript": "..." },
      "extract": { "craft": "Jaipur Blue Pottery", "materials": ["..."], "motifs": ["..."], "colors": ["..."], "technique": "...", "suggestedCategorySlug": "tableware" },
      "copy": { "en": { "title": "...", "story": "...", "description": "..." }, "hi": { "title": "...", "story": "...", "description": "..." } },
      "pricing": { "lowMinor": 145000, "highMinor": 265000, "suggestedMinor": 195000, "rationale": "..." },
      "duplicateCheck": { "duplicateFlag": "clear", "topScore": 0.02 }
    },
    "draftProduct": { "id": "675a...", "status": "awaiting_artisan", "..." : "..." },
    "priceSuggestion": { "lowMinor": 145000, "highMinor": 265000, "rationale": "..." }
  }
}
```

### `GET /api/studio/submissions/:id/events` *(SSE)*
Server-Sent Events stream of pipeline progress. Closes automatically when `submissionStatus` reaches `awaiting_artisan`, `approved`, `rejected`, or `failed`.

- **Auth:** `Authorization: Bearer <accessToken>`
- **Event format (`event: progress`):**
```text
event: progress
data: {"submissionId":"675a...","step":"vision","status":"started","submissionStatus":"processing","timestamp":"2026-12-12T14:19:22.330Z"}

event: progress
data: {"submissionId":"675a...","step":"review_gate","status":"awaiting_artisan","submissionStatus":"awaiting_artisan","timestamp":"2026-12-12T14:19:24.304Z","data":{"productId":"675a...","slug":"..."}}
```

### `POST /api/studio/submissions/:id/approve`
Artisan approves the draft with optional edits to `title`, `story`, `description`, and `chosenTotalMinor`. Rejects prices below the artisan's floor with `422 PRICE_BELOW_FLOOR`. Moves first listings to `awaiting_admin`; subsequent listings move straight to `live` and mint a `Passport` in a transaction.

- **Body (all fields optional):**
```json
{
  "lang": "hi",
  "title": "कारीगर द्वारा संपादित शीर्षक",
  "chosenTotalMinor": 250000
}
```
- **Response (`200 OK`):**
```json
{
  "data": {
    "submissionId": "675a...",
    "submissionStatus": "approved",
    "productId": "675a...",
    "productStatus": "live",
    "chosenTotalMinor": 250000,
    "publicCode": "PB5MWTHB35"
  }
}
```

### `POST /api/studio/submissions/:id/reject`
Artisan rejects the draft and archives the draft product.

- **Body:** `{ "reason": "Photo is blurry, will retake" }`
- **Response (`200 OK`):** `{ "data": { "id": "675a...", "status": "rejected", "reason": "..." } }`
