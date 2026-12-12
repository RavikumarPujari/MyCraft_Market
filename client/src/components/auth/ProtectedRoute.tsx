import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { BecomeArtisanCard } from '@/components/auth/BecomeArtisanCard';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { isSupportedLang } from '@/lib/i18n';
import type { UserRole } from '@/types/domain';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  allowBecomeArtisan?: boolean;
  children: ReactNode;
}

export function ProtectedRoute({
  allowedRoles,
  allowBecomeArtisan = false,
  children,
}: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={`/${activeLang}/login`}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    if (allowBecomeArtisan && user.role === 'buyer') {
      return (
        <section className="container py-12">
          <BecomeArtisanCard lang={activeLang} />
        </section>
      );
    }

    return (
      <section className="container py-14">
        <div className="mx-auto max-w-lg space-y-4 rounded-xl border border-border bg-card p-6 md:p-8">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-destructive">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            <span>Access restricted ({user.role})</span>
          </div>
          <h1 className="font-serif text-2xl font-semibold text-foreground">
            You do not have permission to view this page
          </h1>
          <p className="text-sm text-muted-foreground">
            Required role: {allowedRoles.join(' or ')}.
          </p>
          <Button asChild variant="outline">
            <Link to={`/${activeLang}`}>Back to Home</Link>
          </Button>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
