import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { runStudioPipeline } from '../agents/orchestrator';
import { env } from '../config/env';
import { logger } from '../config/logger';

export interface IStudioQueue {
  enqueueSubmission(submissionId: string): Promise<void>;
  close(): Promise<void>;
}

class InProcessStudioQueue implements IStudioQueue {
  private warned = false;

  async enqueueSubmission(submissionId: string): Promise<void> {
    if (!this.warned) {
      logger.warn(
        'REDIS_URL is not set; using in-process studio queue adapter (development/test fallback)',
      );
      this.warned = true;
    }

    // Run asynchronously after returning 202 Accepted so SSE subscribers can attach
    setTimeout(() => {
      void this.runWithRetries(submissionId);
    }, 80);
  }

  private async runWithRetries(submissionId: string, maxAttempts = 3): Promise<void> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await runStudioPipeline(submissionId);
        return;
      } catch (err) {
        logger.error(
          { submissionId, attempt, err: (err as Error).message },
          'In-process studio pipeline attempt failed',
        );
        if (attempt < maxAttempts) {
          const delayMs = 200 * 2 ** (attempt - 1);
          await new Promise((r) => setTimeout(r, delayMs));
        }
      }
    }
  }

  async close(): Promise<void> {
    // Nothing to close
  }
}

class BullMqStudioQueue implements IStudioQueue {
  private readonly connection: IORedis;
  private readonly queue: Queue;
  private readonly worker: Worker;

  constructor(redisUrl: string) {
    this.connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
    this.queue = new Queue('studio', {
      connection: this.connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: 100,
        removeOnFail: 200,
      },
    });

    this.worker = new Worker(
      'studio',
      async (job) => {
        const { submissionId } = job.data as { submissionId: string };
        await runStudioPipeline(submissionId);
      },
      { connection: this.connection },
    );

    this.worker.on('failed', (job, err) => {
      logger.error({ jobId: job?.id, err: err.message }, 'BullMQ studio job failed');
    });
  }

  async enqueueSubmission(submissionId: string): Promise<void> {
    await this.queue.add('process-submission', { submissionId });
  }

  async close(): Promise<void> {
    await this.worker.close();
    await this.queue.close();
    await this.connection.quit();
  }
}

export const studioQueue: IStudioQueue = env.REDIS_URL
  ? new BullMqStudioQueue(env.REDIS_URL)
  : new InProcessStudioQueue();
