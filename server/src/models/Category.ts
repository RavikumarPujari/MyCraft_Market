import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type CategoryKind = 'utility' | 'room' | 'occasion';

export interface ICategoryTranslation {
  name: string;
}

export interface ICategory extends Document {
  slug: string;
  kind: CategoryKind;
  parentId?: Types.ObjectId | null;
  translations: Map<string, ICategoryTranslation>;
}

const categoryTranslationSchema = new Schema<ICategoryTranslation>(
  {
    name: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const categorySchema = new Schema<ICategory>({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  kind: { type: String, enum: ['utility', 'room', 'occasion'], required: true },
  parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  translations: {
    type: Map,
    of: categoryTranslationSchema,
    default: () => new Map(),
  },
});

export const Category = mongoose.model<ICategory>('Category', categorySchema);
