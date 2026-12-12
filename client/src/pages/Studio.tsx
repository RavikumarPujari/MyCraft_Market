import { useQuery } from '@tanstack/react-query';
import { Package, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { artisansApi, getApiErrorMessage } from '@/api';
import { CardGridSkeleton, ErrorBanner } from '@/components/layout/QueryState';
import { Badge } from '@/components/ui/badge';
import { useCurrency } from '@/hooks/useCurrency';

export function Studio() {
  const { t } = useTranslation();
  const { format } = useCurrency();

  const meQuery = useQuery({
    queryKey: ['artisans', 'me'],
    queryFn: () => artisansApi.getMe(),
  });

  const myProductsQuery = useQuery({
    queryKey: ['artisans', 'me', 'products'],
    queryFn: () => artisansApi.getMyProducts(),
  });

  return (
    <div className="container space-y-8 py-10 md:py-14">
      <header className="space-y-2">
        <Badge variant="verified" className="gap-1.5">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Protected Artisan Route
        </Badge>
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          {t('pages.studioTitle')}
        </h1>
        <p className="text-sm text-muted-foreground">
          Connected to `/api/artisans/me` and `/api/artisans/me/products`. Voice upload & SSE job
          flow arrive in Phase 7.
        </p>
      </header>

      {meQuery.isLoading ? (
        <CardGridSkeleton count={1} columnsClass="grid gap-4" />
      ) : meQuery.isError ? (
        <ErrorBanner
          message={getApiErrorMessage(meQuery.error)}
          onRetry={() => void meQuery.refetch()}
        />
      ) : meQuery.data ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                {meQuery.data.displayName}
              </h2>
              <p className="text-sm text-muted-foreground">
                {meQuery.data.region?.cluster}, {meQuery.data.region?.state}
              </p>
            </div>
            <Badge variant={meQuery.data.verified ? 'verified' : 'ochre'} className="gap-1">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {meQuery.data.verified ? 'Verified Karigar' : 'Pending Verification'}
            </Badge>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{meQuery.data.bio}</p>
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-foreground">
          <Package className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>Your Workshop Listings</span>
        </h2>

        {myProductsQuery.isLoading ? (
          <CardGridSkeleton count={3} />
        ) : myProductsQuery.isError ? (
          <ErrorBanner
            message={getApiErrorMessage(myProductsQuery.error)}
            onRetry={() => void myProductsQuery.refetch()}
          />
        ) : (myProductsQuery.data ?? []).length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            No listings yet. New draft creation will open in Phase 7.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(myProductsQuery.data ?? []).map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-background p-4"
              >
                <div className="space-y-1.5">
                  <Badge variant={item.status === 'live' ? 'verified' : 'outline'}>
                    {item.status}
                  </Badge>
                  <h3 className="font-serif text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{item.story}</p>
                </div>
                <p className="mt-3 border-t border-border pt-2 text-sm font-bold text-foreground">
                  {format(item.price.totalMinor)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
