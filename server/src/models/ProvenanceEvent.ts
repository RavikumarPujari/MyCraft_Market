import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';
import { getProvenanceConnection } from '../config/db';

export interface IProvenanceEvent extends Document {
  passportId: Types.ObjectId;
  eventType: string;
  payload: Record<string, unknown>;
  prevHash: string;
  eventHash: string;
  occurredAt: Date;
}

const provenanceEventSchema = new Schema<IProvenanceEvent>({
  passportId: { type: Schema.Types.ObjectId, ref: 'Passport', required: true },
  eventType: { type: String, required: true, trim: true },
  payload: { type: Schema.Types.Mixed, required: true },
  prevHash: { type: String, required: true, trim: true },
  eventHash: { type: String, required: true, trim: true },
  occurredAt: { type: Date, required: true, default: Date.now },
});

provenanceEventSchema.index({ passportId: 1, occurredAt: 1 });

// Enforce append-only / insert-only semantics at the Mongoose layer as well.
// In production Atlas, the app DB user should also have insert-only privileges on `provenanceEvents`.
const forbidMutation = function () {
  throw new Error('provenanceEvents is append-only: updates and deletes are forbidden');
};

provenanceEventSchema.pre('updateOne', forbidMutation);
provenanceEventSchema.pre('updateMany', forbidMutation);
provenanceEventSchema.pre('findOneAndUpdate', forbidMutation);
provenanceEventSchema.pre('replaceOne', forbidMutation);
provenanceEventSchema.pre('deleteOne', { document: true, query: true }, forbidMutation);
provenanceEventSchema.pre('deleteMany', forbidMutation);
provenanceEventSchema.pre('findOneAndDelete', forbidMutation);

const DefaultProvenanceEvent = mongoose.model<IProvenanceEvent>(
  'ProvenanceEvent',
  provenanceEventSchema,
  'provenanceEvents',
);

let provenanceModel: Model<IProvenanceEvent> | null = null;

export function getProvenanceEventModel(): Model<IProvenanceEvent> {
  const conn = getProvenanceConnection();
  if (conn) {
    if (!provenanceModel) {
      provenanceModel = conn.model<IProvenanceEvent>(
        'ProvenanceEvent',
        provenanceEventSchema,
        'provenanceEvents',
      );
    }
    return provenanceModel;
  }
  return DefaultProvenanceEvent;
}

export const ProvenanceEvent = DefaultProvenanceEvent;
