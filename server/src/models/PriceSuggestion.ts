import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IPriceSuggestion extends Document {
  productId: Types.ObjectId;
  lowMinor: number;
  highMinor: number;
  rationale: string;
  chosenMinor?: number;
  createdAt: Date;
}

const priceSuggestionSchema = new Schema<IPriceSuggestion>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    lowMinor: { type: Number, required: true, min: 0 },
    highMinor: { type: Number, required: true, min: 0 },
    rationale: { type: String, required: true, trim: true },
    chosenMinor: { type: Number, min: 0 },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

priceSuggestionSchema.index({ productId: 1, createdAt: -1 });

export const PriceSuggestion = mongoose.model<IPriceSuggestion>(
  'PriceSuggestion',
  priceSuggestionSchema,
  'priceSuggestions',
);
