import { apiClient, USE_MOCK } from '@/api/client';
import type { StudioJob } from '@/types/domain';

export interface CreateStudioDraftPayload {
  titleHint?: string;
  craftId?: string;
}

export const studioApi = {
  async createDraft(payload: CreateStudioDraftPayload): Promise<StudioJob> {
    if (USE_MOCK) {
      return {
        jobId: `JOB-${Date.now().toString().slice(-5)}`,
        stage: 'ready',
        progress: 100,
        draftTitle: payload.titleHint || 'Handcrafted Artisan Piece',
        draftStory:
          'Generated from artisan voice note and workshop photo (awaiting artisan approval).',
        suggestedMinPaise: 120000,
        suggestedMaxPaise: 185000,
      };
    }
    const { data } = await apiClient.post<StudioJob>('/studio/drafts', payload);
    return data;
  },

  async getJobStatus(jobId: string): Promise<StudioJob> {
    if (USE_MOCK) {
      return { jobId, stage: 'ready', progress: 100 };
    }
    const { data } = await apiClient.get<StudioJob>(`/studio/jobs/${encodeURIComponent(jobId)}`);
    return data;
  },
};
