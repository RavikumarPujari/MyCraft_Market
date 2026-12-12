import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Outlet, useParams } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { isSupportedLang } from '@/lib/i18n';
import { usePrefsStore } from '@/store/prefs';

export function LocaleLayout() {
  const { lang } = useParams<{ lang: string }>();
  const { i18n } = useTranslation();
  const setLanguage = usePrefsStore((state) => state.setLanguage);

  const valid = isSupportedLang(lang);

  useEffect(() => {
    if (!valid || !lang) return;
    if (i18n.language !== lang) {
      void i18n.changeLanguage(lang);
    }
    setLanguage(lang);
    document.documentElement.lang = lang;
  }, [lang, valid, i18n, setLanguage]);

  if (!valid) {
    return <Navigate to="/en" replace />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
