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

export interface PassportRecord {
  code: string;
  productSlug: string;
  productTitle: string;
  artisanName: string;
  cluster: string;
  giNumber: string | null;
  editionHash: string;
  mintedAt: string;
  rawImage: string;
  enhancedImage: string;
  timeline: Array<{ step: string; date: string; note: string }>;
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

export type RazorpayPaymentMethod = 'razorpay_upi' | 'razorpay_card' | 'razorpay_netbanking';
export type PaymentStatus = 'pending' | 'paid' | 'sandbox_paid' | 'failed';
export type OrderStatus = 'confirmed' | 'in_craft' | 'passport_sealed' | 'shipped' | 'delivered';

export interface ShippingAddress {
  customerName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ShippingEstimateRequest {
  items: Array<{ productId: string; quantity: number }>;
  pincode?: string;
}

export interface ShippingEstimate {
  currency: CurrencyCode;
  subtotalMinor: number;
  shippingMinor: number;
  freeShippingThresholdMinor: number;
  totalMinor: number;
  estimatedDispatchDays: number;
  estimatedTransitDays: number;
  serviceable: boolean;
  zoneLabel: string;
}

export interface OrderLineItem {
  productId: string;
  slug: string;
  title: string;
  artisanName: string;
  quantity: number;
  unitMinor: number;
  craftingDays: number;
  imageUrl?: string;
}

export interface OrderTrackingStep {
  id: string;
  label: string;
  detail: string;
  completed: boolean;
  timestamp?: string;
}

export interface OrderRequest {
  items: Array<{ productId: string; quantity: number }>;
  shippingAddress: ShippingAddress;
  paymentMethod: RazorpayPaymentMethod;
}

export interface OrderPaymentConfirmRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  sandbox?: boolean;
}

export interface OrderRecord {
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: RazorpayPaymentMethod;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  currency: CurrencyCode;
  subtotalMinor: number;
  shippingMinor: number;
  totalMinor: number;
  estimatedDispatchDays: number;
  estimatedDeliveryDays: number;
  shippingAddress: ShippingAddress;
  items: OrderLineItem[];
  trackingSteps: OrderTrackingStep[];
  createdAt: string;
}
