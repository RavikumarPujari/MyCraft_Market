import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { authApi, craftsApi, getApiErrorMessage, regionsApi } from '@/api';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import type { SupportedLang } from '@/types/domain';

const schema = z.object({
  displayName: z.string().trim().min(2, 'Enter your workshop or karigar name'),
  regionId: z.string().min(1, 'Select a cluster region'),
  primaryCraftId: z.string().min(1, 'Select your primary craft'),
  generationsPracticed: z.coerce.number().int().min(1).max(20),
  toolsText: z.string().trim().min(2, 'List at least one traditional tool'),
  dailyCapacityUnits: z.coerce.number().int().min(1).max(500),
  bioEn: z.string().trim().min(10, 'Write a short workshop bio (at least 10 characters)'),
});

interface BecomeArtisanCardProps {
  lang: SupportedLang;
}

export function BecomeArtisanCard({ lang }: BecomeArtisanCardProps) {
  const { updateSession } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const regionsQuery = useQuery({
    queryKey: ['regions'],
    queryFn: () => regionsApi.list(),
  });

  const craftsQuery = useQuery({
    queryKey: ['crafts', lang],
    queryFn: () => craftsApi.list({ lang }),
  });

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: '',
      regionId: '',
      primaryCraftId: '',
      generationsPracticed: 2,
      toolsText: '',
      dailyCapacityUnits: 5,
      bioEn: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.becomeArtisan({
        displayName: values.displayName,
        regionId: values.regionId,
        primaryCraftId: values.primaryCraftId,
        generationsPracticed: values.generationsPracticed,
        tools: values.toolsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        dailyCapacityUnits: values.dailyCapacityUnits,
        bio: { en: values.bioEn },
      });
      updateSession({ accessToken: res.accessToken, user: res.user });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not upgrade to artisan account'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-5 rounded-2xl border border-border bg-card p-6 md:p-8">
      <div className="space-y-1.5">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Artisan Onboarding
        </p>
        <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
          Register your karigar workshop
        </h1>
        <p className="text-sm text-muted-foreground">
          Your account currently has buyer access. Complete your workshop details to unlock the
          Artisan AI Studio.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs text-destructive"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="artisan-name" className="text-xs font-semibold text-foreground">
            Karigar / Workshop Name
          </label>
          <input
            id="artisan-name"
            {...form.register('displayName')}
            placeholder="Asha Devi"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
          {form.formState.errors.displayName ? (
            <p className="text-xs text-destructive">{form.formState.errors.displayName.message}</p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="artisan-region" className="text-xs font-semibold text-foreground">
              Cluster Region
            </label>
            <select
              id="artisan-region"
              {...form.register('regionId')}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Select cluster...</option>
              {(regionsQuery.data ?? []).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.cluster} ({r.state})
                </option>
              ))}
            </select>
            {form.formState.errors.regionId ? (
              <p className="text-xs text-destructive">{form.formState.errors.regionId.message}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label htmlFor="artisan-craft" className="text-xs font-semibold text-foreground">
              Primary Craft
            </label>
            <select
              id="artisan-craft"
              {...form.register('primaryCraftId')}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Select craft...</option>
              {(craftsQuery.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {form.formState.errors.primaryCraftId ? (
              <p className="text-xs text-destructive">
                {form.formState.errors.primaryCraftId.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="artisan-gen" className="text-xs font-semibold text-foreground">
              Generations Practiced
            </label>
            <input
              id="artisan-gen"
              type="number"
              min={1}
              {...form.register('generationsPracticed')}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="artisan-cap" className="text-xs font-semibold text-foreground">
              Daily Capacity (units)
            </label>
            <input
              id="artisan-cap"
              type="number"
              min={1}
              {...form.register('dailyCapacityUnits')}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="artisan-tools" className="text-xs font-semibold text-foreground">
            Traditional Tools (comma-separated)
          </label>
          <input
            id="artisan-tools"
            {...form.register('toolsText')}
            placeholder="Hand lathe, Natural vegetable dyes"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
          {form.formState.errors.toolsText ? (
            <p className="text-xs text-destructive">{form.formState.errors.toolsText.message}</p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label htmlFor="artisan-bio" className="text-xs font-semibold text-foreground">
            Short Workshop Bio
          </label>
          <textarea
            id="artisan-bio"
            rows={3}
            {...form.register('bioEn')}
            placeholder="Describe your family craft lineage and materials..."
            className="w-full rounded-md border border-input bg-background p-3 text-sm"
          />
          {form.formState.errors.bioEn ? (
            <p className="text-xs text-destructive">{form.formState.errors.bioEn.message}</p>
          ) : null}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Create Artisan Profile'}
        </Button>
      </form>
    </div>
  );
}
