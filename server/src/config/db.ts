import mongoose from 'mongoose';
import { env } from './env';
import { logger } from './logger';

let provenanceConnection: mongoose.Connection | null = null;

export function getProvenanceConnection(): mongoose.Connection | null {
  return provenanceConnection;
}

export function hasSeparateProvenanceConnection(): boolean {
  return Boolean(env.PROVENANCE_MONGO_URI);
}

export async function connectDB(): Promise<void> {
  if (!env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in server/.env');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(env.MONGO_URI, {
    autoIndex: env.NODE_ENV !== 'production',
  });

  if (env.PROVENANCE_MONGO_URI) {
    provenanceConnection = await mongoose
      .createConnection(env.PROVENANCE_MONGO_URI, {
        autoIndex: false, // insert-only DB user should not run createIndexes
      })
      .asPromise();
    logger.info({ dbName: provenanceConnection.name }, 'Connected to Provenance MongoDB (insert-only)');
  }

  logger.info({ dbName: mongoose.connection.name }, 'Connected to MongoDB');
}

export async function disconnectDB(): Promise<void> {
  if (provenanceConnection) {
    await provenanceConnection.close();
    provenanceConnection = null;
  }
  await mongoose.disconnect();
  logger.info('Disconnected from MongoDB');
}

export function getDbState(): string {
  const states: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] ?? 'unknown';
}
