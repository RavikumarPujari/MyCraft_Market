import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type ProductStatus =
  | 'draft'
  | 'awaiting_artisan'
  | 'awaiting_admin'
  | 'live'
  | 'archived';

export type TranslationSource = 'ai' | 'artisan' | 'human_edited';

export type MediaKind = 'raw_photo' | 'ai_photo' | 'workshop_photo' | 'voice_note';

export interface IProductTranslation {
  title: string;
  story: string;
  description: string;
}

export interface IProductMedia {
  _id?: Types.ObjectId;
  kind: MediaKind;
  storageKey: string;
  derivedFrom?: Types.ObjectId | null;
  sha256?: string;
  phash?: string;
  captionLang?: string;
  transcript?: string;
}

export interface IProductPrice {
  currency: string;
  totalMinor: number;
  artisanPayoutMinor: number;
  materialsMinor: number;
  packagingMinor: number;
  platformFeeMinor: number;
  marketReferenceMinor?: number;
}

export interface IProduct extends Document {
  slug: string;
  artisanId: Types.ObjectId;
  craftId: Types.ObjectId;
  categoryIds: Types.ObjectId[];
  status: ProductStatus;
  isGi: boolean;
  materials: string[];
  ecoFriendly: boolean;
  craftingDays: number;
  customizable: boolean;
  stock: number;
  editionSize?: number;
  translations: Map<string, IProductTranslation>;
  translationSource: Map<string, TranslationSource>;
  media: IProductMedia[];
  price: IProductPrice;
  passportId?: Types.ObjectId | null;
  embedding?: number[];
  createdAt: Date;
}

const productTranslationSchema = new Schema<IProductTranslation>(
  {
    title: { type: String, required: true, trim: true },
    story: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const productMediaSchema = new Schema<IProductMedia>({
  kind: {
    type: String,
    enum: ['raw_photo', 'ai_photo', 'workshop_photo', 'voice_note'],
    required: true,
  },
  storageKey: { type: String, required: true, trim: true },
  derivedFrom: { type: Schema.Types.ObjectId, default: null },
  sha256: { type: String, trim: true },
  phash: { type: String, trim: true },
  captionLang: { type: String, trim: true },
  transcript: { type: String, trim: true },
});

const productPriceSchema = new Schema<IProductPrice>(
  {
    currency: { type: String, default: 'INR', uppercase: true, trim: true },
    totalMinor: { type: Number, required: true, min: 0 },
    artisanPayoutMinor: { type: Number, required: true, min: 0 },
    materialsMinor: { type: Number, required: true, min: 0 },
    packagingMinor: { type: Number, required: true, min: 0 },
    platformFeeMinor: { type: Number, required: true, min: 0 },
    marketReferenceMinor: { type: Number, min: 0 },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    artisanId: { type: Schema.Types.ObjectId, ref: 'Artisan', required: true },
    craftId: { type: Schema.Types.ObjectId, ref: 'Craft', required: true },
    categoryIds: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    status: {
      type: String,
      enum: ['draft', 'awaiting_artisan', 'awaiting_admin', 'live', 'archived'],
      default: 'draft',
      required: true,
    },
    isGi: { type: Boolean, default: false },
    materials: { type: [String], default: [] },
    ecoFriendly: { type: Boolean, default: false },
    craftingDays: { type: Number, default: 1, min: 1 },
    customizable: { type: Boolean, default: false },
    stock: { type: Number, default: 1, min: 0 },
    editionSize: { type: Number, min: 1 },
    translations: {
      type: Map,
      of: productTranslationSchema,
      required: true,
    },
    translationSource: {
      type: Map,
      of: { type: String, enum: ['ai', 'artisan', 'human_edited'] },
      default: () => new Map(),
    },
    media: { type: [productMediaSchema], default: [] },
    price: { type: productPriceSchema, required: true },
    passportId: { type: Schema.Types.ObjectId, ref: 'Passport', default: null },
    embedding: { type: [Number], default: undefined },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

productSchema.index({ status: 1, craftId: 1 });
productSchema.index({ categoryIds: 1, 'price.totalMinor': 1 });
productSchema.index({ 'media.phash': 1 });
productSchema.index({
  'translations.en.title': 'text',
  'translations.en.description': 'text',
});

export const Product = mongoose.model<IProduct>('Product', productSchema);
