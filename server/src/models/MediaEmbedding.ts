import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IMediaEmbedding extends Document {
  productId: Types.ObjectId;
  mediaId: Types.ObjectId;
  embedding: number[];
  createdAt: Date;
}

const mediaEmbeddingSchema = new Schema<IMediaEmbedding>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    mediaId: { type: Schema.Types.ObjectId, required: true },
    embedding: { type: [Number], required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

mediaEmbeddingSchema.index({ productId: 1, mediaId: 1 }, { unique: true });

export const MediaEmbedding = mongoose.model<IMediaEmbedding>(
  'MediaEmbedding',
  mediaEmbeddingSchema,
  'mediaEmbeddings',
);
