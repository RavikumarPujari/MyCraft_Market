import { useEffect, useState } from 'react';
import { Mic, Pause, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { VoiceNote } from '@/types/domain';

interface VoiceNotePlayerProps {
  voiceNote: VoiceNote;
  artisanName: string;
}

function formatSeconds(sec: number): string {
  const whole = Math.max(0, Math.floor(sec));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function VoiceNotePlayer({ voiceNote, artisanName }: VoiceNotePlayerProps) {
  const { t } = useTranslation();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [showOriginal, setShowOriginal] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + 0.25;
        if (next >= voiceNote.durationSec) {
          setIsPlaying(false);
          return voiceNote.durationSec;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlaying, voiceNote.durationSec]);

  const togglePlay = () => {
    if (currentSec >= voiceNote.durationSec) {
      setCurrentSec(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const activeCaption =
    voiceNote.captions.find((cap) => currentSec >= cap.startSec && currentSec <= cap.endSec) ??
    voiceNote.captions[0];

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Mic className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {t('product.voiceTitle')} · {artisanName}
            </p>
            <p className="text-xs text-muted-foreground">{voiceNote.languageName}</p>
          </div>
        </div>

        <div className="inline-flex rounded-md border border-border bg-background p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setShowOriginal(true)}
            className={cn(
              'rounded px-2.5 py-1 font-semibold transition-colors',
              showOriginal ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
            )}
          >
            {t('product.voiceOriginal')}
          </button>
          <button
            type="button"
            onClick={() => setShowOriginal(false)}
            className={cn(
              'rounded px-2.5 py-1 font-semibold transition-colors',
              !showOriginal ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
            )}
          >
            {t('product.voiceTranslated')}
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          size="icon"
          variant="default"
          onClick={togglePlay}
          aria-label={isPlaying ? t('product.voicePause') : t('product.voicePlay')}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>

        <input
          type="range"
          min={0}
          max={voiceNote.durationSec}
          step={0.5}
          value={currentSec}
          onChange={(e) => setCurrentSec(Number(e.target.value))}
          aria-label={t('product.voiceTitle')}
          className="h-2 flex-1 cursor-pointer accent-primary"
        />

        <span className="min-w-[72px] text-right text-xs font-semibold tabular-nums text-muted-foreground">
          {formatSeconds(currentSec)} / {formatSeconds(voiceNote.durationSec)}
        </span>
      </div>

      {/* Synchronized Captions */}
      <div className="space-y-2" aria-live="polite">
        {voiceNote.captions.map((cap) => {
          const isActive = activeCaption?.id === cap.id;
          return (
            <button
              key={cap.id}
              type="button"
              onClick={() => setCurrentSec(cap.startSec)}
              className={cn(
                'block w-full rounded-lg border px-3.5 py-2.5 text-left transition-colors',
                isActive
                  ? 'border-primary/50 bg-background shadow-sm'
                  : 'border-transparent bg-background/50 text-muted-foreground hover:bg-background/80'
              )}
            >
              <p className="text-sm font-medium text-foreground">
                {showOriginal ? cap.originalText : cap.translatedText}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {showOriginal ? cap.translatedText : cap.originalText}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
