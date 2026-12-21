import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);

// URL of the same page in another locale. English has no prefix (app/<page>);
// next-intl's own locale switch adds /en/ for the default locale.
export function localePath(pathname: string, locale: string) {
  const path = pathname === '/' ? '/' : `${pathname.replace(/\/$/, '')}/`;
  return locale === routing.defaultLocale ? path : `/${locale}${path}`;
}
