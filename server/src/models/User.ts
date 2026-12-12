import mongoose, { Schema, type Document } from 'mongoose';

export type UserRole = 'buyer' | 'artisan' | 'admin';
export type SupportedLanguage = 'en' | 'hi' | 'kn' | 'ta';

export interface IUser extends Document {
  phone: string;
  email?: string;
  role: UserRole;
  preferredLanguage: SupportedLanguage;
  preferredCurrency: string;
  deletedAt?: Date | null;
  createdAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    phone: { type: String, required: true, trim: true, unique: true },
    email: { type: String, trim: true, lowercase: true, sparse: true },
    role: { type: String, enum: ['buyer', 'artisan', 'admin'], default: 'buyer', required: true },
    preferredLanguage: { type: String, enum: ['en', 'hi', 'kn', 'ta'], default: 'en' },
    preferredCurrency: { type: String, default: 'INR', uppercase: true, trim: true },
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

export const User = mongoose.model<IUser>('User', userSchema);
