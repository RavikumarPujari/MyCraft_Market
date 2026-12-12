import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type DuplicateFlag = 'clear' | 'flagged' | 'confirmed_copy';

export interface IPassport extends Document {
  publicCode: string;
  productId: Types.ObjectId;
  artisanId: Types.ObjectId;
  editionNo: number;
  contentHash: string;
  duplicateFlag: DuplicateFlag;
  createdAt: Date;
}

const passportSchema = new Schema<IPassport>(
  {
    publicCode: { type: String, required: true, unique: true, trim: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    artisanId: { type: Schema.Types.ObjectId, ref: 'Artisan', required: true },
    editionNo: { type: Number, required: true, default: 1, min: 1 },
    contentHash: { type: String, required: true, trim: true },
    duplicateFlag: {
      type: String,
      enum: ['clear', 'flagged', 'confirmed_copy'],
      default: 'clear',
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

export const Passport = mongoose.model<IPassport>('Passport', passportSchema);
