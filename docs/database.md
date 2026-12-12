# Database (MongoDB + Mongoose): Craft Marketplace, project.md 3 of 3

MongoDB Atlas (replica set, needed for transactions) with **Atlas Vector Search** for embeddings. Files go to S3; the database stores only keys.

## 1. Principles
- Embed data that is read together and small (price breakdown, translations, media list). Reference data that is shared or grows (artisans, orders).
- Money as integer minor units (paise/cents) plus a currency code.
- Translations stored as a map per document, so new languages need no migration.
- `provenanceEvents` is append-only and hash-chained.
- Raw photos are never overwritten; AI versions are separate media entries linked to their raw original.

## 2. Setup steps
1. [x] Create an Atlas cluster (Mumbai region) or run a local replica set via docker-compose.
2. [x] Define Mongoose models (section 3) and run seed script: regions, crafts, categories, 3-5 sample artisans.
3. [ ] Create indexes (section 4) and the two vector search indexes (products, media).
4. [ ] Enable backups and point-in-time recovery; create separate DB users (app: read/write, provenance: insert-only on events).

## 3. Collections (Mongoose-style)

```js
// users
{ _id, phone, email, role: 'buyer'|'artisan'|'admin',
  preferredLanguage: 'en', preferredCurrency: 'INR', createdAt }

// regions
{ _id, state, cluster, location: { type: 'Point', coordinates: [lng, lat] } }

// crafts
{ _id, slug, isGiTagged, giRegistryRef, regionId,
  translations: { en: { name, story }, hi: { name, story } } }

// artisans
{ _id, userId, slug, displayName, regionId, primaryCraftId,
  generationsPracticed, tools: [String],
  dailyCapacityUnits: 1,          // lead-time estimator
  minHourlyRateMinor: 0,          // pricing floor
  payoutRef,                      // tokenised, no raw bank data
  verified: false, portraitKey,
  translations: { en: { bio }, hi: { bio } },
  stats: { verifiedOutput: 0, bulkOrdersFulfilled: 0 } }

// categories
{ _id, slug, kind: 'utility'|'room'|'occasion', parentId }

// products
{ _id, slug, artisanId, craftId, categoryIds: [ObjectId],
  status: 'draft'|'awaiting_artisan'|'awaiting_admin'|'live'|'archived',
  isGi: false, materials: [String], ecoFriendly, craftingDays,
  customizable, stock, editionSize,
  translations: { en: { title, story, description }, hi: { ... } },
  translationSource: { hi: 'ai'|'artisan'|'human_edited' },
  media: [{ kind: 'raw_photo'|'ai_photo'|'workshop_photo'|'voice_note',
            storageKey, derivedFrom, sha256, phash,
            captionLang, transcript, embedding: [Number] }],
  price: { currency: 'INR', totalMinor, artisanPayoutMinor, materialsMinor,
           packagingMinor, platformFeeMinor, marketReferenceMinor },
  passportId, embedding: [Number], createdAt }

// orders
{ _id, buyerId, status, currency, totalMinor, shippingAddress,
  paymentProvider, paymentRef,   // unique
  items: [{ productId, qty, unitPriceMinor, passportId }], createdAt }

// payouts
{ _id, artisanId, orderId, amountMinor, status: 'pending', paidAt }

// bulkInquiries
{ _id, company, contactEmail, contactPhone, productId, artisanId,
  quantity, targetDate, customization: { branding, boxes, engravedTags },
  sampleRequested, estimatedLeadDays, quotedTotalMinor, status: 'new' }

// aiJobs
{ _id, submissionId, productId, step, status, model, promptVersion,
  input, output, error, startedAt, finishedAt }

// passports
{ _id, publicCode, productId, artisanId, editionNo, contentHash,
  duplicateFlag: 'clear'|'flagged'|'confirmed_copy', createdAt }

// provenanceEvents  (append-only)
{ _id, passportId, eventType, payload, prevHash, eventHash, occurredAt }

// priceSuggestions
{ _id, productId, lowMinor, highMinor, rationale, chosenMinor, createdAt }

// impactSnapshots
{ _id, snapshotDate, artisansOnboarded, giClusters, avgArtisanMarginPct }
```

## 4. Indexes
```js
products.createIndex({ status: 1, craftId: 1 })
products.createIndex({ categoryIds: 1, 'price.totalMinor': 1 })
products.createIndex({ slug: 1 }, { unique: true })
artisans.createIndex({ slug: 1 }, { unique: true })
regions.createIndex({ location: '2dsphere' })
passports.createIndex({ publicCode: 1 }, { unique: true })
provenanceEvents.createIndex({ passportId: 1, occurredAt: 1 })
orders.createIndex({ buyerId: 1, createdAt: -1 })
orders.createIndex({ paymentRef: 1 }, { unique: true })
bulkInquiries.createIndex({ status: 1, artisanId: 1 })
aiJobs.createIndex({ submissionId: 1, step: 1 })
products.createIndex({ 'media.phash': 1 })
// text search fallback
products.createIndex({ 'translations.en.title': 'text', 'translations.en.description': 'text' })
```

Atlas Vector Search indexes (defined in Atlas UI or API):
- `products_vec` on `products.embedding` (cosine, dimension matches your embedding model)
- `media_vec` on a separate `mediaEmbeddings` collection `{ productId, mediaId, embedding }`. Keeping image vectors out of the product document avoids bloating it.

## 5. Key queries
- **Duplicate check**: `$vectorSearch` on `media_vec` with the new image embedding, limit 5; flag if the similarity score passes your threshold, then compare perceptual hashes.
- **Semantic search**: `$vectorSearch` on `products_vec` with a pre-filter (status live, category, price).
- **Lead time**: aggregate `artisans` by craft and region, summing `dailyCapacityUnits`.
- **Impact ledger**: aggregate `products.price` for payout share and count verified artisans; save daily to `impactSnapshots`.
- **Orders with payouts**: use a transaction (order, stock decrement, payout rows) so they succeed or fail together.

## 6. Applying AI at the data layer
- Log every AI output in `aiJobs` with model, prompt version and inputs, for audits and rollback.
- Mark each AI translation in `translationSource`; change it to `human_edited` after an edit.
- Use embeddings for three things only: semantic search, comparable-price lookup, duplicate detection.
- Store the artisan's price choice next to the suggestion in `priceSuggestions` to improve the model later.

## 7. Privacy and safety
- Encrypt phone numbers (field-level encryption); keep payout data with the payment provider.
- Artisans can read only their own drafts, orders and payouts (enforced in the API layer).
- Soft-delete users but keep provenance records.
- Keep raw photos and voice notes only with the artisan's consent; state this in the Ethical AI Charter.

## 8. Definition of done (MVP)
Seed script runs on an empty database, duplicate-check and semantic-search queries return in under 300 ms on 10k products, and the app user cannot update or delete provenance events.
