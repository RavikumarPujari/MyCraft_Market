import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IAiJob extends Document {
  submissionId: string;
  productId?: Types.ObjectId | null;
  step: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  modelName: string;
  promptVersion: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  error?: string;
  startedAt?: Date;
  finishedAt?: Date;
}

const aiJobSchema = new Schema<IAiJob>({
  submissionId: { type: String, required: true, trim: true },
  productId: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
  step: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['queued', 'running', 'completed', 'failed'],
    default: 'queued',
    required: true,
  },
  modelName: { type: String, required: true, trim: true },
  promptVersion: { type: String, required: true, trim: true },
  input: { type: Schema.Types.Mixed, required: true },
  output: { type: Schema.Types.Mixed },
  error: { type: String },
  startedAt: { type: Date },
  finishedAt: { type: Date },
});

aiJobSchema.index({ submissionId: 1, step: 1 });

export const AiJob = mongoose.model<IAiJob>('AiJob', aiJobSchema, 'aiJobs');
