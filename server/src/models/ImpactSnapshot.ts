import mongoose, { Schema, type Document } from 'mongoose';

export interface IImpactSnapshot extends Document {
  snapshotDate: Date;
  artisansOnboarded: number;
  giClusters: number;
  avgArtisanMarginPct: number;
}

const impactSnapshotSchema = new Schema<IImpactSnapshot>({
  snapshotDate: { type: Date, required: true, unique: true },
  artisansOnboarded: { type: Number, required: true, min: 0 },
  giClusters: { type: Number, required: true, min: 0 },
  avgArtisanMarginPct: { type: Number, required: true, min: 0, max: 100 },
});

export const ImpactSnapshot = mongoose.model<IImpactSnapshot>(
  'ImpactSnapshot',
  impactSnapshotSchema,
  'impactSnapshots',
);
