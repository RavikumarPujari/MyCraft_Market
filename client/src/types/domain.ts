export const SUPPORTED_LANGUAGES = ['en', 'hi', 'kn', 'ta'] as const;
export type SupportedLang = (typeof SUPPORTED_LANGUAGES)[number];

export type CurrencyCode = 'INR';

export interface LocalizedContent {
  en: { title: string; story: string };
  hi: { title: string; story: string };
}

export interface MoneyAmount {
  paise: number;
  currency: CurrencyCode;
}

export interface ProductImages {
  raw: string;
  enhanced: string;
  gallery: string[];
}

export interface PriceSplit {
  artisanPercent: number;
  materialsPercent: number;
  logisticsPercent: number;
  platformPercent: number;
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

export interface CraftRef {
  id: string;
  slug: string;
  name: string;
  giRegistered: boolean;
}

export interface RegionRef {
  id: string;
  slug: string;
  name: string;
  state: string;
  coordinates: [number, number];
}

export interface ArtisanRef {
  id: string;
  slug: string;
  name: string;
  cluster: string;
  lineageYears: number;
  avatarUrl: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  story: string;
  translations: LocalizedContent;
  price: MoneyAmount;
  images: ProductImages;
  craft: CraftRef;
  region: RegionRef;
  artisan: ArtisanRef;
  isGi: boolean;
  craftingDays: number;
  ecoFriendly: boolean;
  customizable: boolean;
  passportCode: string;
  careNote?: string;
  imperfectionNote?: string;
  priceSplit?: PriceSplit;
  voiceNote?: VoiceNote;
}

export interface Artisan {
  id: string;
  slug: string;
  name: string;
  craftName: string;
  region: string;
  state: string;
  lineageYears: number;
  generation: number;
  bio: string;
  translations: {
    en: { bio: string; craftName: string };
    hi: { bio: string; craftName: string };
  };
  avatarUrl: string;
  workshopImages: string[];
  verifiedPiecesCount: number;
  acceptsCommissions: boolean;
}

export interface Craft {
  id: string;
  slug: string;
  name: string;
  traditionTag: string;
  regionName: string;
  summary: string;
  translations: {
    en: { name: string; summary: string };
    hi: { name: string; summary: string };
  };
  isGi: boolean;
  giNumber?: string;
  heroImage: string;
}

export interface Region {
  id: string;
  slug: string;
  name: string;
  state: string;
  coordinates: [number, number];
  craftCount: number;
  highlightCraft: string;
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
