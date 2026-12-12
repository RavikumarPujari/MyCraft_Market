import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';

interface PageShellProps {
  titleKey: string;
  phaseBadge?: string;
  description?: string;
}

export function PageShell({ titleKey, phaseBadge, description }: PageShellProps) {
  const { t } = useTranslation();

  return (
    <section className="container py-12 md:py-16">
      <div className="max-w-2xl space-y-4 rounded-lg border border-border bg-card p-6 md:p-8">
        {phaseBadge ? <Badge variant="outline">{phaseBadge}</Badge> : null}
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          {t(titleKey)}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          {description ?? t('pages.comingInNextStep')}
        </p>
      </div>
    </section>
  );
}
