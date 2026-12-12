import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { isSupportedLang } from '@/lib/i18n';

export function NotFound() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';

  return (
    <section className="container py-16">
      <div className="max-w-lg space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          {t('pages.notFoundTitle')}
        </h1>
        <Button asChild>
          <Link to={`/${activeLang}`}>{t('pages.backHome')}</Link>
        </Button>
      </div>
    </section>
  );
}
