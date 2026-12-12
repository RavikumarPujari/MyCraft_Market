import { CheckCircle2, Link2, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import type { PassportRecord, ProvenanceEvent } from '@/types/domain';

interface ProvenanceTimelineProps {
  passport: PassportRecord;
}

const EVENT_LABELS: Record<string, string> = {
  registered: 'Digital Craft Passport Registered',
  duplicate_clear: 'Workshop Uniqueness Check Passed',
  duplicate_flagged: 'Flagged for Cluster Review',
  admin_reviewed: 'Cluster Guild Review Completed',
};

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ProvenanceTimeline({ passport }: ProvenanceTimelineProps) {
  const { t } = useTranslation();

  const events: ProvenanceEvent[] | null =
    passport.events && passport.events.length > 0 ? passport.events : null;

  return (
    <section
      aria-labelledby="provenance-timeline-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="provenance-timeline-heading"
            className="font-serif text-xl font-semibold text-foreground md:text-2xl"
          >
            {t('verify.timelineTitle')}
          </h2>
          <p className="text-xs text-muted-foreground">{t('verify.timelineSubtitle')}</p>
        </div>

        <Badge variant={passport.chain.valid ? 'verified' : 'ochre'} className="gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {passport.chain.valid
            ? t('verify.chainValid', { count: passport.chain.totalEvents })
            : t('verify.chainInvalid')}
        </Badge>
      </div>

      {events ? (
        <ol className="relative space-y-4 border-l-2 border-border pl-5">
          {events.map((event) => (
            <li
              key={event.id}
              className="relative rounded-xl border border-border bg-background p-4"
            >
              <span
                className="absolute -left-[27px] top-4 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-background bg-verified"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-verified" aria-hidden="true" />
                  <span>{EVENT_LABELS[event.eventType] ?? event.eventType}</span>
                </p>
                <time className="text-xs text-muted-foreground">
                  {formatTimestamp(event.occurredAt)}
                </time>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5">
                  <Link2 className="h-3 w-3" aria-hidden="true" />
                  prev: {event.prevHash}
                </span>
                <span className="rounded bg-muted px-2 py-0.5">hash: {event.eventHash}</span>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <ol className="relative space-y-4 border-l-2 border-border pl-5">
          <li className="relative rounded-xl border border-border bg-background p-4">
            <span
              className="absolute -left-[27px] top-4 flex h-3.5 w-3.5 rounded-full border-2 border-background bg-verified"
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <CheckCircle2 className="h-4 w-4 text-verified" aria-hidden="true" />
                <span>Digital Craft Passport Registered (Edition #{passport.editionNo})</span>
              </p>
              <time className="text-xs text-muted-foreground">
                {formatTimestamp(passport.registeredAt)}
              </time>
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
              GENESIS → contentHash: {passport.contentHash}
            </p>
          </li>

          <li className="relative rounded-xl border border-border bg-background p-4">
            <span
              className="absolute -left-[27px] top-4 flex h-3.5 w-3.5 rounded-full border-2 border-background bg-verified"
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <ShieldCheck className="h-4 w-4 text-verified" aria-hidden="true" />
                <span>
                  {passport.chain.valid
                    ? t('verify.chainValid', { count: passport.chain.totalEvents })
                    : t('verify.chainInvalid')}
                </span>
              </p>
              <Badge variant={passport.verificationStatus === 'verified' ? 'verified' : 'ochre'}>
                {passport.verificationStatus === 'verified'
                  ? t('verify.statusVerified')
                  : t('verify.statusUnderReview')}
              </Badge>
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {passport.region.cluster}, {passport.region.state}
            </p>
          </li>
        </ol>
      )}
    </section>
  );
}
