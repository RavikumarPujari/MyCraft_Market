import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ICraftTranslation {
  name: string;
  story: string;
}

export interface ICraft extends Document {
  slug: string;
  isGiTagged: boolean;
  giRegistryRef?: string;
  regionId: Types.ObjectId;
  translations: Map<string, ICraftTranslation>;
}

const craftTranslationSchema = new Schema<ICraftTranslation>(
  {
    name: { type: String, required: true, trim: true },
    story: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const craftSchema = new Schema<ICraft>({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  isGiTagged: { type: Boolean, default: false },
  giRegistryRef: { type: String, trim: true },
  regionId: { type: Schema.Types.ObjectId, ref: 'Region', required: true },
  translations: {
    type: Map,
    of: craftTranslationSchema,
    required: true,
  },
});

export const Craft = mongoose.model<ICraft>('Craft', craftSchema);
