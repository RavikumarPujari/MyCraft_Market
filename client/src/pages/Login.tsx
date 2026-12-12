import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { OtpLoginCard } from '@/components/auth/OtpLoginCard';
import { useAuth } from '@/hooks/useAuth';
import { isSupportedLang } from '@/lib/i18n';

interface LocationState {
  from?: string;
}

export function Login() {
  const { isAuthenticated } = useAuth();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const location = useLocation();
  const navigate = useNavigate();

  const from = (location.state as LocationState | null)?.from ?? `/${activeLang}`;

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  return (
    <section className="container py-12 md:py-16">
      <OtpLoginCard onSuccess={() => navigate(from, { replace: true })} />
    </section>
  );
}
