export const SUPPORTED_LANGUAGES = ['en', 'hi', 'kn', 'ta'] as const;
export type SupportedLang = (typeof SUPPORTED_LANGUAGES)[number];

export type CurrencyCode = 'INR';
export type UserRole = 'buyer' | 'artisan' | 'admin';
export type ProductStatus = 'live' | 'draft' | 'awaiting_artisan' | 'awaiting_admin';

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

export interface Region {
  id: string;
  state: string;
  cluster: string;
  location: GeoPoint;
  craftCount?: number;
  highlightCraft?: string;
}

export interface Craft {
  id: string;
  slug: string;
  isGiTagged: boolean;
  giRegistryRef?: string | null;
  regionId?: string;
  region?: Region;
  lang: SupportedLang;
  name: string;
  story: string;
  traditionTag?: string;
  heroImage?: string;
  translations?: {
    en: { name: string; story: string };
    hi: { name: string; story: string };
  };
}

export interface CategoryRef {
  id: string;
  slug: string;
  kind: string;
  parentId: string | null;
  lang: SupportedLang;
  name: string;
}

export interface MediaItem {
  id: string;
  kind: 'raw_photo' | 'ai_photo' | 'voice_note' | string;
  storageKey: string;
  url?: string;
}

export interface ProductPrice {
  currency: CurrencyCode;
  totalMinor: number;
  artisanPayoutMinor: number;
  materialsMinor: number;
  packagingMinor: number;
  platformFeeMinor: number;
  marketReferenceMinor?: number;
}

export interface ArtisanStats {
  verifiedOutput: number;
  bulkOrdersFulfilled: number;
}

export interface Artisan {
  id: string;
  slug: string;
  displayName: string;
  regionId: string;
  region?: Region;
  primaryCraftId: string;
  primaryCraft?: Craft;
  generationsPracticed: number;
  tools: string[];
  dailyCapacityUnits: number;
  verified: boolean;
  portraitKey?: string | null;
  lang: SupportedLang;
  bio: string;
  stats: ArtisanStats;
  workshopImages?: string[];
  products?: Product[];
  translations?: {
    en: { bio: string; craftName?: string };
    hi: { bio: string; craftName?: string };
  };
}

export interface VoiceCaption {
  id: string;
  startSec: number;
  endSec: number;
  originalText: string;
  translatedText: string;
}

export interface VoiceNote {
  languageName: string;
  durationSec: number;
  captions: VoiceCaption[];
}

export interface Product {
  id: string;
  slug: string;
  status: ProductStatus;
  isGi: boolean;
  materials: string[];
  ecoFriendly: boolean;
  craftingDays: number;
  customizable: boolean;
  stock: number;
  editionSize: number;
  lang: SupportedLang;
  title: string;
  story: string;
  description: string;
  media: MediaItem[];
  price: ProductPrice;
  artisanId: string;
  artisan?: Artisan;
  craftId: string;
  craft?: Craft;
  categories?: CategoryRef[];
  passportId?: string;
  createdAt: string;
  careNote?: string;
  imperfectionNote?: string;
  voiceNote?: VoiceNote;
  translations?: {
    en: { title: string; story: string; description?: string };
    hi: { title: string; story: string; description?: string };
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiMeta {
  lang?: SupportedLang;
  currency?: CurrencyCode;
}

export interface ApiListResponse<T> {
  data: T[];
  pagination?: PaginationMeta;
  meta?: ApiMeta;
}

export interface ApiItemResponse<T> {
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorDetail {
  path?: string;
  message: string;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export interface AuthUser {
  id: string;
  role: UserRole;
  preferredLanguage: SupportedLang;
  preferredCurrency: CurrencyCode;
  createdAt: string;
}

export interface OtpRequestResponse {
  message: string;
  expiresInSeconds: number;
  devCode?: string;
}

export interface AuthSessionResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  user: AuthUser;
}

export interface BecomeArtisanPayload {
  displayName: string;
  regionId: string;
  primaryCraftId: string;
  generationsPracticed: number;
  tools: string[];
  dailyCapacityUnits: number;
  bio: {
    en: string;
    hi?: string;
  };
}

export interface BecomeArtisanResponse {
  accessToken: string;
  user: AuthUser;
  artisan: Artisan;
}

export interface HealthResponse {
  status: string;
  service: string;
  db: string;
  uptime: number;
  timestamp: string;
}

export type VerificationStatus = 'verified' | 'under_review';

export interface PassportChainSummary {
  valid: boolean;
  totalEvents: number;
}

export interface ProvenanceEvent {
  id: string;
  eventType: 'registered' | 'duplicate_clear' | 'duplicate_flagged' | 'admin_reviewed' | string;
  payload?: Record<string, unknown>;
  prevHash: string;
  eventHash: string;
  occurredAt: string;
}

export interface PassportRecord {
  publicCode: string;
  editionNo: number;
  verificationStatus: VerificationStatus;
  contentHash: string;
  registeredAt: string;
  chain: PassportChainSummary;
  product: {
    slug: string;
    title: string;
  };
  artisan: {
    slug: string;
    displayName: string;
  };
  craft: {
    slug: string;
    name: string;
    isGiTagged: boolean;
    giRegistryRef?: string | null;
  };
  region: {
    state: string;
    cluster: string;
  };
  rawImage?: string;
  enhancedImage?: string;
  events?: ProvenanceEvent[];
  translations?: {
    en: { productTitle: string; craftName: string };
    hi: { productTitle: string; craftName: string };
  };
}

export interface AdminPassportChainResponse {
  passport: {
    id: string;
    publicCode: string;
    productId: string;
    artisanId: string;
    editionNo: number;
    contentHash: string;
    duplicateFlag: 'clear' | 'flagged' | 'confirmed_copy';
    createdAt: string;
  };
  verification: PassportChainSummary;
  events: ProvenanceEvent[];
}

export interface BulkInquiryRequest {
  artisanId?: string;
  productSlug?: string;
  organization: string;
  contactName: string;
  phone: string;
  email: string;
  quantity: number;
  customBranding: boolean;
  sampleKitRequested: boolean;
  notes: string;
}

export interface BulkInquiryResponse {
  inquiryId: string;
  estimatedLeadDays: number;
  unitPricePaise: number;
  status: 'received';
}

export interface StudioJob {
  jobId: string;
  stage: 'cleaning' | 'extracting' | 'translating' | 'pricing' | 'minting' | 'ready';
  progress: number;
  draftTitle?: string;
  draftStory?: string;
  suggestedMinPaise?: number;
  suggestedMaxPaise?: number;
}

export interface OrderRequest {
  items: Array<{ productId: string; quantity: number }>;
  customerName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: 'razorpay_upi' | 'razorpay_card';
}

export interface OrderRecord {
  orderId: string;
  status: 'confirmed' | 'in_craft' | 'shipped';
  totalPaise: number;
  currency: CurrencyCode;
  estimatedDispatchDays: number;
  createdAt: string;
}
