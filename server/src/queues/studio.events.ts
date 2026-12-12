import { EventEmitter } from 'events';

export interface StudioProgressEvent {
  submissionId: string;
  step: string;
  status: 'started' | 'completed' | 'failed' | 'awaiting_artisan';
  submissionStatus: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

class StudioEventBus extends EventEmitter {
  emitProgress(event: StudioProgressEvent): void {
    this.emit(`submission:${event.submissionId}`, event);
  }

  subscribe(
    submissionId: string,
    listener: (event: StudioProgressEvent) => void,
  ): () => void {
    const channel = `submission:${submissionId}`;
    this.on(channel, listener);
    return () => {
      this.off(channel, listener);
    };
  }
}

export const studioEvents = new StudioEventBus();
