import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IAuditLog extends Document {
  actorId: Types.ObjectId;
  action: string;
  targetType: string;
  targetId: Types.ObjectId;
  meta: Record<string, unknown>;
  createdAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true, trim: true },
    targetType: { type: String, required: true, trim: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

auditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });
auditLogSchema.index({ actorId: 1, createdAt: -1 });

const forbidMutation = function () {
  throw new Error('auditLogs is append-only: updates and deletes are forbidden');
};

auditLogSchema.pre('updateOne', forbidMutation);
auditLogSchema.pre('updateMany', forbidMutation);
auditLogSchema.pre('findOneAndUpdate', forbidMutation);
auditLogSchema.pre('replaceOne', forbidMutation);
auditLogSchema.pre('deleteOne', { document: true, query: true }, forbidMutation);
auditLogSchema.pre('deleteMany', forbidMutation);
auditLogSchema.pre('findOneAndDelete', forbidMutation);

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema, 'auditLogs');
