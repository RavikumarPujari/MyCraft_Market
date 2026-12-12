import type { StudioJob } from '@/types/domain';

/** Placeholder SSE job stream hook; connects to studio SSE in Phase 7. */
export function useJobStream(jobId: string | null): {
  job: StudioJob | null;
  isConnected: boolean;
} {
  return {
    job: jobId ? { jobId, stage: 'cleaning', progress: 0 } : null,
    isConnected: false,
  };
}
