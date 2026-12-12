import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IPayout extends Document {
  artisanId: Types.ObjectId;
  orderId: Types.ObjectId;
  amountMinor: number;
  status: 'pending' | 'processing' | 'paid' | 'failed';
  paidAt?: Date | null;
}

const payoutSchema = new Schema<IPayout>({
  artisanId: { type: Schema.Types.ObjectId, ref: 'Artisan', required: true },
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  amountMinor: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['pending', 'processing', 'paid', 'failed'],
    default: 'pending',
    required: true,
  },
  paidAt: { type: Date, default: null },
});

payoutSchema.index({ artisanId: 1, status: 1 });

export const Payout = mongoose.model<IPayout>('Payout', payoutSchema);
