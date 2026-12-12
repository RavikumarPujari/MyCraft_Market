import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

export function Bulk() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const artisanName = searchParams.get('artisanName');
  const craft = searchParams.get('craft');

  return (
    <section className="container py-12 md:py-16">
      <div className="max-w-2xl space-y-4 rounded-lg border border-border bg-card p-6 md:p-8">
        <Badge variant="outline">Phase 6 (Step 7)</Badge>
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          {t('pages.bulkTitle')}
        </h1>
        {artisanName ? (
          <div className="rounded-md border border-verified/30 bg-background p-4 text-sm">
            <p className="font-semibold text-foreground">Commission prefilled for: {artisanName}</p>
            {craft ? <p className="mt-1 text-muted-foreground">Craft: {craft}</p> : null}
          </div>
        ) : null}
        <p className="text-base leading-relaxed text-muted-foreground">
          {t('pages.comingInNextStep')}
        </p>
      </div>
    </section>
  );
}
