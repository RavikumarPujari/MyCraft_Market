import mongoose, { Schema, type Document } from 'mongoose';

export interface IRegion extends Document {
  state: string;
  cluster: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
}

const regionSchema = new Schema<IRegion>({
  state: { type: String, required: true, trim: true },
  cluster: { type: String, required: true, trim: true },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coords: number[]) => coords.length === 2,
        message: 'coordinates must be [lng, lat]',
      },
    },
  },
});

regionSchema.index({ location: '2dsphere' });
regionSchema.index({ state: 1, cluster: 1 }, { unique: true });

export const Region = mongoose.model<IRegion>('Region', regionSchema);
