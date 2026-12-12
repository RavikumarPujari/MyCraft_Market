import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IArtisanTranslation {
  bio: string;
}

export interface IArtisan extends Document {
  userId: Types.ObjectId;
  slug: string;
  displayName: string;
  regionId: Types.ObjectId;
  primaryCraftId: Types.ObjectId;
  generationsPracticed: number;
  tools: string[];
  dailyCapacityUnits: number;
  minHourlyRateMinor: number;
  payoutRef?: string;
  verified: boolean;
  portraitKey?: string;
  translations: Map<string, IArtisanTranslation>;
  stats: {
    verifiedOutput: number;
    bulkOrdersFulfilled: number;
  };
}

const artisanTranslationSchema = new Schema<IArtisanTranslation>(
  {
    bio: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const artisanSchema = new Schema<IArtisan>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  displayName: { type: String, required: true, trim: true },
  regionId: { type: Schema.Types.ObjectId, ref: 'Region', required: true },
  primaryCraftId: { type: Schema.Types.ObjectId, ref: 'Craft', required: true },
  generationsPracticed: { type: Number, default: 1, min: 1 },
  tools: { type: [String], default: [] },
  dailyCapacityUnits: { type: Number, default: 1, min: 1 },
  minHourlyRateMinor: { type: Number, default: 0, min: 0 },
  payoutRef: { type: String, trim: true },
  verified: { type: Boolean, default: false },
  portraitKey: { type: String, trim: true },
  translations: {
    type: Map,
    of: artisanTranslationSchema,
    required: true,
  },
  stats: {
    verifiedOutput: { type: Number, default: 0, min: 0 },
    bulkOrdersFulfilled: { type: Number, default: 0, min: 0 },
  },
});

export const Artisan = mongoose.model<IArtisan>('Artisan', artisanSchema);
