# Frontend (React): Craft Marketplace, project.md 1 of 3

Stack: **MERN**. This file covers the React client. Story-first marketplace: buyers browse by craft story or by utility/occasion, verify authenticity, order singly or in bulk; artisans publish through an AI Studio.

## 1. Stack

| Concern | Choice | Why |
|---|---|---|
| Build | React 18 + Vite + TypeScript | Fast dev, simple setup |
| Routing | React Router v6 (locale prefix `/:lang/...`) | URL-based language |
| Styling | Tailwind CSS + shadcn/ui | Consistent, accessible |
| Server state | TanStack Query + Axios | Caching for catalog calls |
| Client state | Zustand | Cart, currency, language |
| Forms | React Hook Form + Zod | Bulk inquiry, checkout, studio |
| i18n | react-i18next | English plus Indian languages |
| SEO | react-helmet-async + prerender (vite-plugin-ssg or Prerender.io) | Plain React is a client-rendered SPA, so product and story pages need prerendering to be indexed |
| Maps | MapLibre GL + India GeoJSON | Interactive craft map |
| Payments UI | Razorpay Checkout (India), Stripe Elements (international) | |
| Testing | Vitest, React Testing Library, Playwright | |

Note: if SEO becomes a blocker, Next.js is still React and can replace Vite without changing components.

## 2. Folder structure
```
/client/src
  /pages        Home, CraftStories, Category, Product, Artisan, Verify, Bulk, Studio, About, Cart, Checkout
  /components
    /layout     Header, Footer, LanguageSwitcher, CurrencySwitcher
    /product    ProductCard, RawVsAiSlider, PriceSplitBar, VoiceNotePlayer
    /artisan    ArtisanCard, LineageBlock, VerifiedCounter
    /verify     PassportCard, ProvenanceTimeline
    /bulk       MoqCalculator, LeadTimeEstimator, SampleKitForm
    /studio     UploadStep, VoiceRecorder, JobProgress, ReviewDraft
  /api          axios instance + typed endpoint wrappers
  /hooks        useCurrency, useAuth, useJobStream
  /store        cart.ts, prefs.ts
  /locales      en.json, hi.json, kn.json, ta.json
  /routes.tsx
```

## 3. Step-by-step plan

### Phase 0: Setup (day 1)
- [x] `npm create vite@latest client -- --template react-ts`
- [x] Add Tailwind, shadcn/ui, React Router, TanStack Query, Zustand, react-i18next, Zod, React Hook Form
- [x] Design tokens: earthy palette, serif for stories, sans for UI
- [x] Header with dual nav (**Craft Stories** and **Shop by Category**), language and currency switchers; Footer
- [x] ESLint, Prettier, CI

### Phase 1: Static shell with mock JSON (week 1)
- [ ] Home: story hero, craft spotlight, 3-step "How AI protects the craft" strip, Shop by Karigar carousel, gifting shortcuts
- [ ] Craft Stories listing with region and tradition tags
- [ ] Artisan profile (bio, lineage, workshop gallery, commission button)
- [ ] About: mission, team, impact ledger, ethical AI charter

### Phase 2: Product experience (week 2)
- [ ] ProductCard with GI and authenticity badges
- [ ] Product page: gallery, **Raw vs AI slider**, voice note with captions, **price split bar**, care and imperfection note, provenance link
- [ ] Filters: GI only, crafting time, eco materials, customizable
- [ ] India craft map filtering stories and products
- [ ] Currency display with `Intl.NumberFormat` (INR, USD, EUR, GBP)

### Phase 3: Connect to the Express API (week 3)
- [ ] Replace mock data with API calls; loading and error states
- [ ] Auth: phone OTP login, protected routes for artisan and admin
- [ ] Locale-aware content (`?lang=` sent to the API)

### Phase 4: Verify and trust (week 3-4)
- [ ] `/verify/:code` Digital Craft Passport: raw vs AI photo, timeline, GI registry info, cluster location, edition hash
- [ ] Manual code lookup and QR landing
- [ ] Printable passport card for gift boxes

### Phase 5: Commerce (week 4-5)
- [ ] Cart (persisted), checkout, shipping estimate
- [ ] Razorpay and Stripe flows; order confirmation and tracking

### Phase 6: Bulk and B2B (week 5-6)
- [ ] Bulk inquiry form, prefilled from the artisan "Commission" button
- [ ] MOQ calculator and lead-time estimator (API-driven)
- [ ] Sample kit request, custom branding and packaging options

### Phase 7: Artisan AI Studio (weeks 6-7)
- [ ] Mobile-first, icon-heavy, voice-first UI for low-literacy use
- [ ] Photo upload (direct-to-S3 presigned URL) and voice recording (MediaRecorder)
- [ ] Live job progress via Server-Sent Events: cleaning, extracting, translating, pricing, minting
- [ ] Review screen: approve or edit AI draft, set price within the suggested range
- [ ] Retry queue for weak networks

### Phase 8: Launch quality (week 8)
- [ ] Lighthouse 90+ mobile, WCAG AA, lazy-loaded images
- [ ] JSON-LD for Product and Person, sitemap, hreflang, prerendered public pages
- [ ] Playwright flows: browse, verify, checkout, bulk inquiry, studio
- [ ] Analytics and Sentry

## 4. AI touchpoints in the UI
- Raw vs AI slider shows AI only enhances presentation.
- Original-language story shown beside its translation, with a language toggle.
- Natural-language search box ("housewarming gift under Rs 2,000") calling `/api/search/semantic`.
- Studio assistant gives spoken, step-by-step prompts in the artisan's language.
- Label all AI-generated content; nothing goes live without artisan approval.

## 5. Definition of done (MVP)
A buyer browses, reads a story, compares raw vs AI photos, verifies by QR, and sends a bulk inquiry. An artisan publishes a product from a phone photo and a voice note.

## 6. Open decision
Domestic-first (UPI, Indian-language switching first) or export-first (multi-currency, duties, customs first)? This reorders Phases 5 and 7.
