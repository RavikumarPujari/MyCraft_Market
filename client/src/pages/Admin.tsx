import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { adminApi, getApiErrorMessage } from '@/api';
import { CardGridSkeleton, ErrorBanner } from '@/components/layout/QueryState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export function Admin() {
  const queryClient = useQueryClient();
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const pendingQuery = useQuery({
    queryKey: ['admin', 'pending-artisans'],
    queryFn: () => adminApi.getPendingArtisans(),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminApi.approveArtisan(id),
    onSuccess: (artisan) => {
      setActionMessage(`Approved ${artisan.displayName}`);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'pending-artisans'] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminApi.rejectArtisan(id, reason),
    onSuccess: (res) => {
      setActionMessage(`Rejected ${res.data.displayName}: ${res.reason}`);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'pending-artisans'] });
    },
  });

  const pending = pendingQuery.data ?? [];

  return (
    <div className="container space-y-8 py-10 md:py-14">
      <header className="space-y-2">
        <Badge variant="secondary">Admin Queue</Badge>
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          Artisan Verification Queue
        </h1>
        <p className="text-sm text-muted-foreground">
          Review pending karigar applications from Express API (`/api/admin/artisans/pending`).
        </p>
      </header>

      {actionMessage ? (
        <div className="rounded-lg border border-verified/30 bg-verified/10 px-4 py-3 text-sm font-medium text-verified">
          {actionMessage}
        </div>
      ) : null}

      {approveMutation.isError || rejectMutation.isError ? (
        <ErrorBanner message={getApiErrorMessage(approveMutation.error ?? rejectMutation.error)} />
      ) : null}

      {pendingQuery.isLoading ? (
        <CardGridSkeleton count={2} columnsClass="grid gap-6 md:grid-cols-2" />
      ) : pendingQuery.isError ? (
        <ErrorBanner
          message={getApiErrorMessage(pendingQuery.error)}
          onRetry={() => void pendingQuery.refetch()}
        />
      ) : pending.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-verified" aria-hidden="true" />
          <p className="mt-2 font-serif text-xl font-semibold text-foreground">
            All caught up — no pending artisan applications
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {pending.map((artisan) => (
            <Card key={artisan.id} className="bg-background">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{artisan.displayName}</CardTitle>
                  <Badge variant="ochre">Pending</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {artisan.region?.cluster ?? 'Cluster'} · {artisan.generationsPracticed}th gen ·{' '}
                  {artisan.dailyCapacityUnits} units/day
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{artisan.bio}</p>
                <div className="flex flex-wrap gap-1.5">
                  {artisan.tools.map((tool) => (
                    <Badge key={tool} variant="outline">
                      {tool}
                    </Badge>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Optional rejection reason..."
                  value={rejectReasons[artisan.id] ?? ''}
                  onChange={(e) =>
                    setRejectReasons((prev) => ({ ...prev, [artisan.id]: e.target.value }))
                  }
                  className="h-9 w-full rounded-md border border-input bg-card px-3 text-xs"
                />
              </CardContent>
              <CardFooter className="gap-2 border-t border-border bg-card/50 py-3">
                <Button
                  type="button"
                  size="sm"
                  variant="verified"
                  disabled={approveMutation.isPending}
                  onClick={() => approveMutation.mutate(artisan.id)}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Approve
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={rejectMutation.isPending}
                  onClick={() =>
                    rejectMutation.mutate({
                      id: artisan.id,
                      reason: rejectReasons[artisan.id] || 'Incomplete workshop details',
                    })
                  }
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Reject
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
