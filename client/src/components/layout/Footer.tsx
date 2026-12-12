import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { isSupportedLang } from '@/lib/i18n';

export function Footer() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';

  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="container grid gap-8 py-12 md:grid-cols-4">
        <div className="space-y-3">
          <p className="font-serif text-xl font-semibold text-foreground">{t('brand.name')}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{t('footer.mission')}</p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-foreground">{t('footer.exploreTitle')}</p>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link to={`/${activeLang}/stories`} className="hover:text-foreground hover:underline">
                {t('nav.craftStories')}
              </Link>
            </li>
            <li>
              <Link
                to={`/${activeLang}/category`}
                className="hover:text-foreground hover:underline"
              >
                {t('nav.shopByCategory')}
              </Link>
            </li>
            <li>
              <Link to={`/${activeLang}/about`} className="hover:text-foreground hover:underline">
                {t('nav.about')}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-foreground">{t('footer.trustTitle')}</p>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link to={`/${activeLang}/verify`} className="hover:text-foreground hover:underline">
                {t('nav.verifyPassport')}
              </Link>
            </li>
            <li>
              <Link to={`/${activeLang}/orders`} className="hover:text-foreground hover:underline">
                {t('orders.trackOrderLink')}
              </Link>
            </li>
            <li>
              <Link
                to={`/${activeLang}/about#ethical-ai`}
                className="hover:text-foreground hover:underline"
              >
                {t('footer.ethicalAi')}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-foreground">{t('footer.artisanTitle')}</p>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link to={`/${activeLang}/studio`} className="hover:text-foreground hover:underline">
                {t('nav.artisanStudio')}
              </Link>
            </li>
            <li>
              <Link to={`/${activeLang}/bulk`} className="hover:text-foreground hover:underline">
                {t('nav.bulkGifting')}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border py-4">
        <div className="container flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {t('footer.copyright')}
          </p>
          <p>{t('switcher.inrOnlyNote')}</p>
        </div>
      </div>
    </footer>
  );
}
