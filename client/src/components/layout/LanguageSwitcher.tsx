import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { LANGUAGE_LABELS, isSupportedLang } from '@/lib/i18n';
import { SUPPORTED_LANGUAGES, type SupportedLang } from '@/types/domain';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const currentLang: SupportedLang = isSupportedLang(lang) ? lang : 'en';

  const handleChange = (nextLang: SupportedLang) => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length > 0 && isSupportedLang(segments[0])) {
      segments[0] = nextLang;
    } else {
      segments.unshift(nextLang);
    }
    const nextPath = `/${segments.join('/')}${location.search}${location.hash}`;
    navigate(nextPath);
  };

  return (
    <label className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground">
      <Globe className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">{t('switcher.languageLabel')}</span>
      <select
        aria-label={t('switcher.languageLabel')}
        value={currentLang}
        onChange={(e) => handleChange(e.target.value as SupportedLang)}
        className="cursor-pointer bg-transparent text-xs font-semibold text-foreground focus:outline-none"
      >
        {SUPPORTED_LANGUAGES.map((code) => (
          <option key={code} value={code}>
            {LANGUAGE_LABELS[code].native}
          </option>
        ))}
      </select>
    </label>
  );
}
