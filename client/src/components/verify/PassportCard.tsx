import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  Copy,
  Hash,
  MapPin,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { verifyApi } from '@/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { PassportRecord, SupportedLang } from '@/types/domain';

interface PassportCardProps {
  passport: PassportRecord;
  lang: SupportedLang;
  onPrint?: () => void;
}

/** Deterministic SVG QR-like visual seal for offline mock mode or image fallback. */
function OfflineQrSeal({ code }: { code: string }) {
  const cells: Array<{ x: number; y: number }> = [];
  let seed = 0;
  for (let i = 0; i < code.length; i += 1) {
    seed = (seed * 31 + code.charCodeAt(i)) % 9973;
  }
  for (let r = 0; r < 7; r += 1) {
    for (let c = 0; c < 7; c += 1) {
      const isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      if (isCorner || (seed + r * 7 + c * 13) % 2 === 0) {
        cells.push({ x: c * 10 + 5, y: r * 10 + 5 });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 80 80"
      className="h-24 w-24 rounded-md border border-border bg-white p-1.5"
      role="img"
      aria-label={`Verification QR seal for ${code}`}
    >
      {cells.map((cell, idx) => (
        <rect key={idx} x={cell.x} y={cell.y} width="8" height="8" rx="1" fill="#231F1B" />
      ))}
    </svg>
  );
}

export function PassportCard({ passport, lang, onPrint }: PassportCardProps) {
  const { t } = useTranslation();
  const [copiedHash, setCopiedHash] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  const isVerified = passport.verificationStatus === 'verified';
  const liveQrUrl = verifyApi.getQrImageUrl(passport.publicCode);

  const formattedDate = new Date(passport.registeredAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(passport.contentHash);
      setCopiedHash(true);
      window.setTimeout(() => setCopiedHash(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  return (
    <article className="passport-print-sheet overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-md bg-primary font-serif text-lg font-semibold text-primary-foreground"
            aria-hidden="true"
          >
            क
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t('verify.title')}
            </p>
            <p className="font-mono text-base font-bold text-foreground">{passport.publicCode}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isVerified ? 'verified' : 'ochre'} className="gap-1.5">
            {isVerified ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isVerified ? t('verify.statusVerified') : t('verify.statusUnderReview')}
          </Badge>
          <Badge variant="outline">
            {t('verify.editionLabel')} #{passport.editionNo}
          </Badge>
        </div>
      </div>

      {!isVerified ? (
        <div className="border-b border-ochre/30 bg-ochre/10 px-6 py-3 text-xs text-foreground">
          {t('verify.underReviewNote')}
        </div>
      ) : null}

      {/* Main Certificate Body */}
      <div className="grid gap-6 p-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-9">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
              {passport.product.title}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Crafted by{' '}
              <Link
                to={`/${lang}/artisan/${passport.artisan.slug}`}
                className="font-semibold text-foreground hover:text-primary hover:underline"
              >
                {passport.artisan.displayName}
              </Link>
            </p>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-background p-3.5">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Award className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>
                  {passport.craft.isGiTagged ? t('verify.giLabel') : t('verify.nonGiLabel')}
                </span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {passport.craft.name}
                {passport.craft.giRegistryRef ? ` (${passport.craft.giRegistryRef})` : ''}
              </dd>
            </div>

            <div className="rounded-lg border border-border bg-background p-3.5">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>{t('verify.clusterLabel')}</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {passport.region.cluster}, {passport.region.state}
              </dd>
            </div>

            <div className="rounded-lg border border-border bg-background p-3.5">
              <dt className="text-xs text-muted-foreground">{t('verify.registeredLabel')}</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">{formattedDate}</dd>
            </div>

            <div className="rounded-lg border border-border bg-background p-3.5">
              <dt className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Hash className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {t('verify.contentHashLabel')}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyHash()}
                  aria-label="Copy content hash"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline print:hidden"
                >
                  {copiedHash ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </dt>
              <dd className="mt-1 truncate font-mono text-xs font-semibold text-foreground">
                {passport.contentHash}
              </dd>
            </div>
          </dl>
        </div>

        {/* QR Code Box for Gift Boxes */}
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-background p-4 text-center md:col-span-3">
          {liveQrUrl && !qrFailed ? (
            <img
              src={liveQrUrl}
              alt={`QR code for ${passport.publicCode}`}
              onError={() => setQrFailed(true)}
              className="h-24 w-24 rounded-md border border-border bg-white p-1"
            />
          ) : (
            <OfflineQrSeal code={passport.publicCode} />
          )}
          <p className="font-mono text-xs font-bold text-foreground">{passport.publicCode}</p>
          <p className="text-[11px] text-muted-foreground">{t('verify.qrCaption')}</p>
        </div>
      </div>

      {/* Footer Actions (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/70 px-6 py-4 print:hidden">
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={`/${lang}/product/${passport.product.slug}`}>
              <span>{t('verify.viewProductBtn')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to={`/${lang}/artisan/${passport.artisan.slug}`}>
              <span>{t('verify.viewArtisanBtn')}</span>
            </Link>
          </Button>
        </div>

        {onPrint ? (
          <Button type="button" variant="secondary" size="sm" onClick={onPrint}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            {t('verify.printBtn')}
          </Button>
        ) : null}
      </div>
    </article>
  );
}
