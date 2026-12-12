import mongoose, { Schema, type Document } from 'mongoose';

export interface IOtpCode extends Document {
  phoneHash: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  consumedAt?: Date | null;
  createdAt: Date;
}

const otpCodeSchema = new Schema<IOtpCode>(
  {
    phoneHash: { type: String, required: true, trim: true },
    codeHash: { type: String, required: true, trim: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0, min: 0 },
    maxAttempts: { type: Number, default: 5, min: 1 },
    consumedAt: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

otpCodeSchema.index({ phoneHash: 1, createdAt: -1 });
otpCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpCode = mongoose.model<IOtpCode>('OtpCode', otpCodeSchema, 'otpCodes');
