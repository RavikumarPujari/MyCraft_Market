import { useState } from 'react';
import { LogIn, LogOut, Menu, ShoppingBag, UserCheck, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useParams } from 'react-router-dom';
import { CurrencySwitcher } from '@/components/layout/CurrencySwitcher';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { isSupportedLang } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/store/cart';

export function Header() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const [mobileOpen, setMobileOpen] = useState(false);

  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const itemCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-md px-3 py-2 text-sm font-semibold transition-colors',
      isActive
        ? 'bg-accent text-foreground'
        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
    );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur print:hidden">
      <a href="#main-content" className="skip-link">
        {t('nav.skipToContent')}
      </a>

      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to={`/${activeLang}`} className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-md bg-primary font-serif text-lg font-semibold text-primary-foreground"
              aria-hidden="true"
            >
              क
            </span>
            <span className="flex flex-col">
              <span className="font-serif text-lg font-semibold leading-none text-foreground">
                {t('brand.name')}
              </span>
              <span className="hidden text-[11px] text-muted-foreground sm:inline">
                {t('brand.tagline')}
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            <NavLink to={`/${activeLang}/stories`} className={navLinkClass}>
              {t('nav.craftStories')}
            </NavLink>
            <NavLink to={`/${activeLang}/category`} className={navLinkClass}>
              {t('nav.shopByCategory')}
            </NavLink>
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <NavLink to={`/${activeLang}/verify`} className={navLinkClass}>
            {t('nav.verifyPassport')}
          </NavLink>
          <NavLink to={`/${activeLang}/bulk`} className={navLinkClass}>
            {t('nav.bulkGifting')}
          </NavLink>
          <NavLink to={`/${activeLang}/studio`} className={navLinkClass}>
            {t('nav.artisanStudio')}
          </NavLink>
          {isAdmin ? (
            <NavLink to={`/${activeLang}/admin`} className={navLinkClass}>
              {t('nav.admin')}
            </NavLink>
          ) : null}

          <div className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

          <LanguageSwitcher />
          <CurrencySwitcher />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-1.5">
              <Badge variant="outline" className="gap-1 capitalize">
                <UserCheck className="h-3 w-3 text-verified" aria-hidden="true" />
                {user.role}
              </Badge>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void logout()}
                aria-label={t('nav.signOut')}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link to={`/${activeLang}/login`}>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{t('nav.signIn')}</span>
              </Link>
            </Button>
          )}

          <Button asChild variant="outline" size="sm" className="relative">
            <Link to={`/${activeLang}/cart`} aria-label={t('nav.cart')}>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">{t('nav.cart')}</span>
              {itemCount > 0 ? (
                <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                  {itemCount}
                </span>
              ) : null}
            </Link>
          </Button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border bg-background px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <NavLink
              to={`/${activeLang}/stories`}
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              {t('nav.craftStories')}
            </NavLink>
            <NavLink
              to={`/${activeLang}/category`}
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              {t('nav.shopByCategory')}
            </NavLink>
            <NavLink
              to={`/${activeLang}/verify`}
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              {t('nav.verifyPassport')}
            </NavLink>
            <NavLink
              to={`/${activeLang}/bulk`}
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              {t('nav.bulkGifting')}
            </NavLink>
            <NavLink
              to={`/${activeLang}/studio`}
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              {t('nav.artisanStudio')}
            </NavLink>
            {isAdmin ? (
              <NavLink
                to={`/${activeLang}/admin`}
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                {t('nav.admin')}
              </NavLink>
            ) : null}
            <NavLink
              to={`/${activeLang}/cart`}
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              {t('nav.cart')} ({itemCount})
            </NavLink>
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-3">
              <CurrencySwitcher />
              {isAuthenticated && user ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void logout();
                    setMobileOpen(false);
                  }}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {t('nav.signOut')} ({user.role})
                </Button>
              ) : (
                <Button asChild variant="outline" size="sm" onClick={() => setMobileOpen(false)}>
                  <Link to={`/${activeLang}/login`}>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    {t('nav.signIn')}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
