import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IBulkInquiry extends Document {
  company: string;
  contactEmail: string;
  contactPhone: string;
  productId: Types.ObjectId;
  artisanId?: Types.ObjectId | null;
  quantity: number;
  targetDate?: Date;
  customization: {
    branding: boolean;
    boxes: boolean;
    engravedTags: boolean;
  };
  sampleRequested: boolean;
  estimatedLeadDays?: number;
  quotedTotalMinor?: number;
  status: 'new' | 'estimated' | 'quoted' | 'approved' | 'rejected';
}

const bulkInquirySchema = new Schema<IBulkInquiry>(
  {
    company: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true, lowercase: true },
    contactPhone: { type: String, required: true, trim: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    artisanId: { type: Schema.Types.ObjectId, ref: 'Artisan', default: null },
    quantity: { type: Number, required: true, min: 1 },
    targetDate: { type: Date },
    customization: {
      branding: { type: Boolean, default: false },
      boxes: { type: Boolean, default: false },
      engravedTags: { type: Boolean, default: false },
    },
    sampleRequested: { type: Boolean, default: false },
    estimatedLeadDays: { type: Number, min: 1 },
    quotedTotalMinor: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ['new', 'estimated', 'quoted', 'approved', 'rejected'],
      default: 'new',
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

bulkInquirySchema.index({ status: 1, artisanId: 1 });

export const BulkInquiry = mongoose.model<IBulkInquiry>(
  'BulkInquiry',
  bulkInquirySchema,
  'bulkInquiries',
);
