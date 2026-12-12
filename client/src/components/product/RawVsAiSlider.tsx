import { useCallback, useRef, useState } from 'react';
import { MoveHorizontal, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface RawVsAiSliderProps {
  rawImage: string;
  enhancedImage: string;
  alt: string;
}

export function RawVsAiSlider({ rawImage, enhancedImage, alt }: RawVsAiSliderProps) {
  const { t } = useTranslation();
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(100, Math.max(0, Math.round(rawPct)));
    setPosition(clamped);
  }, []);

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          setIsDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (isDragging) {
            updateFromClientX(e.clientX);
          }
        }}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        className="relative aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden rounded-xl border border-border bg-muted touch-none"
      >
        {/* Base Layer: AI-Lit Presentation */}
        <img
          src={enhancedImage}
          alt={`${alt} — ${t('product.aiLabel')}`}
          className="h-full w-full object-cover"
          draggable={false}
        />
        <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-secondary/90 px-2.5 py-1 text-[11px] font-semibold text-secondary-foreground shadow">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {t('product.aiLabel')}
        </span>

        {/* Top Clipped Layer: Raw Workshop Photo */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={rawImage}
            alt={`${alt} — ${t('product.rawLabel')}`}
            className="h-full w-full object-cover"
            draggable={false}
          />
          <span className="absolute left-3 top-3 rounded-full bg-foreground/90 px-2.5 py-1 text-[11px] font-semibold text-background shadow">
            {t('product.rawLabel')}
          </span>
        </div>

        {/* Vertical Divider & Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-background shadow-[0_0_8px_rgba(0,0,0,0.45)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-md">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Accessible Keyboard Range Control */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-foreground">{t('product.rawLabel')}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={t('product.sliderAria')}
          className="h-2 flex-1 cursor-pointer accent-primary"
        />
        <span className="text-xs font-semibold text-secondary">{t('product.aiLabel')}</span>
      </div>

      <p className="text-xs text-muted-foreground">
        {t('product.sliderHint')} {t('product.aiTransparencyNote')}
      </p>
    </div>
  );
}
