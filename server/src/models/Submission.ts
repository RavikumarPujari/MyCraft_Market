import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type SubmissionStatus =
  | 'queued'
  | 'processing'
  | 'awaiting_artisan'
  | 'approved'
  | 'rejected'
  | 'failed';

export interface ISubmission extends Document {
  artisanId: Types.ObjectId;
  craftId: Types.ObjectId;
  productId?: Types.ObjectId | null;
  photoKeys: string[];
  cleanedPhotoKeys: string[];
  voiceKey?: string;
  productHints?: {
    materialsText?: string;
    craftingDays?: number;
    customizable?: boolean;
  };
  status: SubmissionStatus;
  currentStep?: string;
  stepResults: {
    vision?: { qualityScore: number; cleanedKeys: string[] };
    speech?: { transcript: string; englishTranscript: string };
    extract?: Record<string, unknown>;
    copy?: Record<string, unknown>;
    pricing?: { lowMinor: number; highMinor: number; suggestedMinor: number; rationale: string };
    duplicateCheck?: { duplicateFlag: 'clear' | 'flagged'; topScore: number };
  };
  rejectionReason?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const submissionSchema = new Schema<ISubmission>(
  {
    artisanId: { type: Schema.Types.ObjectId, ref: 'Artisan', required: true },
    craftId: { type: Schema.Types.ObjectId, ref: 'Craft', required: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
    photoKeys: { type: [String], required: true },
    cleanedPhotoKeys: { type: [String], default: [] },
    voiceKey: { type: String, trim: true },
    productHints: {
      materialsText: { type: String, trim: true },
      craftingDays: { type: Number, min: 1 },
      customizable: { type: Boolean },
    },
    status: {
      type: String,
      enum: ['queued', 'processing', 'awaiting_artisan', 'approved', 'rejected', 'failed'],
      default: 'queued',
      required: true,
    },
    currentStep: { type: String },
    stepResults: {
      type: Schema.Types.Mixed,
      default: {},
    },
    rejectionReason: { type: String, trim: true },
    error: { type: String },
  },
  {
    timestamps: true,
  },
);

submissionSchema.index({ artisanId: 1, createdAt: -1 });

export const Submission = mongoose.model<ISubmission>(
  'Submission',
  submissionSchema,
  'submissions',
);
